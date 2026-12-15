// R36: exercise the actual packaged entrypoints, not only source-level APIs.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import crypto from 'node:crypto';
const [candidate,preview,baseline]=process.argv.slice(2);if(!candidate||!preview||!baseline)throw Error('candidate preview baseline required');
const c=path.resolve(candidate),p=path.resolve(preview),read=(root,n)=>fs.readFileSync(path.join(root,n),'utf8'),load=(root,n)=>JSON.parse(read(root,n)),sha=(root,n)=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex');
const manifest=load(c,'release-manifest.json'),audit=load(c,'publication-assets.json'),base=JSON.parse(fs.readFileSync(baseline,'utf8'));
assert.equal(manifest.launch_eligible,false);assert.equal(manifest.classification,'production_candidate_not_authorized');assert.equal(manifest.exhibition_revision,base.revision);assert.equal(manifest.exhibition_revision,read(c,'exhibition-revision.txt').trim());assert.equal(manifest.revision,read(c,'store-revision.txt').trim());assert.equal(audit.revision,manifest.revision);assert.equal(Object.keys(audit.items).length,20);
const assetModule=await import(pathToFileURL(path.join(c,'asset-manifest.mjs')).href);assert.deepEqual(assetModule.ASSET_MANIFEST,audit);
for(const row of Object.values(audit.items))for(const a of Object.values(row.assets))if(a){assert(a.path.startsWith('/images/'));assert.equal(sha(c,a.path.slice(1)),a.sha256)}
const preserved=base.files.filter(x=>!(/^_headers$|^(?:en\/)?index\.html$|^(?:en\/)?festive\/bp-[12]-\d{2}\/index\.html$/.test(x.path)));
for(const e of preserved){assert.equal(sha(c,e.path),e.sha256);assert.equal(sha(p,e.path),e.sha256)}
const route=load(c,'_routes.json');assert(route.include.includes('/api/commerce/*'));assert(route.include.includes('/worker-core.mjs'));assert(route.include.includes('/security.mjs'));
const cw=(await import(pathToFileURL(path.join(c,'_worker.js')).href)).default,pw=(await import(pathToFileURL(path.join(p,'_worker.js')).href)).default;
const savedFetch=globalThis.fetch;let external=0,dbAccess=0;globalThis.fetch=async()=>{external++;throw Error('unexpected network')};
const assets={fetch:async r=>new Response('static-fixture:'+new URL(r.url).pathname)};
const forbiddenDb={prepare(){dbAccess++;throw Error('preview accessed database')}};
const host='https://holy-spirit-fm.pages.dev',previewHost='https://commerce-site-r08.holy-spirit-fm.pages.dev',owner='a'.repeat(64);
const make=(origin,route,method='GET',token='',body)=>new Request(origin+route,{method,headers:{origin,authorization:'Bearer '+token,'content-type':'application/json'},...(body===undefined?{}:{body})});
try{
 const inherited={ASSETS:assets,ORDERS_DB:forbiddenDb,ORDER_OPEN:'1',ORDER_PAYMENT_ENABLED:'1',ORDER_NEW_PUBLICATION_ENABLED:'1',ORDER_ADMIN_TOKEN:owner,ORDER_RUNTIME_MODE:'production'};
 const previewRes=await pw.fetch(make(previewHost,'/api/commerce/config'),inherited);assert.equal(previewRes.status,200);const pc=await previewRes.json();assert.equal(pc.open,false);assert.equal(pc.payments,false);assert.equal(pc.catalog_admin,false);assert.equal(dbAccess,0);
 assert.equal((await cw.fetch(make(previewHost,'/api/commerce/config'),inherited)).status,503);assert.equal(dbAccess,0);
 assert.equal((await cw.fetch(make(host,'/api/commerce/config'),{ASSETS:assets})).status,503);
 const locked={ASSETS:assets,ORDER_RUNTIME_MODE:'production',ORDER_OPEN:'1',ORDER_PAYMENT_ENABLED:'1',ORDER_ADMIN_TOKEN:owner};
 const res=await cw.fetch(make(host,'/api/commerce/config'),locked);assert.equal(res.status,200);const cfg=await res.json();assert.equal(cfg.open,false);assert.equal(cfg.payments,false);assert.equal(res.headers.get('cache-control'),'no-store');
 assert.equal((await cw.fetch(make(host,'/api/commerce/admin/readiness'),locked)).status,401);
 const ready=await cw.fetch(make(host,'/api/commerce/admin/readiness','GET',owner),locked);assert.equal(ready.status,200);assert.equal((await ready.json()).approved,false);
 assert.equal((await cw.fetch(make(host,'/api/commerce/orders','POST','','{}'),locked)).status,503);
 assert.equal((await cw.fetch(make(host,'/api/commerce/webhook/stripe','POST','','{}'),locked)).status,503);
 assert.equal((await cw.fetch(make(host,'/worker-core.mjs'),locked)).status,404);assert.equal((await cw.fetch(make(host,'/security.mjs'),locked)).status,404);
 assert.equal(await (await cw.fetch(make(host,'/festive/bp-1-01/'),locked)).text(),'static-fixture:/festive/bp-1-01/');
 assert.equal(external,0);assert.equal(dbAccess,0);
}finally{globalThis.fetch=savedFetch}
console.log('PASS R36 actual packaged worker, inherited-binding isolation, closed production, unauthorized routes, static fallback, asset hashes and preserved exhibition');
