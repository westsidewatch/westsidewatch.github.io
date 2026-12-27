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
 const asset=new Image();asset.src='/editorial/daily-scroll-s01.webp';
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
  await Promise.allSettled([document.fonts.load('36px "Zhuque Fangsong"',v.zh+v.zhRef),document.fonts.load('27px "Instrument Serif"',v.en+v.enRef)]);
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
  if(request&&d.verses.some(v=>v.id===request))return calendar.pick(day,request);
  if(day.slice(5)==='12-25')return calendar.pick(day,'lk211');
  const year=Number(day.slice(0,4));
  if(year>=2024&&year<=2030){
   try{
    if(!annual.has(year)){const r=await fetch('/editorial/daily-calendar-r09/'+year+'.json');if(!r.ok)throw Error('calendar unavailable');annual.set(year,await r.json())}
    const v=annual.get(year)?.days?.[day];
    if(v?.zh&&v?.en&&(!request||request===v.id))return v;
   }catch(e){console.warn('Annual calendar unavailable; use existing approved local calendar',e)}
  }
  return calendar.pick(day,request);
 }
 async function show(){
  if(loading)return;loading=true;
  try{
   const day=valid(pinned)?pinned:calendar.today(),v=await select(day,valid(pinned)?requested:null);
   if(!v||(current?.day===day&&current?.v.id===v.id)){loading=false;return}
   await draw(day,v);
  }catch(e){loading=false;share.disabled=false;console.warn('Daily scroll render failed',e)}
 }
 function shareDaily(){
   if(!current||loading||!window.HSShare)return;
   const {day,v,file,png}=current,url=new URL(en?'/en/':'/',location.origin);
   url.searchParams.set('scripture',day);url.searchParams.set('verse',v.id);url.hash='christmas-scroll';
   HSShare.open({title:(en?'Daily Scripture Scroll':'每日經文宋畫長卷')+' · '+day,link:url.href,file,png,text:v.zh+'\n'+v.zhRef+'\n'+v.en+'\n'+v.enRef+' (KJV)'+(v.reading?'\n今日經課 / Daily reading: '+v.reading:'')+'\n'+captions.zh+' / '+captions.en});
 }
 share.addEventListener('click',shareDaily);img.addEventListener('click',shareDaily);
 show();if(!valid(pinned))setInterval(show,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)show()});
 // Connect the original decorative crosses without redrawing their SVGs.
 for(const svg of document.querySelectorAll('.hero-title .faith-cross--prologue,.faith-cross--vessel,.faith-cross--colophon')){
  const button=document.createElement('button');button.type='button';button.className='lingxi-cross-share';button.dataset.lingxiCrossShare='';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-label',en?'Share Lingxi Shanjian':'分享靈溪山澗');button.title=en?'Share Lingxi Shanjian':'讓福音廣傳，請點十架分享';
  svg.replaceWith(button);svg.setAttribute('aria-hidden','true');svg.removeAttribute('aria-label');button.append(svg);
  button.addEventListener('click',()=>window.HSShare?.open({title:'靈溪山澗 · Lingxi Shanjian',link:new URL((en?'/en/':'/')+'#scroll',location.origin).href,src:new URL('/images/scroll.webp',location.origin).href,text:'靈溪山澗 · 聖靈FM\n十冊 · 一卷 · 一百三十二葉\n讓福音廣傳，請點十架分享。\nLingxi Shanjian · Holy Spirit FM\nShare the Gospel. Click the Cross to share.'}));
 }
})();
