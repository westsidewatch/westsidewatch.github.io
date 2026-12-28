const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.WS_BASE||'http://127.0.0.1:4173';
(async()=>{let b=await chromium.launch({headless:true});fs.mkdirSync('artifacts/r08',{recursive:true});try{
for(const [w,h] of [[1440,1000],[768,1024],[390,844]]){
const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});p.setDefaultTimeout(45000);
await p.goto(base+'/church/visit/?chrome=0',{waitUntil:'domcontentloaded'});await p.locator('.r218-mast-register .r218-seal').waitFor({state:'visible'});assert.equal(await p.locator('.ws-r05-masthead:visible').count(),0);await p.screenshot({path:'artifacts/r08/church-no-chrome-'+w+'.png'});
await p.goto(base+'/p2/realm.html?section=06&chrome=0',{waitUntil:'domcontentloaded'});
let daily=p.locator('#christmas-scroll[data-scripture-ready=true]');await daily.waitFor({state:'visible'});let banner=p.locator('[data-source-banner]');await banner.locator('.ws-r08-banner-works img').first().waitFor({state:'visible'});
assert.equal(await p.locator('.ws-r05-masthead:visible').count(),0);assert.equal(await p.locator('.ws-r08-register .ws-r08-daylight-seal').count(),1);
let cal=p.locator('[data-hsfm-calendar]');await p.locator('.hsfm-cal-day').first().waitFor({state:'visible'});
assert.equal(await daily.getAttribute('data-scripture-date'),await cal.getAttribute('data-selected-date'));
assert.equal(await daily.getAttribute('data-scripture-id'),await cal.getAttribute('data-verse-id'));
assert.equal(await p.locator('.ws-r08-hsfm-wordmark').getAttribute('src'),'https://holy-spirit-fm.pages.dev/design-book/wordmark-stacked.svg?v=S05.3-01');
assert(Number(await banner.getAttribute('data-edition-count'))>=9,'all current official sections');
const geom=await p.evaluate(()=>{let r=e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}};return {daily:r(document.querySelector('#christmas-scroll')),right:r(document.querySelector('.ws-r08-paired-scroll>img')),cal:r(document.querySelector('.ws-r08-calendar-panel')),bg:getComputedStyle(document.querySelector('.ws-r08-hsfm-panel')).backgroundImage,overflow:document.documentElement.scrollWidth-innerWidth,imgs:[...document.querySelectorAll('.ws-r08-hsfm-brand img,.ws-r08-paired-scroll>img,#christmas-scroll>img')].map(i=>({ready:i.complete&&i.naturalWidth>0,width:i.naturalWidth,height:i.naturalHeight}))}});
assert(geom.overflow<=2,'horizontal overflow');
assert(geom.cal.y>=geom.daily.y+geom.daily.h,'calendar below top visual');
assert(geom.bg.includes('ed09b/paper.webp'));
assert(geom.imgs.every(i=>i.ready),'real artwork and logo load');
if(w>700){assert(Math.abs(geom.daily.y-geom.right.y)<2,'pair starts aligned');assert(Math.abs(geom.daily.h-geom.right.h)<2,'pair heights equal');assert(Math.abs(geom.daily.w-geom.right.w)<2,'pair widths equal')}
const first=await banner.getAttribute('data-edition');await banner.locator('[data-banner-step="1"]').click();assert.notEqual(await banner.getAttribute('data-edition'),first);
assert(await p.locator('#christmas-scroll .daily-scroll-share').isVisible());
const other=cal.locator('button[data-date]').first();await other.click();await p.waitForFunction(()=>document.querySelector('#christmas-scroll')?.dataset.scriptureDate===document.querySelector('[data-hsfm-calendar]')?.dataset.selectedDate,{},{timeout:45000});assert.equal(await daily.getAttribute('data-scripture-id'),await cal.getAttribute('data-verse-id'));
await p.screenshot({path:'artifacts/r08/cafe-no-chrome-'+w+'.png',fullPage:true});
console.log(w,geom);
await p.close();}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
