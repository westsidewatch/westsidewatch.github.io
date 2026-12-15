// R32 candidate integrity manifest. No signing, deployment or launch authorization.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const [mode,dir]=process.argv.slice(2);
if(!['seal','verify'].includes(mode)||!dir)throw Error('usage: node candidate-seal.mjs seal|verify <candidate>');
const root=path.resolve(dir),manifestName='release-manifest.json',manifestPath=path.join(root,manifestName);
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const fail=p=>{throw Error(p)};
function files(dir=''){
 const entries=fs.readdirSync(path.join(root,dir),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en')),out=[];
 for(const ent of entries){
  const rel=dir?dir+'/'+ent.name:ent.name;
  if(rel===manifestName)continue;
  if(ent.isSymbolicLink()||(!ent.isFile()&&!ent.isDirectory()))fail('unsafe entry '+rel);
  if(/(^|\/)(?:\.git|\.env(?:\..*)?|\.dev\.vars|node_modules|[^/]*\.sqlite(?:-wal|-shm)?|[^/]*\.pem|[^/]*\.key)(\/|$)/i.test(rel))fail('private entry '+rel);
  if(ent.isDirectory())out.push(...files(rel));else{const p=path.join(root,rel);out.push({path:rel,bytes:fs.statSync(p).size,sha256:sha(p)})}
 }
 return out.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
}
function metadata(){
 const revision=fs.readFileSync(path.join(root,'store-revision.txt'),'utf8').trim(),audit=JSON.parse(fs.readFileSync(path.join(root,'publication-assets.json'),'utf8'));
 if(!/^[a-f0-9]{40}$/.test(revision)||audit.revision!==revision||audit.mode!=='assembled_independent_site'||audit.schema!==1||Object.keys(audit.items).length!==20)fail('asset/revision mismatch');
 const exhibitionRevision=fs.existsSync(path.join(root,'exhibition-revision.txt'))?fs.readFileSync(path.join(root,'exhibition-revision.txt'),'utf8').trim():null;if(exhibitionRevision!==null&&!/^[a-f0-9]{40}$/.test(exhibitionRevision))fail('invalid exhibition revision');
 const rows=Object.entries(audit.items).map(([sku,x])=>({sku,ready:x.ready===true&&Array.isArray(x.issues)&&x.issues.length===0,issues:x.issues}));
 if(!fs.readFileSync(path.join(root,'_worker.js'),'utf8').includes('productionApi(r,e,api)'))fail('production boundary missing');
 return {schema:1,revision,exhibition_revision:exhibitionRevision,classification:'production_candidate_not_authorized',launch_eligible:false,asset_audit:{passed:rows.filter(x=>x.ready).length,blocked:rows.filter(x=>!x.ready).length,rows},required_external_checks:['author_and_print_approval','actual_pricing','physical_packaging','payment_and_tax','production_D1_backup_and_migration','production_security_and_end_to_end','explicit_launch_approval']};
}
const expected={...metadata(),files:files()};
if(mode==='seal'){if(fs.existsSync(manifestPath))fail('manifest already exists');fs.writeFileSync(manifestPath,JSON.stringify(expected,null,2)+'\n')}
else{const actual=JSON.parse(fs.readFileSync(manifestPath,'utf8'));if(JSON.stringify(actual)!==JSON.stringify(expected))fail('candidate integrity mismatch')}
console.log('R32 candidate '+mode+': '+expected.revision+' · '+expected.files.length+' files · '+expected.asset_audit.passed+'/20 technical passes · NOT AUTHORIZED');
