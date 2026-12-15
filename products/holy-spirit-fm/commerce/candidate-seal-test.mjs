import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hsfm-seal-')),script=fileURLToPath(new URL('./candidate-seal.mjs',import.meta.url)),revision='a'.repeat(40);
const call=m=>spawnSync(process.execPath,[script,m,tmp],{encoding:'utf8'});
try{
 fs.writeFileSync(path.join(tmp,'store-revision.txt'),revision+'\n');fs.writeFileSync(path.join(tmp,'publication-assets.json'),JSON.stringify({schema:1,mode:'assembled_independent_site',revision,items:Object.fromEntries(Array.from({length:20},(_,i)=>['fixture-'+i,{ready:false,issues:['fixture']}]))}));fs.writeFileSync(path.join(tmp,'_worker.js'),'productionApi(r,e,api)');fs.writeFileSync(path.join(tmp,'index.html'),'fixture');
 assert.equal(call('seal').status,0);assert.equal(call('verify').status,0);
 fs.appendFileSync(path.join(tmp,'index.html'),'changed');assert.notEqual(call('verify').status,0);fs.writeFileSync(path.join(tmp,'index.html'),'fixture');assert.equal(call('verify').status,0);
 fs.writeFileSync(path.join(tmp,'.env'),'synthetic');assert.notEqual(call('verify').status,0);fs.unlinkSync(path.join(tmp,'.env'));assert.equal(call('verify').status,0);
 assert.equal(JSON.parse(fs.readFileSync(path.join(tmp,'release-manifest.json'),'utf8')).launch_eligible,false);
 console.log('PASS R32 candidate integrity, tamper detection and private-file exclusion');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
