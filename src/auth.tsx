import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createClient, type Session } from '@supabase/supabase-js';
import App from './App';

const env = ((import.meta as unknown as { env?: Record string, string | undefined> }).env || {}) as Record string, string | undefined>;
const SUPABASE_URL = env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const ADMIN_FLAG = 'slmd_admin_provisioned';

type Profile = { email: string; role: string };

interface AuthValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise void;
}

const AuthContext = createContext AuthValue | null>(null);

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

function getProfile(session: Session | null): Profile | null {
  if (!session || !session.user) return null;
  const meta = (session.user.user_metadata || {}) as Record string, unknown>;
  const appMeta = (session.user.app_metadata || {}) as Record string, unknown>;
  const role = (meta.role as string) || (appMeta.role as string) || 'admin';
  return { email: session.user.email || '', role };
}

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession()
      .then(({ data }) => { if (active) { setSession(data.session); setLoading(false); } })
      .catch(() => { if (active) setLoading(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => { setSession(newSession); });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  const profile = useMemo(() => getProfile(session), [session]);
  const signOut = useMemo(() => async () => { await supabase.auth.signOut(); setSession(null); }, []);
  const value = useMemo(() => ({ session, profile, loading, signOut }), [session, profile, loading, signOut]);
  return React.createElement(AuthContext.Provider, { value }, children);
}

function LoginScreen() {
  const [mode, setMode] = useState string>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const signupAllowed = !window.localStorage.getItem(ADMIN_FLAG);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setNotice(''); setBusy(true);
    try {
      if (mode === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        setNotice('Signed in successfully.');
      } else {
        if (!signupAllowed) throw new Error('Public signup is disabled after initial admin setup.');
        const { error: err } = await supabase.auth.signUp({ email, password, options: { data: { role: 'admin' } } });
        if (err) throw err;
        window.localStorage.setItem(ADMIN_FLAG, 'true');
        setNotice('Admin account created. You can now sign in.');
        setMode('signin');
        setPassword('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  return React.createElement('div', { className: 'auth-screen' },
    React.createElement('div', { className: 'auth-card' },
      React.createElement('div', { className: 'auth-brand' },
        React.createElement('div', { className: 'auth-mark' }, 'శ్రీ'),
        React.createElement('div', { className: 'auth-brand-text' },
          React.createElement('b', null, 'Sri Lakshmi'),
          React.createElement('span', null, 'Marriage Decorations'))),
      React.createElement('h1', { className: 'auth-title' }, mode === 'signin' ? 'Welcome back' : 'Create admin account'),
      React.createElement('p', { className: 'auth-sub' }, mode === 'signin' ? 'Sign in to manage your decoration business.' : 'Set up the first administrator for this workspace.'),
      React.createElement('form', { className: 'auth-form', onSubmit: submit },
        React.createElement('label', { className: 'auth-field' }, 'Email',
          React.createElement('input', { type: 'email', required: true, autoComplete: 'email', placeholder: 'admin@example.com', value: email, onChange: (e: React.ChangeEvent input>) => setEmail(e.target.value) })),
        React.createElement('label', { className: 'auth-field' }, 'Password',
          React.createElement('input', { type: 'password', required: true, minLength: 6, autoComplete: mode === 'signin' ? 'current-password' : 'new-password', placeholder: '••••••••', value: password, onChange: (e: React.ChangeEvent input>) => setPassword(e.target.value) })),
        error ? React.createElement('div', { className: 'auth-error' }, error) : null,
        notice ? React.createElement('div', { className: 'auth-notice' }, notice) : null,
        React.createElement('button', { className: 'auth-submit', type: 'submit', disabled: busy }, busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create admin')),
      React.createElement('div', { className: 'auth-toggle' },
        mode === 'signin'
          ? signupAllowed
            ? React.createElement(React.Fragment, null, 'First time here? ', React.createElement('button', { type: 'button', className: 'auth-link', onClick: () => setMode('signup') }, 'Create admin account'))
            : React.createElement('span', { className: 'auth-note' }, 'Public registration is disabled.')
          : React.createElement(React.Fragment, null, 'Already have an account? ', React.createElement('button', { type: 'button', className: 'auth-link', onClick: () => setMode('signin') }, 'Sign in')))
    )
  );
}

function AuthGate() {
  const { session, loading, profile, signOut } = useAuth();
  if (loading) return React.createElement('div', { className: 'auth-loading' }, 'Loading Sri Lakshmi Marriage Decorations…');
  if (!session) return React.createElement(LoginScreen);
  return React.createElement(React.Fragment, null,
    React.createElement(App),
    React.createElement('div', { className: 'auth-session-bar' },
      React.createElement('span', { className: 'auth-session-email' }, profile ? profile.email : 'Admin'),
      React.createElement('span', { className: 'auth-session-role' }, profile ? profile.role : 'admin'),
      React.createElement('button', { className: 'auth-signout', onClick: () => { void signOut(); } }, 'Sign out')));
}

export default function Root() {
  return React.createElement(AuthProvider, null, React.createElement(AuthGate));
}
