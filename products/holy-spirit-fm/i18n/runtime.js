'use strict';
(()=> {
 const D=window.__HS_EN, translate=makeTranslator(D.dictionary), url=new URL(location.href);
 const inEnglishPath=url.pathname==='/en'||url.pathname.startsWith('/en/');
 const mode=url.searchParams.get('lang')==='en'||(url.searchParams.get('lang')!=='zh'&&inEnglishPath)?'en':'zh';
 const english=mode==='en';
 const canonicalPath=p=>p.replace(/^\/en(?=\/|$)/,'')||'/';
 const languageURL=(value,lang=mode)=>{const u=new URL(value,document.baseURI);if(u.origin!==location.origin&&u.hostname!=='holy-spirit-fm.pages.dev')return u.href;let p=canonicalPath(u.pathname);if(!p.endsWith('/')&&!/\.html$/.test(p)&&!/#/.test(p))return u.href;u.pathname=(lang==='en'?'/en':'')+p;u.searchParams.delete('lang');return u.href;};
 function share(opts){
   if(!english)return opts;
   const u=new URL(opts.link||location.href,document.baseURI),id=u.pathname.match(/\/festive\/(bp-[12]-\d{2})(?:\/|$)/)?.[1],e=D.items[id],link=languageURL(u.href,'en');
   let next={...opts,link,title:translate(opts.title),text:translate(opts.text)};
   if(e&&opts.festive){
     const f={...opts.festive,...e,body:D.body,notes:D.notes,scripture:D.scripture,scriptureRef:D.scriptureRef};
     const heading=e.title+' · '+e.subject;
     const full=heading+'\n'+e.verse+'\n\n'+e.description+'\n\n'+e.conclusion+'\n\nRadiance · Only One Thing Is Needed\n'+D.scriptureRef+'\n'+D.scripture.join('\n')+'\n\n'+D.body+'\n'+link;
     f.fullText=full;
     next={...next,title:e.title+' · Radiance',text:heading+'\n'+e.verse+'\n'+e.message+'\n'+e.conclusion,festive:f,src:typeof next.src==='string'?next.src.replace(/(share-bp-[12]-\d{2})\.png$/,'$1-en.png'):next.src};
   }
   return next;
 }
 window.HSI18N={mode,english,t:translate,languageURL,share};
 document.documentElement.lang=english?'en':'zh-Hant';
 function scan(root){
   if(!english||!root)return;
   if(root.nodeType===Node.TEXT_NODE){const p=root.parentElement;if(p&&!p.closest('script,style,svg,textarea,[data-hs-no-translate]')){const t=translate(root.data);if(t!==root.data)root.data=t;}return;}
   if(root.nodeType!==Node.ELEMENT_NODE&&root.nodeType!==Node.DOCUMENT_NODE)return;
   if(root.nodeType===Node.ELEMENT_NODE&&root.closest('script,style,svg,[data-hs-no-translate]'))return;
   const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))scan(n);
   const attrs=['alt','title','aria-label','placeholder','content'];
   const elements=root.nodeType===Node.ELEMENT_NODE?[root,...root.querySelectorAll('[alt],[title],[aria-label],[placeholder],meta[content]')]:[...root.querySelectorAll('[alt],[title],[aria-label],[placeholder],meta[content]')];
   for(const e of elements){if(e.closest('svg,[data-hs-no-translate]'))continue;for(const a of attrs){if(!e.hasAttribute(a))continue;if(a==='content'&&!e.matches('meta[name=description],meta[property="og:title"],meta[property="og:description"]'))continue;const v=e.getAttribute(a),t=translate(v);if(v!==t)e.setAttribute(a,t)}}
   const anchors=root.nodeType===Node.ELEMENT_NODE&&root.matches('a[href]')?[root]:[...root.querySelectorAll('a[href]')];
   for(const a of anchors){const raw=a.getAttribute('href');if(!raw||raw.startsWith('#')||/^(mailto:|tel:|javascript:|data:|blob:)/i.test(raw)||a.target==='_blank')continue;const u=new URL(raw,document.baseURI);if(u.origin!==location.origin&&u.hostname!=='holy-spirit-fm.pages.dev')continue;if(!u.pathname.endsWith('/')&&!/\.html$/.test(u.pathname))continue;const next=languageURL(u.href,'en');if(next!==a.href)a.href=next;}
 }
 function start(){
   if(english){scan(document);const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')scan(r.target);else if(r.type==='attributes')scan(r.target);else for(const n of r.addedNodes)scan(n)}});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['alt','title','aria-label','placeholder','href']});}
   if(document.querySelector('.festive-social-card'))return;
   const control=document.createElement('nav');control.className='hs-language-control';control.setAttribute('aria-label',english?'Reading language':'閱讀語言 / Reading language');control.dataset.hsNoTranslate='';
   for(const [lang,label] of [['zh','繁體中文'],['en','English']]){const a=document.createElement('a');a.textContent=label;a.lang=lang==='zh'?'zh-Hant':'en';a.href=languageURL(location.href,lang);if(lang===mode)a.setAttribute('aria-current','page');control.append(a)}
   document.body.append(control);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
