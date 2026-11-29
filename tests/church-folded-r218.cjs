const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const dir='artifacts/church-fold-r218';fs.mkdirSync(dir,{recursive:true});const report=[];
try{for(const [name,width,height] of [['desktop',1648,928],['tablet',768,1024],['mobile',390,844]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{await p.goto('http://127.0.0.1:4173/church/visit/?art=folded',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('main')?.dataset.r218Ready==='1'&&document.querySelectorAll('.r218-inner').length===8&&document.querySelectorAll('.ws-church-sunday-row').length===7&&document.querySelectorAll('.church-visit__gathering').length===4&&document.querySelectorAll('.church-visit__ministry').length===7&&document.querySelectorAll('.church-visit__qr canvas').length===4&&document.querySelectorAll('[data-r218-ready="1"]').length>=4);
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(500);
 const data=await p.evaluate(()=>{const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};const leaves=[...document.querySelectorAll('[data-r218-leaf]')].map(s=>{const board=s.querySelector('.r218-board'),inner=s.querySelector('.r218-inner'),a=rect(board),b=rect(inner);const children=[...inner.children].map(rect);const within=children.every(q=>q.x>=b.x-2&&q.right<=b.right+2&&q.y>=b.y-2&&q.bottom<=b.bottom+2);const h=s.querySelector('.r218-heading');const head=h?rect(h):null;return{id:s.dataset.r218Leaf,outer:a,inner:b,expanded:board.dataset.r218Expanded==='true',clip:getComputedStyle(board.querySelector('.r218-water')).clipPath,mask:getComputedStyle(board.querySelector('.r218-water'),'::after').maskImage,within,innerChildren:children,head,headInside:!head||head.bottom<=b.y+2}});const hinges=[...document.querySelectorAll('.r218-hinge')].map(e=>({kind:e.dataset.r218Hinge,rect:rect(e),plate:rect(e.querySelector('.r218-plate')),source:e.querySelector('iframe').getAttribute('src'),previous:e.previousElementSibling?.dataset.r218Leaf,next:e.nextElementSibling?.dataset.r218Leaf}));const mast=[...document.querySelector('.r218-mast .church-visit__identity-lockup').children].map(e=>e.className);return{leaves,hinges,mast,overflow:document.documentElement.scrollWidth-innerWidth,counts:{rows:document.querySelectorAll('.ws-church-sunday-row').length,verses:document.querySelectorAll('.ws-church-scriptures p').length,gatherings:document.querySelectorAll('.church-visit__gathering').length,ministries:document.querySelectorAll('.church-visit__ministry').length,qr:document.querySelectorAll('.church-visit__qr canvas').length,nav:document.querySelectorAll('.r218-index nav a').length},links:[...document.querySelectorAll('.r218-index nav a')].map(a=>a.getAttribute('href')),seals:document.querySelectorAll('.r218-seal').length,crest:document.querySelectorAll('[data-r218-crest]').length}});
 report.push({name,width,height,errors,...data});
 for(const id of ['cover','history','sunday','gatherings','ministries','prayer','invitation','contact'])await p.locator('[data-r218-leaf="'+id+'"]').screenshot({path:dir+'/'+name+'-'+id+'.png',timeout:45000});
 for(const key of ['zh','en'])await p.locator('[data-r218-hinge="'+key+'"]').screenshot({path:dir+'/'+name+'-hinge-'+key+'.png',timeout:30000});
 await p.screenshot({path:dir+'/'+name+'-full.png',fullPage:true,timeout:60000});
 // Accumulate failures after all screenshots, not before the evidence.
 }catch(e){report.push({name,error:String(e),errors})}finally{await p.close()}
 }
 const failures=[];for(const d of report){if(d.error){failures.push(d.name+': '+d.error);continue}
 if(d.errors.length)failures.push(d.name+': '+d.errors.join('; '));if(d.overflow>2)failures.push(d.name+': horizontal overflow '+d.overflow);
 if(JSON.stringify(d.counts)!==JSON.stringify({rows:7,verses:3,gatherings:4,ministries:7,qr:4,nav:7}))failures.push(d.name+': content counts '+JSON.stringify(d.counts));
 if(d.leaves.length!==8||d.hinges.length!==2)failures.push(d.name+': leaf or hinge count');
 if(d.hinges.map(h=>h.previous+'>'+h.next).join(',')!=='cover>history,history>sunday')failures.push(d.name+': hinge sequence');
 if(d.hinges.some(h=>Math.abs(h.plate.w-h.plate.h)>2||!h.source.includes('church-scripture-motherform.html')))failures.push(d.name+': impression geometry');
 if(d.mast.join(',')!=='church-visit__name,church-visit__english,church-visit__formal')failures.push(d.name+': P2 identity order');
 for(const l of d.leaves){if(!l.within)failures.push(d.name+'/'+l.id+': inner content escaped');if(!l.headInside)failures.push(d.name+'/'+l.id+': heading overlaps inner square');if(!l.expanded&&(Math.abs(l.outer.w-l.outer.h)>2||Math.abs(l.inner.w-l.inner.h)>2))failures.push(d.name+'/'+l.id+': square geometry');if(l.expanded&&d.width>900)failures.push(d.name+'/'+l.id+': desktop expanded');if(!l.mask.includes('living-water-contour-engraving-v10.svg'))failures.push(d.name+'/'+l.id+': source texture absent');}
 }
 fs.writeFileSync(dir+'/report.json',JSON.stringify({report,failures},null,2));assert.deepEqual(failures,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
