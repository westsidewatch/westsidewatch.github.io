'use strict';
const main=document.querySelector('main'),heart=document.querySelector('#heart'),pulse=document.querySelector('#pulse'),sections=[...document.querySelectorAll('.scene')],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let pending=false,visible=-2,visits=Array(sections.length).fill(0);
function bounds(el){const r=el.getBoundingClientRect(),m=main.getBoundingClientRect();return {x:r.left-m.left,y:r.top-m.top,w:r.width,h:r.height}}
function draw(){pending=false;const w=main.clientWidth,h=main.scrollHeight,small=innerWidth<=700;heart.setAttribute('viewBox','0 0 '+w+' '+h);const points=[];const add=(x,y)=>points.push([x,y]);let last=null;
if(main.dataset.bookState==='closed'){const v=bounds(document.querySelector('#thread .line-visual')),y=v.y+v.h*.775,x=v.x,span=v.w;const shape=[[0,0],[.15,0],[.23,-.018],[.29,.025],[.36,-.1],[.43,.067],[.51,-.016],[.60,0],[1,0]];for(const [t,k] of shape)add(x+span*t,y+k*v.w);pulse.setAttribute('d',points.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' '));return;}
const factors=[.49,.66,.70,.84,.87,.79,.80,.82,.82];
const strengths=[.27,.035,.13,.12,.07,.16,.09,.18,.05];
sections.forEach((s,i)=>{const v=bounds(s.querySelector('.visual')),b=bounds(s),a=visits[i]%2?1.08:1;
const left=v.x+v.w*.06,right=v.x+v.w*.94,span=right-left,y=v.y+v.h*factors[i],rev=s.classList.contains('reverse'),at=t=>rev?right-span*t:left+span*t;
const edge=rev?w*.975:w*.025,exit=rev?w*.025:w*.975;
if(last){add(last.edge,b.y+10);add(edge,b.y+10)}else add(edge,y);
add(edge,y);add(at(0),y);
const amp=Math.min(v.h,650)*strengths[i]*a;
for(const [t,k] of [[.18,0],[.27,-.16],[.34,.2],[.42,-1],[.49,.65],[.57,-.2],[.68,0]])add(at(t),y+amp*k);
add(at(1),y);const boundary=b.y+b.h-14;
if(small||s.classList.contains('scene-wide')){add(exit,y);add(exit,boundary)}else{add(at(1),boundary);add(exit,boundary)}last={edge:exit};});
if(last)add(last.edge,h);pulse.setAttribute('d',points.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' '));}
function requestDraw(){if(!pending){pending=true;requestAnimationFrame(draw)}}new ResizeObserver(requestDraw).observe(main);document.fonts.ready.then(requestDraw);addEventListener('resize',requestDraw);
function onScroll(){if(main.dataset.bookState==='closed'){document.querySelector('#current').textContent='封面';return;}const center=innerHeight*.5;let i=sections.findIndex(s=>{const r=s.getBoundingClientRect();return r.top<=center&&r.bottom>center});if(i!==visible){visible=i;if(i>=0)visits[i]++;document.querySelector('#current').textContent=i<0?'封面':sections[i].dataset.folio+' / IX';requestDraw()}if(!reduced){const win=document.querySelector('#window'),rect=win.getBoundingClientRect();win.style.setProperty('--wind',Math.max(-24,Math.min(24,-rect.top*.035))+'px')}}
addEventListener('scroll',()=>{onScroll();if(main.dataset.bookState==='open')requestDraw()},{passive:true});
const toggle=document.querySelector('.index-toggle'),index=document.querySelector('#index');function closeIndex(){index.hidden=true;toggle.setAttribute('aria-expanded','false')}toggle.onclick=()=>{index.hidden=!index.hidden;toggle.setAttribute('aria-expanded',String(!index.hidden))};index.addEventListener('click',e=>{if(e.target.closest('a'))closeIndex()});addEventListener('keydown',e=>{if(e.key==='Escape')closeIndex()});
const fan=document.querySelector('#fan-turn'),image=document.querySelector('#fan-image'),side=document.querySelector('#fan-side');let reverse=false,turning=false;fan.onclick=()=>{if(turning)return;turning=true;reverse=!reverse;const swap=()=>{image.src=reverse?'fan-reverse.svg':'fan-front.svg';image.alt=reverse?'福音團扇背面':'工筆福音團扇正面';side.textContent=reverse?'背面 · 聖言':'正面 · 工筆';fan.setAttribute('aria-pressed',String(reverse));fan.setAttribute('aria-label',reverse?'翻看團扇正面':'翻看團扇背面');image.classList.remove('turning');turning=false;};if(reduced)swap();else{image.classList.add('turning');setTimeout(swap,180)}};
function setBook(open,target){
const apply=()=>{main.dataset.bookState=open?'open':'closed';document.body.classList.toggle('book-closed',!open);document.querySelectorAll('.cover-aperture,.cover-enter').forEach(e=>e.setAttribute('aria-expanded',String(open)));visible=-2;document.querySelector('#thread .line-visual').addEventListener('transitionend',requestDraw);draw();onScroll();if(target&&open){document.querySelector(target)?.scrollIntoView({block:'start',behavior:'instant'})}else window.scrollTo({top:0,behavior:'instant'});};
if(!reduced&&document.startViewTransition){document.startViewTransition(apply)}else apply();
}
document.querySelectorAll('.cover-aperture,.cover-enter').forEach(e=>e.addEventListener('click',()=>setBook(true)));
document.addEventListener('click',e=>{const close=e.target.closest('[data-close-book]');if(close){e.preventDefault();closeIndex();setBook(false);return;}const link=e.target.closest('#index a[href^="#"]');if(link&&main.dataset.bookState==='closed'){e.preventDefault();closeIndex();setBook(true,link.getAttribute('href'));}});
if(location.hash&&location.hash!=='#cover'&&document.querySelector(location.hash)?.classList.contains('scene'))setBook(true,location.hash);
draw();onScroll();