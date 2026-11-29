const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
const dir='artifacts/church-r232';fs.mkdirSync(dir,{recursive:true});const report=[];
try{for(const [name,width,height] of [['desktop',1648,928],['tablet',768,1024],['mobile',390,844]]){
const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:4173/church/visit/?art=folded-full');
await page.waitForFunction(()=>document.querySelector('main')?.dataset.r232Ready==='1'&&document.querySelectorAll('.ws-church-scriptures p').length===3);
await page.evaluate(()=>document.fonts.ready);
const result=await page.evaluate(()=>({verses:[...document.querySelectorAll('.ws-church-scriptures p')].map(e=>({background:getComputedStyle(e).backgroundColor,radius:getComputedStyle(e).borderRadius,text:e.textContent,visible:e.getBoundingClientRect().height>0})),seams:[...document.querySelectorAll('.r225-joins path[data-r227-current]')].map(e=>({seam:e.dataset.seam,branch:e.dataset.branch,gesture:e.dataset.gesture,d:e.getAttribute('d'),mask:e.getAttribute('mask'),spacing:Number(e.dataset.r229MinSpacing),count:Number(e.dataset.r229LaneCount),collisions:Number(e.dataset.r231Collisions)})),duplicate:document.querySelectorAll('[data-r218-hinge="en"] .church-visit__scripture-translation').length,plates:document.querySelectorAll('.r218-hinge iframe').length,fields:document.querySelectorAll('.r225-field path').length,glass:getComputedStyle(document.body,'::after').backdropFilter}));
report.push({name,...result});
await page.locator('.ws-church-scriptures').screenshot({path:dir+'/'+name+'-scriptures.png'});
await page.locator('[data-r218-hinge="en"]').screenshot({path:dir+'/'+name+'-hinge.png'});
// Capture viewport-sized proofs, avoiding massive full-page glass composites.
const positions=await page.evaluate(()=>[...document.querySelectorAll('.r218-board')].map(e=>{const r=e.getBoundingClientRect();return {top:r.top+scrollY,bottom:r.bottom+scrollY}}));
for(let i=0;i<7;i++){const mid=(positions[i].bottom+positions[i+1].top)/2;await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),Math.max(0,mid-height/2));await page.screenshot({path:dir+'/'+name+'-join-'+(i+1)+'.png',timeout:60000});}
assert.equal(new Set(result.seams.map(s=>s.gesture)).size,7);assert.ok(result.seams.length>=21);assert.ok(result.seams.every(s=>s.spacing>0&&s.count>=3),'ordered current spacing');assert.ok(result.seams.every(s=>s.mask&&s.d&&!/NaN|Infinity/.test(s.d)));
assert.ok(result.seams.every(s=>s.collisions===0),'water must avoid reading footprints');
// Inspect actual cubic control points, sampled curve and tangents,
 // rather than treating a cubic control polygon as the rendered line.
