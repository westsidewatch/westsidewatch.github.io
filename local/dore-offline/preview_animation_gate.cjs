const fs=require('node:fs');
const {chromium}=require('playwright');
const origin='http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const report=[];
 try{
 for(const path of ['/','/p2/church-tour.html?quality=classic','/p2-maquette/index.html','/preview/jerusalem-3000/']){
  const context=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block',reducedMotion:'no-preference'});
  const record={path,errors:[],external:[],missing:[],checks:[]};report.push(record);
  await context.route('**/*',route=>{let u=route.request().url();if(u.startsWith(origin+'/')||/^(data|blob|about):/.test(u))return route.continue();record.external.push({url:u,type:route.request().resourceType()});return route.abort('internetdisconnected')});
  const page=await context.newPage();
  page.on('pageerror',e=>record.errors.push(String(e)));
  page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin+'/'))record.missing.push({url:r.url(),status:r.status(),type:r.request().resourceType()})});
  try{
   const res=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:60000});if(res.status()!==200)throw Error('HTTP '+res.status());
   if(path==='/'){
    const c=page.locator('[data-gallery-feature="jerusalem-3000"]');await c.waitFor({state:'attached'});
    if(await c.getAttribute('href')!=='/preview/jerusalem-3000/')throw Error('City entry is not local');
    record.checks.push('eight-window city entry local');
   }else if(path.includes('church-tour')){
    await page.waitForFunction(()=>window.__churchGuide?.status().ready===true,{},{timeout:90000});
    await page.evaluate(()=>{window.__churchGuide.seek(30);window.__churchGuide.play()});
    const a=await page.evaluate(()=>window.__churchGuide.status().at);
    await page.waitForTimeout(1200);
    const b=await page.evaluate(()=>window.__churchGuide.status().at);
    if(!(b>a))throw Error('Church camera clock did not advance');
    record.checks.push('church GLB ready and camera playback advances');
   }else if(path.includes('p2-maquette')){
    await page.waitForFunction(()=>{let c=document.querySelector('#assembly-canvas'),f=document.querySelector('#model-fallback'),l=document.querySelector('#model-loading');return c&&f?.hidden&&l&&(l.hidden||getComputedStyle(l).display==='none'||getComputedStyle(l).opacity==='0'||l.classList.contains('is-hidden'))},{},{timeout:90000});
    const read=()=>page.locator('#model-percent').textContent();
    const a=await read();await page.waitForFunction(a=>document.querySelector('#model-percent').textContent!==a,a,{timeout:15000});const b=await read();
    if(a===b)throw Error('Maquette progress did not advance');
    record.checks.push('maquette WebGL and growth progress');
   }else{
    await page.waitForFunction(()=>window.__JERUSALEM3000__?.status==='ready',{},{timeout:120000});
    if(!await page.locator('[data-three-stage] canvas').count())throw Error('Missing city WebGL canvas');
    const play=page.locator('.j3k-play');await play.click();await page.waitForTimeout(1500);
    const state=await page.evaluate(()=>window.__JERUSALEM3000__.playback);
    if(!state||!['playing','waiting'].includes(state.status))throw Error('City playback not active');
    record.checks.push('city terrain/runtime ready and playback started');
   }
   await page.screenshot({path:process.env.DORE_EVIDENCE+'/'+path.replace(/[^a-z0-9]+/gi,'-')+'.png'});
  }catch(e){record.errors.push(String(e))}
  await context.close();
 }
 }finally{await browser.close();fs.writeFileSync(process.env.DORE_EVIDENCE+'/animation-gate.json',JSON.stringify(report,null,2))}
 const hard=report.filter(r=>r.errors.length||r.missing.some(x=>['script','stylesheet','font','fetch','xhr'].includes(x.type))||r.external.some(x=>['script','stylesheet','font'].includes(x.type)));
 console.log(JSON.stringify(report));if(hard.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
