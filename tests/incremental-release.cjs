'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const base=(process.env.RELEASE_TEST_BASE||'http://127.0.0.1:4173').replace(/\/$/,'');
const out='artifacts/incremental-release';
const live=process.env.RELEASE_TEST_PHASE==='live';
const plan=JSON.parse(fs.readFileSync(process.env.RELEASE_PLAN||'release-scope.json','utf8'));
const scopes=new Set(plan.scopes);
const church=scopes.has('church'),emmaus=scopes.has('emmaus'),sunday=scopes.has('sunday');
async function checkSunday(root,rowSelector,data){
 const status=root.locator('.ws-sunday-source-status');
 await status.waitFor({state:'attached',timeout:30000});
 assert.ok((await status.textContent()).includes(data.date.replaceAll('-','/')));
 const rows=await root.locator(rowSelector).evaluateAll(items=>items.map(row=>({
   time:row.querySelector('time')?.textContent,
   title:row.querySelector('strong')?.textContent,
   detail:row.querySelector('small, p')?.textContent,
 })));
 assert.deepEqual(rows,data.schedule.map(({time,title,detail})=>({time,title,detail})));
}

async function checkScriptures(root,selector,data){
 const verses=await root.locator(selector).allTextContents();
 assert.equal(verses.length,data.scriptures.length);
 for(const [index,{reference,text}] of data.scriptures.entries()){
   assert.ok(verses[index].includes(reference) && verses[index].includes(text),reference);
 }
}
async function capture(page,path){if(live)return;for(let i=0;i<3;i++){try{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path,timeout:45000});return}catch(e){if(!/captureScreenshot|Unable to capture screenshot/.test(String(e))||i===2)throw e;await page.waitForTimeout(600*(i+1))}}}
async function navigate(page,path){const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:60000});assert.ok(response?.ok(),path+' HTTP '+response?.status());}

