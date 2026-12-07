'use strict';
const main=document.querySelector('main'),heart=document.querySelector('#heart'),pulse=document.querySelector('#pulse'),sections=[...document.querySelectorAll('.scene')],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let pending=false,visible=-2,visits=[0,0,0,0];
function bounds(el){const r=el.getBoundingClientRect(),m=main.getBoundingClientRect();return {x:r.left-m.left,y:r.top-m.top,w:r.width,h:r.height}}
function draw(){pending=false;const w=main.clientWidth,h=main.scrollHeight,small=innerWidth<=700;heart.setAttribute('viewBox','0 0 '+w+' '+h);const points=[];const add=(x,y)=>points.push([x,y]);let last=null;
const cover=bounds(document.querySelector('#cover')), cy=cover.y+cover.h*.73;const scale=Math.min(cover.h,640);add(w*.025,cy);add(w*.14,cy);add(w*.19,cy-scale*.012);add(w*.22,cy+scale*.016);add(w*.25,cy-scale*.059);add(w*.28,cy+scale*.043);add(w*.31,cy-scale*.009);add(w*.36,cy);add(w*.975,cy);last={edge:w*.975};
sections.forEach((s,i)=>{const v=bounds(s.querySelector('.visual')),b=bounds(s),a=visits[i]%2?1.12:1;
const left=v.x+v.w*.06,right=v.x+v.w*.94,span=right-left;
const y=v.y+v.h*(i===0?.49:i===1?.72:i===2?.80:.82);
const f=i%2===1;const at=t=>f?right-span*t:left+span*t;const edge=f?w*.975:w*.025;
if(last){add(last.edge,b.y+12);add(edge,b.y+12);}else add(edge,y);
add(edge,y);add(at(0),y);
const shapes=[[[.18,0],[.25,-.025],[.32,.037],[.40,-.14],[.47,.12],[.56,-.036],[.66,0]],[[.15,0],[.24,-.016],[.33,.025],[.44,-.087],[.51,.073],[.62,-.026],[.72,0]],[[.12,0],[.21,-.02],[.30,.02],[.39,-.065],[.46,.051],[.57,-.018],[.67,0]],[[.20,0],[.28,-.018],[.35,.027],[.46,-.066],[.54,.048],[.65,-.014],[.78,0]]];
const amp=Math.min(v.h,small?520:700);for(const [t,k] of shapes[i])add(at(t),y+k*amp*a);add(at(1),y);
const exit=f?w*.025:w*.975;
// Route through the top/bottom margins, never through the editorial columns.
const boundary=b.y+b.h-15;if(small){add(exit,y);add(exit,boundary);}else{add(at(1),boundary);add(exit,boundary);}last={edge:exit};});
if(last)add(last.edge,h);pulse.setAttribute('d',points.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' '));}
function requestDraw(){if(!pending){pending=true;requestAnimationFrame(draw)}}new ResizeObserver(requestDraw).observe(main);document.fonts.ready.then(requestDraw);addEventListener('resize',requestDraw);
function onScroll(){const center=innerHeight*.5;let i=sections.findIndex(s=>{const r=s.getBoundingClientRect();return r.top<=center&&r.bottom>center});if(i!==visible){visible=i;if(i>=0)visits[i]++;document.querySelector('#current').textContent=i<0?'封面':sections[i].dataset.folio+' / IX';requestDraw()}if(!reduced){const rect=sections[1].getBoundingClientRect();sections[1].style.setProperty('--wind',Math.max(-24,Math.min(24,-rect.top*.035))+'px')}}
addEventListener('scroll',onScroll,{passive:true});
const toggle=document.querySelector('.index-toggle'),index=document.querySelector('#index');function closeIndex(){index.hidden=true;toggle.setAttribute('aria-expanded','false')}toggle.onclick=()=>{index.hidden=!index.hidden;toggle.setAttribute('aria-expanded',String(!index.hidden))};index.addEventListener('click',e=>{if(e.target.closest('a'))closeIndex()});addEventListener('keydown',e=>{if(e.key==='Escape')closeIndex()});
const fan=document.querySelector('#fan-turn'),image=document.querySelector('#fan-image'),side=document.querySelector('#fan-side');let reverse=false,turning=false;fan.onclick=()=>{if(turning)return;turning=true;reverse=!reverse;const swap=()=>{image.src=reverse?'fan-reverse.svg':'fan-front.svg';image.alt=reverse?'福音團扇背面':'工筆福音團扇正面';side.textContent=reverse?'背面 · 聖言':'正面 · 工筆';fan.setAttribute('aria-pressed',String(reverse));fan.setAttribute('aria-label',reverse?'翻看團扇正面':'翻看團扇背面');image.classList.remove('turning');turning=false;};if(reduced)swap();else{image.classList.add('turning');setTimeout(swap,180)}};
draw();onScroll();