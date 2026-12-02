const {chromium}=require('playwright');const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',deviceScaleFactor:1});const base='http://127.0.0.1:4173';const dir='public/images/p2-editorial-gallery';fs.mkdirSync(dir,{recursive:true});
await page.goto(base+'/experiments/p2-double-square-video-lab.html?embed=1&p=100&side=cover-right&poster=a',{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(900);const cover=page.locator('.dual-cover');assert.equal(await cover.count(),1);await cover.screenshot({path:dir+'/vol00-cover.png',type:'png',timeout:20000});const city=page.locator('#dual-cover-city');await city.screenshot({path:dir+'/vol00-city.png',type:'png',timeout:20000});
await page.goto(base+'/p2/realm.html?section=06',{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.locator('.poster').screenshot({path:dir+'/holy-spirit-fm.png',type:'png',timeout:20000});
// Export a still using the exact approved 3D geometry and its renderer.
await page.setViewportSize({width:1120,height:1400});
await page.goto(base+'/p2/church-tour.html?editorialStill=r09&proofFrame=4.07',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>document.documentElement.dataset.editorialStillReady==='true'&&window.__churchSouthNameAudit?.artworkLoaded===true,{},{timeout:120000});
await page.evaluate(()=>document.fonts.ready);
await page.locator('#church-canvas').screenshot({path:dir+'/church-architecture-r09.png',timeout:120000,animations:'disabled'});
// Freeze the actual V75 water geometry at a single phase, not an unrelated background.
await page.goto(base+'/p2/living-water.html?churchPreview=1',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>!!window.wsP2Water&&!!document.getElementById('p2-water-lower-lines'),{},{timeout:30000});
const water=await page.evaluate(()=>{window.wsP2Water.paint(1000);const upper=document.getElementById('upper-lines'),lower=document.getElementById('p2-water-lower-lines');const out=new XMLSerializer();return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="800 -900 800 1800" preserveAspectRatio="none">'+out.serializeToString(upper)+out.serializeToString(lower)+'</svg>'});
assert.ok(water.length>10000);fs.writeFileSync(dir+'/church-water-r09.svg',water);
await browser.close();})().catch(e=>{console.error(e);process.exit(1)});
