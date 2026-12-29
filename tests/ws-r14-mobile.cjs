'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const base=(process.env.WS_BASE||'http://127.0.0.1:4173').replace(/\/$/,'');
const label=process.env.WS_LABEL||'candidate';
const baseline=process.env.WS_AUDIT_ONLY==='1';
const out='artifacts/r14/'+label;
fs.mkdirSync(out,{recursive:true});
const report=[];
const routes=[
 ['01-church','/church/visit/','.r218-index'],
 ['02-magazine','/p2/realm.html?section=02','.field iframe'],
 ['03-emmaus','/emmaus/','.chapter-verse'],
 ['04-olive','/p2/realm.html?section=04','.field iframe'],
 ['05-dawn','/dawn-library/?passage=1','#dawn-second .ws-r12-chapter-type'],
 ['06-cafe','/p2/realm.html?section=06','#christmas-scroll[data-scripture-ready=true]'],
 ['07-cinema','/cinema/','.cinema-feature__play'],
 ['09-huang','/olive/huang-shuhua/','.olive-editorial__biography'],
 ['10-olive-archive','/olive/','.olive-home-stage'],
 ['11-magazine-archive','/journal/','main'],
 ['12-dawn-archive','/dawn-library/','#p205-prior']
];
async function geom(page){
 return page.evaluate(()=>({viewport:innerWidth,root:document.documentElement.scrollWidth,visualScale:visualViewport?.scale||1,visibleHeaders:[...document.querySelectorAll('.ws-r05-masthead,.sites-layer-header')].filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none').map(e=>e.className)}));
}
async function shot(p,name){await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out+'/'+name+'.png',animations:'disabled',timeout:45000});}
async function open(p,url){const response=await p.goto(base+url,{waitUntil:'domcontentloaded',timeout:60000});assert(response?.ok(),url+' HTTP '+response?.status())}
async function run(){
 const b=await chromium.launch({args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
 for(const width of baseline?[390]:[320,390,430]){
  const context=await b.newContext({viewport:{width,height:width===320?640:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const p=await context.newPage();p.setDefaultTimeout(25000);
  const record=async(name,fn)=>{try{const result=await fn();report.push({width,name,success:true,...result});console.log(label,width,name,'PASS',JSON.stringify(result))}catch(e){report.push({width,name,success:false,error:String(e)});console.error(label,width,name,'FAIL',String(e));await p.screenshot({path:out+'/'+width+'-'+name+'-failure.png',timeout:5000}).catch(()=>{})}};
  await record('00-home',async()=>{
    await open(p,'/');const menu=p.locator('.sites-home-nav--floating .sites-home-nav__details');await menu.locator('summary').click();
    const panel=menu.locator('.sites-home-nav__panel-links');await panel.locator('a').last().waitFor({state:'visible'});
    const links=panel.locator(':scope > a');const count=await links.count();assert(count>=8,'all primary destinations present');await links.last().scrollIntoViewIfNeeded();
    const nav=await panel.evaluate(e=>{const r=e.getBoundingClientRect(),l=e.querySelector('a:last-of-type').getBoundingClientRect();return {client:e.clientHeight,scroll:e.scrollHeight,overflow:getComputedStyle(e).overflowY,completelyVisible:l.top>=r.top-2&&l.bottom<=r.bottom+2&&l.bottom<=innerHeight+2}});
    if(!baseline){assert(nav.completelyVisible,'last home menu entry clipped '+JSON.stringify(nav));const logos=await p.locator('.ws-dawn-brand-plane .sites-home-masthead,.ws-dawn-large-logo').evaluateAll(es=>es.filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!=='hidden'&&Number(s.opacity)>.02&&r.width>0&&r.height>0}).length);assert.equal(logos,0,'large masthead overlaps mobile menu');}
    await shot(p,width+'-00-home-menu');await p.keyboard.press('Escape');
    const gallery=p.locator('#first-look-gallery');await gallery.scrollIntoViewIfNeeded();const squares=gallery.locator('.ws-gallery-square');await squares.first().waitFor();
    assert.equal(await squares.count(),8);
    const boxes=await squares.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect();return {w:b.width,h:b.height,x:b.x}}));
    assert(boxes.every(x=>Math.abs(x.w-x.h)<2),'eight windows aspect ratio');
    await gallery.screenshot({path:out+'/'+width+'-08-gallery.png',timeout:45000});
    return{nav,geometry:await geom(p),galleryCount:8}
  });
  for(const [name,url,selector] of routes){
   await record(name,async()=>{
    await open(p,url);
    if(name==='05-dawn'){const seal=p.locator('.ws-passage-seal').first();if(await seal.count()&&await seal.isVisible())await seal.click()}
    await p.locator(selector).first().waitFor({state:'attached',timeout:30000});
    let details={};
    if(name==='01-church'){
      await p.locator('.r218-mast-register .r218-seal').waitFor({state:'visible'});
      await p.waitForFunction(()=>document.querySelector('main')?.dataset.r229Ready==='1',null,{timeout:30000});
      details.index=await p.locator('.r218-index').evaluate(e=>{const board=e.closest('.r218-board'),note=board?.querySelector('.r218-opening-note'),r=board?.getBoundingClientRect(),n=note?.getBoundingClientRect();return {entries:e.querySelectorAll('nav a').length,inside:!!(r&&n&&n.bottom<=r.bottom+2),board:r?.height,note:n?.height}});
      if(!baseline)assert(details.index.inside,'church index note outside its folio '+JSON.stringify(details.index));
    }
    if(name==='02-magazine'){
      const child=p.frameLocator('.field iframe');const index=child.locator('#dual-stone-contents[aria-hidden="false"]');
      await index.waitFor({state:'visible',timeout:45000});await index.evaluate(e=>e.ownerDocument.fonts.ready);
      if(!baseline)await p.locator('.ws-r14-entry-wait').waitFor({state:'hidden',timeout:45000});
      details.magazine=await index.evaluate(e=>{const doc=e.ownerDocument,w=doc.defaultView,cover=doc.querySelector('#dual-cover').getBoundingClientRect(),contents=doc.querySelector('#dual-contents').getBoundingClientRect();return {cw:cover.width,ch:cover.height,iw:contents.width,ih:contents.height,viewport:w.innerWidth,docHeight:doc.documentElement.scrollHeight,phase:doc.querySelector('#dual-stage').dataset.phase,entries:e.querySelectorAll('.dual-entry').length}});
      if(!baseline){assert(details.magazine.iw>=details.magazine.viewport*.78,'contents not legible width '+JSON.stringify(details.magazine));assert(Math.abs(details.magazine.cw/details.magazine.ch-5/8)<.03,'cover aspect');assert.equal(details.magazine.entries,12);const expand=child.locator('.p2x-cereal-expand');await expand.waitFor({state:'visible'});await expand.click();const reader=child.locator('.p2-cereal-reader');await reader.waitFor({state:'visible'});assert.equal(await reader.locator('.p2x-entry').count(),12);await reader.locator('.p2-cereal-reader__close').click();}
    }
    if(name==='03-emmaus'){await p.locator('.ws-r09-integrated summary').waitFor();assert(await p.locator('.chapter-verse').count()>=53);}
    if(name==='04-olive'){
      const child=p.frameLocator('.field iframe');const entry=child.locator('#olive-twin-entry');await entry.waitFor({state:'visible',timeout:45000});
      await entry.evaluate(e=>e.ownerDocument.fonts.ready);
      if(!baseline)await p.locator('.ws-r14-entry-wait').waitFor({state:'hidden',timeout:45000});
      const overview=child.locator('#olive-overview');const targetWidths=await overview.locator('a').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().width));details.oliveTargets=targetWidths;if(!baseline)assert(targetWidths.length===12&&Math.min(...targetWidths)>=44,'tiny clickable portrait targets '+JSON.stringify(targetWidths));await shot(p,width+'-04-olive-entry');
      await entry.click();await child.locator('#olive-second-index .olive-second-layer__person').first().waitFor({state:'visible',timeout:30000});
      const people=child.locator('#olive-second-index .olive-second-layer__person');assert.equal(await people.count(),12);
      await people.filter({hasText:'黃淑華'}).click();await child.locator('a[href="/olive/huang-shuhua/"]').waitFor({state:'visible'});
      if(!baseline){const detail=child.locator('#olive-second-detail');await detail.waitFor({state:'visible'});let begins=false;for(let n=0;n<12;n++){begins=await detail.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=-2&&r.top<e.ownerDocument.defaultView.innerHeight});if(begins)break;await p.waitForTimeout(100)}assert(begins,'selected speaker opens mid-folio instead of at the beginning');}
      details.speakers=12;
    }
    if(name==='06-cafe'){
     await p.locator('[data-hsfm-calendar] button[data-date]').first().waitFor();
     let daily=p.locator('#christmas-scroll'),cal=p.locator('[data-hsfm-calendar]');
     assert.equal(await daily.getAttribute('data-scripture-date'),await cal.getAttribute('data-selected-date'));
     assert.equal(await daily.getAttribute('data-scripture-id'),await cal.getAttribute('data-verse-id'));
     assert(await p.locator('#christmas-scroll .daily-scroll-share').isVisible());details.sameSource=true;
    }
    if(name==='07-cinema'){
      await p.locator('.fl-scripture .ws-scripture-scroll__group').first().waitFor({state:'visible'});
      const cinema=await p.locator('.sites-cinema-hall').boundingBox();assert(Math.abs(cinema.width/cinema.height-16/9)<.1);
      details.verse=await p.locator('.fl-scripture .ws-scripture-scroll__group').first().evaluate(e=>{const r=e.getBoundingClientRect(),range=e.ownerDocument.createRange();range.selectNodeContents(e);const b=range.getBoundingClientRect();return{group:r.width,rendered:b.width,left:b.left,right:b.right,viewport:innerWidth}});
      if(!baseline)assert(details.verse.left>=-2&&details.verse.right<=width+2,'cinema verse clipped '+JSON.stringify(details.verse))
    }
    if(name==='09-huang'){assert(await p.getByRole('heading',{name:'宣教與建造教會'}).count());await p.waitForFunction(()=>{const i=document.querySelector('.olive-editorial__portrait img');return i?.complete&&i.naturalWidth>0},null,{timeout:30000});}
    if(name==='11-magazine-archive'){
     const head=p.locator('#magazine-title .ws-bilingual-heading__en');await head.waitFor();
     const ink=await head.evaluate(e=>{const r=e.ownerDocument.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return{left:b.left,right:b.right,viewport:e.ownerDocument.defaultView.innerWidth}});
     details.magazineTitle=ink;if(!baseline)assert(ink.left>=-2&&ink.right<=ink.viewport+2,'archive headline ink cropped '+JSON.stringify(ink));
    }
    const g=await geom(p);if(!baseline){assert(g.viewport<=width+2&&g.root<=width+2&&Math.abs(g.visualScale-1)<.02,'horizontal expansion '+JSON.stringify(g));assert(g.visibleHeaders.length<=1,'duplicated global masthead '+JSON.stringify(g))}
    await shot(p,width+'-'+name);
    return{geometry:g,...details};
   });
  }
  await context.close();
 }
 }finally{await b.close();fs.writeFileSync(out+'/report.json',JSON.stringify({label,base,report},null,2))}
 if(!baseline&&report.some(x=>!x.success))process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1});
