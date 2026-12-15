import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]),read=n=>fs.readFileSync(path.join(root,n),'utf8'),m=JSON.parse(read('publication-release-manifest.json'));
assert.equal(m.deployment_authorized,false);assert.equal(m.transactions_possible,false);assert.deepEqual(m.publication_policy,{published:'view_share_free',unpublished:'not_public',printed_products_free:false});
for(const e of m.files){const b=fs.readFileSync(path.join(root,e.path));assert.equal(b.length,e.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),e.sha256)}
const f=[];function walk(d=''){for(const e of fs.readdirSync(path.join(root,d),{withFileTypes:true})){const n=d?d+'/'+e.name:e.name;assert(!e.isSymbolicLink());if(e.isDirectory())walk(n);else if(n!=='publication-release-manifest.json')f.push(n)}}walk();assert.deepEqual(f.sort(),m.files.map(x=>x.path).sort());
for(const n of ['commerce.js','worker-core.mjs','security.mjs','inventory.mjs','hosted.mjs','customers.mjs'])assert(!fs.existsSync(path.join(root,n)));
for(const lang of ['', 'en/'])for(const route of ['store','preorder','admin']){const h=read(lang+route+'/index.html');assert(!/<(?:input|form|textarea|button|script)\b/i.test(h));if(route!=='admin'){assert.equal((h.match(/<img /g)||[]).length,10);assert.equal((h.match(/href="(?:\/en)?\/festive\/bp-1-/g)||[]).length,10)}}
for(const lang of ['', 'en/']){
 const home=read(lang+'index.html'),label=lang?'Viewing only · Free sharing':'僅供觀賞・免費分享';
 assert(!/id="hs-order-(?:quantity|message|copy)"/.test(home));assert(home.includes('id="festive-order"'));assert(home.includes(label));
 for(let n=1;n<=10;n++){const id=String(n).padStart(2,'0'),first=home.match(new RegExp('<article[^>]*id="bp-1-'+id+'"[^>]*>[\\s\\S]*?<\\/article>'))?.[0],second=home.match(new RegExp('<article[^>]*id="bp-2-'+id+'"[^>]*>[\\s\\S]*?<\\/article>'))?.[0];assert(first?.includes('data-publication-status="view-share"'));assert(first?.includes('data-festive-share'));assert(second?.includes('data-publication-status="unpublished"'));assert(!second?.includes('data-publication-status="view-share"'));const page=read(lang+'festive/bp-1-'+id+'/index.html');assert(page.includes(label));assert(page.includes('data-festive-share'));assert(fs.existsSync(path.join(root,lang+'festive/bp-1-'+id+'/share-card.html')))}
 for(const route of ['store','preorder'])assert.equal((read(lang+route+'/index.html').match(/data-publication-status="view-share"/g)||[]).length,10);
}
const w=(await import(pathToFileURL(path.join(root,'_worker.js')).href)).default;
let db=0,network=0;const original=globalThis.fetch;globalThis.fetch=()=>{network++;throw Error('network')};const env={ORDER_RUNTIME_MODE:'production',ORDER_OPEN:'1',ORDER_PAYMENT_ENABLED:'1',ORDER_LAUNCH_APPROVED:'1',ORDER_ADMIN_TOKEN:'a'.repeat(64),ORDERS_DB:{prepare(){db++;throw Error('db')}},ASSETS:{fetch:r=>new Response('static:'+new URL(r.url).pathname)}};
try{for(const host of ['https://holy-spirit-fm.pages.dev','https://preview.holy-spirit-fm.pages.dev']){
 const cfg=await w.fetch(new Request(host+'/api/commerce/config'),env);assert.deepEqual(await cfg.json(),{open:false,payments:false,cart_enabled:false,catalog_admin:false,mode:'publication_only'});
 for(const route of ['orders','catalog','admin/readiness','admin/setup','admin/control','webhook/stripe','config'])for(const method of ['GET','POST']){if(route==='config'&&method==='GET')continue;const res=await w.fetch(new Request(host+'/api/commerce/'+route,{method,headers:{authorization:'Bearer '+env.ORDER_ADMIN_TOKEN}}),env);assert.equal(res.status,503);assert.equal((await res.json()).error,'publication_only')}
 assert.equal(await (await w.fetch(new Request(host+'/festive/bp-1-01/'),env)).text(),'static:/festive/bp-1-01/');
}assert.equal(db,0);assert.equal(network,0)}finally{globalThis.fetch=original}
console.log('PASS R37 sealed publication candidate, ten bilingual works, no credential/order forms, hard-locked worker even with inherited flags, zero DB or network calls');
