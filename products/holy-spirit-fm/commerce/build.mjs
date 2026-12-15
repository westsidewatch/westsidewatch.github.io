import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(process.argv[2]||'commerce-preview'),src=path.resolve('products/holy-spirit-fm/commerce');
fs.mkdirSync(root,{recursive:true});
for(const f of ['commerce.css','commerce.js'])fs.copyFileSync(path.join(src,f),path.join(root,f));
fs.copyFileSync(path.join(src,'worker.mjs'),path.join(root,'_worker.js'));
fs.copyFileSync('products/holy-spirit-fm/images/festive/bp-1-01-front.jpg',path.join(root,'emmanuel.jpg'));
for(const route of ['preorder','en/preorder','admin','en/admin']){const d=path.join(root,route);fs.mkdirSync(d,{recursive:true});fs.copyFileSync(path.join(src,route.replaceAll('/','-')+'.html'),path.join(d,'index.html'))}
fs.copyFileSync(path.join(src,'preorder.html'),path.join(root,'index.html'));
fs.writeFileSync(path.join(root,'_routes.json'),JSON.stringify({version:1,include:['/api/commerce/*'],exclude:[]}));
fs.writeFileSync(path.join(root,'_headers'),'/preorder/*\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Robots-Tag: noindex, nofollow\n/en/preorder/*\n  Referrer-Policy: no-referrer\n  X-Robots-Tag: noindex, nofollow\n/admin/*\n  X-Robots-Tag: noindex, nofollow\n/en/admin/*\n  X-Robots-Tag: noindex, nofollow\n');
