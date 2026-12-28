const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.REVIEW_BASE||'http://127.0.0.1:4173';
const paths={church:['/church/visit/?passageReview=1','main#welcome'],magazine:['/p2/realm.html?section=02&passageReview=1','#field iframe'],emmaus:['/emmaus/?passageReview=1','main.workspace'],olive:['/p2/realm.html?section=04&passageReview=1','#field iframe']};
(async()=>{const b=await chromium.launch({headless:true});const records=[];fs.mkdirSync('artifacts/passage-review-r04',{recursive:true});try{
 for(const [realm,[path,target]] of Object.entries(paths)){
  const page=await b.newPage({viewport:{width:1440,height:900}});
  await page.goto(base+path,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__wsPassagePilot?.state().ready,null,{timeout:60000});
  const veil=page.locator('.ws-passage[data-review="r04"]'),seal=veil.locator('button').first();assert.equal(await veil.count(),1);
  await veil.locator('img').evaluateAll(async xs=>Promise.all(xs.map(x=>x.decode())));assert.equal(new Set(await veil.locator('img').evaluateAll(xs=>xs.map(x=>x.src))).size,4);
  assert((await veil.locator('img').evaluateAll(xs=>xs.map(x=>getComputedStyle(x).objectFit))).every(v=>v==='cover'));
  await page.locator(target).evaluate(e=>window.__originalReviewTarget=e);
  await page.evaluate(()=>document.fonts.ready);
  const first=await seal.boundingBox(),range=await page.evaluate(()=>window.__wsPassagePilot.state().range);
  await page.screenshot({path:'artifacts/passage-review-r04/'+realm+'-01.png'});
  await page.mouse.move(40,300);await page.mouse.wheel(0,range*.3);await page.waitForFunction(()=>window.__wsPassagePilot.state().p>.24);
  const mid=await seal.boundingBox();for(const k of ['x','y','width','height'])assert(Math.abs(first[k]-mid[k])<1.2,realm+' '+k);
  await page.mouse.wheel(0,-range*.16);await page.waitForFunction(()=>window.__wsPassagePilot.state().p<.20);
  await page.mouse.wheel(0,range*.5);await page.waitForFunction(()=>window.__wsPassagePilot.state().p>.55);
  await page.screenshot({path:'artifacts/passage-review-r04/'+realm+'-02.png'});
  const p=await page.evaluate(()=>window.__wsPassagePilot.state().p);await seal.click();
  await page.waitForFunction(()=>window.__wsPassagePilot.state().clickProgress>.35);const f=await page.evaluate(()=>window.__wsPassagePilot.state().freeze);assert(Math.abs(p-f)<.03);
  await page.screenshot({path:'artifacts/passage-review-r04/'+realm+'-click.png'});
  await page.waitForFunction(r=>document.documentElement.dataset.wsPassageComplete===r,realm);
  assert.equal(await veil.count(),0);assert.equal(await page.locator('html').getAttribute('data-ws-passage-target-ready'),'true');assert(await page.locator(target).evaluate(e=>e===window.__originalReviewTarget));
  await page.screenshot({path:'artifacts/passage-review-r04/'+realm+'-content.png'});
  records.push({realm,desktop:true,reverse:true,midClick:true,sameTarget:true,fixedSeal:true,viewport:'1440x900'});await page.close();
  const mobile=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await mobile.goto(base+path,{waitUntil:'domcontentloaded'});await mobile.waitForFunction(()=>window.__wsPassagePilot?.state().ready,null,{timeout:60000});
  const mv=mobile.locator('.ws-passage[data-review="r04"]');await mv.locator('img').evaluateAll(async xs=>Promise.all(xs.map(x=>x.decode())));
  await mobile.screenshot({path:'artifacts/passage-review-r04/'+realm+'-mobile-01.png'});
  await mv.evaluate(e=>e.scrollTop=e.scrollHeight*.28);await mobile.waitForFunction(()=>window.__wsPassagePilot.state().p>.4);
  await mobile.screenshot({path:'artifacts/passage-review-r04/'+realm+'-mobile-02.png'});
  await mv.evaluate(e=>e.scrollTop=e.scrollHeight);await mobile.waitForFunction(r=>document.documentElement.dataset.wsPassageComplete===r,realm);assert(await mobile.locator(target).count()===1);await mobile.close();
  const reduced=await b.newPage({reducedMotion:'reduce'});await reduced.goto(base+path,{waitUntil:'domcontentloaded'});assert.equal(await reduced.locator('.ws-passage[data-review="r04"]').count(),0);await reduced.close();records.push({realm,mobile:true,reduced:true,viewport:'390x844'});
 }
 const page=await b.newPage();await page.goto(base+'/experiments/passage-curation-r04/',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('.realm').count(),4);assert.equal(await page.locator('.plate img').count(),16);await page.locator('.plate img').evaluateAll(async xs=>Promise.all(xs.map(x=>x.decode())));assert.equal(await page.locator('.relationship li').count(),24);
 await page.goto(base+'/p2/realm.html?section=06&passageReview=1',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('.ws-passage').count(),0);assert.equal(await page.locator('[data-hsfm-calendar]').count(),1);await page.close();
 console.log('Four-quartet review: desktop/mobile, reverse, midway click, native identity, reduced motion, direct Cafe',records);
}finally{await b.close();fs.writeFileSync('artifacts/passage-review-r04/records.json',JSON.stringify(records,null,2))}})().catch(e=>{console.error(e);process.exit(1)});
