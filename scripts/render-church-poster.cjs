// Independent high-resolution still renderer, not a tour frame capture.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync('static/p2/church-tour.js','utf8');
const start=source.lastIndexOf('loadArchitecture().then(() => {');
assert.ok(start>0,'expected source initialization');
let program=source.slice(0,start).replace('alpha: false','alpha: false, preserveDrawingBuffer: true').replace('renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));','renderer.setPixelRatio(1);').replace('sun.shadow.mapSize.set(2048, 2048);','sun.shadow.mapSize.set(4096, 4096);');
program+=`
loadArchitecture().then(async()=>{
  await document.fonts.ready;
  const width=2400,height=3000;
  renderer.setPixelRatio(1);renderer.setSize(width,height,false);
  camera.aspect=width/height;camera.fov=43;camera.updateProjectionMatrix();
  updateDaylight(4.07,251);
  scene.background=null;renderer.setClearColor(0xd8d8d1,1);
  renderer.toneMappingExposure=1.06;
  skyFill.intensity=1.0;ambientFill.intensity=.47;bounceFill.intensity=.32;
  sun.color.setRGB(1,.93,.83);sun.intensity=2.05;
  sun.target.position.set(9,2,-8);sun.target.updateMatrixWorld();
  sun.shadow.radius=3.5;
  for(const roof of ghostRoofMeshes)roof.visible=true;
  if(doorsAttached){entranceHinge.rotation.y=1.5;innerSouthSlider.position.x=-2.14;}
  const center=new Vector3(9,2.2,-9),axis=new Vector3(19,21,29).normalize();
  const corners=[];
  for(const x of [0,18])for(const y of [-.5,7.8])for(const z of [-18,0])corners.push(new Vector3(x,y,z));
  let dist=37;
  for(let i=0;i<36;i++){
    camera.position.copy(center).addScaledVector(axis,dist);camera.lookAt(center);camera.updateMatrixWorld(true);
    const proj=corners.map(p=>p.clone().project(camera));
    const extent=Math.max(...proj.map(p=>Math.max(Math.abs(p.x)/.92,Math.abs(p.y)/.86)));
    if(Math.abs(extent-1)<.012)break;
    dist*=Math.max(.85,Math.min(1.15,extent));
  }
  const output=document.createElement('canvas');output.width=width;output.height=height;
  const ctx=output.getContext('2d',{alpha:false});
  const positions=[[-.55,-.25],[.55,-.25],[-.25,.55],[.25,.55]];
  // Integrate several independently lit still renders to soften hard shadow
  // transitions. Preserve the exact geometry and original materials.
  for(let i=0;i<positions.length;i++){
    const [x,z]=positions[i];sun.position.set(-9+x,26,22+z);sun.updateMatrixWorld();
    renderer.render(scene,camera);
    ctx.globalAlpha=1/(i+1);ctx.drawImage(renderer.domElement,0,0);
    await new Promise(r=>setTimeout(r,0));
  }
  window.__posterData=output.toDataURL('image/png');
  window.__posterMetadata={width,height,samples:positions.length,camera:camera.position.toArray(),target:center.toArray(),geometry:'approved V34 GLB + original tour repair pipeline',mode:'dedicated static architectural still'};
  document.documentElement.dataset.posterReady='true';
}).catch(e=>{window.__posterError=String(e.stack||e);document.documentElement.dataset.posterReady='failed'});
`;
fs.writeFileSync('static/p2/church-poster-export.js',program);
fs.writeFileSync('static/p2/church-poster-export.html','<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/css/westside-design-os.css"><style>html,body{margin:0}canvas{width:100vw;height:100vh}</style><canvas id="church-canvas"></canvas><script type="module" src="./church-poster-export.js"></script>');
(async()=>{
const browser=await chromium.launch({args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
const page=await browser.newPage({viewport:{width:800,height:1000},deviceScaleFactor:1,reducedMotion:'reduce'});
page.on('pageerror',e=>console.error('PAGE',e));page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())});
await page.goto('http://127.0.0.1:4173/p2/church-poster-export.html',{waitUntil:'domcontentloaded',timeout:60000});
await page.waitForFunction(()=>['true','failed'].includes(document.documentElement.dataset.posterReady),{},{timeout:300000});
const result=await page.evaluate(()=>({data:window.__posterData,metadata:window.__posterMetadata,error:window.__posterError}));
assert.ok(result.data,result.error||'No still image produced');assert.equal(result.metadata.width,2400);assert.equal(result.metadata.height,3000);
fs.mkdirSync('poster-output',{recursive:true});const bytes=Buffer.from(result.data.split(',')[1],'base64');assert.ok(bytes.length>100000,'unexpectedly small image');
fs.writeFileSync('poster-output/living-water-architecture-r01.png',bytes);
fs.writeFileSync('poster-output/render.json',JSON.stringify(result.metadata,null,2));
fs.writeFileSync('poster-output/index.html','<!doctype html><html lang="zh-Hant"><meta name="viewport" content="width=device-width, initial-scale=1"><title>活水堂西區</title><style>html,body{margin:0;background:#d8d8d1}img{display:block;width:auto;max-width:100%;height:auto;max-height:100svh;margin:auto;object-fit:contain}</style><img src="living-water-architecture-r01.png" alt="活水堂西區建築設計全貌"></html>');
console.log(JSON.stringify(result.metadata),bytes.length);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
