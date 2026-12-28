const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.WS_BASE||'http://127.0.0.1:4173';
const routes=[['01','/church/visit/'],['02','/p2/realm.html?section=02'],['03','/emmaus/'],['04','/p2/realm.html?section=04'],['05','/dawn-library/'],['06','/p2/realm.html?section=06'],['07','/cinema/']];
(async()=>{fs.mkdirSync('artifacts/r05',{recursive:true});const browser=await chromium.launch({headless:true});try{
for(const [device,viewport] of [['desktop',{width:1440,height:1000}],['mobile',{width:390,height:844}]]){
const page=await browser.newPage({viewport,reducedMotion:'reduce'});page.setDefaultTimeout(30000);
for(const [num,url] of routes){
await page.goto(base+url,{waitUntil:'domcontentloaded'});const head=page.locator('.ws-r05-masthead');await head.waitFor({state:'visible'});
assert.equal(await page.locator('body').getAttribute('data-ws-r05-realm'),num);
assert.equal(await head.locator('img').getAttribute('src'),'/images/westside-watch-masthead-landscape.svg');
assert.equal(await head.locator('.ws-r05-identity').count(),0,'no duplicate chapter identity');
assert.equal((await head.locator('summary').innerText()).trim(),'','navigation square only');
assert.equal(await head.locator('summary .ws-r08-index rect').count(),2);
assert.equal(await head.locator('summary').getAttribute('aria-label'),'開啟全站導航');
if(num==='01'){await page.locator('.r218-mast-register .r218-seal').waitFor({state:'visible'});assert.equal(await page.locator('.r218-mast-register .r218-seal').count(),1);assert((await page.locator('.r218-mast-register .r218-seal').evaluate(e=>getComputedStyle(e,'::before').maskImage)).includes('square-mother-v1/church.svg'));}

assert.equal(await head.locator('.ws-r05-menu nav a').count(),7);
assert.equal(await head.locator('[aria-current="page"]').count(),1);
let bound=await head.boundingBox();assert(bound.width<=viewport.width+1&&bound.height<=150);
await head.locator('summary').click();await head.locator('a[aria-current="page"]').waitFor({state:'visible'});await page.keyboard.press('Escape');
await page.screenshot({path:'artifacts/r05/'+device+'-'+num+'.png',animations:'disabled'});
if(num==='06'){
await page.locator('.hsfm-cal-day').first().waitFor({state:'visible'});await page.locator('.ws-r08-daily-scroll[data-scripture-ready=true]').waitFor({state:'visible',timeout:45000});assert.equal(await page.locator('.ws-r08-twins>section,.ws-r08-twins>a').count(),2);await page.locator('.ws-r08-banner-works img').first().waitFor({state:'visible',timeout:45000});assert(await page.locator('.hsfm-cal-day').count()>=28);
}
if(num==='01')assert(await page.locator('#gospel').count());
}
await page.goto(base+'/',{waitUntil:'domcontentloaded'});const gallery=page.locator('#first-look-gallery');await gallery.scrollIntoViewIfNeeded();assert.equal(await gallery.locator('.ws-r05-folio').count(),0);await gallery.locator('.ws-gallery-grid').waitFor({state:'visible'});
assert.equal(await gallery.locator('.ws-gallery-work').count(),8);
assert.equal(await gallery.locator('.ws-r05-caption-index').count(),8);
for(const el of await gallery.locator('.ws-gallery-square').all()){const b=await el.boundingBox();assert(Math.abs(b.width-b.height)<2,'eight squares retain aspect ratio')}
await gallery.screenshot({path:'artifacts/r05/'+device+'-eight-windows.png',animations:'disabled'});await page.close();
}console.log('R05: 7 real routes × 2 viewports; 8 apertures, official logos, menus, calendar, permanent scripture confirmed.');}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
