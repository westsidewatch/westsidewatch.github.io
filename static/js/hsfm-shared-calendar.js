/* One calendar, two sites. Consume the live Holy Spirit FM publication data, never a copied verse list. */
(() => {
'use strict';
const site='https://holy-spirit-fm.pages.dev';
const endpoint=site+'/editorial/daily-calendar-r09/';
const cache=new Map();
const get=async url=>{const path=new URL(url).pathname;let r;try{r=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(3500)});if(r.ok)return r}catch{}r=await fetch('/hsfm-source'+path,{credentials:'same-origin'});if(!r.ok)throw Error('HTTP '+r.status);return r;};
const toronto=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
const key=(y,m,d)=>[y,String(m+1).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
const valid=v=>v&&typeof v.id==='string'&&typeof v.zh==='string'&&typeof v.en==='string'&&typeof v.zhRef==='string'&&typeof v.enRef==='string';
let special;
async function christmas(){
 if(!special)special=get(site+'/editorial/broadcast-data.js').then(r=>r.text()).then(s=>{
  const match=s.trim().match(/^window\.HSFM_BROADCAST\s*=\s*([\s\S]+);$/);if(!match)throw Error('Broadcast schema changed');
  const v=JSON.parse(match[1]).calendar.verses.find(x=>x.id==='lk211');if(!valid(v))throw Error('Missing Christmas Scripture');return v;
 }).catch(e=>{special=null;throw e});
 return special;
}
async function annual(y){
 if(!cache.has(y))cache.set(y,get(endpoint+y+'.json').then(r=>r.json()).then(d=>{
   if(d.meta?.timezone!=='America/Toronto'||!d.days)throw Error('Calendar source invalid');return d.days;
 }).catch(e=>{cache.delete(y);throw e}));
 return cache.get(y);
}
const make=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!=null)e.textContent=value;return e};
function mount(root){
 if(root.dataset.calendarMounted)return;root.dataset.calendarMounted='true';
 const requested=new URLSearchParams(location.search).get('scripture');const initial=/^20(24|25|26|27|28|29|30)-\d\d-\d\d$/.test(requested||'')&&!Number.isNaN(Date.parse(requested+'T00:00:00Z'))?requested:toronto();let [y,m]=initial.split('-').map(Number);m--;let selected=initial,token=0,pinned=initial!==toronto();
 root.classList.add('hsfm-calendar');
 const header=make('header','hsfm-cal-header'),heading=make('h2','hsfm-cal-month'),controls=make('div','hsfm-cal-controls');
 const prev=make('button','','上月'),next=make('button','','下月'),today=make('button','','今天 / Today');prev.type=next.type=today.type='button';prev.setAttribute('aria-label','上一月 / Previous month');next.setAttribute('aria-label','下一月 / Next month');controls.append(prev,today,next);header.append(heading,controls);
 const grid=make('div','hsfm-cal-grid');grid.setAttribute('aria-label','本月經文日曆 / Monthly Scripture calendar');
 const detail=make('article','hsfm-cal-detail');detail.setAttribute('aria-live','polite');
 const status=make('p','hsfm-cal-status');status.setAttribute('role','status');
 const list=make('details','hsfm-cal-list'),summary=make('summary','','本月全部經文 / All readings this month'),content=make('div','hsfm-cal-list-content');list.append(summary,content);
 const source=make('a','hsfm-cal-source','經文及版權來源 / Scripture sources');source.href=endpoint+'manifest.json';source.target='_blank';source.rel='noopener noreferrer';
 root.replaceChildren(header,grid,status,detail,list,source);
 let days={};const scrollLink=(date,v)=>site+'/?scripture='+encodeURIComponent(date)+'&verse='+encodeURIComponent(v.id)+'#christmas-scroll';
 function copy(v,date,container,full=true){
   if(!valid(v))return;const title=make('h3','',date+' · '+v.zhRef);const zh=make('p','',v.zh);zh.lang='zh-Hant';const en=make('p','hsfm-cal-en',v.en);en.lang='en';const ref=make('small','',v.enRef+' · KJV');
   const link=make('a','hsfm-cal-link','查看經文長卷 · Read the Scroll');link.href='#christmas-scroll';link.onclick=e=>{const top=document.getElementById('christmas-scroll');if(!top){link.href=scrollLink(date,v);return}e.preventDefault();pinned=true;choose(date);top.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});window.wsR08ScrollRefresh?.()};
   container.append(title,zh,en,ref,link);
 }
 function choose(date){selected=date;root.dataset.selectedDate=date;const v=days[date];detail.replaceChildren();if(valid(v)){copy(v,date,detail);root.dataset.verseId=v.id;root.wsSelectedVerse={day:date,verse:v};root.dispatchEvent(new CustomEvent('hsfm:selection',{detail:root.wsSelectedVerse,bubbles:true}))}else{delete root.dataset.verseId;delete root.wsSelectedVerse;detail.append(make('p','','此日經文暫不可用 / Scripture unavailable'))}
   grid.querySelectorAll('button[data-date]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.date===date)));
 }
 function layout(){
   grid.replaceChildren();content.replaceChildren();
   ['一','二','三','四','五','六','日'].forEach(d=>grid.append(make('span','hsfm-cal-weekday',d)));
   for(let i=0;i<(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;i++)grid.append(make('span','hsfm-cal-empty'));
   for(let d=1;d<=new Date(Date.UTC(y,m+1,0)).getUTCDate();d++){
     const date=key(y,m,d),v=days[date],b=make('button','hsfm-cal-day');b.type='button';b.dataset.date=date;
     b.append(make('time','',String(d)));b.firstChild.dateTime=date;
     if(valid(v)){b.append(make('span','hsfm-cal-ref',v.zhRef));b.title=v.zhRef+' '+v.zh;const card=make('article','');copy(v,date,card);content.append(card)}else{b.disabled=true;}
     if(date===toronto())b.setAttribute('aria-current','date');b.onclick=()=>{pinned=true;choose(date)};grid.append(b);
   }
   choose(selected);
 }
 async function render(){
   const n=++token;heading.textContent=y+'年 '+(m+1)+'月';root.dataset.month=key(y,m,1).slice(0,7);root.dataset.calendarReady='false';
   prev.disabled=y===2024&&m===0;next.disabled=y===2030&&m===11;
   status.textContent='載入聖靈FM同源經文中…';days={};layout();
   try{
     const data=await annual(y);if(n!==token)return;days={...data};
     if(m===11){const date=key(y,11,25);const v=await christmas();if(n!==token)return;days[date]={...v,reading:data[date]?.reading,source:'christmas-override'}}
     layout();root.dataset.calendarReady='true';status.textContent='與聖靈FM每日長卷同步 · 和合本 / KJV';
   }catch(e){if(n!==token)return;status.textContent='經文資料暫未載入，請於本站重新載入。';root.dataset.calendarReady='error';const retry=make('button','','重新載入 / Retry');retry.type='button';retry.onclick=render;status.append(' ',retry)}
 }
 function move(delta){pinned=true;const date=new Date(Date.UTC(y,m+delta,1));y=date.getUTCFullYear();m=date.getUTCMonth();selected=key(y,m,1);render()}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);today.onclick=()=>{pinned=false;selected=toronto();[y,m]=selected.split('-').map(Number);m--;render()};
 const clock=setInterval(()=>{if(!pinned&&selected!==toronto())today.click()},60000);window.addEventListener('pagehide',()=>clearInterval(clock),{once:true});
 render();
}
window.WSHSFMCalendar={mount};const start=()=>document.querySelectorAll('[data-hsfm-calendar]').forEach(mount);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
