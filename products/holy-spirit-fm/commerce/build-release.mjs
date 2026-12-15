import fs from 'node:fs';import path from 'node:path';
// Package a closed-by-default candidate from the already integrated isolated full site.
// This command never deploys, creates databases, copies credentials or enables orders.
const [source,target]=process.argv.slice(2);
if(!source||!target)throw Error('usage: node build-release.mjs <integrated-preview> <new-candidate-directory>');
const input=path.resolve(source),out=path.resolve(target),src=path.resolve('products/holy-spirit-fm/commerce');
if(input===out||out.startsWith(input+path.sep)||input.startsWith(out+path.sep)||fs.existsSync(out))throw Error('candidate must be a separate new directory');
if(!fs.readFileSync(path.join(input,'_worker.js'),'utf8').includes('return api(r,{});return e.ASSETS.fetch(r)'))throw Error('isolated integrated preview required');
for(const p of ['index.html','en/index.html','store/index.html','en/store/index.html','admin/index.html','en/admin/index.html'])if(!fs.existsSync(path.join(input,p)))throw Error('missing route '+p);
fs.cpSync(input,out,{recursive:true});
fs.copyFileSync(path.join(src,'worker.mjs'),path.join(out,'worker-core.mjs'));
fs.copyFileSync(path.join(src,'security.mjs'),path.join(out,'security.mjs'));
fs.writeFileSync(path.join(out,'_worker.js'),"import {api} from './worker-core.mjs';\nimport {productionApi} from './security.mjs';\nexport default {fetch(r,e){const p=new URL(r.url).pathname;if(p.startsWith('/api/commerce/'))return productionApi(r,e,api);if(['/worker-core.mjs','/security.mjs'].includes(p))return new Response('Not found',{status:404});return e.ASSETS.fetch(r)}};\n");
fs.writeFileSync(path.join(out,'_routes.json'),JSON.stringify({version:1,include:['/api/commerce/*','/worker-core.mjs','/security.mjs'],exclude:[]}));
const headers=path.join(out,'_headers');
fs.appendFileSync(headers, "\n/admin/*\n  X-Frame-Options: DENY\n  Content-Security-Policy: frame-ancestors 'none'\n  Cache-Control: no-store\n/en/admin/*\n  X-Frame-Options: DENY\n  Content-Security-Policy: frame-ancestors 'none'\n  Cache-Control: no-store\n");
console.log('R19 candidate packaged locally; no deployment or external operations');
