import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(process.argv[2]||'commerce-preview'),src=path.resolve('products/holy-spirit-fm/commerce');
fs.mkdirSync(root,{recursive:true});
for(const f of ['commerce.css','commerce.js','fees.mjs','shipping.mjs','carrier-rates.mjs','catalog.mjs','cart.mjs','inventory.mjs','settings.mjs','finance.mjs','customers.mjs','hosted.mjs','service.mjs','dashboard.mjs','publishing.mjs','asset-manifest.mjs'])fs.copyFileSync(path.join(src,f),path.join(root,f));
// This build is strictly a preview: even if the Pages project inherits
// production bindings, do not expose or write them. The production worker
// must be packaged separately after the launch checklist is approved.
const worker=fs.readFileSync(path.join(src,'worker.mjs'),'utf8');
const preview=worker.replace("return api(r,e);return e.ASSETS.fetch(r)","return api(r,{});return e.ASSETS.fetch(r)");
if(preview===worker)throw Error('Preview isolation failed');
fs.writeFileSync(path.join(root,'_worker.js'),preview);
fs.copyFileSync('products/holy-spirit-fm/images/festive/bp-1-01-front.jpg',path.join(root,'emmanuel.jpg'));
for(const route of ['store','en/store','preorder','en/preorder','admin','en/admin']){const d=path.join(root,route);fs.mkdirSync(d,{recursive:true});fs.copyFileSync(path.join(src,route.replace('store','preorder').replaceAll('/','-')+'.html'),path.join(d,'index.html'))}
fs.copyFileSync(path.join(src,'preorder.html'),path.join(root,'index.html'));
fs.writeFileSync(path.join(root,'_routes.json'),JSON.stringify({version:1,include:['/api/commerce/*'],exclude:[]}));
fs.writeFileSync(path.join(root,'_headers'),'/store/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Robots-Tag: noindex, nofollow\n/en/store/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Robots-Tag: noindex, nofollow\n/preorder/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Robots-Tag: noindex, nofollow\n/en/preorder/*\n  Referrer-Policy: no-referrer\n  X-Robots-Tag: noindex, nofollow\n/admin/*\n  X-Robots-Tag: noindex, nofollow\n/en/admin/*\n  X-Robots-Tag: noindex, nofollow\n');

fs.writeFileSync(path.join(root,'publication-assets.json'),JSON.stringify({schema:1,mode:'standalone_unverified',revision:null,items:{}}));
