/* R218 | continuous folded invitation: native data owners, original impressions,
   no R097–R217 layout mutators in this mode. */
(()=>{
 if(!document.documentElement.classList.contains('art218'))return;
 const $=(s,r=document)=>r.querySelector(s),make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const main=$('main'),hero=$('.church-visit__hero'),header=$('.church-visit__top'),copy=$('.church-visit__hero-copy'),lock=$('.church-visit__identity-lockup'),zh=$('.church-visit__scripture-tile'),translation=$('.church-visit__scripture-translation'),nav=$('nav',header),tour=$('.church-visit__tour',header),intro=$('.church-visit__intro'),links=$('.church-visit__hero-links');
 if(![main,hero,header,copy,lock,zh,translation,nav,tour,intro,links].every(Boolean))return;
 const ids=['history','sunday','gatherings','ministries','prayer','invitation','contact'];
 const sections=ids.map(id=>document.getElementById(id));
 if(sections.some(x=>!x))return;
 const seal=()=>{const e=make('span','r218-seal');e.setAttribute('aria-hidden','true');return e};
 const platesrc='/experiments/church-scripture-motherform.html?embed=1&section=01&layout=church-single&impression=';
 const f=$('iframe',zh);f.src=platesrc+'zh';f.title='約翰福音 7:38 · 中文主讀經文鉛字';zh.classList.add('r218-plate');$('.church-visit__water-engraving',zh)?.remove();
 const en=make('figure','r218-plate r218-plate-en'),frame=make('iframe');frame.id='church-letterpress-en';frame.title='John 7:38 · English-led Scripture impression';frame.src=platesrc+'en';frame.loading='eager';frame.scrolling='no';en.append(frame);
 const crest=e=>{if(e)e.dataset.r218Crest='true'};
 function leaf(section,key,heading){
  section.classList.add('r218-leaf');section.dataset.r218Leaf=key;
  const board=make('div','r218-board'),field=make('div','r218-water'),inner=make('div','r218-inner'),extension=make('div','r218-extension');
  board.dataset.wsGeometry='outer-square';inner.dataset.wsGeometry='inner-square';field.setAttribute('aria-hidden','true');
  board.append(field,inner);
  if(heading){heading.classList.add('r218-heading');const line=make('div','r218-register');line.append(seal());const meta=$(':scope > span',heading);if(meta){const [number,...words]=meta.textContent.split(' / ');const n=make('span','r218-number',number),title=make('b','r218-chapter-en',words.join(' / '));title.lang='en';line.append(n,title);meta.replaceWith(line)}else heading.prepend(line)}
  section.replaceChildren(...(heading?[heading]:[]),board,extension);
  return {section,board,inner,extension};
 }
 const mast=make('header','r218-mast');const top=make('div','r218-mast-register');const home=make('a','', 'Westside Watch');home.href='/';home.lang='en';const indexLabel=make('span','', 'The Church / Weekly Life');indexLabel.lang='en';top.append(seal(),indexLabel,home);
 // The exact P2 order: Chinese artwork, English name, italic address.
 const chinese=$('h1',lock),english=$('.church-visit__english',lock),address=$('.church-visit__formal',lock);lock.replaceChildren(chinese,english,address);mast.append(top,lock);
 nav.replaceChildren();sections.forEach((section,i)=>{const title=$('.church-visit__section-head > span',section).textContent.split(' / ').slice(1).join(' / '),cn=$('h2',section).textContent;const a=make('a','r218-index-link');a.href='#'+section.id;const n=make('span','r218-index-no',String(i+1).padStart(2,'0')),label=make('span','r218-index-text'),eng=make('b','',title),z=make('small','',cn);eng.lang='en';z.lang='zh-Hant';label.append(eng,z);a.append(n,label);nav.append(a)});
 tour.replaceChildren(document.createTextNode('走進教會'));crest(tour);nav.setAttribute('aria-label','教會篇章目錄');
 const cover=leaf(hero,'cover',null);hero.prepend(mast);const coverIndex=make('div','r218-index');const indexTitle=make('div','r218-index-title');indexTitle.append(seal(),make('b','','Contents'));coverIndex.append(indexTitle,nav,tour);cover.inner.append(coverIndex);
 const opening=make('div','r218-opening-note');opening.append(intro,links);cover.board.append(opening);crest(links.querySelector('a:first-child'));
 header.remove();
 const hinge=(plate,label)=>{const e=make('div','r218-hinge');e.dataset.r218Hinge=label;const field=make('span','r218-hinge-axis');field.setAttribute('aria-hidden','true');e.append(field,plate);return e};
 const h1=hinge(zh,'zh'),h2=hinge(en,'en');
 hero.after(h1);
 const parts={};
 for(const section of sections){const head=$('.church-visit__section-head',section);const children=[...section.children].filter(e=>e!==head);const item=leaf(section,section.id,head);item.extension.append(...children);parts[section.id]=item}
 parts.history.section.after(h2);
 // Keep the verse itself and all original content, with no cloned text.
 const history=parts.history,about=$('.church-visit__about-grid',history.extension);history.inner.append(about.firstElementChild);history.extension.classList.add('r218-history-extension');if(document.documentElement.classList.contains('art225'))translation?.remove();else h2.append(translation);const historySecond=about.firstElementChild;const wide=matchMedia('(min-width:901px)');const placeHistory=()=>{if(wide.matches){history.inner.append(historySecond);cover.board.append(opening)}else{about.append(historySecond);cover.extension.append(opening)}history.extension.hidden=wide.matches;cover.extension.hidden=wide.matches};wide.addEventListener('change',placeHistory);placeHistory();
 // The dynamic mounts keep their original IDs and native data; only selected
 // focal nodes are moved into the next inner square after the data arrives.
 function watch(owner,ready,apply){const bind=()=>{if(owner.dataset.r218Ready||!ready())return;owner.dataset.r218Ready='1';apply();observer.disconnect()};const observer=new MutationObserver(bind);observer.observe(owner,{childList:true,subtree:true});bind()}
 const sunday=parts.sunday,live=$('#church-sunday-live',sunday.extension);
 watch(live,()=>live.querySelectorAll('.ws-church-sunday-row').length===7,()=>{
  const status=$('.ws-sunday-source-status',live),theme=$('h3',live),lead=$('.ws-church-lead',live);sunday.inner.append(status,theme,lead);const sermonVerse=$('.ws-church-sermon-verse',live);if(sermonVerse)sunday.inner.append(sermonVerse);
  const rows=[...live.querySelectorAll('.ws-church-sunday-row')];const ranges=rows.map(r=>[...$('time',r).textContent.matchAll(/(\d{1,2}):(\d{2})/g)].map(m=>Number(m[1])*60+Number(m[2])));const all=ranges.flat(),start=Math.min(...all),end=Math.max(...all);
  rows.forEach((row,i)=>{const number=make('span','r218-row-no',String(i+1).padStart(2,'0'));number.setAttribute('aria-hidden','true');row.prepend(number);if(end>start&&ranges[i].length){const bar=make('span','r218-time-bar');bar.setAttribute('aria-hidden','true');bar.style.setProperty('--time-start',((ranges[i][0]-start)/(end-start)*100)+'%');bar.style.setProperty('--time-length',Math.max(.5,((ranges[i].at(-1)-ranges[i][0])/(end-start)*100))+'%');row.append(bar)}});
  crest($('.ws-church-muted',live));
 });
 const gatherings=parts.gatherings,glist=$('#church-gathering-list',gatherings.extension);
 watch(glist,()=>glist.querySelectorAll('article').length===4,()=>{gatherings.inner.append(glist.querySelector('article'));glist.dataset.r218Gatherings='1'});
 const ministries=parts.ministries,mlist=$('#church-ministry-list',ministries.extension);
 watch(mlist,()=>mlist.querySelectorAll('article').length===7,()=>{const worship=mlist.querySelectorAll('article')[2];ministries.inner.append(worship);const mark=make('span','r218-worship-mark');mark.setAttribute('aria-hidden','true');worship.prepend(mark);crest($('a',worship));for(const a of mlist.querySelectorAll('a[href^="/church/visit/#"]'))a.href='#'+a.getAttribute('href').split('#')[1]});
 const prayer=parts.prayer,prayerGrid=$('.church-visit__about-grid',prayer.extension);prayer.inner.append(prayerGrid.firstElementChild);crest($('a',prayer.inner));
 const invitation=parts.invitation,respond=$('.church-visit__intake-grid',invitation.extension),decision=[...respond.querySelectorAll('article')].find(a=>a.querySelector('[data-church-qr="decision"]'));if(decision){invitation.inner.append(decision);crest($('a',decision))}
 const contact=parts.contact,contactGrid=$('.church-visit__contact-grid',contact.extension);contact.inner.append(contactGrid.firstElementChild);crest($('a',contact.inner));
 // Reader-facing historical wording is retained from the existing R117 folio.
 const hist=$('p',historySecond);if(hist)hist.textContent='我們珍惜每一代會眾的信仰腳蹤，以及牧養、聚會與傳福音的歷程。若希望深入了解教會的歷史與見證，歡迎直接與我們聯繫。';
 const gate=$('.church-visit__gate p',invitation.extension);if(gate)gate.textContent='歡迎透過西區的夜晚認識教會的團契與讀經生活。參加社群聚會前，可向教會確認最新邀請方式。';
 const gateLink=$('.church-visit__gate-link',invitation.extension);if(gateLink)gateLink.textContent='西區的夜晚';
 const note=$('.church-visit__muted',invitation.extension);if(note)note.textContent='個人資料不會公開展示。目前若需聯繫同工，請使用下方教會信箱。';
 const footer=$('.church-visit__footer');footer?.append(seal());
 // Measure natural content, including centered content which can overflow above
 // its box. A reading extension is allowed at small widths or large zoom;
 // never shrink or hide the contents in order to claim a square.
 const boards=[...main.querySelectorAll('.r218-board')];
 let raf=0;
 const measure=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  for(const board of boards){
   const inner=board.querySelector('.r218-inner'),r=inner.getBoundingClientRect(),cs=getComputedStyle(inner);
   const children=[...inner.children].map(e=>e.getBoundingClientRect());
   const extent=children.length?Math.max(...children.map(e=>e.bottom))-Math.min(...children.map(e=>e.top)):0;
   const need=extent+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
   const over=need>r.width+2;
   if(over)board.dataset.r218Expanded='true';else delete board.dataset.r218Expanded;
  }
 })};
 const resize=new ResizeObserver(measure);for(const board of boards)resize.observe(board.querySelector('.r218-inner'));window.addEventListener('resize',measure);document.fonts.ready.then(measure);measure();
 main.dataset.r218Ready='1';
})();
