/* R219: continue selected original V10 contours between actual leaf edges.
   Coordinates are intersections of the rotated V10 cubics with x=0/1600
   in the source, normalized to the 900-unit rotated width. */
(()=>{
 if(!document.documentElement.classList.contains('art219'))return;
 const main=document.querySelector('main'),boards=[...main.querySelectorAll('.r218-board')];
 if(boards.length!==8)return;
 const wide=matchMedia('(min-width:901px)'),ns='http://www.w3.org/2000/svg';
 const heads=[...main.querySelectorAll('.r218-heading')].map(h=>({h,leaf:h.closest('.r218-leaf'),board:h.closest('.r218-leaf').querySelector('.r218-board')}));
 // Introductions begin the readable extension, not a second blue top band.
 for(const {h,leaf} of heads){const p=h.querySelector(':scope > p');if(p){p.classList.add('r219-intro');leaf.querySelector('.r218-extension').prepend(p)}}
 const placeHeads=()=>{for(const {h,leaf,board} of heads){if(wide.matches)board.append(h);else leaf.insertBefore(h,board)}};
 wide.addEventListener('change',placeHeads);placeHeads();
 const flow=document.createElementNS(ns,'svg');flow.classList.add('r219-flow');flow.setAttribute('aria-hidden','true');main.append(flow);
 const anchors=[
  {id:162,a:.0297920552,b:.1077585743,w:.6},
  {id:166,a:.0420524237,b:.1226304739,w:.701},
  {id:169,a:.0515556548,b:.1339477467,w:.7},
  {id:22,a:.9663310728,b:.9698885338,w:.6},
  {id:25,a:.9511142965,b:.9593189978,w:.6},
  {id:28,a:.9359497031,b:.9487464384,w:.6}
 ];
 let raf=0;
 function draw(){
  const root=main.getBoundingClientRect(),W=main.clientWidth,H=main.scrollHeight;
  if(!W||!H)return;flow.setAttribute('viewBox','0 0 '+W+' '+H);flow.setAttribute('preserveAspectRatio','none');flow.replaceChildren();
  const rect=e=>{const r=e.getBoundingClientRect();return{x:r.left-root.left,y:r.top-root.top,w:r.width,h:r.height,b:r.bottom-root.top}};
  const refined=document.documentElement.classList.contains('art221');
  const gestures=['rise','gather','measure','branch','confluence','quiet','settle'];
  let seam=0,bank=0,lane=0;
  const add=(x1,y1,x2,y2,width,id,kind)=>{if(y2-y1<1)return;const p=document.createElementNS(ns,'path'),dy=y2-y1;let d='M '+x1+' '+y1+' C '+x1+' '+(y1+dy*.38)+' '+x2+' '+(y2-dy*.38)+' '+x2+' '+y2;
  if(refined){
   const name=gestures[seam],lerp=(a,b,t)=>a+(b-a)*t;
   if(kind==='gutter'){
    // The source edge coordinates remain immutable. Intermediate control
    // points stay strictly in the outside gutter: no curve enters a reading.
    const a=rect(boards[seam]),g=a.w*(innerWidth>900?.18:innerWidth>540?.12:.08);
    const edge=bank===0?a.x:a.x+a.w,sign=bank===0?1:-1;
    const safe=x=>Math.min(Math.max(x,Math.min(edge+sign*2,edge+sign*(g-3))),Math.max(edge+sign*2,edge+sign*(g-3)));
    const offset=(fraction)=>safe(edge+sign*g*fraction);
    const k=lane%3,spread=(k-1)*.13;
    const specs=[
     // opening, narrowing, measured S, branching, gathering, breathing, settling
     [.18,.37,.64,.91,.77,.24,.40],
     [.11,.43,.77,.56,.42,.52,.43],
     [.24,.40,.58,.76,.28,.72,.50],
     [.12,.32,.70,.88,.22,.85,.55],
     [.15,.35,.67,.84,.82,.44,.48],
     [.24,.46,.67,.78,.40,.30,.61],
     [.20,.47,.72,.91,.60,.16,.68]
    ][seam];
    const [t1,tm,t3,t4,f1,f2,mid]=specs;
    const mx=offset(mid+spread*(seam===1||seam===4?.35:1));
    const c1=offset(f1+spread),c2=offset(f2+spread);
    // Two joined cubic segments with a shared vertical tangent at the join.
    d=`M ${x1} ${y1} C ${c1} ${y1+dy*t1} ${mx} ${y1+dy*(tm-.06)} ${mx} ${y1+dy*tm} C ${mx} ${y1+dy*(tm+.06)} ${c2} ${y1+dy*t4} ${x2} ${y2}`;
    const rhythm=[[1.25,.82,.68],[.72,1.05,.78],[.85,1.24,.75],[.68,.95,1.19],[1.12,.75,.9],[.56,.84,.62],[.78,.56,.44]][seam][k];
    width*=rhythm;p.style.setProperty('--r221-opacity',String(Math.min(.95,.52+rhythm*.29)));
   }else{
    // Hinge 1 opens on the long diagonal; hinge 2 gathers quickly then releases.
    const t=seam===0?.29:.58;
    d=`M ${x1} ${y1} C ${lerp(x1,x2,.12)} ${y1+dy*t} ${lerp(x1,x2,.93)} ${y2-dy*(1-t)*.7} ${x2} ${y2}`;
   }
   p.dataset.r221Current=name;p.dataset.r221Seam=String(seam);
  }
  p.setAttribute('d',d);p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width',String(width));p.setAttribute('fill','none');p.setAttribute('stroke-linecap','round');p.dataset.sourcePath=String(id);p.dataset.flowKind=kind;flow.append(p)};
  const inset=innerWidth>900?.18:innerWidth>540?.12:.08;
  for(let i=0;i<boards.length-1;i++){
   seam=i;lane=0;const a=rect(boards[i]),b=rect(boards[i+1]);if(!a.w||!b.w)continue;
   for(const q of anchors){
    // Only continue paths in the quiet outside gutters, never under text.
    if(!((q.a<inset-.008&&q.b<inset-.008)||(q.a>1-inset+.008&&q.b>1-inset+.008)))continue;
    bank=q.a<.5?0:1;add(a.x+a.w*q.b,a.b,b.x+b.w*q.a,b.y,q.w*(i===0||i===1?1.35:1.05),q.id,'gutter');lane++;
   }
   if(i<2){
    const plate=main.querySelector('[data-r218-hinge="'+(i===0?'zh':'en')+'"] .r218-plate'),p=rect(plate);
    // Both printed hinges receive a pair of engraved stems. Their source
    // endpoints on the boards are actual V10 edge intersections, not a
    // generic connector line through the impression.
    const selected=[{id:226,a:.2778779974,b:.3604936743},{id:125,a:.4745807244,b:.6422888205}];
    selected.forEach((q,j)=>{const x=p.x+p.w*(j===0?.19:.81);add(a.x+a.w*q.b,a.b,x,p.y,1.05,q.id,'plate-in');add(x,p.b,b.x+b.w*q.a,b.y,1.05,q.id,'plate-out')});
   }
  }
  main.dataset.r219FlowCount=String(flow.children.length);
 }
 const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)};
 const ro=new ResizeObserver(schedule);ro.observe(main);for(const b of boards)ro.observe(b);window.addEventListener('resize',schedule);document.fonts.ready.then(schedule);schedule();
})();
