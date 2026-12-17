'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const origin='http://127.0.0.1:4173';
async function verifyEnglishCover(page,width){
 await page.locator('#cover-title').waitFor({state:'visible'});
 await page.evaluate(()=>document.fonts.ready);
 const layout=await page.evaluate(()=>{
   const el=document.querySelector('#cover-title'),cover=document.querySelector('#thread .line-visual'),aperture=document.querySelector('.cover-aperture'),imprint=document.querySelector('.cover-imprint'),subtitle=document.querySelector('.cover-english');
   const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
   const words=[...el.querySelectorAll('.en-cover-word')].map(e=>{const range=document.createRange();range.selectNodeContents(e);const r=range.getBoundingClientRect();return {word:e.textContent,left:r.left,right:r.right,top:r.top,bottom:r.bottom};});
   return {mode:getComputedStyle(el).writingMode,title:rect(el),cover:rect(cover),aperture:rect(aperture),imprint:rect(imprint),subtitle:rect(subtitle),words};
 });
 assert.equal(layout.mode,'horizontal-tb');
 assert.deepEqual(layout.words.map(w=>w.word),['Wind','through','Nine','Windows']);
 assert(layout.title.left>=layout.cover.left+layout.cover.width*.51-1,'title leaves paper jacket');
 assert(layout.title.top>=layout.imprint.bottom+2,'title overlaps imprint');
 assert(layout.title.bottom<=layout.aperture.top-2,'title overlaps aperture: '+JSON.stringify(layout));
 assert(layout.title.bottom<layout.subtitle.top,'title overlaps subtitle');
 for(const [i,w] of layout.words.entries()){
   assert(w.left>=layout.title.left-1&&w.right<=layout.title.right+1,'word overflows jacket: '+JSON.stringify(w));
   if(i)assert(w.top>=layout.words[i-1].bottom-2,'words overlap: '+JSON.stringify(layout.words));
 }
 await page.locator('#thread .line-visual').screenshot({path:'design-book-en-cover-r03-'+width+'.png'});
}
const english=JSON.parse(fs.readFileSync(path.join(__dirname,'festive-en.json'),'utf8')).items;
(async()=>{
 const browser=await chromium.launch();
 try{
  // B04-A01 independent composition: verify real original/flower/VI/fonts and collect visual proof.
  if(fs.existsSync('dist/b04-alto/index.html'))for(const width of [1440,1024,390]){
    const p=await browser.newPage({viewport:{width,height:900}});
    try{
      const res=await p.goto(origin+'/b04-alto/',{waitUntil:'load'});assert.equal(res.status(),200);
      await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
      const result=await p.evaluate(async()=>{const b=document.querySelector('.hero'),im=document.querySelector('.art img'),v=document.querySelector('.verse'),s=document.querySelector('.seal'),c=document.querySelector('.copy');const r=e=>{const a=e.getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,bottom:a.bottom,width:a.width,height:a.height}};const bg=getComputedStyle(b).backgroundImage.match(/url\(["']?(.*?)["']?\)/);let image=new Image();image.src=bg[1];await image.decode();await document.fonts.load('400 24px "Zhuque Fangsong"','耶和華');await document.fonts.load('400 24px "Instrument Serif"','The LORD');return {hero:r(b),art:r(im),verse:r(v),seal:r(s),copy:r(c),original:im.naturalWidth/im.naturalHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,notice:document.querySelectorAll('.hs-christmas-notice,iframe').length,fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)}});assert(!result.overflow,JSON.stringify(result));assert.equal(result.notice,0);assert(Math.abs(result.original-1/3)<.005);assert(result.seal.width>=44);assert(result.seal.bottom<=result.hero.bottom);assert(result.fonts.some(f=>f.includes('Instrument Serif')));assert(result.fonts.some(f=>f.includes('Zhuque Fangsong')));if(width>680)assert(result.art.right<result.verse.left);else assert(result.art.bottom<result.verse.top);
      await p.screenshot({path:'editorial-b04-alto-'+width+'.png',fullPage:true});
    }finally{await p.close()}
  }
  const card=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
  try{for(const id of Object.keys(english).filter(id=>id.startsWith('bp-1-'))){
   await card.goto(origin+'/en/festive/'+id+'/share-card.html',{waitUntil:'load'});
   await card.locator('.festive-social-composition img').evaluate(i=>i.decode());
   assert.equal(await card.locator('.festive-social-card h1').innerText(),english[id].title);
   await card.locator('.festive-social-card').screenshot({path:'dist/images/festive/share-'+id+'-en.png',timeout:15000});
  }}finally{await card.close()}
  for(const width of [1440,390]){
   const page=await browser.newPage({viewport:{width,height:900}});
   page.setDefaultTimeout(15000);await page.clock.setFixedTime(new Date('2026-12-14T13:00:00Z'));
   try{
    await page.goto(origin+'/en/',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    assert.equal(await page.locator('.hs-language-control a[aria-current=page]').innerText(),'English');
    assert.equal(await page.locator('.hsfm-publication img').count(),1);
    assert((await page.locator('.hsfm-publication').innerText()).includes('closes December 19'));
    assert((await page.locator('.hsfm-publication img').getAttribute('src')).includes('bp-1-01-front'));
    await page.locator('#hs-order-quantity').fill('5');await page.waitForFunction(()=>document.querySelector('#hs-order-message').value.includes('Sets requested: 5 (50 bookmarks)'));
    assert((await page.locator('#hs-order-message').inputValue()).includes('/en/#festive-order'));
    await page.locator('#festive-order').screenshot({path:'festive-bilingual-order-'+width+'.png'});
    for(const id of Object.keys(english).filter(id=>id.startsWith('bp-1-'))){
      const e=english[id];
      await page.goto(origin+'/en/festive/'+id+'/',{waitUntil:'domcontentloaded'});
      await page.locator('main .festive-work-poem').waitFor();
      assert.equal(await page.locator('main .festive-work-poem').innerText(),e.description);
      assert.equal(await page.locator('main .festive-work-conclusion').innerText(),await page.evaluate(id=>window.__HS_EN.items[id].conclusion,id));
      assert((await page.locator('meta[property="og:image"]').getAttribute('content')).endsWith(id+'-en.png'));
      const four=['bp-1-04','bp-1-05','bp-1-06','bp-1-10'].includes(id);
      if(four){assert.equal(await page.locator('.festive-full-art .gc-r07-art-title').innerText(),'Steadfast Love and Faithfulness');await page.locator('.festive-full-art img').evaluate(i=>i.decode());}
      await page.locator('.cross-share-button').click();
      assert.equal(await page.locator('.festive-share-reading .festive-work-poem').innerText(),e.description);
      const whats=decodeURIComponent(await page.locator('[data-platform="whatsapp"]').getAttribute('href'));
      assert(whats.includes(e.message)&&whats.includes('/en/festive/'+id+'/'));
      if(four){assert((await page.locator('.festive-share-reading .festive-scripture figcaption').innerText()).includes('Genesis 24:27'));assert.equal(await page.locator('.hs-festive-full-art .gc-r07-art-title').innerText(),'Steadfast Love and Faithfulness');await page.locator('#hs-platform-share').screenshot({path:'festive-bilingual-'+id+'-'+width+'.png'});}
    }
    await page.goto(origin+'/en/design-book/',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await verifyEnglishCover(page,width);
    await page.locator('.cover-enter').click();
    // Opening the book uses document.startViewTransition(); its update callback is asynchronous.
    await page.waitForFunction(()=>document.querySelector('main').dataset.bookState==='open');
    await page.locator('#first-reading').waitFor({state:'visible'});
    const first=page.locator('#first-reading h3').filter({hasText:'The History of Salvation'});
    const last=page.locator('#end h3').filter({hasText:'The Holy Spirit Is Lord'});
    await first.waitFor({state:'visible'});await last.waitFor({state:'visible'});
    assert.equal(await first.innerText(),'The History of Salvation');
    assert.equal(await last.innerText(),'The Holy Spirit Is Lord');
    assert.equal(await page.locator('main .scene').count(),9);
    assert(await page.locator('#first-reading .columns').evaluate(e=>!/[\u3400-\u9fff]/.test(e.innerText)));
    await page.screenshot({path:'design-book-bilingual-'+width+'.png'});
    await page.locator('.hs-language-control a[lang="zh-Hant"]').click();
    await page.waitForURL(origin+'/design-book/');
    assert.equal(await page.locator('html').getAttribute('lang'),'zh-Hant');
    assert.equal(await page.locator('#cover-title').evaluate(e=>getComputedStyle(e).writingMode),'vertical-rl');
   }finally{await page.close()}
  }

  // S05.3-03: validate text ranges inside all seven cells after real font load, at breakpoint edges too.
  {
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    try{
      await page.goto(origin+'/en/',{waitUntil:'domcontentloaded'});
      await page.evaluate(()=>document.fonts.ready);
      for(const width of [320,390,650,651,768,980,981,1024,1280,1440,1920,2048,2560]){
        await page.setViewportSize({width,height:900});
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const cells=await page.locator('.scroll-index .index-leaf').evaluateAll(links=>links.map(a=>{
          const cell=a.getBoundingClientRect(),labels=[...a.querySelectorAll('.index-num,.index-zh,.index-en')].filter(e=>e.getClientRects().length).map(e=>{
            const range=document.createRange();range.selectNodeContents(e);
            return {text:e.textContent,font:getComputedStyle(e).fontFamily,rects:[...range.getClientRects()].map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom}))};
          });return {left:cell.left,right:cell.right,top:cell.top,bottom:cell.bottom,labels};
        }));
        assert.equal(cells.length,7);
        for(const c of cells)for(const label of c.labels){
          assert.match(label.font,/^"?Instrument Serif/i,label.text+' serif navigation');
          for(const r of label.rects)assert(r.left>=c.left-1.5&&r.right<=c.right+1.5&&r.top>=c.top-1.5&&r.bottom<=c.bottom+1.5,JSON.stringify({width,label:label.text,r,c}));
        }
        for(let i=1;i<cells.length;i++)assert(cells[i-1].right<=cells[i].left+1.5,'fold cells overlap at '+width);
        if(width===1440||width===390)await page.locator('header.scroll-mast').screenshot({path:'hsfm-serif-navigation-'+width+'.png'});
      }
      const cdp=await page.context().newCDPSession(page);
      try{await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root}=await cdp.send('DOM.getDocument');const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.scroll-index .index-zh'});const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});assert(fonts.some(f=>f.isCustomFont&&f.glyphCount>0&&/instrument\s*serif/i.test(f.familyName+' '+f.postScriptName)),JSON.stringify(fonts));}finally{await cdp.detach()}
    }finally{await page.close()}
  }
  // R02: narrow English mobile layouts, including the smallest 320px phone.
  for(const width of [320,430]){
    const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
    page.setDefaultTimeout(15000);
    const within=async selector=>{
      const el=page.locator(selector).first();await el.waitFor({state:'visible'});
      const box=await el.boundingBox();
      assert(box&&box.x>=-2&&box.x+box.width<=width+2,selector+' exceeds '+width+'px viewport: '+JSON.stringify(box));
    };
    try{
      await page.goto(origin+'/en/',{waitUntil:'domcontentloaded'});
      await within('.scroll-mast .scroll-index');await within('.hsfm-opening h1');await within('.hero h2');
      assert.equal(await page.locator('.scroll-index .index-en:visible').count(),7);
      assert.equal(await page.locator('.scroll-index .index-zh:visible').count(),0);
      await within('.hs-language-control');await within('#hs-order-title');
      await within('.hs-order-table');await within('#hs-order-copy');
      await page.locator('header.scroll-mast').screenshot({path:'festive-en-mobile-mast-'+width+'.png'});
      await page.locator('#festive-order').screenshot({path:'festive-en-mobile-order-'+width+'.png'});
      await page.goto(origin+'/en/festive/bp-1-07/',{waitUntil:'domcontentloaded'});
      await within('.festive-share-hero h1');await within('.festive-bookmark-spread');await within('.festive-work-poem');
      await page.locator('.cross-share-button').click();
      await within('#hs-platform-share');
      await page.locator('#hs-platform-share').screenshot({path:'festive-en-mobile-share-'+width+'.png'});
      await page.goto(origin+'/en/design-book/',{waitUntil:'domcontentloaded'});
      await within('#cover-title');
      await verifyEnglishCover(page,width);
      await page.locator('.cover-enter').click();
      await page.waitForFunction(()=>document.querySelector('main').dataset.bookState==='open');
      await within('#first-reading .article-head');
      assert.equal(await page.locator('#first-reading .columns').evaluate(e=>getComputedStyle(e).columnCount),'1');
      await page.screenshot({path:'design-book-en-mobile-'+width+'.png'});
    }finally{await page.close();}
  }
  for(const width of [768,1024,1920]){
    const page=await browser.newPage({viewport:{width,height:900}});
    try{await page.goto(origin+'/en/design-book/',{waitUntil:'domcontentloaded'});await verifyEnglishCover(page,width);}
    finally{await page.close();}
  }
  // Toronto deadline: December 19 remains open through 23:59; December 20 closes.
  for(const route of ['/','/en/','/festive/bp-1-01/','/en/festive/bp-1-01/']){
    const page=await browser.newPage({viewport:{width:390,height:844}});
    try{
      await page.clock.setFixedTime(new Date('2026-12-20T04:59:30Z'));
      await page.goto(origin+route,{waitUntil:'load'});
      const home=route==='/'||route==='/en/';
      const promo=page.locator('.hsfm-offer').first();
      assert.equal(await page.locator('.hs-christmas-notice').count(),0,'No promotional strip: '+route);
      if(home)await promo.waitFor({state:'visible'});
      await page.clock.setFixedTime(new Date('2026-12-20T05:00:00Z'));
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('.hs-christmas-notice').count(),0,'No promotional strip after deadline: '+route);
      if(home)assert.equal(await promo.isVisible(),false,'expired banner: '+route);
      if(home){assert(await page.locator('#festive-order-ended').isVisible());assert(await page.locator('.hsfm-air').isVisible());assert.equal(await page.locator('.hsfm-publication [data-e]').count(),4);}
    }finally{await page.close();}
  }
  // Every published route has a Chinese and English HTML counterpart.
  const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['en','images','i18n'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()&&e.name==='index.html'?[path.join(dir,e.name)]:[]);
  for(const file of walk('dist')){const counterpart=path.join('dist','en',path.relative('dist',file));assert(fs.existsSync(counterpart),counterpart);}
  console.log('Bilingual routes, independent readings, English share cards, order inquiry and Design Book passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
