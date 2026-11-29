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
 if(flow&&!document.documentElement.classList.contains('art221')){const refine=()=>{let i=0;for(const p of flow.querySelectorAll('path')){const kind=p.dataset.flowKind;if(kind==='gutter'){const weight=Number(p.getAttribute('stroke-width'));const variation=[.8,.94,1.16,.96,.72,1.04][i++%6];p.style.strokeWidth=String(weight*variation);p.style.strokeOpacity=String([.65,.85,.95,.8,.56,.72][(i-1)%6])}}};new MutationObserver(refine).observe(flow,{childList:true});refine()}
})();


/* R221 — preserve original names, separate English structure from Chinese
   metadata after asynchronous content mounts. No added meeting facts. */
;(()=>{
 if(!document.documentElement.classList.contains('art221'))return;
 const days={'週日':'Sunday','週一':'Monday','週三':'Wednesday','週五':'Friday'};
 const make=(tag,cls,txt,lang)=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;el.lang=lang;return el};
 const main=document.querySelector('main');
 const update=()=>{
  for(const a of main.querySelectorAll('.church-visit__gathering')){
   const label=a.querySelector(':scope > span');if(!label||label.dataset.r221Type)continue;
   const original=label.textContent,day=original.split(' / ')[0].trim(),en=days[day];if(!en)continue;
   label.dataset.r221Type='1';label.replaceChildren(make('b','r221-en',en,'en'),make('small','r221-meta',original,'zh-Hant'));
  }
  for(const a of main.querySelectorAll('.church-visit__ministry')){
   const label=a.querySelector(':scope > small');if(!label||label.dataset.r221Type)continue;
   const [no,...rest]=label.textContent.split(' / ');if(!rest.length)continue;
   label.dataset.r221Type='1';label.replaceChildren(make('span','r221-meta',no,'en'),make('b','r221-en',rest.join(' / '),'en'));
  }
 };
 const ro=new MutationObserver(update);ro.observe(main,{childList:true,subtree:true});update();
})();


/* R222 — the four deeper response routes keep the isolated art mode.
   Existing printed QR matrices remain canonical, untouched. */
;(()=>{
 if(!document.documentElement.classList.contains('art222'))return;
 for(const a of document.querySelectorAll('a[href^="/church/forms/"]')){
  const u=new URL(a.href);u.searchParams.set('art','folded-dawn');a.href=u.pathname+u.search+u.hash;
 }
})();
