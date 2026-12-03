'use strict';
// Revalidate the current main release after a metadata-only skip-ci commit superseded the previous deployment.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=(process.env.RELEASE_TEST_BASE||'http://127.0.0.1:4173').replace(/\/$/,'');
const out='artifacts/production-browser-entry';
fs.mkdirSync(out,{recursive:true});
const report=[];
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
  for(const [device,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
   const page=await context.newPage();
   const errors=[];
   for(const [old,dest] of [['/church/','/church/visit/'],['/first-look-editorial/church.html','/church/visit/'],['/first-look-editorial/bible.html','/emmaus/'],['/#first-look-bible','/emmaus/']]){
    await page.goto(base+old,{waitUntil:'domcontentloaded'});
    await page.waitForURL(u=>u.pathname===dest,{timeout:60000});
   }
   page.on('pageerror',e=>errors.push(e.message));
   try {
    await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:60000});
    const host=page.locator('.ws-p2-sevenfold-host');
    await host.waitFor({state:'attached'});
    const dawn=page.frameLocator('.ws-p2-sevenfold-host>iframe');
    const olive=dawn.frameLocator('#p205-prior');
    const release=olive.frameLocator('#p2-0103-original');
    const living=release.frameLocator('#proof-original');
    await living.locator('.showcase').waitFor({state:'attached',timeout:60000});
    await page.evaluate(()=>{
      const h=document.querySelector('.ws-p2-sevenfold-host');
      scrollTo({top:h.getBoundingClientRect().top+scrollY+innerHeight*4.25,behavior:'instant'});
    });
    // Homepage scroll clock maps 4.25vh to the fully open Church (3.25
    // on the inner clock), before Magazine starts at inner 3.36.
    await page.waitForFunction(()=>{
      const dawn=document.querySelector('.ws-p2-sevenfold-host>iframe')?.contentDocument;
      const olive=dawn?.getElementById('p205-prior')?.contentDocument;
      const release=olive?.getElementById('p2-0103-original')?.contentDocument;
      const stage=release?.getElementById('proof-original')?.contentDocument?.querySelector('.showcase');
      return stage?.dataset.p2Phase==='church'&&Number(stage.dataset.p2Progress)>=2.37;
    },null,{timeout:60000});
    await living.locator('.church-folio__identity-link').waitFor({state:'visible',timeout:60000});
    await page.screenshot({path:out+'/'+device+'-homepage-p2.png'});
    await Promise.all([page.waitForURL(u=>u.pathname==='/p2/church-tour.html',{timeout:60000}),living.locator('.church-folio__identity-link').click({timeout:45000})]);
    await page.waitForFunction(()=>document.body.classList.contains('ready')&&!!window.__churchGuide?.status&&window.__churchMinistryAudit?.().chapters===7,null,{timeout:90000});
    assert.equal(new URL(page.url()).searchParams.get('art'),'folded-full');
    await page.locator('[data-chapter="2"]').click();
    await page.waitForFunction(()=>window.__churchMinistryAudit?.().selected===2&&Math.abs(window.__churchGuide.status().at-94)<.2);
    await page.screenshot({path:out+'/'+device+'-tour.png'});
    // Enter the actual live P2 Emmaus link rather than proving only a direct URL.
    await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:60000});
    await host.waitFor({state:'attached'});
    await release.locator('#em-reader-open').waitFor({state:'attached',timeout:60000});
    await page.evaluate(()=>{
      const h=document.querySelector('.ws-p2-sevenfold-host');
      scrollTo({top:h.getBoundingClientRect().top+scrollY+innerHeight*9.30,behavior:'instant'});
    });
    await release.locator('#em-reader-open').waitFor({state:'visible',timeout:60000});
    await Promise.all([page.waitForURL(u=>u.pathname==='/emmaus/',{timeout:60000}),release.locator('#em-reader-open').click({timeout:45000})]);
    await page.waitForFunction(()=>window.EMMAUS_CANON_READER?.selected.join(',')==='42,24'&&document.querySelectorAll('.chapter-verse').length===53&&window.EMMAUS_NOTES?.ready===true,null,{timeout:60000});
    const row=page.locator('.chapter-verse[data-verse="27"]').first();
    await row.locator('.verse-note-trigger').click();
    const editor=row.locator('.verse-note-editor');
    await editor.fill('Production regression note — isolated browser');
    await page.waitForFunction(()=>document.querySelector('.note-save-state')?.textContent.includes('已儲存於此瀏覽器'));
    assert.equal(await page.locator('.summary-note-editor[data-note-verse="27"]').inputValue(),'Production regression note — isolated browser');
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('.verse-note-editor[data-note-verse="27"]')?.value==='Production regression note — isolated browser',null,{timeout:60000});
    await page.screenshot({path:out+'/'+device+'-emmaus-note.png'});
    const nav=page.locator('.booklist button[data-book="40"]:visible').first();
    await nav.click();
    await page.waitForFunction(()=>window.EMMAUS_CANON_READER?.selected.join(',')==='40,1',null,{timeout:60000});
    assert.equal(new URL(page.url()).pathname,'/emmaus/');
    assert.ok(await page.locator('.chapter-verse:visible').count()>0);
    assert.deepEqual(errors,[],'Browser exceptions: '+errors.join('; '));
    report.push({device,homeP2:true,churchActualClick:true,tourReady:true,worshipChapter:true,emmausActualClick:true,emmausNotePersisted:true,bookNavigationSamePage:true});
   }catch(e){await page.screenshot({path:out+'/'+device+'-failure.png'}).catch(()=>{});report.push({device,error:String(e),errors});throw e}
   finally{await context.close()}
  }
 }finally{fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
