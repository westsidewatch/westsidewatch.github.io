/* P2 production handoff / church -> Vol.00 magazine.
 * The existing V75 water, church schedule and Red Sea door implementation
 * remain untouched. This additive bridge observes the same P2 scroll pose
 * after the old scene is drawn, then exposes the approved two-page folio.
 */
(()=>{'use strict';
 const query=new URLSearchParams(location.search);
 // An opt-in historical proof owns its magazine; never replace that laboratory.
 if(query.get('magazineProof')==='1'||query.get('churchOnly')==='1')return;
 const root=document.querySelector('.showcase');
 const magazine=root?.querySelector('.p2-magazine');
 if(!root||!magazine)return;
 const church=root.querySelector('.church-editorial');
 const churchIndex=root.querySelector('.index');
 const embedded=document.documentElement.dataset.p2Embedded==='true';
 const handoffVh=3.36; // church GLB reaches completion at 3.08; only then may Vol.00 enter
 const finalVh=5.18; // both embedded and standalone complete after the construction hold
 const clamp=n=>Math.min(1,Math.max(0,n));
 const easing=n=>{n=clamp(n);return n*n*(3-2*n)};
 // The background is the SAME six-clip moving film used by the homepage.
 // Reuse its cover-mode player and manifest; never create a second montage.
 const film=document.createElement('iframe');
 film.className='p2-magazine__home-film';
 film.title='首頁〈王進城〉影片，延續至西望雜誌背景';
 film.src='/preview/watch-city-vol00/hosanna/?cover=1&v=20261012-cover-palette-r1';
 film.tabIndex=-1;
 film.setAttribute('aria-hidden','true');
 film.loading='eager';
 film.setAttribute('allow','autoplay');
 film.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;border:0;z-index:0;pointer-events:none;background:var(--paper);opacity:0';
 const frame=document.createElement('iframe');
 frame.title='西望 Vol.00：承接活水教會的封面、晨星與十二欄目目錄';
 // The outer isolated P2 preview may request B without mutating production.
 // Parent query is read only when same-origin; the homepage defaults to A.
 let requestedPoster=query.get('poster');
 if(!requestedPoster){
  try{requestedPoster=new URLSearchParams(parent.location.search).get('poster')}catch(_error){}
 }
 const poster=requestedPoster==='b'?'b':'a';
 frame.src='/experiments/p2-double-square-video-lab.html?embed=1&p=0&side=cover-right&poster='+poster;
 frame.loading='eager';
 frame.setAttribute('allow','autoplay');
 frame.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;border:0;z-index:1;background:transparent';
 magazine.replaceChildren(film,frame);
 root.dataset.p2MagazineDesign='vol00-continuous-church-handoff';
 let loaded=false,filmLoaded=false,filmPlaying=null,lastVh=NaN;
 function syncFilm(shouldPlay,force=false){
  if(!filmLoaded||(!force&&filmPlaying===shouldPlay))return;
  filmPlaying=shouldPlay;
  film.contentWindow?.postMessage({type:'watch-cover-playback',paused:!shouldPlay},location.origin);
 }
 function paint(vh){
  const progress=clamp((vh-handoffVh)/(finalVh-handoffVh));
  const active=progress>0;
  // The original P2 JS may still calculate its retired placeholder's mask.
  // Replace only that magazine layer; never alter the water/door elements.
  magazine.style.visibility=active?'visible':'hidden';
  magazine.style.clipPath='none';
  // 01→02 publication gate: keep the EMPTY 02 canvas transparent.
  // Do not show a blank paper square over the Church before the full
  // official cover arrives from the RIGHT. The original home film
  // may appear ONLY when the completed Contents+cover SPREAD retreats.
  magazine.style.background='transparent';
  // Late Magazine only: the SAME original film becomes visible when the
  // blue/gold folios shrink. All earlier Church→cover entry thresholds,
  // transforms, geometry and navigation remain byte-for-byte unchanged.
  const filmReveal=easing((progress-.86)/.065);
  film.style.opacity=String(filmReveal);
  magazine.dataset.filmReveal=filmReveal.toFixed(4);
  syncFilm(active&&document.visibilityState==='visible');
  magazine.style.opacity='1';
  magazine.style.pointerEvents=progress>=.995?'auto':'none';
  magazine.inert=progress<.995;
  magazine.setAttribute('aria-hidden',progress>=.995?'false':'true');
  magazine.dataset.magazineStage=progress<.22?'whole-cover-right-entry':
   progress<.36?'whole-xiwang-left-entry':
   progress<.77?'seven-color-printing':
   progress<.88?'night-blue-gold-hold':
   progress<.95?'contents-handoff':
   progress<.97?'contents-hold':
   progress<1?'film-reveal-on-spread-retreat':'contents-final';
  root.dataset.p2MagazineProgress=progress.toFixed(4);
  if(active){
   root.dataset.p2Phase=progress>=.995?'magazine':'church-to-magazine';
   if(church){church.inert=true;church.setAttribute('aria-hidden','true')}
  }else if(church){
   church.inert=false;
   // drawScene remains the sole authority for Church visibility before handoff.
  }
  if(churchIndex){
   const exit=easing((progress-.72)/.20);
   churchIndex.style.opacity=active?String(1-exit):'';
   churchIndex.style.pointerEvents=exit>.5?'none':'';
   churchIndex.setAttribute('aria-hidden',exit>.99?'true':'false');
  }
  if(loaded)frame.contentWindow?.postMessage({
   type:'westside-p2-dual-progress',progress,side:'cover-right'
  },location.origin);
 }
 // The existing P2 scroll owner sets this attribute last in drawScene.
 // A MutationObserver runs in the same event turn, after that draw and before
 // paint: there is no new animation clock or free-running overlay timer.
 const watch=new MutationObserver(()=>{
  const vh=Number(root.dataset.p2Progress);
  if(!Number.isFinite(vh)||vh===lastVh)return;
  lastVh=vh;paint(vh);
 });
 watch.observe(root,{attributes:true,attributeFilter:['data-p2-progress']});
 film.addEventListener('load',()=>{
  filmLoaded=true;
  syncFilm(Number(root.dataset.p2MagazineProgress)>0&&document.visibilityState==='visible',true);
 });
 document.addEventListener('visibilitychange',()=>syncFilm(
  Number(root.dataset.p2MagazineProgress)>0&&document.visibilityState==='visible'));
 addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==parent||event.data?.type!=='westside-p2-scroll')return;
  syncFilm(event.data.active!==false&&Number(root.dataset.p2MagazineProgress)>0&&document.visibilityState==='visible');
 });
 frame.addEventListener('load',()=>{loaded=true;paint(Number(root.dataset.p2Progress)||0)});
 paint(Number(root.dataset.p2Progress)||0);
})();
