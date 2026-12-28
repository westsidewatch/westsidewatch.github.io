/* Source provenance: home-daily-scroll.js SHA256 bcd2a6b669f919267b1bb4a9d48c8134141166527b53083f70b316e43554eddc; broadcast.js SHA256 f2b71df1aa2b0a1f6e9d5f93598c5168f23b6e794cdc5d583405af91ff4338a2. Imported 2026-12-28 UTC. */
/* R08 · Holy Spirit FM live editorial adapter. Original daily-scroll renderer and date rules are source-derived; no copied calendar or alternate logo. Build provenance recorded below. */
(async()=>{
'use strict';
const site='https://holy-spirit-fm.pages.dev',root=document.querySelector('#christmas-scroll'),banner=document.querySelector('[data-source-banner]'),cal=document.querySelector('.ws-r08-calendar-slot [data-hsfm-calendar]');
if(!root||!banner||!cal)return;
const status=banner.querySelector('.ws-r08-banner-status');
const validURL=value=>{try{const u=new URL(value,site+'/');return u.origin===site?u.href:null}catch{return null}};
const mirrored=path=>'/hsfm-source'+(path==='/'?'/home.txt':path);
const read=async path=>{let r;try{r=await fetch(site+path,{mode:'cors',credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(3500)});if(r.ok)return r.text()}catch{}r=await fetch(mirrored(path),{credentials:'same-origin'});if(!r.ok)throw Error('HSFM '+r.status);return r.text()};
const localAsset=path=>'/hsfm-source'+path;
const today=()=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
function dialogShare({title,link,file,text}){const openFallback=()=>{let dlg=document.createElement('dialog');dlg.className='ws-r08-share-box';dlg.setAttribute('aria-label',title);let heading=document.createElement('h3');heading.textContent=title;let copy=document.createElement('button');copy.type='button';copy.textContent='複製經文連結';copy.onclick=async()=>{try{await navigator.clipboard.writeText(link);copy.textContent='已複製'}catch{window.open(link,'_blank','noopener')}};let go=document.createElement('button');go.type='button';go.textContent='返回經文';go.onclick=()=>dlg.close();let down=document.createElement('a');down.textContent='下載今日經文長卷';let blobURL=file?URL.createObjectURL(file):null;if(blobURL){down.href=blobURL;down.download=file.name}let close=document.createElement('button');close.type='button';close.textContent='關閉';close.onclick=()=>dlg.close();dlg.append(heading,copy,go);if(blobURL)dlg.append(down);dlg.append(close);dlg.addEventListener('close',()=>{if(blobURL)URL.revokeObjectURL(blobURL);dlg.remove()},{once:true});document.body.append(dlg);dlg.showModal()};if(navigator.share){let data={title,text,url:link};if(file&&navigator.canShare?.({files:[file]}))data.files=[file];navigator.share(data).catch(e=>{if(e.name!=='AbortError')openFallback()})}else openFallback()}
window.HSShare={open:dialogShare};
try{
 const [homeRaw,broadcastRaw]=await Promise.all([read('/'),read('/editorial/broadcast-data.js')]);
 const parsed=new DOMParser().parseFromString(homeRaw,'text/html');
 const sourceOriginal=parsed.querySelector('#christmas-scroll>img')?.getAttribute('src');
 if(sourceOriginal&&(sourceOriginal.startsWith('data:image/')||validURL(sourceOriginal)))root.querySelector('img').src=sourceOriginal.startsWith('data:image/')?sourceOriginal:localAsset('/christmas-original.jpg');
 const match=broadcastRaw.trim().match(/^window\.HSFM_BROADCAST\s*=\s*([\s\S]+);$/);
 if(!match)throw Error('calendar authority not in expected format');
 const d=JSON.parse(match[1]);window.HSFM_BROADCAST=d;
 /* Exact source-derived timezone/event picker (public broadcast.js). */
const en=document.documentElement.lang==='en',prefix=en?'/en':'',dayMs=86400000,fmt=new Intl.DateTimeFormat('en-CA',{timeZone:d.calendar.timezone,year:'numeric',month:'2-digit',day:'2-digit'});function date(){const p=Object.fromEntries(fmt.formatToParts(new Date()).map(x=>[x.type,x.value]));return new Date(Date.UTC(+p.year,+p.month-1,+p.day))}function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(Date.UTC(y,Math.floor(n/31)-1,n%31+1))}function event(t){const m=t.getUTCMonth()+1,day=t.getUTCDate(),w=t.getUTCDay(),y=t.getUTCFullYear(),delta=Math.round((t-easter(y))/dayMs);let x=d.calendar.fixed.find(v=>v.month===m&&v.day===day)||d.calendar.relativeToEaster.find(v=>v.offset===delta)||d.calendar.nthWeekday.find(v=>v.month===m&&v.weekday===w&&Math.ceil(day/7)===v.n);if(x)return x;const c=new Date(Date.UTC(y,11,25)),start=new Date(c-dayMs*(c.getUTCDay()||7)-21*dayMs);if(t>=start&&t<c)return {theme:'advent',zh:'將臨期',en:'Advent'};return {theme:d.calendar.weekdayThemes[w],zh:'',en:''}}window.HSFM_DAY={today:()=>date().toISOString().slice(0,10),pick:(key,pinned)=>{const t=new Date(key+'T00:00:00Z');if(!Number.isFinite(+t))return null;const all=d.calendar.verses;if(pinned){const v=all.find(x=>x.id===pinned);if(v)return v}const ev=event(t),preferred=all.filter(v=>v.theme===ev.theme);if(t.getUTCMonth()===11&&t.getUTCDate()===25)return all.find(v=>v.id==='lk211');const pool=preferred.length?preferred:all;const week=Math.floor(t/dayMs/7);return pool[((week%pool.length)+pool.length)%pool.length]}};
 const originalToday=window.HSFM_DAY.today;
 window.HSFM_DAY.today=()=>cal.dataset.selectedDate||originalToday();
 // Banner is not a separately maintained catalogue. Read live published homepage edition sections.
 const editions=[...parsed.querySelectorAll('section[id^="edition-"]')].map(sec=>{
  const title=sec.querySelector('h2')?.textContent.trim(),link=validURL(sec.querySelector('a[href]')?.getAttribute('href'));
  const works=[...sec.querySelectorAll('img[src]')].map(im=>({src:validURL(im.getAttribute('src')),alt:im.getAttribute('alt')||title,href:validURL(im.closest('a[href]')?.getAttribute('href'))||link})).filter(w=>w.src&&w.href&&!/(dao|fu)\.png(?:\?|$)/.test(w.src));
  return {id:sec.id,title,link,works}
 }).filter(e=>e.title&&e.link&&e.works.length>0);
 if(editions.length){
 let ei=0,wi=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const works=banner.querySelector('.ws-r08-banner-works'),title=banner.querySelector('.ws-r08-banner-title'),link=banner.querySelector('.ws-r08-banner-link'),pb=banner.querySelector('[data-banner-pause]');
 function pauseLabel(){pb.textContent=paused?'繼續':'暫停';pb.setAttribute('aria-pressed',String(paused))}
 function showBanner(){const e=editions[ei];title.textContent=e.title;link.href=e.link;works.replaceChildren();const total=Math.min(3,e.works.length);works.dataset.count=String(total);for(let k=0;k<total;k++){const w=e.works[(wi+k)%e.works.length],a=document.createElement('a'),im=document.createElement('img');a.href=w.href;im.src=w.src;im.alt=w.alt||e.title;a.append(im);works.append(a)}banner.dataset.edition=e.id;banner.dataset.editionCount=String(editions.length);status.textContent=(ei+1)+' / '+editions.length+' · 聖靈FM 原站編輯特輯'}
 for(const button of banner.querySelectorAll('[data-banner-step]'))button.addEventListener('click',()=>{ei=(ei+Number(button.dataset.bannerStep)+editions.length)%editions.length;wi=0;showBanner()});
 pb.addEventListener('click',()=>{paused=!paused;pauseLabel()});pauseLabel();showBanner();
 setInterval(()=>{if(paused||document.hidden||banner.matches(':hover,:focus-within'))return;wi+=3;if(wi>=editions[ei].works.length){wi=0;ei=(ei+1)%editions.length}showBanner()},6000);}else status.textContent='特輯暫未更新，經文閱讀不受影響。';
 // Install official publishing fonts only for the immutable art renderer.
 const fontCSS=document.createElement('link');fontCSS.rel='stylesheet';fontCSS.href=site+'/editorial/fonts/zhuque-fangsong.css';
 const fontReady=new Promise(resolve=>{fontCSS.onload=resolve;fontCSS.onerror=resolve;setTimeout(resolve,5000)});
 document.head.append(fontCSS);
 const instr=document.createElement('style');instr.textContent='@font-face{font-family:"Instrument Serif";src:url("'+site+'/editorial/fonts/InstrumentSerif-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}';document.head.append(instr);await fontReady;
'use strict';
// Daily Scripture restoration: same calendar and approved S01 background; same share panel.
(()=>{
 const root=document.querySelector('#christmas-scroll'),calendar=window.HSFM_DAY,d=window.HSFM_BROADCAST?.calendar;
 if(!root||!calendar||!d)return;
 const en=document.documentElement.lang==='en',img=root.querySelector('img'),original=img.src,query=new URL(location.href).searchParams;
 const pinned=query.get('scripture'),requested=query.get('verse');
 const valid=k=>/^\d{4}-\d{2}-\d{2}$/.test(k||'')&&!Number.isNaN(Date.parse(k+'T00:00:00Z'))&&new Date(k+'T00:00:00Z').toISOString().slice(0,10)===k;
 let current=null,job=0,loading=false;const annual=new Map();
 img.removeAttribute('onclick');img.removeAttribute('role');img.removeAttribute('tabindex');img.style.cursor='pointer';
 const share=document.createElement('button');share.type='button';share.className='daily-scroll-share';share.dataset.dailyScrollShare='';
 share.setAttribute('aria-label',en?'Share today’s Scripture':'分享今日經文');share.setAttribute('aria-haspopup','dialog');
 share.title=en?'Share the Gospel: click the Cross to share.':'讓福音廣傳，請點十架分享';
 share.innerHTML='<span class="daily-scroll-sr">'+share.title+'</span>';
 root.append(share);
 const asset=new Image();asset.crossOrigin='anonymous';asset.src=localAsset('/editorial/daily-scroll-s01.webp');
 const ready=asset.decode().catch(()=>{});
 const captions={zh:'讓福音廣傳，請點十架分享',en:'Share the Gospel. Click the Cross to share.'};
 const formatDate=k=>k.replaceAll('-','.');
 function vertical(ctx,value,x,y,size,rows,columns){
   const chars=Array.from(value.replace(/\s+/g,''));
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=size+'px "Zhuque Fangsong","Noto Serif CJK TC",serif';
   chars.forEach((ch,i)=>{const col=Math.floor(i/rows),row=i%rows;ctx.fillText(ch,x-col*size*1.56,y+row*size*1.10)});
 }
 function lines(ctx,text,width){const out=[];let line='';for(const word of text.split(/\s+/)){const n=line?line+' '+word:word;if(line&&ctx.measureText(n).width>width){out.push(line);line=word}else line=n}if(line)out.push(line);return out}
 async function draw(day,v){
  const k=++job;loading=true;share.disabled=true;
  await ready;
  await Promise.race([Promise.allSettled([document.fonts.load('36px "Zhuque Fangsong"',v.zh+v.zhRef),document.fonts.load('27px "Instrument Serif"',v.en+v.enRef)]),new Promise(r=>setTimeout(r,4000))]);
  if(k!==job)return;
  const c=document.createElement('canvas');c.width=1800;c.height=540;const x=c.getContext('2d');
  x.fillStyle='#eee4cb';x.fillRect(0,0,1800,540);if(asset.complete&&asset.naturalWidth)x.drawImage(asset,0,0,1800,540);
  x.fillStyle='#40392c';
  const count=Array.from(v.zh.replace(/\s+/g,'')).length;
  let z=count<=30?42:count<=55?35:30,rows=Math.floor(340/(z*1.10)),cols=Math.ceil(count/rows);
  while(cols*z*1.56>380&&z>20){z-=2;rows=Math.floor(340/(z*1.10));cols=Math.ceil(count/rows)}
  const mid=850,right=mid+(cols-1)*z*1.56/2;
  vertical(x,v.zh,right,58,z,rows,cols);
  const refX=Math.max(560,right-cols*z*1.56-35),refz=22;
  x.fillStyle='#726650';vertical(x,v.zhRef.replace(/\s+/g,''),refX,104,refz,14,2);
  let size=30,ls=[];
  do{x.font=size+'px "Instrument Serif",Georgia,serif';ls=lines(x,v.en,475);if(ls.length*size*1.15<=244)break;size-=1}while(size>18);
  x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle='#40392c';
  let y=438-(ls.length-1)*size*1.15;for(const line of ls){x.fillText(line,70,y);y+=size*1.15}
  x.font='20px "Instrument Serif",Georgia,serif';x.fillStyle='#726650';x.fillText(v.enRef+' · KJV',70,485);
  x.font='19px "Instrument Serif",Georgia,serif';x.fillText(formatDate(day),70,54);
  // Retain the established subtle red cross as the share cue.
  x.fillStyle='#b77e69';x.beginPath();x.arc(612,435,33,0,Math.PI*2);x.fill();x.strokeStyle='#f7ecd4';x.lineWidth=4;x.beginPath();x.moveTo(612,416);x.lineTo(612,454);x.moveTo(598,431);x.lineTo(626,431);x.stroke();
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(k!==job)return;
  if(!blob){loading=false;share.disabled=false;return}
  const file=new File([blob],'Holy-Spirit-FM-'+day+'-'+v.id+'.png',{type:'image/png'});
  // Only the originally approved Christmas edition uses the original fixed artwork.
  if(day.slice(5)==='12-25'&&v.id==='lk211'){
   img.src=original;
   try{const r=await fetch(original);const b=await r.blob();if(k!==job)return;current={day,v,file:new File([b],'Holy-Spirit-FM-'+day+'-Christmas.jpg',{type:b.type}),png:null}}catch(e){current={day,v,file,png:blob}}
  }else{img.src=c.toDataURL('image/png');current={day,v,file,png:blob}}
  if(k!==job)return;img.alt=v.zh+' — '+v.zhRef+' / '+v.en+' — '+v.enRef;
  root.dataset.scriptureDate=day;root.dataset.scriptureId=v.id;root.dataset.scriptureSource=v.source==='central-r09'?'central-r09':'calendar-v1';root.dataset.scriptureReady='true';
  loading=false;share.disabled=false;
 }
 async function select(day,request){
  // Preserve already-shared seed-pool IDs and the approved Christmas image.
  if(cal.wsSelectedVerse?.day===day&&(!request||cal.wsSelectedVerse.verse.id===request))return cal.wsSelectedVerse.verse;
  if(request&&d.verses.some(v=>v.id===request))return calendar.pick(day,request);
  if(day.slice(5)==='12-25')return calendar.pick(day,'lk211');
  const year=Number(day.slice(0,4));
  if(year>=2024&&year<=2030){
   try{
    if(!annual.has(year)){annual.set(year,JSON.parse(await read('/editorial/daily-calendar-r09/'+year+'.json')))}
    const v=annual.get(year)?.days?.[day];
    if(v?.zh&&v?.en&&(!request||request===v.id))return v;
   }catch(e){console.warn('Annual calendar unavailable; use existing approved local calendar',e)}
  }
  return calendar.pick(day,request);
 }
 async function show(){
  if(loading)return;loading=true;
  try{
   const day=cal.wsSelectedVerse?.day||(valid(pinned)?pinned:calendar.today()),v=await select(day,day===pinned?requested:null);
   if(!v||(current?.day===day&&current?.v.id===v.id)){loading=false;return}
   await draw(day,v);
  }catch(e){loading=false;share.disabled=false;console.warn('Daily scroll render failed',e)}
 }
 function shareDaily(){
   if(!current||loading||!window.HSShare)return;
   const {day,v,file,png}=current,url=new URL(en?'/en/':'/','https://holy-spirit-fm.pages.dev');
   url.searchParams.set('scripture',day);url.searchParams.set('verse',v.id);url.hash='christmas-scroll';
   HSShare.open({title:(en?'Daily Scripture Scroll':'每日經文宋畫長卷')+' · '+day,link:url.href,file,png,text:v.zh+'\n'+v.zhRef+'\n'+v.en+'\n'+v.enRef+' (KJV)'+(v.reading?'\n今日經課 / Daily reading: '+v.reading:'')+'\n'+captions.zh+' / '+captions.en});
 }
 share.addEventListener('click',shareDaily);img.addEventListener('click',shareDaily);
 window.wsR08ScrollRefresh=show;show();if(!valid(pinned))setInterval(show,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)show()});

})();
 cal.addEventListener('hsfm:selection',()=>{setTimeout(()=>window.wsR08ScrollRefresh?.(),100)});new MutationObserver(()=>{setTimeout(()=>window.wsR08ScrollRefresh?.(),150)}).observe(cal,{attributes:true,attributeFilter:['data-selected-date','data-verse-id']});
 }catch(e){status.textContent='特輯暫未載入，經文仍可於本站閱讀。';let panel=document.createElement('div');panel.className='ws-r10-local-reading';panel.setAttribute('aria-live','polite');root.append(panel);const showPlain=()=>{panel.replaceChildren();const selected=cal.wsSelectedVerse;if(!selected){panel.textContent='正在載入每日經文…';return}const v=selected.verse;for(const [value,lang] of [[v.zh+' — '+v.zhRef,'zh-Hant'],[v.en+' — '+v.enRef+' · KJV','en']]){let p=document.createElement('p');p.lang=lang;p.textContent=value;panel.append(p)}};showPlain();cal.addEventListener('hsfm:selection',showPlain);console.warn('HSFM cafe adapter',e)}
})();
