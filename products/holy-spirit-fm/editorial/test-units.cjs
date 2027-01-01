'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
// R06: assert exact approved images, no tiling, decode and scroll long collections.
async function verifyPaintedShare(page){
  const d=page.locator('#hs-platform-share');
  await d.waitFor({state:'visible'});
  assert.equal(await d.locator('svg.hs-botanical,svg.hs-seed-sprig').count(),0,'No SVG botanical decoration');
  const art=d.locator('img.hs-spring-art');assert.equal(await art.count(),3);
  assert(await art.evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.every(i=>{
    if(!i.naturalWidth||getComputedStyle(i).display==='none'||!i.src.endsWith('.webp'))return false;
    const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
    const ctx=c.getContext('2d');ctx.drawImage(i,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height).data;
    let clear=0,solid=0;for(let j=3;j<pixels.length;j+=4){if(!pixels[j])clear++;if(pixels[j]===255)solid++}
    return clear>c.width*c.height*.12&&solid>50;
  })}),'Actual alpha transparency with visible original paint');
  assert.equal(await d.locator('.hs-painted-icon').count(),10);
  assert(await d.locator('.hs-painted-icon').evaluateAll(es=>es.every(e=>getComputedStyle(e,'::after').backgroundImage.includes('/share-ornaments/')&&getComputedStyle(e.querySelector('.hs-mini-landscape')).display==='none')));
}
async function verifySurface(page,selector,color,name){const el=page.locator(selector);assert.equal(await el.count(),1);const style=await el.evaluate(async(e)=>{const s=getComputedStyle(e),url=s.backgroundImage.match(/^url\("?(.*?)"?\)$/)?.[1];const image=new Image();image.src=url;await image.decode();return {image:url,color:s.backgroundColor,repeat:s.backgroundRepeat,size:s.backgroundSize,position:s.backgroundPosition,attachment:s.backgroundAttachment,width:image.naturalWidth,height:image.naturalHeight};});assert(style.image.endsWith('/editorial/materials/'+name+'.webp'),selector);assert.equal(style.color,color,selector);assert.equal(style.repeat,'no-repeat',selector);assert.equal(style.size,'cover',selector+' must fill the entire material field without gaps');assert.equal(style.position,'50% 50%',selector+' must center the uncropped field');assert.equal(style.width,1920);assert.equal(style.height,1280);if(selector.startsWith('.collection.')){assert.equal(style.attachment,'fixed',selector);for(const progress of [.25,.5,.75]){await el.evaluate((e,p)=>window.scrollTo(0,e.offsetTop+e.offsetHeight*p),progress);await page.waitForTimeout(100);assert.equal(await el.evaluate(e=>getComputedStyle(e).backgroundAttachment),'fixed');await page.screenshot({path:'editorial-r06-'+name+'-'+(await page.locator('html').getAttribute('lang'))+'-'+page.viewportSize().width+'-'+progress+'.png'});}await page.evaluate(()=>window.scrollTo(0,0));}}
async function verifyGold(page,selector){await verifySurface(page,selector,'rgb(210, 173, 101)','gold-r06');}
async function verifyPaper(page,selector,name){if(name==='banlan-red-paper')return verifySurface(page,selector,'rgb(144, 61, 50)','lacquer-r06');const el=page.locator(selector);assert.equal(await el.count(),1);const style=await el.evaluate(e=>{const s=getComputedStyle(e);return {image:s.backgroundImage,color:s.backgroundColor,repeat:s.backgroundRepeat,size:s.backgroundSize};});assert.equal(style.color,'rgb(242, 239, 228)',selector);assert.equal(style.repeat,'repeat',selector);assert.equal(style.size,'640px 640px',selector);const canonical=await page.evaluate(async()=>{const s=await(await fetch('/style.css')).text();return s.match(/--texture-plain-silk:(url\("[^"]+"\));/)[1]});assert.equal(style.image,canonical,selector+' canonical silk');}
(async()=>{const base='http://127.0.0.1:4173',manifest=await (await fetch(base+'/editorial/units.json')).json();assert.equal(manifest.units.length,13);assert.equal(manifest.leafCount,132);const browser=await chromium.launch({headless:true});try{for(const width of [1440,390])for(const lang of ['zh','en']){const prefix=lang==='en'?'/en':'',p=await browser.newPage({viewport:{width,height:900}});try{
await p.goto(base+prefix+'/?scripture=2026-12-27',{waitUntil:'domcontentloaded'});const daily=p.locator('#christmas-scroll[data-scripture-ready="true"]');await daily.waitFor({timeout:20000});assert.equal(await daily.getAttribute('data-scripture-date'),'2026-12-27');assert.equal(await daily.getAttribute('data-scripture-id'),'r09-JHN-13-34');assert.equal(await daily.getAttribute('data-scripture-source'),'central-r09');assert((await daily.locator('img').getAttribute('alt')).includes('John 13:34'));assert((await p.locator('.home-cross-share-notice').innerText()).includes('讓福音廣傳，請點十架分享'));
const dailyId=await daily.getAttribute('data-scripture-id');await daily.locator('[data-daily-scroll-share]').click();const dailyDialog=p.locator('#hs-platform-share');await dailyDialog.waitFor({state:'visible'});const pinnedURL=await dailyDialog.locator('.hs-url').inputValue();assert(pinnedURL.includes('scripture=2026-12-27')&&pinnedURL.includes('verse='+dailyId));await p.waitForFunction(()=>document.querySelector('#hs-platform-share [data-hs-save]').getAttribute('href')?.startsWith('blob:'));await dailyDialog.locator('.hs-close').click();
await p.locator('.hero-title [data-lingxi-cross-share]').click();await dailyDialog.waitFor({state:'visible'});assert((await dailyDialog.locator('.hs-url').inputValue()).includes('#scroll'));await p.waitForFunction(()=>document.querySelector('#hs-platform-share [data-hs-save]').getAttribute('href')?.startsWith('blob:'));await dailyDialog.locator('.hs-close').click();
// Media entries only use the verified public YouTube feed snapshot.
const media=p.locator('#hsfm-media');assert.equal(await media.count(),1);
assert.equal(await media.getByRole('heading').innerText(),lang==='en'?'Scripture in Motion':'福音影像');
const published=await (await p.request.get(base+'/editorial/youtube-public/videos.json')).json();
assert.equal(published.channel,'UCkpWfRYA3kpkXz2Sa1R8a7w');
const expected=[published.videos.find(v=>v.kind==='film'),...published.videos.filter(v=>v.kind==='song').slice(0,1),...published.videos.filter(v=>v.kind==='short').slice(0,3)];
assert.deepEqual(await media.locator('a').evaluateAll(as=>as.map(a=>[a.dataset.media,a.getAttribute('href'),a.target,a.rel])),[
 ['youtube','https://www.youtube.com/@HolySpiritFM3927','_blank','noopener'],
 ...expected.map(v=>[v.kind,'https://www.youtube.com/watch?v='+v.id,'_blank','noopener']),
 ['youtube','https://www.youtube.com/@HolySpiritFM3927','_blank','noopener'],
 ['instagram','https://www.instagram.com/holyspiritfm3927/','_blank','noopener'],
 ['facebook','https://www.facebook.com/profile.php?id=61589348082399','_blank','noopener']]);
assert.equal(await media.locator('iframe,script').count(),0);
assert(await media.locator('img').evaluateAll(async images=>{await Promise.all(images.map(async i=>{i.loading='eager';await i.decode()}));return images.every(i=>{const b=i.getBoundingClientRect();return i.naturalWidth>0&&i.naturalHeight>0&&Math.abs(b.height-b.width*9/16)<1;});}));
assert(await media.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&[...el.querySelectorAll('a')].every(a=>a.getBoundingClientRect().height>=43)}));
await media.screenshot({path:'editorial-home-media-'+lang+'-'+width+'.png'});
console.log('Official YouTube, author Facebook and Instagram media links verified',lang,width);
await p.goto(base+prefix+'/?scripture=2026-12-25',{waitUntil:'domcontentloaded'});await p.locator('#christmas-scroll[data-scripture-ready="true"]').waitFor({timeout:20000});assert.equal(await p.locator('#christmas-scroll').getAttribute('data-scripture-id'),'lk211');console.log('Daily calendar scroll, holiday, pinned URL and Lingxi Cross passed',lang,width);
await p.goto(base+prefix+'/editorial/');assert.equal(await p.locator('.topic-grid a,.cover-grid a').count(),13);await verifyGold(p,'.topic-grid a.gold');await verifyPaper(p,'.topic-grid a.red','banlan-red-paper');await verifyPaper(p,'.topic-grid a.spring','spring-paper');
const fonts=await p.evaluate(async()=>{const required=[['Zhuque Fangsong','春日聖言'],['Cinzel','Holy Spirit FM'],['Raleway','Editorial'],['Instrument Serif','Scripture and art']];return await Promise.all(required.map(async ([family,sample])=>{const faces=await document.fonts.load('400 20px "'+family+'"',sample);return {family,loaded:faces.length>0&&faces.every(f=>f.status==='loaded')};}));});assert(fonts.every(f=>f.loaded),JSON.stringify(fonts));
const cdp=await p.context().newCDPSession(p);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root}=await cdp.send('DOM.getDocument');for(const [selector,pattern] of [['.topic-grid strong',/zhuque/i],['.topic-grid span[lang=en]',/raleway/i]]){const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector});const result=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});assert(result.fonts.some(f=>f.isCustomFont&&pattern.test(f.familyName)&&f.glyphCount>0),JSON.stringify({selector,fonts:result.fonts}));}await cdp.detach();
console.log('Editorial webfonts loaded and rendered',lang,width);
const authorRows=require('./lingxi-author-supplement/readings.json').rows,authorNew=authorRows.filter(r=>r[1]===null).map((r,i)=>({r,no:String(133+i).padStart(3,'0')}));assert.equal(authorRows.length,28);assert.equal(authorNew.length,16);let authorExistingCount=0,authorNewCount=0;
let count=0,preview=0,shareCount=0;for(const id of manifest.units){const url=base+prefix+'/editorial/'+id+'/';const response=await p.goto(url);assert(response.ok(),url);assert.equal(await p.locator('main[data-editorial-template="r03"]').count(),1);if(id.startsWith('lingxi-')){
 assert.equal(await p.locator('.lingxi-author-preview .author-heading,.lingxi-author-preview > .lingxi-author-note,.lingxi-author-preview .author-edition-label,.lingxi-author-preview .status').count(),0,'Do not publish production-status prose among the reading leaves');
 const v=+id.slice(-2),orig=authorRows.filter(r=>r[0]===v&&r[1]!==null),extra=authorNew.filter(x=>x.r[0]===v);
 assert.deepEqual(await p.locator('[data-author-supplement]').evaluateAll(es=>es.map(e=>e.dataset.authorSupplement).sort()),orig.map(r=>String(r[1]).padStart(3,'0')).sort());
 assert.deepEqual(await p.locator('[data-supplement-leaf]').evaluateAll(es=>es.map(e=>e.dataset.supplementLeaf)),extra.map(x=>x.no));
 for(const r of orig){const item=p.locator('[data-leaf="'+String(r[1]).padStart(3,'0')+'"] [data-author-supplement]');assert.equal(await item.count(),1);assert.equal(await item.locator('blockquote').count(),2);assert((await item.innerText()).includes(r[7]));assert((await item.innerText()).includes(r[8]));assert.deepEqual(await item.locator('[data-author-existing-publication]').evaluateAll(es=>es.map(a=>a.getAttribute('href'))),(r[13]||[]).map(x=>prefix+x));}
 for(const {r,no} of extra){const item=p.locator('[data-supplement-leaf="'+no+'"]');assert.equal(await item.locator('img,.cross-share-button').count(),0,'No artificial illustration or share control for a text preview');assert.equal(await item.locator('blockquote').count(),2);assert((await item.locator('h3').innerText()).includes(r[3]));assert((await item.innerText()).includes(r[7]));assert((await item.innerText()).includes(r[8]));assert.deepEqual(await item.locator('[data-author-existing-publication]').evaluateAll(es=>es.map(a=>a.getAttribute('href'))),(r[13]||[]).map(x=>prefix+x));}
 authorExistingCount+=orig.length;authorNewCount+=extra.length;
}if(id==='lingxi-10'){assert.equal(await p.locator('[data-artwork="edition"]').count(),9);assert((await p.locator('main').innerText()).includes('καρπός'));}if(id==='faithfulness')await verifyGold(p,'.collection.gold');if(id==='celebrations')await verifyPaper(p,'.collection.red','banlan-red-paper');if(id==='spring')await verifyPaper(p,'.collection.spring','spring-paper');if(id==='spring'){assert.equal(await p.locator('header.intro .spring-theme').innerText(),'可安息的水邊');assert.equal(await p.locator('.spring-ten-grid [data-spring-id]').count(),10);assert.deepEqual(await p.locator('.spring-readings [data-spring-reading]').evaluateAll(es=>es.map(e=>e.dataset.springReading)),Array.from({length:10},(_,i)=>'s'+String(i+1).padStart(2,'0')));assert(await p.locator('.spring-readings [data-spring-reading]').evaluateAll(es=>es.every(e=>e.querySelector('p[lang="zh-Hant"]')?.textContent.trim().length>20&&e.querySelector('p[lang="en"]')?.textContent.trim().length>40&&e.querySelector('.ref')?.textContent.trim())));assert.equal(await p.locator('[data-spring-reading="s05"] .ref').innerText(),'Matthew 28:20');assert.equal(await p.locator('.spring-ten-grid [data-spring-id="s05"] .ref').innerText(),'馬太福音 28:20 · Matthew 28:20');assert.equal(await p.locator('.spring-ten-grid [data-spring-id="s05"] h3 span[lang="zh-Hant"]').innerText(),'桃李滿門');assert.equal(await p.locator('.spring-ten-grid [data-spring-id="s05"] h3 span[lang="en"]').innerText(),'A Legacy in Bloom');assert((await p.locator('[data-spring-reading="s05"] p[lang="zh-Hant"]').innerText()).includes('碩果累累'));assert((await p.locator('[data-spring-reading="s05"] p[lang="en"]').innerText()).includes('Christ’s commission'));assert.equal(await p.locator('.spring-readings[data-hs-no-translate]').count(),1);assert(await p.locator('header.intro .spring-theme').isVisible());}assert.equal(await p.locator('header.intro .editorial-scripture').count(),1);assert((await p.locator('header.intro .scripture-pair blockquote').allTextContents()).every(x=>x.trim().length>10),id);assert.equal(await p.locator('header.intro .scripture-pair blockquote').count(),2);assert.match(await p.locator('header.intro .scripture-pair div[lang="zh-Hant"] blockquote').evaluate(e=>getComputedStyle(e).fontFamily),/^"?Zhuque Fangsong/);assert.match(await p.locator('header.intro .scripture-pair div[lang="en"] blockquote').evaluate(e=>getComputedStyle(e).fontFamily),/^"?Instrument Serif/);assert.match(await p.locator('header.intro h2 span[lang=en]').evaluate(e=>getComputedStyle(e).fontFamily),/^"?Raleway/);assert.equal(await p.locator('html').getAttribute('lang'),lang==='en'?'en':'zh-Hant');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');const images=await p.locator('main img').evaluateAll(async imgs=>{await Promise.all(imgs.map(async i=>{i.loading='eager';await i.decode()}));return imgs.every(i=>i.naturalWidth>0&&i.naturalHeight>0&&getComputedStyle(i).objectFit==='contain')});assert(images,id+' artwork');const shareEntries=p.locator('.editorial-cross-entry');const expectedShare=id==='celebrations'?6:id==='faithfulness'?4:id==='spring'?10:await p.locator('[data-artwork="preview"]').count();assert.equal(await shareEntries.count(),expectedShare,id);assert.equal(await shareEntries.locator('.cross-share-button').count(),expectedShare,id+' cross buttons');shareCount+=expectedShare;if(expectedShare&&width===1440){await shareEntries.first().locator('.cross-share-button').click();const dialog=p.locator('#hs-platform-share');assert(await dialog.isVisible());if(id!=='celebrations'&&id!=='faithfulness')await verifyPaintedShare(p);const reading=dialog.locator('.editorial-reading');assert.equal(await reading.count(),1,id);if(id==='spring'){assert(await dialog.evaluate(e=>e.classList.contains('is-spring-share')));const art=dialog.locator('img.hs-spring-art');assert.equal(await art.count(),3);assert(await art.evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.every(i=>i.naturalWidth>0&&getComputedStyle(i).display!=='none'&&i.src.endsWith('.webp'))}));assert(await dialog.locator('svg.hs-botanical,svg.hs-seed-sprig').evaluateAll(es=>es.every(e=>getComputedStyle(e).display==='none')));}else assert(!(await dialog.evaluate(e=>e.classList.contains('is-spring-share'))));assert((await reading.locator('p[lang="zh-Hant"]').textContent()).trim().length>20,id);assert((await reading.locator('p[lang="en"]').textContent()).trim().length>40,id);for(const language of ['zh','en','both'])assert.equal(await reading.locator('[data-copy-language="'+language+'"]').count(),1,id);await dialog.locator('.hs-close').click();}count+=await p.locator('[data-leaf]').count();preview+=await p.locator('[data-artwork="preview"]').count();if(id==='lingxi-06'||id==='faithfulness')await p.screenshot({path:'editorial-'+id+'-'+lang+'-'+width+'.png',fullPage:true});}
assert.equal(count,132);assert.equal(preview,14);assert.equal(shareCount,34);
await p.goto(base+prefix+'/');
await p.mouse.move(1,1);
assert.equal(await p.locator('.scroll-mast .mast-vi').evaluate(el=>getComputedStyle(el).opacity),'0.23');
assert.equal(await p.locator('.scroll-mast .title-slip .seal-characters,.scroll-mast .title-slip .seal-outline').count(),0);
assert.deepEqual(await p.locator('.scroll-mast .title-slip img.mast-symbol').evaluate(async el=>{await el.decode();const s=getComputedStyle(el);return [new URL(el.src).pathname,s.opacity,s.mixBlendMode,s.width,s.height]}),['/design-book/symbol.svg','0.23','multiply',width===390?'39px':'61px',width===390?'39px':'61px']);
assert(await p.evaluate(()=>[...document.scripts].some(el=>el.src.includes('scroll-index.js?v=S05.3-04'))));
// Verify the known publication routes rather than freezing the total number of links.
// Newly published collections must not break release solely by adding valid links.
const editorialLinks=p.locator('#editorial-entry a[href*="/editorial/"]');
const homeRoutes=await editorialLinks.evaluateAll(links=>links.map(a=>a.getAttribute('href')));
const editorialRoot=prefix+'/editorial/';
const requiredHomeRoutes=[
 '', 'celebrations/', 'faithfulness/', 'spring/', 'fruit-of-the-spirit/',
 'a-grain-of-wheat/', 'awakening-to-grace/',
 ...[1,2,3].map(i=>'awakening-to-grace/#set-'+i),
 'beatitudes/', 'beatitudes/',
 ...Array.from({length:8},(_,i)=>'beatitudes/beatitude-'+String(i+1).padStart(2,'0')+'/'),
 'i-am/', ...Array.from({length:8},(_,i)=>'i-am/i-am-'+String(i).padStart(2,'0')+'/')
].map(route=>editorialRoot+route);
const remainingHomeRoutes=homeRoutes.slice();
for(const route of requiredHomeRoutes){
 const at=remainingHomeRoutes.indexOf(route);
 assert(at>=0,'Missing homepage editorial link: '+route);
 remainingHomeRoutes.splice(at,1);
}
const checkedHomeRoutes=new Set();
for(const href of homeRoutes){
 const target=new URL(href,base);
 assert.equal(target.origin,new URL(base).origin,'External editorial link: '+href);
 assert(target.pathname.startsWith(editorialRoot),'Incorrect editorial locale: '+href);
 if(checkedHomeRoutes.has(target.pathname))continue;
 checkedHomeRoutes.add(target.pathname);
 const response=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(10000)});
 assert(response.ok,'Broken homepage editorial link: '+href+' (HTTP '+response.status+')');
 assert((response.headers.get('content-type')||'').includes('text/html'),'Non-HTML editorial destination: '+href);
 await response.body?.cancel();
}
console.log('Verified homepage editorial links',lang,width,homeRoutes.length,checkedHomeRoutes.size);
assert.deepEqual(await p.locator('#editorial-entry #edition-i-am a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),[prefix+'/editorial/i-am/',...Array.from({length:8},(_,i)=>prefix+'/editorial/i-am/i-am-0'+i+'/')]);
assert.equal(await p.locator('#edition-i-am .cross-share-button').count(),8);
assert.equal(await p.locator('#edition-beatitudes > a:first-child').getAttribute('href'),prefix+'/editorial/beatitudes/');
assert.equal(await p.locator('#edition-cats > a').getAttribute('href'),prefix+'/editorial/awakening-to-grace/');
assert(await p.locator('#edition-cats img').evaluate(async el=>{await el.decode();return el.naturalWidth===2100&&el.naturalHeight===700}));
assert(await p.evaluate(()=>getComputedStyle(document.querySelector('#edition-cats')).backgroundImage!==getComputedStyle(document.querySelector('#edition-grain')).backgroundImage));
assert.equal(await p.locator('#edition-beatitudes .cross-share-button').count(),8);
assert.equal(await p.locator('#edition-grain a').getAttribute('href'),prefix+'/editorial/a-grain-of-wheat/');assert.equal(await p.locator('#edition-fruit [data-fruit-id] img').count(),9);assert(await p.evaluate(()=>getComputedStyle(document.querySelector('#edition-fruit')).backgroundImage===getComputedStyle(document.querySelector('#volumes')).backgroundImage));assert.equal(await p.locator('#edition-fruit [data-editorial-direct]').count(),9);assert.equal(await p.locator('#edition-fruit .feature-enter').getAttribute('href'),prefix+'/editorial/fruit-of-the-spirit/');await p.evaluate(()=>document.fonts.ready);const titleCDP=await p.context().newCDPSession(p);try{await titleCDP.send('DOM.enable');await titleCDP.send('CSS.enable');const {root:titleRoot}=await titleCDP.send('DOM.getDocument');for(const theme of ['celebrations','faithfulness','spring']){const selector='#edition-'+theme+' .feature-title',el=p.locator(selector);assert.equal(await el.getAttribute('lang'),lang==='en'?'en':'zh-Hant');const style=await el.evaluate(e=>({family:getComputedStyle(e).fontFamily,weight:getComputedStyle(e).fontWeight}));assert.match(style.family,lang==='en'?/^Raleway/i:/^"Zhuque Fangsong"/i);assert.equal(style.weight,lang==='en'?'300':'400');const {nodeId}=await titleCDP.send('DOM.querySelector',{nodeId:titleRoot.nodeId,selector});const {fonts}=await titleCDP.send('CSS.getPlatformFontsForNode',{nodeId});assert(fonts.some(f=>f.isCustomFont&&f.glyphCount>0&&(lang==='en'?/raleway/i:/zhuque|朱雀/i).test(f.familyName+' '+f.postScriptName)),JSON.stringify({selector,lang,width,fonts}));}}finally{await titleCDP.detach();}await verifyGold(p,'#edition-faithfulness');await verifyPaper(p,'#edition-celebrations','banlan-red-paper');await verifyPaper(p,'#edition-spring','spring-paper');for(const theme of ['celebrations','faithfulness','spring'])await p.locator('#edition-'+theme).screenshot({path:'editorial-material-'+theme+'-'+lang+'-'+width+'.png'});assert.equal(await p.locator('#edition-spring .feature-title').innerText(),lang==='en'?'Beside Restful Waters':'可安息的水邊');assert.equal(await p.locator('#edition-spring .feature-title').isVisible(),true);assert.equal(await p.locator('#edition-spring [data-spring-id]').count(),10);await p.locator('#edition-spring img').evaluateAll(async imgs=>{await Promise.all(imgs.map(async i=>{i.loading='eager';await i.decode();if(i.naturalWidth!==360||i.naturalHeight!==1080)throw Error('Spring dimensions');}));});await p.locator('#scroll button').first().click();await p.waitForURL('**'+prefix+'/editorial/lingxi-01/');assert.equal(await p.locator('main[data-editorial-template]').count(),1);await p.goto(base+prefix+'/share/bm003/');assert.equal(await p.locator('h1').count(),1);await p.goto(base+prefix+'/festive/bp-1-06/');assert.equal(await p.locator('h1').count(),1);
await p.goto(base+prefix+'/editorial/fruit-of-the-spirit/fruit-03/');await p.locator('[data-editorial-direct="fruit-03"] .cross-share-button').click();await verifyPaintedShare(p);await p.locator('#hs-platform-share').screenshot({path:'painted-peace-'+lang+'-'+width+'.png'});
await p.goto(base+prefix+'/');
assert.deepEqual(await p.locator('#edition-cats .cat-jumps a').evaluateAll(els=>els.map(a=>a.getAttribute('href'))),[1,2,3].map(n=>prefix+'/editorial/awakening-to-grace/#set-'+n));
for(const id of ['edition-fruit','edition-grain','edition-cats','edition-i-am','edition-grain']){
 await p.locator('#'+id).evaluate(el=>window.scrollBy({top:el.getBoundingClientRect().top-document.querySelector('.scroll-mast').getBoundingClientRect().bottom+20,behavior:'instant'}));
 await p.waitForFunction(id=>{
  const mast=document.querySelector('.scroll-mast'),a=getComputedStyle(mast),b=getComputedStyle(document.getElementById(id));
  return mast.dataset.surface===id && ['backgroundImage','backgroundColor','backgroundSize','backgroundRepeat'].every(k=>a[k]===b[k]);
 },id,{timeout:6000});
}
await p.goto(base+prefix+'/editorial/awakening-to-grace/');
assert.deepEqual(await p.locator('.cat-set').evaluateAll(els=>els.map(el=>[el.id,...Array.from(el.querySelectorAll('.cat-grid a'),a=>a.pathname.split('/').at(-2))])),[0,1,2].map(s=>['set-'+(s+1),...[1,2,3,4].map(i=>'cat-'+String(4*s+i).padStart(2,'0'))]));
assert.equal(await p.locator('.cat-grid a').count(),12);
assert.equal(await p.locator('.cat-grid small').evaluateAll(els=>new Set(els.flatMap(e=>e.textContent.split(' · '))).size),17);
await p.locator('.cat-grid img').evaluateAll(imgs=>Promise.all(imgs.map(async i=>{i.loading='eager';await i.decode();if(i.naturalHeight!==i.naturalWidth*3)throw Error('Cat dimensions')})));
await p.goto(base+prefix+'/editorial/');
assert.equal(await p.locator('#edition-beatitudes .cross-share-button').count(),8);
await p.goto(base+prefix+'/editorial/i-am/');
assert.equal(await p.locator('.iam-head img').getAttribute('src'),'/images/ed09b/dao.png');
assert.equal(await p.locator('.iam-grid .cross-share-button').count(),8);
assert(await p.evaluate(()=>['body','.unit-mast','.unit-mast nav','main'].every(sel=>getComputedStyle(document.querySelector(sel)).backgroundImage.includes('/images/ed09b/paper.webp'))));
await p.goto(base+prefix+'/editorial/beatitudes/');
assert.equal(await p.locator('.beat #eight a').count(),8);
assert.equal(await p.locator('.beat .pair a').first().getAttribute('href'),prefix+'/festive/bp-1-09/');
assert.equal(await p.locator('.beat img').count(),10);
await p.locator('.beat img').evaluateAll(imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode()})));
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Beatitudes overflow');
assert.equal(await p.locator('.beat #eight .cross-share-button').count(),8);
assert.equal(await p.locator('.beat [data-festive-share="bp-1-09"] .cross-share-button').count(),1);
await p.locator('.beat [data-editorial-direct="beatitude-08"] .cross-share-button').click();
await verifyPaintedShare(p);
await p.goto(base+prefix+'/editorial/beatitudes/beatitude-01/');
assert.equal(await p.locator('[data-editorial-direct="beatitude-01"] .cross-share-button').count(),1);
// ED09-A: approved twelve covers, first volume and real individual bilingual sharing.
await p.goto(base+prefix+'/');
assert.equal(await p.locator('#edition-parables [data-parables-prologue]').count(),1);assert.equal(await p.locator('#edition-parables [data-parables-prologue] h3').innerText(),lang==='en'?'Why does Jesus speak in parables?':'耶穌為甚麼用比喻說話？');
assert.equal(await p.locator('#edition-parables .parable-grid figure').count(),10);
assert.equal(await p.locator('#edition-parables .cross-share-button').count(),10);
assert(await p.locator('#edition-parables').evaluate(el=>getComputedStyle(el).backgroundColor==='rgb(242, 232, 213)'));
await p.locator('#edition-parables .parable-cta').click();
await p.waitForURL('**'+prefix+'/editorial/parables/');
assert.equal(await p.locator('#volume-one [data-parable-id]').count(),10);
assert.equal(await p.locator('#twelve-covers [data-parable-id]').count(),12);
assert.equal(await p.locator('.parable-vol .cross-share-button').count(),22);
assert(await p.locator('.parable-grid img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()}));return imgs.every(i=>i.naturalWidth===360&&i.naturalHeight===1080)}));

const prologue=p.locator('[data-parables-prologue]');assert.equal(await prologue.count(),1);assert.equal(await prologue.locator('h2').innerText(),lang==='en'?'Why does Jesus speak in parables?':'耶穌為甚麼用比喻說話？');assert.equal(await prologue.locator('.prologue-three dd').count(),3);assert((await prologue.innerText()).includes(lang==='en'?'Let Scripture ask its questions of us.':'讓經文向我們提問。'));
const directory=p.locator('.parable-scroll'),dirLinks=directory.locator('.parable-scroll-link');
const expectedDir=Array.from({length:12},(_,i)=>prefix+'/editorial/parables/'+(i===0?'#volume-one':'volume-'+String(i+1).padStart(2,'0')+'/'));
assert.deepEqual(await dirLinks.evaluateAll(es=>es.map(a=>a.getAttribute('href'))),expectedDir);
assert(await dirLinks.evaluateAll(es=>es[0].getBoundingClientRect().left>es[11].getBoundingClientRect().left),'Scroll must read right-to-left to correspond to original ink art');
assert.deepEqual(await directory.locator('.parable-scroll-number').allTextContents(),Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')));
assert(await directory.locator('.parable-scroll-theme').evaluateAll(es=>es.every(e=>getComputedStyle(e).writingMode==='vertical-rl'&&e.textContent.trim().length>0&&e.scrollHeight<=e.clientHeight+1)));
if(width===1440){const usedColors=new Set();for(const link of await dirLinks.all()){await link.hover();const state=await link.evaluate(el=>{const hex=getComputedStyle(el).getPropertyValue('--vol-color').trim(),rgb='rgb('+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(', ')+')';return {hex,rgb,title:getComputedStyle(el.querySelector('.parable-scroll-theme')).color,number:getComputedStyle(el.querySelector('.parable-scroll-number')).color,wash:getComputedStyle(el,'::after').backgroundImage,x:getComputedStyle(el).getPropertyValue('--ink-x').trim(),y:getComputedStyle(el).getPropertyValue('--ink-y').trim()};});assert.equal(state.title,state.rgb,'Volume heading hover must use its exact colour');assert.equal(state.number,state.rgb,'Volume number hover must use its exact colour');assert(state.wash.includes('radial-gradient')&&state.wash.includes(state.x+' '+state.y),'Volume ink wash should center on its individual actual pictorial motif');usedColors.add(state.hex);}assert.equal(usedColors.size,12);await p.waitForTimeout(200);assert.equal(await dirLinks.last().evaluate(el=>getComputedStyle(el,'::after').opacity),'1');assert.equal(await dirLinks.first().evaluate(el=>getComputedStyle(el,'::after').opacity),'0');await p.locator('.parable-scroll-wrap').screenshot({path:'parables-volume-hover-'+lang+'.png'});console.log('Parables twelve individual volume colours and corresponding ink washes passed',lang);}

assert(await directory.evaluate(el=>{const wrap=el.parentElement;return wrap.scrollWidth>=wrap.clientWidth&&wrap.getBoundingClientRect().right<=innerWidth+1}));
await directory.locator('[data-volume="12"]').click();
await p.waitForURL('**'+prefix+'/editorial/parables/volume-12/');
assert.equal(await p.locator('.parable-catalogue h1').innerText(),lang==='en'?'Light and Eternity':'光明與永恆');
await p.goto(base+prefix+'/editorial/parables/');
await p.locator('.parable-scroll [data-volume="01"]').click();
assert.equal(new URL(p.url()).hash,'#volume-one');
await p.goto(base+prefix+'/editorial/parables/');
await p.locator('.parable-scroll-wrap').screenshot({path:'parables-scroll-directory-'+lang+'-'+width+'.png'});
console.log('Parables scroll directory: 12 vertical titles and linked volumes passed',lang,width);

assert(await p.locator('.parable-scroll').evaluate(async el=>{const url=getComputedStyle(el).backgroundImage.match(/url\("?(.*?)"?\)/)[1];const im=new Image();im.src=url;await im.decode();return im.naturalWidth===1200&&im.naturalHeight>0}));
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Parables collection overflow');
const p13=p.locator('#volume-one [data-parable-id="parable-13"]');
await p13.locator('a').click();await p.waitForURL('**'+prefix+'/editorial/parables/parable-13/');
assert.equal(await p.locator('.parable-pair h1').innerText(),lang==='en'?'The Sower':'撒種');
assert(await p.locator('.gospel-offering-footer-link a').count()===1);
await p.locator('[data-editorial-direct="parable-13"] .cross-share-button').click();await verifyPaintedShare(p);
console.log('Parables R06 collection and individual share passed',lang,width);
// R08 planned content remains readable but never appears as published artwork.
const catalogueCounts=[{"n":2,"total":11,"read":9,"related":1},{"n":3,"total":11,"read":10,"related":0},{"n":4,"total":8,"read":7,"related":0},{"n":5,"total":20,"read":19,"related":0},{"n":6,"total":8,"read":7,"related":0},{"n":7,"total":8,"read":5,"related":2},{"n":8,"total":19,"read":17,"related":1},{"n":9,"total":11,"read":8,"related":2},{"n":10,"total":17,"read":16,"related":0},{"n":11,"total":26,"read":21,"related":4},{"n":12,"total":13,"read":11,"related":1}];
await p.goto(base+prefix+'/editorial/parables/');
const actualCoverLinks=await p.locator('#twelve-covers figure > a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
assert.deepEqual(actualCoverLinks,[prefix+'/editorial/parables/#volume-one',...catalogueCounts.map(c=>prefix+'/editorial/parables/volume-'+String(c.n).padStart(2,'0')+'/')]);
await p.locator('#twelve-covers [data-parable-id="parable-02"] > a').click();
await p.waitForURL('**'+prefix+'/editorial/parables/volume-02/');
let totalEntries=0;
for(const c of catalogueCounts){
 const n=String(c.n).padStart(2,'0'),url=base+prefix+'/editorial/parables/volume-'+n+'/';
 if(c.n!==2){const response=await p.goto(url);assert(response.ok(),url)}
 const section=p.locator('.parable-catalogue');
 assert.equal(await section.locator('[data-ed09a-entry]').count(),c.total);
 assert.equal(await section.locator('[data-publication="cover"]').count(),1);
 assert.equal(await section.locator('[data-publication="reading"]').count(),c.read);
 assert.equal(await section.locator('[data-publication="related"]').count(),c.related);
 assert.equal(await section.locator('.catalogue-entries img, .catalogue-entries .cross-share-button').count(),0,'Unpublished bookmarks must have no fake art/share controls');
 assert.equal(await section.locator('.catalogue-cover img').getAttribute('src'),'/images/ed09a/cover-'+n+'.webp');
 await section.locator('.catalogue-cover img').evaluate(i=>i.decode());
 assert.equal(await section.locator('.catalogue-cover [data-editorial-direct="parable-'+n+'"] .cross-share-button').count(),1);
 assert.equal(await section.locator('.catalogue-nav a[aria-current="page"]').count(),1);
 assert.equal(await p.locator('.gospel-offering-footer-link a').count(),1);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Volume catalogue overflow '+n);
 totalEntries+=c.total;
}
assert.equal(totalEntries,152);
await p.goto(base+prefix+'/editorial/parables/parable-02/');
await p.locator('.parable-pair .parable-cta').click();
await p.waitForURL('**'+prefix+'/editorial/parables/volume-02/');
await p.locator('.catalogue-cover .cross-share-button').click();
await verifyPaintedShare(p);
console.log('Parables R08: 11 volumes, 152 reading entries and cover sharing passed',lang,width);

// R26: actual bilingual window collection, exact three chapters, click-through and prayer sharing.
await p.goto(base+prefix+'/');
const windowHome=p.locator('#edition-bible-windows');
assert.equal(await windowHome.count(),1);
assert.deepEqual(await windowHome.locator('[data-window-chapter]').evaluateAll(es=>es.map(e=>e.dataset.windowChapter)),['faith','hope','love']);
assert.deepEqual(await windowHome.locator('[data-window-leaf]').evaluateAll(es=>es.map(e=>e.dataset.windowLeaf)),['W01','W04','W09','W02','W05','W07','W03','W06','W08']);
assert.equal(await windowHome.locator('.cross-share-button').count(),9);
await windowHome.locator('h2 a').click();await p.waitForURL('**'+prefix+'/editorial/bible-windows/');
const windowCollection=p.locator('.bw-full');assert.equal(await windowCollection.count(),1);
assert.equal(await windowCollection.locator('[data-window-leaf]').count(),9);
assert(await windowCollection.locator('[data-window-leaf] img').evaluateAll(async es=>{await Promise.all(es.map(e=>e.decode()));return es.every(e=>e.naturalWidth===360&&e.naturalHeight===1080&&Math.abs(e.getBoundingClientRect().height/e.getBoundingClientRect().width-3)<.05)}));
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Nine Windows collection overflow');
await windowCollection.locator('[data-window-leaf="W05"] a').click();await p.waitForURL('**'+prefix+'/editorial/bible-windows/leaf-05/');
assert.equal(await p.locator('.bw-detail h1').innerText(),lang==='en'?'From Defeat to Victory':'反敗為勝');
assert.equal(await p.locator('.bw-poem cite a').count(),1);
assert.equal(await p.locator('.gospel-offering-footer-link a').count(),1);
await p.locator('[data-editorial-direct="window-05"] .cross-share-button').click();await verifyPaintedShare(p);
assert((await p.locator('.editorial-reading').innerText()).includes(lang==='en'?'Dear Heavenly Father':'親愛的天父'));
console.log('R26 Dawn at the Window: nine leaves, group order, art ratio, share prayer',lang,width);

assert.equal(authorExistingCount,12);assert.equal(authorNewCount,16);console.log('Lingxi author supplement: 12 original leaf readings and 16 text-only supplements verified',lang,width);
console.log('Editorial units passed',lang,width);
}finally{await p.close()}}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