const safety=await page.evaluate(()=>{
 const mask=[...document.querySelectorAll('#r225-seam-reading-mask rect[fill="black"]')].map(e=>({x:+e.getAttribute('x'),y:+e.getAttribute('y'),w:+e.getAttribute('width'),h:+e.getAttribute('height')}));
 let hits=0,maxJoinAngle=0,maxTurn=0,curves=0;const perSeam={};
 const angle=(a,b)=>Math.abs(Math.atan2(a[0],a[1])-Math.atan2(b[0],b[1]))*180/Math.PI;
 const diff=(a,b)=>[a[0]-b[0],a[1]-b[1]];
 for(const p of document.querySelectorAll('[data-r227-current]')){
  const d=p.getAttribute('d');if(!d.includes(' C ')||d.includes(' L '))throw Error('non-cubic current');
  const n=d.match(/-?\d+(?:\.\d+)?/g).map(Number);let a=[n[0],n[1]],last=null,prior=null,localTurn=0;
  const samples=[a];curves++;
  for(let j=2;j<n.length;j+=6){
   const b=[n[j],n[j+1]],c=[n[j+2],n[j+3]],e=[n[j+4],n[j+5]],incoming=diff(b,a);
   if(last&&Math.hypot(...incoming)>.1&&Math.hypot(...last)>.1)maxJoinAngle=Math.max(maxJoinAngle,angle(incoming,last));
   last=diff(e,c);
   for(let k=1;k<=8;k++){const t=k/8,u=1-t;const q=[0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*e[i]);samples.push(q)}
   a=e;
  }
  // Compare directions over physical arc length, ignoring subpixel rounding.
  let anchor=samples[0];
  for(let k=1;k<samples.length;k++){const v=diff(samples[k],anchor);if(Math.hypot(...v)>=5){if(prior)localTurn=Math.max(localTurn,angle(prior,v));prior=v;anchor=samples[k]}}
  maxTurn=Math.max(maxTurn,localTurn);const key=p.dataset.seam;perSeam[key]=Math.max(perSeam[key]||0,localTurn);
  for(let k=1;k<samples.length;k++){const [x0,y0]=samples[k-1],[x1,y1]=samples[k];for(const b of mask){if(Math.max(y0,y1)<b.y||Math.min(y0,y1)>b.y+b.h)continue;const t0=Math.max(0,(b.y-y0)/(y1-y0||1)),t1=Math.min(1,(b.y+b.h-y0)/(y1-y0||1));if(t1<t0)continue;const u=x0+(x1-x0)*t0,v=x0+(x1-x0)*t1;if(Math.max(u,v)>=b.x&&Math.min(u,v)<=b.x+b.w)hits++}}
 }
 const footer=document.querySelector('.church-visit__footer');return {hits,maxJoinAngle,maxTurn,perSeam,curves,footer:[...footer.querySelectorAll(':scope >span,nav a')].filter(e=>e.textContent.trim()).map(e=>({text:e.textContent,color:getComputedStyle(e).color}))};
});
report.push({name,safety});assert.equal(safety.hits,0,'water paths intersect the actual reading mask');assert.ok(safety.maxJoinAngle<3,'cubic tangent discontinuity: '+JSON.stringify(safety));assert.ok(safety.maxTurn<45,'abrupt water curvature: '+JSON.stringify(safety.perSeam));assert.ok(safety.footer.length>=5&&safety.footer.every(e=>e.color==='rgb(37, 37, 37)'),JSON.stringify(safety.footer));await page.locator('.church-visit__footer').screenshot({path:dir+'/'+name+'-footer.png'});
assert.equal(result.duplicate,0);assert.equal(result.plates,2);assert.equal(result.fields,1152);assert.ok(result.glass.includes('22px'));
assert.equal(result.verses.length,3);assert.ok(result.verses.every(v=>v.background==='rgba(0, 0, 0, 0)'&&v.radius==='0px'&&v.visible&&v.text.trim().length>0));
const alignment=await page.evaluate(()=>{const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,c:r.x+r.width/2,right:r.right,bottom:r.bottom}};const mast=document.querySelector('.r218-mast .church-visit__identity-lockup');return {mast:rect(mast),brand:[...mast.children].map(rect),boards:[...document.querySelectorAll('.r218-board')].map(b=>({outer:rect(b),inner:rect(b.querySelector('.r218-inner'))})),type:[...document.querySelectorAll('.r224-type')].map(t=>{const en=t.querySelector('.r218-chapter-en'),zh=t.querySelector('h2');return {en:rect(en),zh:rect(zh),fontEn:getComputedStyle(en).fontFamily,fontZh:getComputedStyle(zh).fontFamily,weight:getComputedStyle(zh).fontWeight}}),overflow:document.documentElement.scrollWidth-innerWidth}});
report.push({name,alignment});
assert.ok(alignment.overflow<=2);assert.ok(alignment.brand.every(b=>Math.abs(b.c-alignment.mast.c)<=2),JSON.stringify(alignment.brand));
assert.ok(alignment.boards.every(b=>Math.abs(b.outer.c-b.inner.c)<=2),JSON.stringify(alignment.boards));
assert.ok(alignment.type.every(t=>Math.abs(t.en.x-t.zh.x)<=2&&t.en.bottom<=t.zh.y+2&&t.weight==='900'),JSON.stringify(alignment.type));
for(const id of ['cover','history','sunday','gatherings','ministries','prayer','invitation','contact']){await page.locator('[data-r218-leaf="'+id+'"]').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.screenshot({path:dir+'/'+name+'-chapter-'+id+'.png'});}
const sundayLink=page.locator('.church-visit__ministry a').filter({hasText:'查看主日'});
await sundayLink.waitFor();assert.equal(await sundayLink.getAttribute('href'),'#sunday');
const initial=page.url();let navigations=0;page.on('framenavigated',f=>{if(f===page.mainFrame()&&new URL(f.url()).search!==new URL(initial).search)navigations++});
await sundayLink.click();await page.waitForFunction(()=>location.hash==='#sunday'&&document.querySelector('main')?.dataset.r229Ready==='1');
assert.equal(new URL(page.url()).searchParams.get('art'),'folded-full');assert.equal(navigations,0);
const linkRoutes=await page.evaluate(()=>[...document.querySelectorAll('a[href^="/church/"],a[href^="/p2/church-tour.html"]')].filter(a=>['/church/visit/','/church/forms/','/p2/church-tour.html'].includes(new URL(a.href).pathname)).map(a=>new URL(a.href).searchParams.get('art')));
assert.ok(linkRoutes.length>0&&linkRoutes.every(x=>x==='folded-full'));
report.push({name,navigation:'actual Sunday ministry click retained edition and same document',linkRoutes});
await page.close();
}
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
await page.goto('http://127.0.0.1:4173/church/visit/?art=folded-full');
await page.waitForFunction(()=>Number(document.querySelector('main')?.dataset.r228FrontCount)>20);
// Camera targets a free, short seam, not the opaque letterpress plate.
const region=await page.evaluate(()=>{const b=[...document.querySelectorAll('.r218-board')].map(e=>e.getBoundingClientRect()),a=b[5],c=b[6];const top=a.bottom+scrollY,bottom=c.top+scrollY;window.scrollTo({top:(top+bottom)/2-innerHeight/2,behavior:'instant'});return {top,bottom,x:a.left,w:a.width}});
await page.waitForTimeout(500);
const clip=await page.evaluate(r=>({x:Math.ceil(r.x),y:Math.ceil(r.top-scrollY)+2,width:Math.floor(r.w)-2,height:Math.floor(r.bottom-r.top)-4}),region);
assert.ok(clip.height>15&&clip.y>=0&&clip.y+clip.height<=900,JSON.stringify(clip));
await page.waitForFunction(()=>[...document.querySelectorAll('[data-r228-front="5"]')].some(p=>p.getAttribute('d')&&Number(p.getAttribute('stroke-opacity'))>.15));
const snapshot=()=>page.evaluate(()=>({scroll:scrollY,base:[...document.querySelectorAll('[data-r227-current]')].map(p=>p.getAttribute('d')).join('|'),front:[...document.querySelectorAll('[data-r228-front="5"]')].map(p=>p.getAttribute('d')).join('|')}));
const {PNG}=require('pngjs');
const first=await snapshot(),frames=[];
for(let i=0;i<4;i++){frames.push(PNG.sync.read(await page.screenshot({path:dir+'/spring-'+i+'.png',clip})));await page.waitForTimeout(420)}
const second=await snapshot();let changed=0;for(let i=1;i<frames.length;i++){let n=0;for(let p=0;p<frames[0].data.length;p+=4)if(Math.abs(frames[i].data[p]-frames[0].data[p])+Math.abs(frames[i].data[p+1]-frames[0].data[p+1])+Math.abs(frames[i].data[p+2]-frames[0].data[p+2])>12)n++;changed=Math.max(changed,n)}
assert.equal(first.scroll,second.scroll);assert.equal(first.base,second.base);assert.notEqual(first.front,second.front);assert.ok(changed>30,'actual seam pixels changed: '+changed);
await page.emulateMedia({reducedMotion:'reduce'});
await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&getComputedStyle(document.querySelector('[data-r228-fronts]')).display==='none'&&[...document.querySelectorAll('[data-r228-front]')].every(p=>Number(p.getAttribute('stroke-opacity'))===0),{},{timeout:10000});
const stopped=await snapshot();await page.waitForTimeout(450);const still=await snapshot();assert.equal(stopped.front,still.front,'growth must cease under reduced motion');assert.equal(stopped.base,still.base);
report.push({motion:'stationary-scroll-independent-growth',baseStable:true,frontChanged:true,pixelChanged:changed,reducedMotion:true});await page.close();
// All four response pages, three sizes; network intake remains fail-closed.
for(const [name,width,height] of [['desktop',1648,928],['tablet',768,1024],['mobile',390,844]])for(const type of ['newcomer','join','decision','prayer']){
const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
try{await p.route('**/api/church-intake',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ready:false})}));
await p.goto('http://127.0.0.1:4173/church/forms/?type='+type+'&art=folded-full');
await p.waitForFunction(()=>document.body.dataset.r222Ready==='1'&&document.querySelectorAll('.r225-field path').length>0);
await p.evaluate(()=>document.fonts.ready);
const f=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,disabled:document.querySelector('#church-submit').disabled,consent:!!document.querySelector('[name="consent"]'),boards:[...document.querySelectorAll('.r222-form-board')].map(e=>e.querySelectorAll('.r225-field path').length)}));
const align=await p.evaluate(()=>{const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,c:r.x+r.width/2,bottom:r.bottom}};const brand=document.querySelector('.church-form__brand'),intro=document.querySelector('.church-form__intro'),board=intro.querySelector('.r222-form-board'),pair=intro.querySelector('.church-form__scripture-pair'),inner=board.querySelector('.r222-form-inner'),area=document.querySelector('.church-form__formarea');return {viewport:innerWidth,brand:rect(brand),parts:[...brand.children].map(rect),board:rect(board),inner:rect(inner),pair:rect(pair),area:rect(area),type:[...inner.querySelectorAll('.church-form__eyebrow,h1,#form-description')].map(rect),scriptures:[...pair.querySelectorAll('figure')].filter(e=>e.getClientRects().length).map(rect)}});
report.push({name,type,...f,align});
const delta=e=>Math.abs(e.c-align.board.c);
assert.ok([align.brand,align.inner,align.pair,align.area,...align.parts].every(e=>delta(e)<=2),JSON.stringify(align));
assert.ok(align.type.every(e=>Math.abs(e.x-align.type[0].x)<=2),JSON.stringify(align.type));
if(type==='decision'&&width>780)assert.ok(Math.abs(align.scriptures[0].y-align.scriptures[1].y)<=2&&Math.abs(align.scriptures[0].bottom-align.scriptures[1].bottom)<=2,JSON.stringify(align.scriptures));
await p.screenshot({path:dir+'/'+name+'-form-'+type+'.png'});
assert.ok(f.overflow<=2&&f.disabled&&f.consent&&f.boards.length>0&&f.boards.every(n=>n===144),JSON.stringify(f));
await p.locator('.church-form__formarea').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await p.screenshot({path:dir+'/'+name+'-intake-'+type+'.png'});
}finally{await p.close()}}
}finally{fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
