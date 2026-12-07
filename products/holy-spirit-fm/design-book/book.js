'use strict';
const main=document.querySelector('main'),heart=document.querySelector('#heart'),pulse=document.querySelector('#pulse'),sections=[...document.querySelectorAll('.scene')],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let pending=false,visible=-2,visits=Array(sections.length).fill(0);
function bounds(el){const r=el.getBoundingClientRect(),m=main.getBoundingClientRect();return {x:r.left-m.left,y:r.top-m.top,w:r.width,h:r.height}}
function draw(){pending=false;const w=main.clientWidth,h=main.scrollHeight,small=innerWidth<=700;heart.setAttribute('viewBox','0 0 '+w+' '+h);const points=[];const add=(x,y)=>points.push([x,y]);let last=null;
if(main.dataset.bookState==='closed'){const v=bounds(document.querySelector('#thread .line-visual')),y=v.y+v.h*.775,x=v.x,span=v.w;const shape=[[0,0],[.15,0],[.23,-.018],[.29,.025],[.36,-.1],[.43,.067],[.51,-.016],[.60,0],[1,0]];for(const [t,k] of shape)add(x+span*t,y+k*v.w);pulse.setAttribute('d',points.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' '));return;}
const factors=[.49,.66,.70,.84,.87,.79,.80,.82,.82];
const strengths=[.27,.035,.13,.12,.07,.16,.09,.18,.05];
sections.forEach((s,i)=>{const v=bounds(s.querySelector('.visual')),b=bounds(s),a=visits[i]%2?1.08:1;
const left=v.x+v.w*.06,right=v.x+v.w*.94,span=right-left,port=i===2?bounds(document.querySelector('#landscape-port')):null,y=port?Math.min(v.y+v.h*.86,port.y+port.h+Math.max(16,v.h*.04)):v.y+v.h*factors[i],rev=s.classList.contains('reverse'),at=t=>rev?right-span*t:left+span*t;
const edge=rev?w*.975:w*.025,exit=rev?w*.025:w*.975;
if(last){add(last.edge,b.y+10);add(edge,b.y+10)}else add(edge,y);
add(edge,y);add(at(0),y);
const amp=i===2?Math.min(11,Math.max(3,(y-(port.y+port.h))*.45)):Math.min(v.h,650)*strengths[i]*a;
for(const [t,k] of [[.18,0],[.27,-.16],[.34,.2],[.42,-1],[.49,.65],[.57,-.2],[.68,0]])add(at(t),y+amp*k);
add(at(1),y);const boundary=b.y+b.h-14;
if(small||s.classList.contains('scene-wide')){add(exit,y);add(exit,boundary)}else{add(at(1),boundary);add(exit,boundary)}last={edge:exit};});
if(last)add(last.edge,h);pulse.setAttribute('d',points.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' '));}
function requestDraw(){if(!pending){pending=true;requestAnimationFrame(draw)}}new ResizeObserver(requestDraw).observe(main);document.fonts.ready.then(requestDraw);addEventListener('resize',requestDraw);
function onScroll(){if(main.dataset.bookState==='closed'){document.querySelector('#current').textContent='封面';return;}const center=innerHeight*.5;let i=sections.findIndex(s=>{const r=s.getBoundingClientRect();return r.top<=center&&r.bottom>center});if(i!==visible){visible=i;if(i>=0)visits[i]++;document.querySelector('#current').textContent=i<0?'封面':sections[i].dataset.folio+' / IX';requestDraw()}}
addEventListener('scroll',()=>{onScroll();if(main.dataset.bookState==='open')requestDraw()},{passive:true});
const toggle=document.querySelector('.index-toggle'),index=document.querySelector('#index');function closeIndex(){index.hidden=true;toggle.setAttribute('aria-expanded','false')}toggle.onclick=()=>{index.hidden=!index.hidden;toggle.setAttribute('aria-expanded',String(!index.hidden))};index.addEventListener('click',e=>{if(e.target.closest('a'))closeIndex()});addEventListener('keydown',e=>{if(e.key==='Escape')closeIndex()});
const fan=document.querySelector('#fan-turn'),image=document.querySelector('#fan-image'),side=document.querySelector('#fan-side');let reverse=false,turning=false;fan.onclick=()=>{if(turning)return;turning=true;reverse=!reverse;const swap=()=>{image.src=reverse?'fan-reverse.svg':'fan-front.svg';image.alt=reverse?'福音團扇背面':'工筆福音團扇正面';side.textContent=reverse?'背面 · 聖言':'正面 · 工筆';fan.setAttribute('aria-pressed',String(reverse));fan.setAttribute('aria-label',reverse?'翻看團扇正面':'翻看團扇背面');image.classList.remove('turning');turning=false;};if(reduced)swap();else{image.classList.add('turning');setTimeout(swap,180)}};
function setBook(open,target){
const apply=()=>{main.dataset.bookState=open?'open':'closed';document.body.classList.toggle('book-closed',!open);document.querySelectorAll('.cover-aperture,.cover-enter').forEach(e=>e.setAttribute('aria-expanded',String(open)));visible=-2;document.querySelector('#thread .line-visual').addEventListener('transitionend',requestDraw);draw();onScroll();if(target&&open){document.querySelector(target)?.scrollIntoView({block:'start',behavior:'instant'})}else window.scrollTo({top:0,behavior:'instant'});};
if(!reduced&&document.startViewTransition){document.startViewTransition(apply)}else apply();
}
document.querySelectorAll('.cover-aperture,.cover-enter').forEach(e=>e.addEventListener('click',()=>setBook(true)));
document.addEventListener('click',e=>{const close=e.target.closest('[data-close-book]');if(close){e.preventDefault();closeIndex();setBook(false);return;}const link=e.target.closest('#index a[href^="#"]');if(link&&main.dataset.bookState==='closed'){e.preventDefault();closeIndex();setBook(true,link.getAttribute('href'));}});

