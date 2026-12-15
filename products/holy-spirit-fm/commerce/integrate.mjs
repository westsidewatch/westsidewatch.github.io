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
  const bannerCTA=/<a class="hs-christmas-cta" href="[^"]+">[^<]*(<svg[\s\S]*?<\/svg>)<\/a>/;
  if(!bannerCTA.test(html))throw Error('Christmas banner CTA missing: '+home);
  html=html.replace(bannerCTA,(_,seed)=>'<a class="hs-christmas-cta hs-store-banner-cta" href="'+url+'" data-store-entry><span class="hs-store-banner-label"><span>'+label+'</span><small>'+(zh?'預購第一冊 · 十枚一套':'Pre-order Volume I · 10 bookmarks per set')+'</small></span>'+seed+'</a>');
  html=add(html,'<p class="hs-order-motto">','<div class="hs-store-callout">'+link+'<p>'+note+'</p></div>');
  if(html.includes('hs-store-mast'))throw Error('Unexpected duplicate masthead store entry');
  return html;
 });
 const festive=path.join(gallery,prefix,'festive');
 for(const dir of fs.readdirSync(festive,{withFileTypes:true})){
  if(!dir.isDirectory()||!/^bp-[12]-\d{2}$/.test(dir.name))continue;
  const file=path.join(festive,dir.name,'index.html');
  update(file,html=>{
   html=add(html,'</head>','<link rel="stylesheet" href="/store-bridge.css">');
   const match=html.match(/<span data-festive-share="bp-[12]-\d{2}"><\/span>/);
   if(!match){if(dir.name.startsWith('bp-2-'))return add(html,'</body>','<aside class="hs-store-callout"><a class="hs-store-link" href="'+url+'?work='+dir.name+'">'+(zh?'出版籌備・尚未上架':'Publication planning · not listed')+'</a></aside>');throw Error('Share anchor missing '+file);}
   const candidate=dir.name.startsWith('bp-2-');const content='<aside class="hs-store-callout"><a class="hs-store-link" href="'+url+'?work='+dir.name+'" data-store-entry>'+(candidate?(zh?'出版籌備・尚未上架':'Publication planning · not listed'):cta)+'</a><p>'+(candidate?(zh?'未開放購買。':'Not available for purchase.'):note)+'</p><p>'+(candidate?'':zh?'商店預覽支持單張、自選十枚及完整套裝。':'Store preview supports singles, custom sets of ten and complete sets.')+'</p></aside>';
   return add(html,match[0],content);
  });
 }
}
for(const entry of ['commerce.css','commerce.js','fees.mjs','shipping.mjs','carrier-rates.mjs','catalog.mjs','cart.mjs','inventory.mjs','settings.mjs','finance.mjs','customers.mjs','hosted.mjs','service.mjs','dashboard.mjs','publishing.mjs','asset-manifest.mjs','publication-assets.json','_worker.js','_routes.json','store','en/store','preorder','en/preorder','admin','en/admin']){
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
fs.writeFileSync(path.join(gallery,'store-bridge.css'),'.hs-store-link{color:#f1efe7!important;background:#903d32;text-decoration:none!important;border:1px solid #d7b778;padding:.65rem 1rem;display:inline-block;font:inherit;text-align:center;line-height:1.5}.hs-store-callout{margin:1.25rem auto;padding:1rem;text-align:center;border:1px solid #d7b778;max-width:38rem}.hs-store-callout p{font-size:.85rem;margin:.6rem 0 0}.hs-store-link:focus-visible{outline:2px solid #d7b778;outline-offset:3px}.hs-store-banner-cta{max-width:100%;box-sizing:border-box;min-height:60px;gap:.85em;white-space:normal}.hs-store-banner-label{display:grid;gap:.25rem;line-height:1.3;text-align:center}.hs-store-banner-label>span{font-size:clamp(16px,2vw,22px);letter-spacing:.04em}.hs-store-banner-label small{font-size:12px;letter-spacing:.025em;font-weight:400}.hs-store-banner-cta:hover{background:#f4d59d;color:#903d32}@media(max-width:650px){.hs-store-banner-cta{padding:.65em .9em;min-height:56px}.hs-store-banner-label>span{font-size:17px}}');
console.log('R09: Online Store entry unified with Christmas banner; masthead preserved; original art and share routes unchanged');
