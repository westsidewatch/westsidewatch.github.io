import fs from 'node:fs';import path from 'node:path';
const gallery=path.resolve(process.argv[2]||'dist'),store=path.resolve(process.argv[3]||'commerce-preview');
const read=p=>fs.readFileSync(p,'utf8');
const update=(p,fn)=>{const old=read(p),next=fn(old);if(old===next)throw Error('Integration anchor missing: '+p);fs.writeFileSync(p,next)};
const add=(html,anchor,value)=>{if(!html.includes(anchor))throw Error('Missing anchor '+anchor);return html.replace(anchor,value+anchor)};
const locales=[{prefix:'',zh:true},{prefix:'en/',zh:false}];
for(const {prefix,zh} of locales){
 const url='/'+prefix+'store/',label=zh?'聖靈FM網上商店':'Holy Spirit FM Online Store',cta=zh?'進入網上商店 · 預購第一冊':'Visit Online Store · Pre-order Volume I',note=zh?'測試預覽 · 尚未開放真實交易':'Preview only · Live transactions disabled';
 const link='<a class="hs-store-link" href="'+url+'" data-store-entry>'+cta+'</a>';
 const home=path.join(gallery,prefix,'index.html');
 update(home,html=>{
  html=add(html,'</head>','<link rel="stylesheet" href="/store-bridge.css">');
  html=html.replace(/(<a class="hs-christmas-cta" href=")[^"]+(")/,'$1'+url+'$2');
  html=add(html,'<p class="hs-order-motto">','<div class="hs-store-callout">'+link+'<p>'+note+'</p></div>');
  html=add(html,'</header>','<a class="hs-store-mast" href="'+url+'" data-store-entry>'+label+'</a>');
  return html;
 });
 const festive=path.join(gallery,prefix,'festive');
 for(const dir of fs.readdirSync(festive,{withFileTypes:true})){
  if(!dir.isDirectory()||!/^bp-1-\d{2}$/.test(dir.name))continue;
  const file=path.join(festive,dir.name,'index.html');
  update(file,html=>{
   html=add(html,'</head>','<link rel="stylesheet" href="/store-bridge.css">');
   const match=html.match(/<span data-festive-share="bp-1-\d{2}"><\/span>/);
   if(!match)throw Error('Share anchor missing '+file);
   const content='<aside class="hs-store-callout"><a class="hs-store-link" href="'+url+'?work='+dir.name+'" data-store-entry>'+cta+'</a><p>'+note+'</p><p>'+(zh?'目前銷售模式為第一冊十枚一套。':'Current sales mode: Volume I, ten bookmarks per set.')+'</p></aside>';
   return add(html,match[0],content);
  });
 }
}
for(const entry of ['commerce.css','commerce.js','fees.mjs','shipping.mjs','carrier-rates.mjs','_worker.js','_routes.json','store','en/store','preorder','en/preorder','admin','en/admin']){
 const dest=path.join(gallery,entry);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.cpSync(path.join(store,entry),dest,{recursive:true});
}
const art=path.join(gallery,'images/festive/imprint-r02/bp-1-01-front.png');
if(!fs.existsSync(art))throw Error('Current published Emmanuel proof missing');
for(const r of ['store','en/store','preorder','en/preorder','admin','en/admin']){
 const p=path.join(gallery,r,'index.html'),home=r.startsWith('en/')?'/en/':'/';
 update(p,html=>html.replace(/https:\/\/holy-spirit-fm\.pages\.dev\/(?:en\/)?(?=")/g,home));
}
update(path.join(gallery,'commerce.js'),s=>s.replace('src="/emmanuel.jpg"','src="/images/festive/imprint-r02/bp-1-01-front.png"'));
const headers=path.join(gallery,'_headers'),old=fs.existsSync(headers)?read(headers):'';
fs.writeFileSync(headers,old+'\n'+read(path.join(store,'_headers')));
fs.writeFileSync(path.join(gallery,'store-bridge.css'),'.hs-store-mast,.hs-store-link{color:#f1efe7!important;background:#903d32;text-decoration:none!important;border:1px solid #d7b778;padding:.65rem 1rem;display:inline-block;font:inherit;text-align:center;line-height:1.5}.hs-store-mast{font-size:.8rem;white-space:normal;max-width:11rem}.hs-store-callout{margin:1.25rem auto;padding:1rem;text-align:center;border:1px solid #d7b778;max-width:38rem}.hs-store-callout p{font-size:.85rem;margin:.6rem 0 0}.hs-store-link:focus-visible,.hs-store-mast:focus-visible{outline:2px solid #d7b778;outline-offset:3px}@media(max-width:650px){.hs-store-mast{max-width:7rem;font-size:.7rem;padding:.4rem}}');
console.log('R08: integrated gallery + store routes; original artwork and share anchors preserved');
