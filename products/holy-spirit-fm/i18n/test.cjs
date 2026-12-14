'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const origin='http://127.0.0.1:4173';
const english=JSON.parse(fs.readFileSync(path.join(__dirname,'festive-en.json'),'utf8')).items;
(async()=>{
 const browser=await chromium.launch();
 try{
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
    await page.locator('#hs-order-quantity').fill('5');await page.waitForFunction(()=>document.querySelector('#hs-order-message').value.includes('Sets requested: 5 (50 bookmarks)'));
    assert((await page.locator('#hs-order-message').inputValue()).includes('/en/#festive-order'));
    await page.locator('#festive-order').screenshot({path:'festive-bilingual-order-'+width+'.png'});
    for(const id of Object.keys(english).filter(id=>id.startsWith('bp-1-'))){
      const e=english[id];
      await page.goto(origin+'/en/festive/'+id+'/',{waitUntil:'domcontentloaded'});
      await page.locator('main .festive-work-poem').waitFor();
      assert.equal(await page.locator('main .festive-work-poem').innerText(),e.description);
      assert.equal(await page.locator('main .festive-work-conclusion').innerText(),e.conclusion);
      assert((await page.locator('meta[property="og:image"]').getAttribute('content')).endsWith(id+'-en.png'));
      const four=['bp-1-04','bp-1-05','bp-1-06','bp-1-10'].includes(id);
      if(four){assert.equal(await page.locator('.festive-full-art .gc-r07-art-title').innerText(),'Only One Thing Is Needed');await page.locator('.festive-full-art img').evaluate(i=>i.decode());}
      await page.locator('.cross-share-button').click();
      assert.equal(await page.locator('.festive-share-reading .festive-work-poem').innerText(),e.description);
      const whats=decodeURIComponent(await page.locator('[data-platform="whatsapp"]').getAttribute('href'));
      assert(whats.includes(e.message)&&whats.includes('/en/festive/'+id+'/'));
      if(four){assert.equal(await page.locator('.hs-festive-full-art .gc-r07-art-title').innerText(),'Only One Thing Is Needed');await page.locator('#hs-platform-share').screenshot({path:'festive-bilingual-'+id+'-'+width+'.png'});}
    }
    await page.goto(origin+'/en/design-book/',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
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
      await within('.scroll-mast .scroll-index');await within('.hero h1');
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
      assert.equal(await page.locator('#cover-title').evaluate(e=>getComputedStyle(e).writingMode),'horizontal-tb');
      await page.locator('.cover-enter').click();
      await page.waitForFunction(()=>document.querySelector('main').dataset.bookState==='open');
      await within('#first-reading .article-head');
      assert.equal(await page.locator('#first-reading .columns').evaluate(e=>getComputedStyle(e).columnCount),'1');
      await page.screenshot({path:'design-book-en-mobile-'+width+'.png'});
    }finally{await page.close();}
  }
  // Every published route has a Chinese and English HTML counterpart.
  const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['en','images','i18n'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()&&e.name==='index.html'?[path.join(dir,e.name)]:[]);
  for(const file of walk('dist')){const counterpart=path.join('dist','en',path.relative('dist',file));assert(fs.existsSync(counterpart),counterpart);}
  console.log('Bilingual routes, independent readings, English share cards, order inquiry and Design Book passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
