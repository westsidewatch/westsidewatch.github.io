const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
const dir='artifacts/church-r228';fs.mkdirSync(dir,{recursive:true});const report=[];
try{for(const [name,width,height] of [['desktop',1648,928],['tablet',768,1024],['mobile',390,844]]){
const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:4173/church/visit/?art=folded-full');
await page.waitForFunction(()=>document.querySelector('main')?.dataset.r228Ready==='1'&&document.querySelectorAll('.ws-church-scriptures p').length===3);
await page.evaluate(()=>document.fonts.ready);
const result=await page.evaluate(()=>({verses:[...document.querySelectorAll('.ws-church-scriptures p')].map(e=>({background:getComputedStyle(e).backgroundColor,radius:getComputedStyle(e).borderRadius,text:e.textContent,visible:e.getBoundingClientRect().height>0})),seams:[...document.querySelectorAll('.r225-joins path[data-r227-current]')].map(e=>({seam:e.dataset.seam,branch:e.dataset.branch,gesture:e.dataset.gesture,d:e.getAttribute('d'),mask:e.getAttribute('mask')})),duplicate:document.querySelectorAll('[data-r218-hinge="en"] .church-visit__scripture-translation').length,plates:document.querySelectorAll('.r218-hinge iframe').length,fields:document.querySelectorAll('.r225-field path').length,glass:getComputedStyle(document.body,'::after').backdropFilter}));
report.push({name,...result});
await page.locator('.ws-church-scriptures').screenshot({path:dir+'/'+name+'-scriptures.png'});
await page.locator('[data-r218-hinge="en"]').screenshot({path:dir+'/'+name+'-hinge.png'});
await page.screenshot({path:dir+'/'+name+'-full.png',fullPage:true});
assert.equal(new Set(result.seams.map(s=>s.gesture)).size,7);assert.ok(result.seams.length>=250);assert.ok(result.seams.every(s=>s.mask&&s.d&&!/NaN|Infinity/.test(s.d)));
assert.equal(result.duplicate,0);assert.equal(result.plates,2);assert.equal(result.fields,1152);assert.ok(result.glass.includes('22px'));
assert.equal(result.verses.length,3);assert.ok(result.verses.every(v=>v.background==='rgba(0, 0, 0, 0)'&&v.radius==='0px'&&v.visible&&v.text.trim().length>0));
await page.close();
}
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
await page.goto('http://127.0.0.1:4173/church/visit/?art=folded-full');
await page.waitForFunction(()=>Number(document.querySelector('main')?.dataset.r228FrontCount)>50);
await page.locator('[data-r218-hinge="en"]').scrollIntoViewIfNeeded();
await page.waitForFunction(()=>[...document.querySelectorAll('[data-r228-front]')].some(p=>p.getAttribute('d')&&Number(p.getAttribute('stroke-opacity'))>0));
const snapshot=()=>page.evaluate(()=>({scroll:scrollY,base:[...document.querySelectorAll('[data-r227-current]')].map(p=>p.getAttribute('d')).join('|'),front:[...document.querySelectorAll('[data-r228-front]')].map(p=>p.getAttribute('d')).join('|')}));
const first=await snapshot();await page.screenshot({path:dir+'/live-a.png'});await page.waitForTimeout(800);const second=await snapshot();await page.screenshot({path:dir+'/live-b.png'});
assert.equal(first.scroll,second.scroll);assert.equal(first.base,second.base);assert.notEqual(first.front,second.front);
await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(150);
assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-r228-front]')].every(p=>Number(p.getAttribute('stroke-opacity'))===0)));
report.push({motion:'stationary-scroll-independent-growth',baseStable:true,frontChanged:true,reducedMotion:true});await page.close();
}finally{fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
