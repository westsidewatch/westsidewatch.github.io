(()=>{'use strict';
const gallery=document.querySelector('.ws-editorial-gallery');if(!gallery)return;
// Original Merci direction, left top-to-bottom and right bottom-to-top.
const spread=document.querySelector('.ws-home-church-reading');
if(spread&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let pending=false;
 const paint=()=>{pending=false;const r=spread.getBoundingClientRect(),h=innerHeight;
  const p=Math.max(0,Math.min(1,(h-r.top)/(h*.56)));
  spread.dataset.merciActive='true';spread.style.setProperty('--merci-remaining',((1-p)*100).toFixed(3)+'%');
 };
 const queue=()=>{if(!pending){pending=true;requestAnimationFrame(paint)}};
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});paint();
}
const cards=[...gallery.querySelectorAll('.ws-gallery-work')],reduced=matchMedia('(prefers-reduced-motion: reduce)');let busy=false;
if('IntersectionObserver' in window){new IntersectionObserver(([entry])=>{gallery.dataset.currentVisible=String(entry.isIntersecting)},{threshold:.08}).observe(gallery)}else gallery.dataset.currentVisible='true';
for(const card of cards){
 const img=card.querySelector('img');
 const fallback=()=>{if(!img.dataset.localAlternative||img.dataset.usedAlternative)return;img.dataset.usedAlternative='true';img.src=img.dataset.localAlternative;img.alt='以馬忤斯 · 原版交織刻線';card.querySelector('.ws-gallery-caption').textContent='本章研讀 · 交織刻線';card.setAttribute('aria-label','以馬忤斯：本章研讀')};
 img.addEventListener('error',fallback);if(img.complete&&!img.naturalWidth)fallback();
 card.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||reduced.matches||typeof card.animate!=='function')return;
  e.preventDefault();if(busy)return;busy=true;
  const square=card.querySelector('.ws-gallery-square'),r=square.getBoundingClientRect(),mobile=innerWidth<=900,idx=cards.indexOf(card),opposite=mobile?cards.filter((_,i)=>Math.floor(i/2)===((Math.floor(idx/2)+2)%4)):cards.filter((_,i)=>(i%4<2)!==(idx%4<2)),bounds=opposite.map(c=>c.querySelector('.ws-gallery-square').getBoundingClientRect()),minX=Math.min(...bounds.map(b=>b.left)),maxX=Math.max(...bounds.map(b=>b.right)),minY=Math.min(...bounds.map(b=>b.top)),maxY=Math.max(...bounds.map(b=>b.bottom)),edge=Math.min(maxX-minX,innerWidth*.84,innerHeight*.8),tx=Math.max(0,Math.min(innerWidth-edge,(minX+maxX-edge)/2)),ty=Math.max(0,Math.min(innerHeight-edge,(minY+maxY-edge)/2));
  const flight=img.cloneNode();flight.className='ws-gallery-flight';flight.removeAttribute('loading');flight.setAttribute('aria-hidden','true');
  Object.assign(flight.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',objectFit:getComputedStyle(img).objectFit,background:getComputedStyle(square).backgroundColor});document.body.append(flight);
  const anim=flight.animate([{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'},{left:tx+'px',top:ty+'px',width:edge+'px',height:edge+'px'}],{duration:680,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'});
  // Reuse the original grid-to-preview principle: neighbouring windows contract
  // toward the selected artwork. No hover preview and no extra click.
  opposite.forEach(c=>{const q=c.getBoundingClientRect();c.animate([{transform:'none',opacity:1},{transform:'translate('+(tx-q.left)+'px,'+(ty-q.top)+'px) scale('+(edge/q.width)+','+(edge/q.height)+')',opacity:0}],{duration:680,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'})});
  gallery.dataset.galleryMotion='entering';anim.finished.catch(()=>{}).then(()=>location.assign(card.href));
  setTimeout(()=>location.assign(card.href),950);
 });
}
addEventListener('pageshow',()=>{busy=false;gallery.dataset.galleryMotion='idle';document.querySelectorAll('.ws-gallery-flight').forEach(e=>e.remove());cards.forEach(c=>c.getAnimations().forEach(a=>a.cancel()))});
})();

/* Independent invitation-only clock; same original GLB renderer, no scroll coupling. */
(()=>{'use strict';const frame=document.querySelector('.ws-church-loop-model');if(!frame)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');let visible=false,ready=false,raf=0,last=0,elapsed=0;const duration=12000,hold=2200,reset=2400,period=duration+hold+reset;const send=value=>{frame.dataset.buildProgress=value.toFixed(4);frame.contentWindow?.postMessage({type:'P2_CHURCH_BUILD_PROGRESS',progress:value},location.origin)};function tick(now){raf=0;if(!visible||document.hidden||!ready)return;if(reduced.matches){send(1);return}if(last)elapsed=(elapsed+Math.min(100,now-last))%period;last=now;const v=elapsed<duration?elapsed/duration:elapsed<duration+hold?1:1-(elapsed-duration-hold)/reset;send(v);raf=requestAnimationFrame(tick)}function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(visible&&!document.hidden&&ready)raf=requestAnimationFrame(tick)}addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.type!=='P2_CHURCH_GEOMETRY_READY')return;ready=true;frame.dataset.geometryReady='true';sync()});frame.addEventListener('load',()=>{ready=false;last=0});new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&frame.dataset.src){frame.src=frame.dataset.src;delete frame.dataset.src}sync()},{threshold:.1}).observe(frame);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync)})();
