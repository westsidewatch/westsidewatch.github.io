/* R05 – editorial chrome shared by the actual seven territories.
   No changes to canonical artwork, reader, calendar or playback state. */
(()=> {
'use strict';
const realms=[
 ['01','活水堂西區教會','Living Water','church','water','/church/visit/','▇▆▇▅▇▆'],
 ['02','西望','Westside Watch','magazine','first-light','/p2/realm.html?section=02','▆▇▅▇▆▅'],
 ['03','以馬忤斯','Emmaus','emmaus','pale-gold','/emmaus/','▆▇▅▇▆▅'],
 ['04','橄欖山','Olive Mountain','olive','olive','/p2/realm.html?section=04','▅▆▇▆▅'],
 ['05','黎明書局','Dawn Library','dawn','harvest','/dawn-library/?passage=1','▆▅▅▆▇'],
 ['06','白晝咖啡館','Daylight Café','life','daylight-mauve','/p2/realm.html?section=06','▆▇▅▇▆▅'],
 ['07','天堂電影院','Paradise Cinema','cinema','crimson','/cinema/?passage=1','▇▇▆▅▅']
];
const path=location.pathname, params=new URLSearchParams(location.search);
// Cloudflare Pages canonicalizes /p2/realm.html to /p2/realm.
const realmWrapper=/^\/p2\/realm(?:\.html)?\/?$/.test(path);
const inferred=(path.startsWith('/church/')||path.startsWith('/p2/church-tour'))?'01':path.startsWith('/emmaus/')||path.startsWith('/one/')?'03':(path.startsWith('/journal/')||path.startsWith('/vol-00/')||path.includes('p2-double-square-video-lab'))?'02':(path.startsWith('/olive/')||path.includes('p2-0104-olive-continuation'))?'04':path.startsWith('/dawn-library/')||path.includes('p2-0105-dawn-preview')?'05':path.startsWith('/daylight-cafe/')?'06':path.startsWith('/cinema/')?'07':realmWrapper?params.get('section'):null;
const pick=id=>realms.find(x=>x[0]===id);
const r=pick(inferred);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// R10: user approved exact simple-square group from homepage.
const icon=x=>'<svg viewBox="0 0 100 86" aria-hidden="true" focusable="false" class="ws-r05-icon ws-r09-seal" style="color:var(--ws-'+x[4]+')"><use href="/images/sevenfold/square-mother-v1/symbols.svg#'+x[3]+'"/></svg>';
// Historic rhythm recovered from brand standards. Three unverified identities use the recovered general rhythm, not invented identities.
function wall(x){const beat=(x||realms[1])[6];const h={'▅':3,'▆':5,'▇':7};let offset=0;
const rects=Array.from(beat).map((b,i)=>{const w=i%3===0?5:4;const a='<rect x="'+offset+'" y="'+(8-h[b])+'" width="'+w+'" height="'+h[b]+'"/>';offset+=w;return a}).join('');
return '<svg class="ws-r05-wall" aria-hidden="true" focusable="false" viewBox="0 0 '+offset+' 8" fill="currentColor">'+rects+'</svg>'}
function link(x){return '<a href="'+esc(x[5])+'" style="--r05-link:var(--ws-'+x[4]+')"'+(r===x?' aria-current="page"':'')+'>'+icon(x)+'<span><b>'+x[1]+'</b><small lang="en">'+x[2]+'</small></span></a>'}
let globalHead;
function addHeader(){
 if(path.startsWith('/p2/church-tour')){document.body.dataset.wsR12Tour='true';return;}
 if(!r||window.top!==window||document.querySelector('.ws-r05-masthead'))return;
 if(realmWrapper&&!['02','04','06'].includes(r[0]))return;
 document.body.dataset.wsR05Realm=r[0];if(path.startsWith('/p2/church-tour'))document.body.dataset.wsR12Tour='true';
 document.body.style.setProperty('--r05-accent','var(--ws-'+r[4]+')');
 const head=document.createElement('header');head.className='ws-r05-masthead';if(params.get('chrome')==='0'){head.hidden=true;head.style.setProperty('display','none','important');}
 head.setAttribute('aria-label','Westside Watch 刊頭與七境導航');
 head.innerHTML='<a class="ws-r05-logo" href="/" aria-label="Westside Watch 西望主站"><img src="/images/westside-watch-masthead-landscape.svg" alt="Living Water · Westside Watch · 西望"></a><details class="ws-r05-menu"><summary aria-label="開啟全站導航"><svg class="ws-r08-index" viewBox="0 0 30 30" aria-hidden="true" focusable="false"><rect x="4" y="4" width="22" height="22"/><rect x="10" y="10" width="10" height="10"/></svg></summary><nav aria-label="七境索引">'+realms.map(link).join('')+'</nav></details>';
 globalHead=head;document.body.prepend(head);
 // R12: the global rail is only the site brand and index. Native titles own chapter identity.
 if(r[0]==='03'&&params.get('nav')!=='separate')head.classList.add('ws-r09-await-integrated');

 const height=()=>document.documentElement.style.setProperty('--r05-height',head.getBoundingClientRect().height+'px');
 height();new ResizeObserver(height).observe(head);
 const menu=head.querySelector('details');menu.addEventListener('toggle',()=>menu.querySelector('summary').setAttribute('aria-label',menu.open?'關閉全站導航':'開啟全站導航'));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
 // Keep local reader controls; the shared menu supersedes only the duplicate global entry.
 document.querySelectorAll('.ws-global-nav').forEach(n=>n.hidden=true);
}
function gallery(){
 const host=document.querySelector('#first-look-gallery');if(!host)return;
 host.classList.add('ws-r05-gallery');
 // Native editorial title and deck already identify the selection; no repeated masthead.
 host.querySelectorAll('.ws-gallery-work').forEach((a,i)=>{
 const x=pick(a.dataset.galleryRealm)||realms[1];a.style.setProperty('--r05-accent','var(--ws-'+x[4]+')');
 const cap=a.querySelector('figcaption');if(!cap||cap.querySelector('.ws-r05-caption-index'))return;
 const kicker=document.createElement('span');kicker.className='ws-r05-caption-index';
 kicker.innerHTML='<span lang="en">'+(a.dataset.galleryRealm||'08')+'</span>';
 cap.prepend(kicker);
 });
}
function navigation(){
 if(r?.[0]==='05')document.querySelectorAll('.dawn-feature__open').forEach(el=>{if(!el.querySelector('.ws-r05-wall'))el.insertAdjacentHTML('beforeend',wall(r))});
 // Remove decorative arrow text from navigation links only. Preserve functional media controls, diagrams and direction-bearing text.
 document.querySelectorAll('a[href]:not(.ws-r05-logo):not(.ws-gallery-work):not(.ws-r05-menu a)').forEach(a=>{
 if(a.dataset.r05Nav||a.closest('video,audio,svg,[role=tablist],.ws-passage,.ws-gallery-preview')||a.classList.contains('church-skip')||a.classList.contains('skip-link'))return;
 const walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);let text,found=false;
 while(text=walker.nextNode()){
 if(/^\s*[↗→←↓↑»›]+\s*$/.test(text.nodeValue)){text.nodeValue='';found=true}
 else if(/\S\s*[↗→↓»›]+\s*$/.test(text.nodeValue)){text.nodeValue=text.nodeValue.replace(/\s*[↗→↓»›]+\s*$/,'');found=true}}
 if(a.closest('.hsfm-cal-list-content'))return;
 if(found||a.matches('.sites-cinema-enter,.church-visit__tour,.hsfm-cal-detail>.hsfm-cal-link,.ws-r05-portal-cta,.ws-church-reading-enter,.sites-home-entry a')){a.dataset.r05Nav='true';a.insertAdjacentHTML('beforeend',wall(r))}
 });
}
function polishCafe(){
 if(r?.[0]!=='06')return;
 const host=document.querySelector('.cafe,.hsfm-cafe-portal');
 if(!host||host.dataset.wsR08Mounted)return;
 const calendar=host.querySelector('[data-hsfm-calendar]');if(!calendar)return;
 host.dataset.wsR08Mounted='true';host.classList.add('ws-r08-cafe');
 const old=host.querySelector('.poster-page,.hsfm-portal-right');if(old)old.remove();
 calendar.remove();host.replaceChildren();
 host.innerHTML='<div class="ws-r08-folio"><header class="ws-r08-register ws-r12-chapter-register"><span class="ws-r08-daylight-seal ws-r12-chapter-mark" aria-hidden="true"></span><div class="ws-r12-chapter-type"><h1 lang="en">Daylight Café</h1><p lang="zh-Hant">白晝咖啡館</p></div></header><div class="ws-r08-leaf"><div class="ws-r08-twins"><section class="ws-r08-daily" aria-label="每日經文分享長卷"><div id="christmas-scroll" class="ws-r08-daily-scroll"><img src="/hsfm-source/editorial/daily-scroll-s01.webp" alt="每日經文宋畫長卷" width="1800" height="540"></div><div class="ws-r08-scroll-caption"><span>每日經文 · 讓福音廣傳，請點十架分享</span><span lang="en">Daily Scripture</span></div></section><a class="ws-r08-paired-scroll" href="https://holy-spirit-fm.pages.dev/#scroll" aria-label="聖靈FM 靈溪山澗長卷"><img src="/hsfm-source/images/scroll.webp" alt="靈溪山澗山水長卷" width="1600" height="480"><div class="ws-r08-scroll-caption"><span>靈溪山澗 · 一路行走，一路讀經</span><span lang="en">A Living Scroll</span></div></a></div><div class="ws-r08-reading-pair"><section class="ws-r08-calendar-panel"><header class="ws-r08-reading-head"><h2 lang="en">The Daily Reading</h2><h3>每月經文</h3></header><div class="ws-r08-calendar-slot"></div></section><section class="ws-r08-hsfm-panel"><header class="ws-r08-hsfm-brand"><a href="https://holy-spirit-fm.pages.dev/" aria-label="進入聖靈FM"><img class="ws-r08-hsfm-symbol" src="/hsfm-source/design-book/symbol.svg" alt="" width="61" height="61"><img class="ws-r08-hsfm-wordmark" src="/hsfm-source/design-book/wordmark-stacked.svg" alt="Holy Spirit FM 聖靈FM"></a></header><div class="ws-r08-editions" aria-label="聖靈FM 編輯特輯" data-source-banner><div class="ws-r08-banner-works"></div><div class="ws-r08-banner-meta"><div><h3 class="ws-r08-banner-title"></h3><a class="ws-r08-banner-link" href="https://holy-spirit-fm.pages.dev/">進入聖靈FM '+wall(r)+'</a><a class="ws-r09-youtube-cafe" href="https://www.youtube.com/@HolySpiritFM3927">聖靈FM 影片 · YouTube</a></div><div class="ws-r08-banner-controls"><button type="button" data-banner-step="-1">上一輯</button><button type="button" data-banner-pause>暫停</button><button type="button" data-banner-step="1">下一輯</button></div></div><p class="ws-r08-banner-status" role="status"></p></div></section></div></div></div>';
 host.querySelector('.ws-r08-calendar-slot').append(calendar);
 const load=document.createElement('script');load.src='/js/ws-hsfm-cafe-source-r08.js?v=r10';document.head.append(load);
}
let dawnPlaceholder=null;
function integrateNative(){
 if(!r)return;
 const head=document.querySelector('.ws-r05-masthead')||globalHead;
 if(r[0]==='01'&&head&&window.top===window)document.querySelector('.r218-mast-register > a[href="/"]')?.remove();
 if(r[0]==='03'&&head&&params.get('nav')!=='separate'){
   const controls=document.querySelector('.canon-controls');
   if(controls&&head.parentNode!==controls){head.classList.add('ws-r09-integrated');head.classList.remove('ws-r09-await-integrated');controls.prepend(head);}
 }
 if(r[0]==='07'){
   const brand=document.querySelector('.sites-cinema-brand');
   if(brand&&!brand.querySelector('.ws-r12-chapter-mark'))brand.insertAdjacentHTML('afterbegin','<span class="ws-r12-chapter-mark ws-r12-cinema-mark">'+icon(r)+'</span>');
   brand?.classList.add('ws-r12-chapter-register');
 }
 if(r[0]==='05'){
   const second=document.querySelector('#dawn-second'),nav=second?.querySelector('.dawn-second__global-nav');
   if(nav&&!nav.querySelector('.ws-r12-chapter-mark')){nav.classList.add('ws-r12-chapter-register');nav.insertAdjacentHTML('afterbegin','<span class="ws-r12-chapter-mark ws-r12-dawn-mark">'+icon(r)+'</span><div class="ws-r12-chapter-type"><h2 lang="en">Dawn Library</h2><p lang="zh-Hant">黎明書局</p></div>');}
   if(head&&second&&window.top===window){
    if(!second.inert&&second.getAttribute('aria-hidden')==='false'&&head.parentNode!==second){
      dawnPlaceholder=document.createElement('div');dawnPlaceholder.className='ws-r12-dawn-rail-placeholder';dawnPlaceholder.style.height=head.getBoundingClientRect().height+'px';head.before(dawnPlaceholder);head.classList.add('ws-r12-dawn-inner');second.prepend(head);
    }else if(second.inert&&dawnPlaceholder?.isConnected&&head.parentNode===second){head.classList.remove('ws-r12-dawn-inner');dawnPlaceholder.replaceWith(head);dawnPlaceholder=null;}
   }
 }
}
function init(){if(!r&&!document.querySelector('#first-look-gallery'))return;if(window.top!==window){navigation();integrateNative();return} addHeader();gallery();polishCafe();navigation();integrateNative();const ds=document.querySelector('#dawn-second');if(ds)new MutationObserver(integrateNative).observe(ds,{attributes:true,attributeFilter:['inert','aria-hidden']});
 let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;navigation();integrateNative()})}).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
