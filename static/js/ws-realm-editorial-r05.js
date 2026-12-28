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
const inferred=path.startsWith('/church/')?'01':path.startsWith('/emmaus/')||path.startsWith('/one/')?'03':path.startsWith('/journal/')||path.startsWith('/vol-00/')?'02':path.startsWith('/olive/')?'04':path.startsWith('/dawn-library/')||path.includes('p2-0105-dawn-preview')?'05':path.startsWith('/daylight-cafe/')?'06':path.startsWith('/cinema/')?'07':realmWrapper?params.get('section'):null;
const pick=id=>realms.find(x=>x[0]===id);
const r=pick(inferred);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=x=>'<svg viewBox="0 0 100 86" aria-hidden="true" focusable="false" class="ws-r05-icon"><use href="/images/sevenfold/square-mother-v1/symbols.svg#'+x[3]+'"/></svg>';
// Historic rhythm recovered from brand standards. Three unverified identities use the recovered general rhythm, not invented identities.
function wall(x){const beat=(x||realms[1])[6];const h={'▅':3,'▆':5,'▇':7};let offset=0;
const rects=Array.from(beat).map((b,i)=>{const w=i%3===0?5:4;const a='<rect x="'+offset+'" y="'+(8-h[b])+'" width="'+w+'" height="'+h[b]+'"/>';offset+=w;return a}).join('');
return '<svg class="ws-r05-wall" aria-hidden="true" focusable="false" viewBox="0 0 '+offset+' 8" fill="currentColor">'+rects+'</svg>'}
function link(x){return '<a href="'+esc(x[5])+'" style="--r05-link:var(--ws-'+x[4]+')"'+(r===x?' aria-current="page"':'')+'>'+icon(x)+'<span><b>'+x[1]+'</b><small lang="en">'+x[2]+'</small></span></a>'}
function addHeader(){
 if(!r||window.top!==window||document.querySelector('.ws-r05-masthead'))return;
 if(realmWrapper&&!['02','04','06'].includes(r[0]))return;
 document.body.dataset.wsR05Realm=r[0];
 document.body.style.setProperty('--r05-accent','var(--ws-'+r[4]+')');
 const head=document.createElement('header');head.className='ws-r05-masthead';
 head.setAttribute('aria-label','Westside Watch 刊頭與七境導航');
 head.innerHTML='<a class="ws-r05-logo" href="/" aria-label="Westside Watch 西望主站"><img src="/images/westside-watch-masthead-landscape.svg" alt="Living Water · Westside Watch · 西望"></a><div class="ws-r05-identity">'+icon(r)+'<div><p lang="en">No. '+r[0]+' / Sevenfold</p><strong>'+r[1]+'</strong><small lang="en">'+r[2]+'</small></div></div><details class="ws-r05-menu"><summary><span>七境<span lang="en"> / Index</span></span></summary><nav aria-label="七境索引">'+realms.map(link).join('')+'</nav></details>';
 document.body.prepend(head);
 const height=()=>document.documentElement.style.setProperty('--r05-height',head.getBoundingClientRect().height+'px');
 height();new ResizeObserver(height).observe(head);
 const menu=head.querySelector('details');document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
 // Keep local reader controls; the shared menu supersedes only the duplicate global entry.
 document.querySelectorAll('.ws-global-nav').forEach(n=>n.hidden=true);
}
function gallery(){
 const host=document.querySelector('#first-look-gallery');if(!host)return;
 host.classList.add('ws-r05-gallery');
 const h=host.querySelector('.ws-gallery-head');
 if(h&&!h.querySelector('.ws-r05-folio')){
 const folio=document.createElement('div');folio.className='ws-r05-folio';
 folio.innerHTML='<img src="/images/westside-watch-masthead-landscape.svg" alt="Westside Watch"><span lang="en">Sevenfold · Vol. 00</span>';h.append(folio)}
 host.querySelectorAll('.ws-gallery-work').forEach((a,i)=>{
 const x=pick(a.dataset.galleryRealm)||realms[1];a.style.setProperty('--r05-accent','var(--ws-'+x[4]+')');
 const cap=a.querySelector('figcaption');if(!cap||cap.querySelector('.ws-r05-caption-index'))return;
 const kicker=document.createElement('span');kicker.className='ws-r05-caption-index';
 kicker.innerHTML='<span lang="en">'+(a.dataset.galleryRealm||'08')+' / '+(a.dataset.galleryRealm?'Sevenfold':'Curation')+'</span>';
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
 const calendar=document.querySelector('.calendar-page, .hsfm-cafe-portal > :first-child');
 const poster=document.querySelector('.poster-page, .hsfm-portal-right');
 if(calendar&&!calendar.querySelector('.ws-r05-cafe-kicker'))calendar.insertAdjacentHTML('afterbegin','<header class="ws-r05-cafe-kicker"><p lang="en">The Daily Reading</p><h1>每日經文</h1><p>一日一節，與聖言同行</p></header>');
 if(poster&&!poster.querySelector('.ws-r05-cafe-art')){
 poster.innerHTML='<article class="ws-r06-portal"><header class="ws-r06-portal-head"><img class="ws-r06-hsfm-symbol" src="https://holy-spirit-fm.pages.dev/design-book/symbol.svg?v=S05.3-04" alt="" width="42" height="54"><div><p lang="en">Holy Spirit FM</p><h2>聖靈FM</h2></div></header><figure class="ws-r05-cafe-art"><div class="ws-r06-scroll-window"><img src="/images/holy-spirit-fm/scroll.webp" alt="宋畫風格山水長卷" width="1600" height="480"></div><figcaption><span>一路行走，一路讀經</span><span lang="en">A journey through Scripture</span></figcaption></figure><div class="ws-r06-portal-copy"><p>讓聖言走進生活，讓花鳥山水承載福音。</p><p lang="en">Scripture, art and Gospel ministry.</p><a class="hsfm-cafe-home-link ws-r05-portal-cta" href="https://holy-spirit-fm.pages.dev/">進入聖靈FM <span lang="en">Visit Holy Spirit FM</span></a></div><figure class="ws-r06-portal-volumes"><figcaption><span lang="en">A Living Scroll</span><strong>靈溪山澗</strong><span>山水間，聖言常新。</span></figcaption><div class="ws-r06-cover-triptych"><img src="/images/holy-spirit-fm/cover-01.webp" alt="松樹與溪流" width="400" height="1200" loading="lazy"><img src="/images/holy-spirit-fm/cover-02.webp" alt="水岸與遠山" width="400" height="1200" loading="lazy"><img src="/images/holy-spirit-fm/cover-03.webp" alt="墨竹與溪山" width="400" height="1200" loading="lazy"></div></figure></article>';
 const field=poster.closest('.field, .hsfm-cafe-portal');
 if(field&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('ws-r06-cafe-merci')){
 const veil=document.createElement('div');veil.className='ws-r06-cafe-merci';veil.setAttribute('aria-hidden','true');veil.innerHTML='<div class="ws-r06-merci-leaf left"></div><div class="ws-r06-merci-leaf right"></div>';
 // The same continuous landscape divides into two leaves; neither holds back the actual calendar.
 field.append(veil);sessionStorage.setItem('ws-r06-cafe-merci','1');
 const finish=()=>veil.remove();veil.addEventListener('animationend',e=>{if(e.target.classList.contains('right'))finish()});setTimeout(finish,1100);
 }
 }
}
function init(){if(!r&&!document.querySelector('#first-look-gallery'))return;if(window.top!==window){navigation();return} addHeader();gallery();polishCafe();navigation();
 let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;navigation()})}).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
