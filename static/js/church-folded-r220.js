/* R220: two real readings share the glass courtyard at large sizes.
   At narrow widths the second reading unfolds in the ordinary extension. */
(()=>{
 if(!document.documentElement.classList.contains('art220'))return;
 const prayer=document.querySelector('#prayer'),inner=prayer?.querySelector('.r218-inner'),ext=prayer?.querySelector('.r218-extension'),grid=ext?.querySelector('.church-visit__about-grid'),first=inner?.firstElementChild,second=grid?.firstElementChild;
 if(![prayer,inner,ext,grid,first,second].every(Boolean))return;
 first.classList.add('r220-prayer-copy');second.classList.add('r220-prayer-copy');
 inner.dataset.wsMaterial='glass';prayer.dataset.r220Glass='water-engraving';
 const wide=matchMedia('(min-width:901px)');
 const place=()=>{if(wide.matches){inner.append(second);ext.hidden=true}else{grid.append(second);ext.hidden=false}};
 wide.addEventListener('change',place);place();
 // Flow weights vary by chapter without moving the original contour anchors.
 const main=document.querySelector('main'),flow=main.querySelector('.r219-flow');
 if(flow){const refine=()=>{let i=0;for(const p of flow.querySelectorAll('path')){const kind=p.dataset.flowKind;if(kind==='gutter'){const weight=Number(p.getAttribute('stroke-width'));const variation=[.8,.94,1.16,.96,.72,1.04][i++%6];p.style.strokeWidth=String(weight*variation);p.style.strokeOpacity=String([.65,.85,.95,.8,.56,.72][(i-1)%6])}}};new MutationObserver(refine).observe(flow,{childList:true});refine()}
})();
