// R37: a separate publication-only candidate, no account bindings or commercial worker imports.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {PUBLICATION_ITEMS} from './publishing.mjs';import {polish} from './publication-presentation.mjs';
const [source,target,handoverPath]=process.argv.slice(2);if(!handoverPath)throw Error('source target handover required');
const input=path.resolve(source),out=path.resolve(target);
if(input===out||out.startsWith(input+path.sep)||input.startsWith(out+path.sep)||fs.existsSync(out))throw Error('new separate directory required');
const read=(r,n)=>fs.readFileSync(path.join(r,n),'utf8'),write=(n,x)=>fs.writeFileSync(path.join(out,n),x);
const handover=JSON.parse(fs.readFileSync(handoverPath,'utf8')),revision=read(input,'store-revision.txt').trim(),exhibition=read(input,'exhibition-revision.txt').trim();
if(handover.canonical_matches_candidate!==true||handover.commerce_revision!==revision||handover.exhibition_revision!==exhibition||handover.production_launch_authorized!==false)throw Error('fresh canonical handover required');
if(!read(input,'_worker.js').includes('return api(r,{});return e.ASSETS.fetch(r)'))throw Error('isolated preview source required');
const audit=JSON.parse(read(input,'publication-assets.json'));if(audit.revision!==revision)throw Error('asset revision mismatch');
fs.cpSync(input,out,{recursive:true});
const modules=['commerce.js','commerce.css','fees.mjs','shipping.mjs','carrier-rates.mjs','catalog.mjs','cart.mjs','inventory.mjs','settings.mjs','finance.mjs','customers.mjs','hosted.mjs','service.mjs','dashboard.mjs','publishing.mjs','asset-manifest.mjs','worker-core.mjs','security.mjs'];
for(const n of modules)fs.rmSync(path.join(out,n),{force:true});
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const items=PUBLICATION_ITEMS.filter(x=>x.kind==='bookmark'&&x.volume_id==='banlan-festive-v01');
const status=en=>en?'Viewing only · Free sharing':'僅供觀賞・免費分享';
const pending=en=>en?'Publication in preparation · Not yet available':'出版籌備中・尚未公開';
const label=(en,planning=false)=>'<p class="hs-publication-status" data-publication-status="'+(planning?'unpublished':'view-share')+'">'+esc(planning?pending(en):status(en))+'</p>';
const shareNotice=en=>en?'Free sharing of published digital works and links only. Printed bookmarks are not offered free of charge. No orders or payments are accepted.':'已公開的數位作品及分享連結可免費分享，並非免費贈送實體書籤。目前不接受訂單或付款。';
if(items.length!==10)throw Error('expected ten first-volume works');
for(const lang of ['zh','en']){
 const en=lang==='en',prefix=en?'/en':'',locale=en?'en':'zh-Hant',title=en?'Holy Spirit FM Online Store':'聖靈FM網上商店',note=en?'Opening in preparation. '+shareNotice(en)+' No personal information is collected.':'商店開業籌備中。'+shareNotice(en)+' 不收集個人資料。';
 const page=(heading,content)=>'<!doctype html><html lang="'+locale+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(heading)+'</title><link rel="stylesheet" href="/publication-store.css"></head><body><header><a href="'+prefix+'/">HOLY SPIRIT FM</a><a href="'+(en?'/store/':'/en/store/')+'">'+(en?'中文':'ENGLISH')+'</a></header><main><h1>'+esc(heading)+'</h1>'+content+'</main></body></html>';
 const cards=items.map(x=>{const a=audit.items[x.id]?.assets?.front?.path;if(!a||!a.startsWith('/images/')||!fs.existsSync(path.join(out,a.slice(1))))throw Error('missing published front '+x.id);const title=en?x.title_en:x.title_zh;return '<article><a href="'+prefix+'/festive/'+x.work_id+'/"><img src="'+esc(a)+'" alt="'+esc(title)+'" loading="lazy"><h3>'+esc(title)+'</h3></a>'+label(en)+'</article>'}).join('');
 const content='<p class="notice">'+esc(note)+'</p><h2>'+(en?'BANLAN · Volume I':'斒斕・第一冊')+'</h2><p>'+(en?'Ten bookmarks · Viewing only · Free sharing':'十枚書籤・僅供觀賞・免費分享')+'</p><div class="works">'+cards+'</div><p><a href="'+prefix+'/">'+(en?'Return to exhibition':'返回展覽')+'</a></p>';
 const dir=en?'en/':'';
 for(const route of ['store','preorder'])write(dir+route+'/index.html',page(title,content));
 write(dir+'admin/index.html',page(en?'Administration unavailable':'營運管理尚未開放','<p class="notice">'+(en?'The production operations environment has not been provisioned or authorized. No credentials are accepted.':'正式營運環境尚未完成配置及批准，本站不接收管理憑證。')+'</p><p><a href="'+prefix+'/">'+(en?'Return to exhibition':'返回展覽')+'</a></p>'));
}
write('publication-store.css','*{box-sizing:border-box}body{margin:0;background:#f1efe7;color:#29241f;font:16px/1.6 system-ui,sans-serif}header{background:#903d32;color:#f1efe7;display:flex;justify-content:space-between;padding:1rem 5vw;gap:1rem}header a{color:inherit;text-decoration:none}main{max-width:1050px;margin:auto;padding:2rem 5vw}h1{font-weight:500;line-height:1.2}a{color:#903d32}a:focus-visible{outline:2px solid #903d32;outline-offset:4px}.notice{border-left:3px solid #903d32;background:#fffaf2;padding:1rem}.works{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr));gap:1.5rem}.works article{text-align:center;min-width:0}.works img{display:block;width:100%;aspect-ratio:1/3;object-fit:contain;background:#e8e2d5}.works h3{font-size:.95rem;font-weight:500}.works a{text-decoration:none}.hs-publication-status{font-size:.82rem;line-height:1.5;color:#903d32;border:1px solid #b9a68c;padding:.3em .5em;margin:.55rem auto;display:table;max-width:100%;text-align:center}.hs-publication-status[data-publication-status=unpublished]{color:#6b6258;border-color:#b9aa91}');
for(const dir of ['', 'en/']){
 const en=dir==='en/',names=[dir+'index.html',...fs.readdirSync(path.join(out,dir,'festive'),{withFileTypes:true}).filter(x=>x.isDirectory()&&/^bp-[12]-\d{2}$/.test(x.name)).map(x=>dir+'festive/'+x.name+'/index.html')];
 for(const n of names){
  let html=read(out,n);
  html=html.replaceAll('進入網上商店 · 預購第一冊','網上商店・開業籌備中').replaceAll('Visit Online Store · Pre-order Volume I','Online Store · opening in preparation').replaceAll('預購第一冊 · 十枚一套','第一冊 · 開業籌備中').replaceAll('Pre-order Volume I · 10 bookmarks per set','Volume I · opening in preparation').replaceAll('測試預覽 · 尚未開放真實交易','僅供觀賞・免費分享').replaceAll('Preview only · Live transactions disabled','Viewing only · Free sharing').replaceAll('商店預覽支持單張、自選十枚及完整套裝。','目前只供欣賞及免費分享，尚未接受訂單。').replaceAll('Store preview supports singles, custom sets of ten and complete sets.','Viewing and free sharing only; orders are not available.');
  if(n===dir+'index.html'){
   const legacy=/<section\b[^>]*\bid="festive-order"[^>]*>[\s\S]*?<\/section>/;
   if(!legacy.test(html))throw Error('legacy order anchor missing '+n);
   html=html.replace(legacy,'<section class="hs-store-callout" id="festive-order"><h3>'+esc(en?'Viewing only · Free sharing':'僅供觀賞・免費分享')+'</h3><p>'+esc(shareNotice(en))+'</p><a class="hs-store-link" href="/'+dir+'store/">'+esc(en?'Browse published works':'欣賞已公開作品')+'</a></section>');
   html=html.replace(/<p\b[^>]*\bid="festive-order-ended"[^>]*>[\s\S]*?<\/p>/,'');
   html=html.replace(/<p\b[^>]*\bclass="hs-christmas-teaser"[^>]*>[\s\S]*?<\/p>/,'<p class="hs-publication-status" data-publication-status="view-share">'+esc(status(en))+'</p>');
   // Keep the original hero and its art, replace the legacy promotional banner with a non-transactional notice.
   const banner=/<aside\b[^>]*\bclass="hs-christmas-hero"[^>]*>[\s\S]*?<\/aside>/;
   if(!banner.test(html))throw Error('legacy banner missing '+n);
   html=html.replace(banner,(_,offset)=>{const art=_.match(/<svg\b[\s\S]*?<\/svg>|<img\b[^>]*>/gi)||[];return '<aside class="hs-christmas-hero hs-publication-hero" aria-label="'+esc(status(en))+'">'+art.join('')+'<div><p class="hs-publication-status" data-publication-status="view-share">'+esc(status(en))+'</p><p>'+esc(shareNotice(en))+'</p><a class="hs-christmas-cta hs-store-banner-cta" href="/'+dir+'store/">'+esc(en?'Holy Spirit FM Online Store · Opening in preparation':'聖靈FM網上商店・開業籌備中')+'</a></div></aside>'});
   let count=0;
   html=html.replace(/(<article\b[^>]*\bid="(bp-[12]-\d{2})"[^>]*>)([\s\S]*?)(<\/article>)/g,(_,open,id,body,close)=>{count++;return open+body+label(en,id.startsWith('bp-2-'))+close});
   if(count!==20)throw Error('expected 20 exhibition cards '+n+' got '+count);
   html=html.replace(/(<(?:section|div)\b[^>]*\bid="volumes"[^>]*>)/,(_,open)=>open+'<p class="hs-publication-status" data-publication-status="view-share">'+esc(status(en))+'</p>');
  }else{
   const id=n.match(/festive\/(bp-[12]-\d{2})\//)?.[1],unpublished=id?.startsWith('bp-2-');
   if(!id)throw Error('missing work id');
   const h=/<\/h1>/;if(!h.test(html))throw Error('missing work title '+n);
   html=html.replace(h,'</h1>'+label(en,unpublished));
   // All original share anchors, images, scripture, metadata and original-art links stay in place.
  }
  if(!html.includes('</head>'))throw Error('missing head '+n);
  html=html.replace('</head>','<style>.hs-publication-status{display:table;margin:.6rem auto;padding:.3em .6em;text-align:center;line-height:1.5;font-size:.82rem;border:1px solid #b9a68c;color:inherit;background:transparent}.hs-publication-status[data-publication-status=unpublished]{opacity:.8}</style></head>');
  write(n,html);
 }
}
const config={open:false,payments:false,cart_enabled:false,catalog_admin:false,mode:'publication_only'};
write('_worker.js',"const configuration="+JSON.stringify(config)+";\nconst json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});\nexport default {fetch(r,e){const p=new URL(r.url).pathname;if(p==='/api/commerce/config'&&r.method==='GET')return json(configuration);if(p.startsWith('/api/commerce/'))return json({error:'publication_only'},503);return e.ASSETS.fetch(r)}};\n");
write('_routes.json',JSON.stringify({version:1,include:['/api/commerce/*'],exclude:[]}));
polish(out);
const files=[];function walk(d=''){for(const e of fs.readdirSync(path.join(out,d),{withFileTypes:true})){const n=d?d+'/'+e.name:e.name;if(e.isSymbolicLink())throw Error('symlink');if(e.isDirectory())walk(n);else if(e.isFile()){const b=fs.readFileSync(path.join(out,n));files.push({path:n,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')})}else throw Error('unexpected file')}}walk();files.sort((a,b)=>a.path<b.path?-1:1);
write('publication-release-manifest.json',JSON.stringify({schema:1,classification:'publication_only_not_authorized',deployment_authorized:false,transactions_possible:false,publication_policy:{published:'view_share_free',unpublished:'not_public',printed_products_free:false},commerce_revision:revision,exhibition_revision:exhibition,files},null,2)+'\n');
console.log('R37 publication-only candidate '+files.length+' files; no order, payment, admin or database runtime; NOT AUTHORIZED');
