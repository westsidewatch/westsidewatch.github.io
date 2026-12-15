import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {DatabaseSync} from 'node:sqlite';
import {readiness,productionApi} from './security.mjs';
import {api} from './worker.mjs';
const raw=fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'),migration=fs.readFileSync(new URL('./migrations/009-release.sql',import.meta.url),'utf8');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'hsfm-release-'));let sql,restored;
try{
 sql=new DatabaseSync(path.join(temp,'fixture.sqlite'));sql.exec(raw);
 const db={prepare(q){const s=sql.prepare(q);return {bind(...a){return {async first(){return s.get(...a)},async all(){return {results:s.all(...a)}},async run(){return {meta:{changes:Number(s.run(...a).changes)}}}}}}}};
 const key='a'.repeat(64),viewer='b'.repeat(64),origin='https://holy-spirit-fm.pages.dev';
 const env={ORDERS_DB:db,ORDER_RUNTIME_MODE:'production',ORDER_ADMIN_TOKEN:key,ORDER_VIEWER_TOKEN:viewer,ORDER_SETTINGS_ENABLED:'1',ORDER_CART_ENABLED:'1',ORDER_TAX_ENABLED:'1',ORDER_SELLER:'Fixture seller',ORDER_CONTACT:'fixture@example.invalid',ORDER_TERMS_URL:'https://example.invalid/terms',ORDER_PRIVACY_URL:'https://example.invalid/privacy',TURNSTILE_SITE_KEY:'fixture',TURNSTILE_SECRET_KEY:'fixture'};
 const approved={...env,ORDER_BACKUP_RESTORE_VERIFIED:'1',ORDER_EDGE_SECURITY_VERIFIED:'1',ORDER_PRIVACY_REVIEWED:'1',ORDER_E2E_VERIFIED:'1',ORDER_LAUNCH_APPROVED:'1'};
 const make=(p,method='GET',token='',body,host=origin,originHeader=host)=>new Request(host+'/api/commerce/'+p,{method,headers:{authorization:'Bearer '+token,origin:originHeader,'content-type':'application/json'},...(body!==undefined?{body}: {})});
 const run=(p,method='GET',token='',body,e=env,host=origin,orig=host)=>productionApi(make(p,method,token,body,host,orig),e,api);
 assert.equal((await readiness(env)).approved,false);assert.equal((await readiness(approved)).approved,true);
 assert.equal((await run('config','GET','',undefined,approved,'https://commerce-site-r08.holy-spirit-fm.pages.dev')).status,503);
 assert.equal((await run('admin/readiness')).status,401);
 assert.equal((await run('admin/readiness','GET',viewer)).status,200);
 assert.equal((await run('admin/customers','GET',viewer)).status,403);
 assert.equal((await run('admin/settings','POST',viewer,'{}')).status,403);
 assert.equal((await run('orders','POST','','{}')).status,503);
 assert.equal((await run('admin/notifications/send','POST',key,'{}')).status,503);
 assert.equal((await run('admin/checkout/verify','POST',key,'{}')).status,503);
 assert.equal((await run('admin/settings','POST',key,'{}',env,origin,'https://evil.invalid')).status,403);
 assert.equal((await run('admin/settings','POST',key,'x'.repeat(8193))).status,413);
 const cfg=await run('config','GET','',undefined,{...env,ORDER_OPEN:'1',ORDER_PAYMENT_ENABLED:'1',ORDER_INTERAC_ENABLED:'1',ORDER_TRANSFER_RECIPIENT:'fixture@example.invalid',ORDER_TRANSFER_NAME:'Fixture'});
 assert.equal(cfg.status,200);const conf=await cfg.json();assert.equal(conf.open,false);assert.equal(conf.payments,false);assert.equal(cfg.headers.get('cache-control'),'no-store');
 assert.equal((await run('admin/dashboard?from=2026-12-01&to=2026-12-15','GET',viewer)).status,200);
 // R24 owner-only read-only local checks, including unmasked configuration while launch is locked.
 const se={...env,ORDER_TRANSFER_RECIPIENT:'private-recipient@example.invalid',ORDER_TRANSFER_NAME:'PRIVATE-R24',ORDER_INTERAC_ENABLED:'1',ORDER_PAYMENT_ENABLED:'1',STRIPE_SECRET_KEY:'sk_live_PRIVATE_R24',ORDER_OPEN:'1'};
 assert.equal((await run('admin/setup')).status,401);
 assert.equal((await run('admin/setup','GET',viewer,undefined,se)).status,403);
 assert.equal((await run('admin/setup','POST',key,'{}',se)).status,503);
 const setup=await run('admin/setup','GET',key,undefined,se);assert.equal(setup.status,200);assert.equal(setup.headers.get('cache-control'),'no-store');const st=await setup.json();
 assert.equal(st.mode,'configuration_only');assert.equal(st.checks.seller,true);assert.equal(st.checks.catalog,false);assert.equal(st.checks.packaging_set,false);assert.equal(st.switches.orders,true);assert.equal(st.switches.payments,true);assert.equal(st.checks.interac,true);assert.equal(st.external_verification_required,true);
 assert(!JSON.stringify(st).includes('PRIVATE-R24'));assert(!JSON.stringify(st).includes('private-recipient@example.invalid'));assert(!JSON.stringify(st).includes('sk_live_PRIVATE_R24'));
 assert.equal((await run('orders','POST','','{}',se)).status,503);
 assert.equal((await (await run('config','GET','',undefined,se)).json()).open,false);
 console.log('PASS R24 setup inspection, owner isolation, redaction and unchanged launch lock');
 // Exercise the current migration separately and prove a local backup can be restored.
 sql.exec('DROP TABLE release_metadata');assert.equal((await readiness(approved)).approved,false);sql.exec(migration);assert.equal((await readiness(approved)).approved,true);
 sql.exec("INSERT INTO customer_profiles(email,category,organization,revision,updated_at) VALUES ('fixture@example.invalid','individual','',1,'2026-12-15T00:00:00Z')");
 const backup=path.join(temp,'backup.sqlite');sql.exec("VACUUM INTO '"+backup.replaceAll("'","''")+"'");
 restored=new DatabaseSync(backup,{readOnly:true});
 assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 assert.equal(restored.prepare('SELECT version FROM release_metadata WHERE id=1').get().version,19);
 assert.equal(restored.prepare('SELECT COUNT(*) n FROM customer_profiles').get().n,1);
 console.log('PASS: R19 production host, independent approval, owner/viewer, body bounds, origin, isolated config, schema migration and local backup restoration');
}finally{restored?.close();sql?.close();fs.rmSync(temp,{recursive:true,force:true})}
