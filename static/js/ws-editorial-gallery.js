(()=>{'use strict';
const reading=document.querySelector('.ws-home-church-reading iframe'),gallery=document.querySelector('.ws-editorial-gallery');if(!gallery)return;
addEventListener('message',e=>{if(!reading||e.origin!==location.origin||e.source!==reading.contentWindow)return;const d=e.data||{};if(d.type==='ws-church-reading-height'&&Number.isFinite(d.height)&&d.height>100&&d.height<50000){reading.style.height=Math.ceil(d.height)+'px';reading.dataset.readingReady='true'}if(d.type==='ws-church-reading-anchor'&&Number.isFinite(d.offset)){scrollTo({top:reading.getBoundingClientRect().top+scrollY+d.offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}});
const cards=[...gallery.querySelectorAll('.ws-gallery-work')],reduced=matchMedia('(prefers-reduced-motion: reduce)');let busy=false;
for(const card of cards){
 const img=card.querySelector('img');
 const fallback=()=>{if(!img.dataset.localAlternative||img.dataset.usedAlternative)return;img.dataset.usedAlternative='true';img.src=img.dataset.localAlternative;img.alt='以馬忤斯 · 原版交織刻線';card.querySelector('.ws-gallery-caption').textContent='本章研讀 · 交織刻線';card.setAttribute('aria-label','以馬忤斯：本章研讀')};
 img.addEventListener('error',fallback);if(img.complete&&!img.naturalWidth)fallback();
 card.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||reduced.matches||typeof card.animate!=='function')return;
  e.preventDefault();if(busy)return;busy=true;
  const square=card.querySelector('.ws-gallery-square'),r=square.getBoundingClientRect(),edge=Math.min(innerWidth*.72,innerHeight*.82),tx=(innerWidth-edge)/2,ty=(innerHeight-edge)/2;
  const flight=img.cloneNode();flight.className='ws-gallery-flight';flight.removeAttribute('loading');flight.setAttribute('aria-hidden','true');
  Object.assign(flight.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',objectFit:getComputedStyle(img).objectFit,background:getComputedStyle(square).backgroundColor});document.body.append(flight);
  const anim=flight.animate([{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'},{left:tx+'px',top:ty+'px',width:edge+'px',height:edge+'px'}],{duration:480,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'});
  // Reuse the original grid-to-preview principle: neighbouring windows contract
  // toward the selected artwork. No hover preview and no extra click.
  cards.forEach(c=>{const q=c.getBoundingClientRect();c.animate([{transform:'none',opacity:1},{transform:'translate('+((tx+edge/2-q.left-q.width/2)*.14)+'px,'+((ty+edge/2-q.top-q.height/2)*.14)+'px) scale(.91)',opacity:c===card?0:.35}],{duration:420,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'})});
  gallery.dataset.galleryMotion='entering';anim.finished.catch(()=>{}).then(()=>location.assign(card.href));
  setTimeout(()=>location.assign(card.href),750);
 });
}
addEventListener('pageshow',()=>{busy=false;gallery.dataset.galleryMotion='idle';document.querySelectorAll('.ws-gallery-flight').forEach(e=>e.remove());cards.forEach(c=>c.getAnimations().forEach(a=>a.cancel()))});
})();