// R18: original painting crops, individually curated. No simulated or placeholder artwork.
const landscapeScenes=[[1,"天地有頌","古松橫枝",0.21,1.03,0.47],[1,"天地有頌","松根與臨水山石",0.77,1.04,0.45],[2,"晨光初照","木橋與行人",0.65,1.12,0.51],[2,"晨光初照","晨霧遠山",0.49,1,0.5],[3,"松竹有節","疏竹與白描",0.65,1.05,0.55],[4,"恩澤滿庭","重彩林木",0.49,1.04,0.57],[4,"恩澤滿庭","青綠溪岸",0.73,1.04,0.53],[5,"向光而行","山間瀑布",0.51,1.04,0.55],[5,"向光而行","溪流與遠山",0.69,1,0.5],[6,"清心仰望","松枝與山谷",0.53,1.04,0.56],[7,"同心成蔭","雙鉤林木與溪水",0.57,1,0.5],[8,"四時清和","紅蜻蜓",0.53,1.16,0.51],[8,"四時清和","孤舟",0.76,1.28,0.67],[8,"四時清和","濕墨雲煙",0.2,1,0.5],[9,"古道新聲","林下之貓",0.8,1.18,0.58],[9,"古道新聲","幽靜遠山",0.48,1,0.5],[10,"聖靈九果","山居小屋與遠山",0.345,1.48,0.77],[10,"聖靈九果","右岸果木與九果豐盛",0.52,1.35,0.72],[10,"聖靈九果","林下野果與葡萄藤",0.79,1.48,0.72]];
const port=document.querySelector('#landscape-port'),windowScene=document.querySelector('#window');
const layers=[...port.querySelectorAll('.landscape-view')],pauseButton=document.querySelector('#landscape-pause');
const number=document.querySelector('#landscape-number'),name=document.querySelector('#landscape-name');
let sceneIndex=0,front=0,paused=reduced,hovered=false,inView=false,changing=false,sceneTimer=0;
function sourceFor(n){if(n===5)return '../images/cover-05.png';return n===10?'../images/cover-10.png':'../images/cover-'+String(n).padStart(2,'0')+'.webp'}
function placeLandscape(img,s){
 const [n,title,motif,fy,z,fx]=s;
 const ratio=img.naturalWidth&&img.naturalHeight?img.naturalHeight/img.naturalWidth:3;
 const height=ratio*z;
 const x=Math.max(1-z,Math.min(0,.5-fx*z));
 const y=Math.max(1-height,Math.min(0,.5-fy*height));
 img.style.setProperty('--zoom',String(z));img.style.setProperty('--left',(x*100)+'%');img.style.setProperty('--top',(y*100)+'%');
}
function updateCaption(){const s=landscapeScenes[sceneIndex];number.textContent=String(s[0]).padStart(2,'0')+' / 10';name.textContent=s[1]+' · '+s[2];port.dataset.cover=String(s[0]);port.dataset.motif=s[2];}
function updatePause(){pauseButton.textContent=paused?'續':'停';pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.setAttribute('aria-label',paused?'繼續借景輪換':'暫停借景輪換')}
function scheduleScene(){clearTimeout(sceneTimer);if(!paused&&!hovered&&inView&&!document.hidden&&main.dataset.bookState==='open')sceneTimer=setTimeout(()=>showLandscape(sceneIndex+1),10000)}
async function showLandscape(i,manual=false){if(changing)return;changing=true;clearTimeout(sceneTimer);const target=(i+landscapeScenes.length)%landscapeScenes.length,s=landscapeScenes[target],incoming=layers[1-front],outgoing=layers[front];
 try{incoming.src=sourceFor(s[0]);await Promise.race([incoming.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('image timeout')),6000))]);placeLandscape(incoming,s);
 incoming.alt='第'+s[0]+'冊《'+s[1]+'》：'+s[2];incoming.removeAttribute('aria-hidden');outgoing.setAttribute('aria-hidden','true');outgoing.alt='';incoming.classList.add('is-current');outgoing.classList.remove('is-current');front=1-front;sceneIndex=target;updateCaption();
 if(!reduced&&!manual)await new Promise(r=>setTimeout(r,1500));
 }catch(e){console.warn('Landscape unavailable:',s[0],s[2])}
 finally{changing=false;scheduleScene()}
}
function initialLandscape(){placeLandscape(layers[0],landscapeScenes[0]);updateCaption();updatePause()}
if(layers[0].complete)initialLandscape();else layers[0].addEventListener('load',initialLandscape,{once:true});
document.querySelector('#landscape-next').onclick=()=>showLandscape(sceneIndex+1,true);
document.querySelector('#landscape-prev').onclick=()=>showLandscape(sceneIndex-1,true);
pauseButton.onclick=()=>{paused=!paused;updatePause();scheduleScene()};
port.addEventListener('pointerenter',()=>{hovered=true;scheduleScene()});
port.addEventListener('pointerleave',()=>{hovered=false;scheduleScene()});
document.addEventListener('visibilitychange',scheduleScene);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;scheduleScene()},{threshold:.35}).observe(port);

if(location.hash&&location.hash!=='#cover'&&document.querySelector(location.hash)?.classList.contains('scene'))setBook(true,location.hash);
draw();onScroll();