fs.mkdirSync(out,{recursive:true});
const report=[];
(async()=>{
 if(!scopes.size){fs.writeFileSync(out+'/report.json',JSON.stringify({plan,checks:'fingerprint-only'},null,2));return}
 const browser=await chromium.launch({args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
  let sundayData;
  if(sunday||church){
   const response=await fetch(base+'/data/church/current-sunday.json?release='+plan.commit,{cache:'no-store',signal:AbortSignal.timeout(15000)});
   assert.ok(response.ok,'Sunday programme HTTP '+response.status);
   const payload=Buffer.from(await response.arrayBuffer());
   assert.equal(createHash('sha256').update(payload).digest('hex'),plan.sunday_sha256,'Sunday programme differs from the staged release');
   sundayData=JSON.parse(payload);
  }
  for(const [device,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
   const started=Date.now();
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
   const page=await context.newPage();
   const errors=[];
   const aliases=[];
   // The staged desktop browser verifies redirects. Both devices still enter
   // the approved layouts through the actual homepage controls.
   if(!live&&device==='desktop'){
     if(church)aliases.push(['/church/','/church/visit/'],['/first-look-editorial/church.html','/church/visit/'],['/church/about/','/church/visit/']);
     if(emmaus)aliases.push(['/first-look-editorial/bible.html','/emmaus/'],['/#first-look-bible','/emmaus/']);
   }
   // Each legacy redirect is tested in a fresh tab, at navigation commit.
   // The actual destination readiness is tested separately via the P2 click.
   // Waiting for the destination's entire script/iframe load here duplicates
   // the reader test and can time out when the redirect interrupts goto.
   for(const [old,dest] of aliases){
    const aliasPage=await context.newPage();
    try{
      const arrived=aliasPage.waitForURL(u=>u.origin===new URL(base).origin&&u.pathname===dest,{waitUntil:'commit',timeout:60000});
      const initiated=aliasPage.goto(base+old,{waitUntil:'commit',timeout:60000}).catch(e=>{
        if(!/ERR_ABORTED|interrupted by another navigation/i.test(String(e)))throw e;
      });
      await Promise.all([arrived,initiated]);
      assert.equal(new URL(aliasPage.url()).pathname,dest);
      report.push({device,legacyEntry:old,destination:dest});
    }finally{await aliasPage.close()}
   }
   page.on('pageerror',e=>errors.push(e.message));
   try {
    // The homepage navigation must remain click-only, for all seven realms.
    if(plan.changed_routes.includes('/')||plan.changed_paths.some(p=>p==='static/js/first-look-host.js'||p==='static/css/sevenfold-dawn.css')){
      await navigate(page,'/');
      const menu=page.locator('.sites-home-nav--floating .sites-home-nav__details');
      await menu.locator('summary').click();
      await page.waitForFunction(()=>document.querySelector('.sites-home-nav--floating .sites-home-nav__details')?.open===true);
      const links=menu.locator('.sites-home-nav__panel-links > a');
      assert.equal(await links.count(),8);
      const initial=page.url();
      const expected=await links.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
      assert.deepEqual(expected,['#first-look-church','/p2/realm.html?section=02','/emmaus/','/p2/realm.html?section=04','/dawn-library/?passage=1','/p2/realm.html?section=06','/cinema/?passage=1','/dore/search/']);
      for(const link of await links.all()){
        if(device==='desktop')await link.hover({timeout:15000});
        await link.focus();
        assert.equal(await menu.locator('iframe').count(),0,'Menu must not load a hover preview');
        assert.equal(page.url(),initial,'Hover/focus must not navigate');
      }
      await menu.locator('summary').click();
      await page.waitForFunction(()=>!document.querySelector('.sites-home-nav--floating .sites-home-nav__details')?.open);
      report.push({device,homeMenuClickOnly:true,entries:expected.length,noPreviewIframe:true});
    }
    const host=page.locator('.ws-p2-sevenfold-host');
    const living=page.frameLocator('.ws-p2-sevenfold-host>iframe');
    if(church||sunday){
    await navigate(page,'/');
    await host.waitFor({state:'attached'});
    await living.locator('.showcase').waitFor({state:'attached',timeout:60000});
    await page.evaluate(()=>{
      const h=document.querySelector('.ws-p2-sevenfold-host');
      scrollTo({top:h.getBoundingClientRect().top+scrollY+innerHeight*4.25,behavior:'instant'});
    });
    // Homepage scroll clock maps 4.25vh to the fully open Church (3.25
    // on the inner clock), before Magazine starts at inner 3.36.
    await page.waitForFunction(()=>{
      const stage=document.querySelector('.ws-p2-sevenfold-host>iframe')?.contentDocument?.querySelector('.showcase');
      return stage?.dataset.p2Phase==='church'&&Number(stage.dataset.p2Progress)>=2.37;
    },null,{timeout:60000});
    await living.locator('.church-folio__identity-link').waitFor({state:'visible',timeout:60000});
    if(sunday){
      const folio=living.locator('.church-schedule-source .sunday-schedule');
      await checkSunday(folio,'.worship-row',sundayData);
      assert.ok((await folio.locator('h3').textContent()).includes(sundayData.theme));
      assert.ok((await folio.locator('.sunday-schedule__top').textContent()).includes(sundayData.serviceTime));
      await checkScriptures(living,'.church-folio__scripture-grid p',sundayData);
    }
    if(church)await capture(page,out+'/'+device+'-homepage-p2.png');
    await Promise.all([page.waitForURL(u=>u.pathname==='/p2/church-tour.html',{timeout:60000}),living.locator('.church-folio__identity-link').click({timeout:45000})]);
    await page.waitForFunction(()=>document.body.classList.contains('ready')&&!!window.__churchGuide?.status&&window.__churchMinistryAudit?.().chapters===7,null,{timeout:90000});
    assert.equal(new URL(page.url()).searchParams.get('art'),'folded-full');
    if(church&&!live){
      await page.locator('[data-chapter="2"]').click();
      await page.waitForFunction(()=>window.__churchMinistryAudit?.().selected===2&&Math.abs(window.__churchGuide.status().at-94)<.2);
      await capture(page,out+'/'+device+'-tour.png');
    }
    if(sunday){
      await page.locator('[data-chapter="6"]').click();
      await page.waitForFunction(()=>window.__churchMinistryAudit?.().sundayVisible);
      const programme=page.locator('.ws-ministry-story__sunday');
      await checkSunday(programme,'.ws-ministry-story__sunday-row',sundayData);
      assert.equal(await programme.locator('footer').textContent(),sundayData.location);
    }
    await navigate(page,church?'/church/visit/?art=folded&current=r227':'/church/visit/#sunday');
    if(sunday){
      const programme=page.locator('#sunday');
      await checkSunday(programme,'.ws-church-sunday-row',sundayData);
      await checkScriptures(programme,'.ws-church-scriptures p',sundayData);
      await programme.getByRole('heading',{name:sundayData.theme,exact:true}).waitFor({state:'attached'});
      assert.ok((await programme.locator('.ws-church-lead').textContent()).includes(sundayData.serviceTime));
      const gathering=page.locator('[data-gathering="sunday"]');
      await gathering.waitFor({state:'attached'});
      const liveWeek=await page.evaluate(async ()=>window.WestsideSunday.isCurrent(await window.WestsideSunday.ready));
      if(liveWeek){
        assert.equal(await gathering.locator('p').textContent(),sundayData.serviceTime);
        assert.equal(await gathering.locator('.church-visit__gathering-note').textContent(),sundayData.location);
      }
      report.push({device,scope:'sunday',date:sundayData.date,sha256:plan.sunday_sha256,checked:['p2','tour','visit']});
    }
    if(church){
    await page.waitForFunction(count=>document.querySelector('main')?.dataset.r229Ready==='1'&&document.querySelectorAll('.ws-church-scriptures p').length===count,sundayData.scriptures.length);
    assert.equal(new URL(page.url()).searchParams.get('art'),'folded-full');
    const water=await page.evaluate(()=>({gestures:new Set([...document.querySelectorAll('.r225-joins path[data-r227-current]')].map(e=>e.dataset.gesture)).size,main:document.querySelectorAll('[data-seam="0"][data-branch="main"]').length,tributary:document.querySelectorAll('[data-seam="0"][data-branch="tributary"]').length,fields:document.querySelectorAll('.r225-field path').length,glass:getComputedStyle(document.body,'::after').backdropFilter}));
    assert.equal(water.gestures,7);assert.ok(water.main>0);assert.equal(water.tributary,0);assert.equal(water.fields,1152);assert.ok(water.glass.includes('22px'));
    await capture(page,out+'/'+device+'-church-r234.png');
    if(!live){
      await page.route('**/api/church-intake',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ready:false})}));
      for(const type of ['newcomer','join','decision','prayer']){
        await navigate(page,'/church/forms/?type='+type);
        await page.waitForFunction(()=>document.body.dataset.r222Ready==='1'&&document.querySelectorAll('.r225-field path').length>0);
        assert.equal(await page.locator('#church-submit').isDisabled(),true);
        assert.equal(await page.locator('[name="consent"]').count(),1);
      }
      await page.unroute('**/api/church-intake');
    }
    report.push({device,churchActualClick:true,tourReady:true,water,...(!live&&{worshipChapter:true,forms:4})});
    }
    }
    if(emmaus){
    // Enter the actual live P2 Emmaus link rather than proving only a direct URL.
    await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:60000});
    const menu=page.locator('.sites-home-nav--floating .sites-home-nav__details');
    await menu.locator('summary').click();
    const link=menu.locator('a[data-realm="03"]');
    await Promise.all([page.waitForURL(u=>u.pathname==='/emmaus/',{timeout:60000}),link.click({timeout:45000})]);
    await page.waitForFunction(()=>window.EMMAUS_CANON_READER?.selected.join(',')==='42,24'&&document.querySelectorAll('.chapter-verse').length===53&&window.EMMAUS_NOTES?.ready===true,null,{timeout:60000});
    assert.equal(await page.locator('.controls').isVisible(),false);
    assert.equal(await page.locator('.workhead,.proof-title').count(),0,'obsolete external proof masthead must not render');
    assert.equal(await page.locator('body > main.workspace').count(),1);
    assert.ok(await page.locator('main.workspace').evaluate(e=>Math.abs(e.getBoundingClientRect().top+scrollY)<=2),'approved workspace must start without a duplicate heading');
    assert.equal(await page.locator('.chapter-verse').count(),53);
    await page.waitForFunction(()=>document.querySelectorAll('.composition:not([hidden]) .field-ink [data-weave-family="a"]').length===17&&document.querySelectorAll('.composition:not([hidden]) .field-ink [data-weave-family="b"]').length===17);
    if(device==='desktop')await page.waitForFunction(()=>document.querySelectorAll('.composition:not([hidden]) [data-prelude-route]').length===6&&document.querySelectorAll('.composition:not([hidden]) [data-role="study-boundary"]').length===6);
    if(!live){
      const row=page.locator('.chapter-verse[data-verse="27"]').first();
      await row.locator('.verse-note-trigger').click();
      const editor=row.locator('.verse-note-editor');
      await editor.fill('Production regression note — isolated browser');
      await page.waitForFunction(()=>document.querySelector('.note-save-state')?.textContent.includes('已儲存於此瀏覽器'));
      assert.equal(await page.locator('.summary-note-editor[data-note-verse="27"]').inputValue(),'Production regression note — isolated browser');
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>document.querySelector('.verse-note-editor[data-note-verse="27"]')?.value==='Production regression note — isolated browser',null,{timeout:60000});
      await capture(page,out+'/'+device+'-emmaus-note.png');
      const nav=page.locator('.booklist button[data-book="40"]:visible').first();
      await nav.click();
      await page.waitForFunction(()=>window.EMMAUS_CANON_READER?.selected.join(',')==='40,1',null,{timeout:60000});
      assert.equal(new URL(page.url()).pathname,'/emmaus/');
      assert.ok(await page.locator('.chapter-verse:visible').count()>0);
    }
    // R13.4 explicit approval: the native black W is replaced by the common site rail.
    // The original homepage-return and right-side book/chapter controls must still work.
    const homeSeal=page.locator('main.workspace .canon-controls .ws-r09-integrated a.ws-r05-logo');
    await homeSeal.waitFor({state:'visible'});
    assert.equal(await homeSeal.count(),1);
    assert.equal(await page.locator('.emmaus-home-link:visible').count(),0,'obsolete black W must not compete with common rail');
    assert.equal(await page.locator('.composition .chapter-head a.seal').count(),0);
    const homeGeometry=await homeSeal.evaluate(e=>{const row=e.closest('.ws-r09-integrated').getBoundingClientRect(),logo=e.getBoundingClientRect(),nav=e.closest('.ws-r09-integrated').querySelector('summary').getBoundingClientRect(),sel=e.closest('.canon-controls').querySelector('.canon-selection').getBoundingClientRect();return {leftGap:Math.abs(logo.left-row.left),rightGap:Math.abs(row.right-nav.right),navRight:nav.right,logoRight:logo.right,selectionTop:sel.top,railBottom:row.bottom,selectionRight:sel.right,viewport:innerWidth}});
    assert.ok(homeGeometry.leftGap<=2&&homeGeometry.rightGap<=2&&homeGeometry.navRight>homeGeometry.viewport*.80&&homeGeometry.logoRight<homeGeometry.navRight,'shared rail logo left and square navigation right');
    assert.ok(homeGeometry.selectionTop>=homeGeometry.railBottom-2,'native book/chapter controls retain their own row below the rail');
    assert.equal(await homeSeal.getAttribute('href'),'/');
    await Promise.all([page.waitForURL(u=>u.origin===new URL(base).origin&&u.pathname==='/',{waitUntil:'commit',timeout:60000}),homeSeal.click({timeout:30000,noWaitAfter:true})]);
    await page.locator('.ws-p2-sevenfold-host').waitFor({state:'attached',timeout:60000});
    report.push({device,emmausHomeReturn:true,emmausActualClick:true,notesReady:true,verseCount:53,interwovenFamilies:[17,17],...(!live&&{emmausNotePersisted:true,bookNavigationSamePage:true})});
    }
    assert.deepEqual(errors,[],'Church/Emmaus browser exceptions: '+errors.join('; '));
    const smoke=[['one','/one/','#cover-books'],['olive','/olive/','.olive-home-stage'],['dawn','/dawn-library/','#p205-prior'],['cinema','/shupian/','#grid'],['fond','/fond/','body']];
    for(const [scope,path,selector] of smoke){
      if(!scopes.has(scope))continue;
      await navigate(page,path);await page.locator(selector).first().waitFor({state:'attached',timeout:30000});
      assert.ok((await page.locator('body').innerText()).trim().length>0,path+' empty page');
      report.push({device,scope,path,smoke:true});
    }
    if(scopes.has('olive')){
      const profiles=['huang-shuhua','david-pawson','derek-prince','jerry-lai','jiang-xiuqin','kang-lai-chang','kou-shao-en','rick-warren','stephen-tong','tong-liu','watchman-nee','yu-hong-jie'];
      // Test every shared folio. The mobile browser uses iPhone-like viewport and touch.
      const folioContext=device==='mobile'?await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,reducedMotion:'reduce',serviceWorkers:'block'}):context;
      const folioPage=await folioContext.newPage();
      try{
       for(const slug of profiles){
        await navigate(folioPage,'/olive/'+slug+'/');
        await folioPage.locator('.ws-r05-masthead').waitFor({state:'visible',timeout:30000});
        await folioPage.evaluate(()=>document.fonts.ready);
        assert.equal(await folioPage.locator('.ws-r05-masthead:visible').count(),1,slug+' single visible masthead');
        assert.equal(await folioPage.locator('.sites-layer-header').count(),0,slug+' no legacy header at first paint');
        const geometry=await folioPage.evaluate(()=>{
         const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,top:r.top,bottom:r.bottom}};
         const bounds=[...document.querySelectorAll('.olive-editorial__folio,.olive-editorial__portrait,.olive-editorial__type,.olive-editorial__library,.ws-r05-logo,.ws-r05-menu summary')].map(box);
         for(const e of document.querySelectorAll('.olive-editorial h1 span')){const range=document.createRange();range.selectNodeContents(e);bounds.push(box(range));}
         return {viewport:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,scale:window.visualViewport?.scale||1,bounds,logo:box(document.querySelector('.ws-r05-logo')),menu:box(document.querySelector('.ws-r05-menu summary'))};
        });
        assert.ok(geometry.viewport<=width+2&&geometry.scroll<=geometry.viewport+2&&Math.abs(geometry.scale-1)<0.02,slug+' no horizontal expansion '+JSON.stringify(geometry));
        assert.ok(geometry.bounds.every(r=>r.left>=-2&&r.right<=geometry.viewport+2),slug+' full content visible '+JSON.stringify(geometry));
        assert.ok(geometry.menu.left>geometry.logo.right,slug+' navigation is right of masthead');
        if(slug==='huang-shuhua'){
         await folioPage.locator('.olive-editorial__biography').getByRole('heading',{name:'宣教與建造教會'}).waitFor();
         await folioPage.waitForFunction(()=>{const i=document.querySelector('.olive-editorial__portrait img');return i?.complete&&i.naturalWidth>0;},null,{timeout:30000});
         await capture(folioPage,out+'/'+device+'-olive-huang-profile.png');
        }
        report.push({device,scope:'olive',profile:slug,viewport:geometry.viewport,scrollWidth:geometry.scroll,scale:geometry.scale,headerCount:1,geometryPassed:true});
       }
      }finally{await folioPage.close();if(folioContext!==context)await folioContext.close();}
    }
   }catch(e){await page.screenshot({path:out+'/'+device+'-failure.png',timeout:5000}).catch(()=>{});report.push({device,error:String(e),errors});throw e}
   finally{
    await context.close();
    console.log('RELEASE_BROWSER_DEVICE',device,`${((Date.now()-started)/1000).toFixed(1)}s`);
   }
  }
 }finally{fs.writeFileSync(out+'/report.json',JSON.stringify({plan,report},null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
