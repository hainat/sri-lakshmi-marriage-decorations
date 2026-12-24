import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Camera, Users, Package, Wallet, LayoutDashboard, Plus, Search, Bell, Menu, X, ArrowUpRight, Clock3, MapPin, Sparkles, ChevronRight } from 'lucide-react';
type EventItem = { id:number; name:string; client:string; date:string; venue:string; status:string; team:string };
const seed: EventItem[] = [
 {id:1,name:'Wedding Decoration',client:'Ravi & Sravani',date:'2026-12-28',venue:'Sri Sai Function Hall',status:'Confirmed',team:'Team A'},
 {id:2,name:'Engagement Setup',client:'Kiran Family',date:'2026-12-30',venue:'Lakshmi Convention',status:'Planning',team:'Team B'},
 {id:3,name:'Birthday Decoration',client:'Anusha',date:'2027-01-02',venue:'Home Function',status:'Confirmed',team:'Team A'}
];
const nav:any[] = [['Dashboard',LayoutDashboard],['Events',CalendarDays],['Gallery',Camera],['Teams',Users],['Inventory',Package],['Attendance',Clock3],['Billing',Wallet]];
const h = React.createElement;
export default function App() {
 const [active,setActive] = useState('Dashboard');
 const [mobile,setMobile] = useState(false);
 const [show,setShow] = useState(false);
 const [search,setSearch] = useState('');
 const [events,setEvents] = useState(seed);
 const [form,setForm] = useState({name:'',client:'',date:'',venue:'',team:'Team A'});
 useEffect(function(){ try { const saved=localStorage.getItem('slmd-events'); if(saved) setEvents(JSON.parse(saved)); } catch(e) {} },[]);
 useEffect(function(){ localStorage.setItem('slmd-events',JSON.stringify(events)); },[events]);
 const filtered = useMemo(function(){ return events.filter(function(item){ return [item.name,item.client,item.venue].join(' ').toLowerCase().includes(search.toLowerCase()); }); },[events,search]);
 function save(e:React.FormEvent) {
  e.preventDefault();
  setEvents(function(previous){ return [{...form,id:Date.now(),status:'Planning'},...previous]; });
  setForm({name:'',client:'',date:'',venue:'',team:'Team A'});
  setShow(false); setActive('Events');
 }
 function actionButton(text:string,cls:string,fn:Function,Icon?:any) {
  return h('button',{className:cls,onClick:fn},Icon?h(Icon,{size:18}):null,text);
 }
 const stats:any[] = [
  ['Upcoming Events',String(events.length).padStart(2,'0'),'Scheduled functions',CalendarDays,'lilac'],
  ['Active Teams','04','Ready for assignment',Users,'amber'],
  ['Inventory Items','128','Stock overview',Package,'mint'],
  ['Pending Payments','₹24,500','Across 3 events',Wallet,'pink']
 ];
 const rows = filtered.map(function(ev){
  return h('article',{className:'event',key:ev.id},
   h('div',{className:'date-box'},h('b',null,new Date(ev.date+'T00:00:00').getDate()),h('span',null,new Date(ev.date+'T00:00:00').toLocaleDateString('en-IN',{month:'short'}))),
   h('div',{className:'event-detail'},h('b',null,ev.name),h('span',null,ev.client+' · ',h(MapPin,{size:12}),' ',ev.venue||'Venue pending')),
   h('span',{className:ev.status==='Confirmed'?'pill confirmed':'pill planning'},ev.status),
   h('span',{className:'team'},ev.team),h(ChevronRight,{className:'chevron'})
  );
 });
 const modal = show ? h('div',{className:'modal-bg',onClick:function(){setShow(false);}},
  h('form',{className:'modal',onSubmit:save,onClick:function(e:any){e.stopPropagation();}},
   h('div',{className:'modal-head'},h('div',null,h('div',{className:'eyebrow'},'EVENT MANAGEMENT'),h('h2',null,'Create new event')),h('button',{type:'button',className:'close',onClick:function(){setShow(false);}},h(X))),
   ...['name','client','date','venue'].map(function(key){
    const label=key==='name'?'Event name':key==='client'?'Customer name':key==='date'?'Event date':'Venue';
    const placeholder=key==='name'?'e.g. Wedding Decoration':key==='client'?'Customer / family name':key==='venue'?'Function hall / location':'';
    return h('label',{key:key},label,h('input',{required:key==='name'||key==='client'||key==='date',type:key==='date'?'date':'text',placeholder:placeholder,value:form[key as keyof typeof form],onChange:function(e:any){setForm({...form,[key]:e.target.value});}}));
   }),
   h('label',null,'Assign team',h('select',{value:form.team,onChange:function(e:any){setForm({...form,team:e.target.value});}},...['Team A','Team B','Team C','Unassigned'].map(function(team){return h('option',{key:team},team);}))),
   h('div',{className:'modal-actions'},actionButton('Cancel','secondary',function(){setShow(false);}),h('button',{className:'primary',type:'submit'},h(Plus,{size:17}),' Save event'))
  )
 ) : null;
 return h('div',{className:'shell'},
  h('aside',{className:mobile?'sidebar open':'sidebar'},
   h('div',{className:'brand'},h('div',{className:'brand-mark'},'శ్రీ'),h('div',null,h('b',null,'Sri Lakshmi'),h('span',null,'Marriage Decorations')),h('button',{className:'close-menu',onClick:function(){setMobile(false);}},h(X))),
   h('div',{className:'nav-caption'},'WORKSPACE'),
   h('nav',null,...nav.map(function(item){
    const label=item[0], Icon=item[1];
    return h('button',{key:label,className:active===label?'nav-link selected':'nav-link',onClick:function(){setActive(label);setMobile(false);}},h(Icon,{size:18}),label,label==='Events'?h('small',null,events.length):null);
   })),
   h('div',{className:'side-bottom'},h('div',{className:'tip'},h(Sparkles,{size:18}),h('b',null,'Plan beautifully'),h('p',null,'Keep every event, team and detail in one place.')),h('div',{className:'user-chip'},h('div',{className:'avatar'},'SL'),h('div',null,h('b',null,'Admin'),h('span',null,'Owner access')),h(ChevronRight,{size:17})))
  ),
  mobile?h('button',{className:'scrim',onClick:function(){setMobile(false);}}):null,
  h('main',null,
   h('header',{className:'topbar'},h('button',{className:'menu-btn',onClick:function(){setMobile(true);}},h(Menu)),h('div',{className:'crumb'},'Sri Lakshmi ',h('span',null,'/'),' ',active),h('div',{className:'top-right'},h('div',{className:'search'},h(Search,{size:17}),h('input',{placeholder:'Search events...',value:search,onChange:function(e:any){setSearch(e.target.value);}})),h('button',{className:'bell'},h(Bell,{size:19})),h('div',{className:'avatar'},'SL'))),
   h('div',{className:'content'},
    h('section',{className:'welcome'},h('div',null,h('div',{className:'eyebrow'},'SRI LAKSHMI MARRIAGE DECORATIONS'),h('h1',null,active==='Dashboard'?'Good morning, Admin':active,' ',h('em',null,'✦')),h('p',null,active==='Dashboard'?'Here is what is happening with your decoration business.':'Manage your decoration business with clarity and ease.')),actionButton('New Event','primary',function(){setShow(true);},Plus)),
    active==='Dashboard'?h(React.Fragment,null,
     h('section',{className:'stats'},...stats.map(function(item){const Icon=item[3];return h('div',{className:'stat',key:item[0]},h('div',{className:'stat-icon '+item[4]},h(Icon)),h('span',null,item[0]),h('strong',null,item[1]),h('small',null,item[2]));})),
     h('section',{className:'banner'},h('div',null,h('span',{className:'banner-tag'},h(Sparkles,{size:13}),' EVENT PLANNER'),h('h2',null,'Every celebration,',h('br'),'beautifully organized.'),h('p',null,'Plan setup schedules, assign teams and track your event work from one dashboard.'),h('button',{onClick:function(){setActive('Events');}},'Explore events ',h(ArrowUpRight,{size:16}))),h('div',{className:'banner-art'},h('div',null,'✿'),h('span',null,'MAKE IT',h('br'),h('b',null,'MEMORABLE'))))
    ):null,
    active==='Dashboard'||active==='Events'?h('section',{className:'panel'},h('div',{className:'panel-title'},h('div',null,h('h2',null,active==='Dashboard'?'Upcoming events':'All events'),h('p',null,'Track confirmed and planned functions.')),h('button',{className:'view-all',onClick:function(){setActive('Events');}},'View all ',h(ArrowUpRight,{size:15}))),h('div',{className:'event-list'},...rows,rows.length===0?h('div',{className:'empty'},'No matching events. Create your first event.'):null)):h('section',{className:'panel coming'},h('div',{className:'coming-icon'},h(Sparkles)),h('h2',null,active+' workspace'),h('p',null,'This section is being prepared. Your '+active.toLowerCase()+' tools will be added here next.'),actionButton('Back to dashboard','primary',function(){setActive('Dashboard');})),
    h('footer',null,'© 2026 Sri Lakshmi Marriage Decorations',h('span',null,'Made for memorable celebrations ✦'))
   )
  ),
  modal
 );
}
