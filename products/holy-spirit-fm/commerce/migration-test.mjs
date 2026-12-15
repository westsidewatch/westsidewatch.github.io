import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {DatabaseSync} from 'node:sqlite';
import {readiness} from './security.mjs';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'hsfm-r31-')),file=path.join(temp,'upgrade.sqlite'),backup=path.join(temp,'before.sqlite');let db,restored;
const fixture=n=>fs.readFileSync(new URL(n,import.meta.url),'utf8');
const rows=(db,t)=>db.prepare('SELECT * FROM '+t+' ORDER BY 1').all().map(x=>({...x}));
try{
 db=new DatabaseSync(file);db.exec(fixture('./fixtures/r19-schema.sql'));
 db.exec("INSERT INTO orders(id,token_hash,created_at,name,email,quantity,delivery,locale) VALUES('legacy-order','legacy-hash','2026-12-15','Fixture','fixture@example.invalid',1,'pickup','zh'); INSERT INTO print_batches(id,sku,planned,created_at,received_at,accepted,rejected,cost_cents) VALUES('legacy-print','BP-1-01',10,'2026-12-15','2026-12-15',8,2,500); INSERT INTO inventory_adjustments(id,sku,delta,reason,created_at) VALUES('legacy-adjust','BP-1-01',1,'fixture','2026-12-15')");
 const orders=rows(db,'orders'),stock=rows(db,'inventory_totals'),batch=rows(db,'print_batches'),adjust=rows(db,'inventory_adjustments');
 db.exec("VACUUM INTO '"+backup.replaceAll("'","''")+"'");
 for(const f of ['010-publication-plans.sql','011-multi-inventory.sql','012-publication-releases.sql']){
  db.exec('BEGIN IMMEDIATE');try{db.exec(fixture('./migrations/'+f));db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
 assert.deepEqual(rows(db,'orders'),orders);assert.deepEqual(rows(db,'inventory_totals'),stock);assert.deepEqual(rows(db,'inventory_adjustments'),adjust);
 assert.deepEqual(rows(db,'print_batches').map(({edition_ref,...x})=>x),batch);
 assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
 assert.equal(db.prepare("SELECT count(*) n FROM inventory_skus").get().n,10);
 const adapter={prepare(q){const s=db.prepare(q);return {bind(...a){return {async first(){return s.get(...a)},async all(){return {results:s.all(...a)}}}}}}};
 assert.equal((await readiness({ORDERS_DB:adapter})).gates.schema_complete,true);
 restored=new DatabaseSync(backup,{readOnly:true});assert.deepEqual(rows(restored,'orders'),orders);assert.deepEqual(rows(restored,'inventory_totals'),stock);assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 console.log('PASS R31 full R19 schema fixture, sequential 010–012 migration, historical records, stock and pre-upgrade backup restoration');
}finally{restored?.close();db?.close();fs.rmSync(temp,{recursive:true,force:true})}
