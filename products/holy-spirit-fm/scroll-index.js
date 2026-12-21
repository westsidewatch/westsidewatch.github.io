'use strict';
(()=>{
  const mast=document.querySelector('.scroll-mast');
  if(!mast)return;
  const links=[...mast.querySelectorAll('.index-leaf')];
  const sections=links.map(a=>document.getElementById(a.dataset.chapter));
  sections[0]=document.querySelector('.hero');
  let activeSurface=null;
  let raf=0,current='',request=0;
  const syncHeight=()=>{document.documentElement.style.setProperty('--index-height',mast.offsetHeight+'px');schedule()};
  function sync(){
    raf=0;let n=0;
    const threshold=mast.offsetHeight+Math.min(120,innerHeight*.17);
    for(let i=1;i<sections.length;i++){if(sections[i]&&sections[i].getBoundingClientRect().top<=threshold)n=i;}
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)n=sections.length-1;
    const id=links[n].dataset.chapter;
    // Material is independent of chapter numbering: each visible exhibition owns its surface.
    const probe=mast.getBoundingClientRect().bottom+2;
    const surfaces=[...document.querySelectorAll('.hsfm-frontispiece,section[id^="edition-"],#editorial-entry .editorial-feature,#editorial-entry .feature-directory,#festive .editorial-order,.hero,#volumes,#art,#leaves,#forms,#editions,footer')];
    const surface=surfaces.find(el=>{const r=el.getBoundingClientRect();return r.top<=probe&&r.bottom>probe});
    const surfaceId=surface&&(surface.id||surface.dataset.editorialUnit||surface.className.split(' ')[0]||surface.tagName);
    if(surface && activeSurface!==surface){
      activeSurface=surface;
      const cs=getComputedStyle(surface);
      mast.dataset.surface=surfaceId;
      for(const property of ['backgroundColor','backgroundImage','backgroundSize','backgroundRepeat','backgroundPosition','backgroundBlendMode','backgroundAttachment'])mast.style[property]=cs[property];
      const dark=surface.matches('.feature-red,.editorial-order,#leaves');
      const ink=dark?'#f3eee3':(cs.getPropertyValue('--ink').trim()||cs.color);
      const red=dark?'#e6b3a0':(cs.getPropertyValue('--red').trim()||'#903d32');
      mast.style.setProperty('--paper',cs.backgroundColor);
      mast.style.setProperty('--ink',ink);mast.style.setProperty('--red',red);
      mast.style.setProperty('--muted',ink);mast.style.setProperty('--line',dark?'#c5a899':'#a99b80');
      mast.style.color=ink;
    }
    if(id===current)return;
    current=id;mast.dataset.chapter=id;
    mast.style.setProperty('--thread-progress',String(n/(links.length-1)*100)+'%');
    const glyph=mast.querySelector('.folio-character');
    if(glyph)glyph.textContent=({top:'卷',festive:'星',volumes:'讀',art:'畫',leaves:'葉',forms:'器',editions:'藏'})[id];
    links.forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(sync)}
  const bounded=(promise,ms)=>{let timer;return Promise.race([Promise.resolve(promise),new Promise(resolve=>{timer=setTimeout(resolve,ms)})]).finally(()=>clearTimeout(timer))};
  function cancel(){request++}
  async function navigate(id,updateHash){
    const target=document.getElementById(id);
    if(!target)return;
    const token=++request;
    // Later chapters depend on the height of the asynchronous flower-and-bird gallery.
    if(['festive','forms','editions'].includes(id)){
      await bounded(window.HSGalleryReady,3500);
      if(document.fonts)await bounded(document.fonts.ready,2500);
    }
    if(token!==request)return;
    syncHeight();
    if(updateHash&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
    const top=()=>Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+target.getBoundingClientRect().top-(mast.offsetHeight+14)));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:top(),behavior:reduced?'instant':'smooth'});
    // Layout can still settle during smooth scrolling; correct real geometry once.
    setTimeout(()=>{
      if(token!==request)return;
      const y=top();
      if(Math.abs(scrollY-y)>6)window.scrollTo({top:y,behavior:'instant'});
      schedule();
    },reduced?80:1400);
  }
  links.forEach(link=>link.addEventListener('click',e=>{
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();navigate(link.dataset.chapter,true);
  }));
  for(const event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,cancel,{passive:true});
  document.getElementById('scroll')?.addEventListener('pointerenter',cancel,{passive:true});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',()=>{activeSurface=null;syncHeight()},{passive:true});
  window.addEventListener('load',()=>{
    activeSurface=null;syncHeight();
    const id=location.hash.slice(1);
    if(['festive','forms','editions'].includes(id))navigate(id,false);
  },{once:true});
  if('ResizeObserver'in window)new ResizeObserver(syncHeight).observe(mast);
  syncHeight();sync();
})();
