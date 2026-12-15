// R35: compare all baseline files, not merely selected screenshots. Only explicit store entry HTML and headers may change.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const [mode,dir,baseline,kind]=process.argv.slice(2);if(!['snapshot','verify'].includes(mode)||!dir||!baseline)throw Error('usage: snapshot|verify directory baseline [--candidate]');
const root=path.resolve(dir),digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const walk=(d='')=>fs.readdirSync(path.join(root,d),{withFileTypes:true}).flatMap(e=>{const n=d?d+'/'+e.name:e.name;if(e.isSymbolicLink())throw Error('symlink '+n);return e.isDirectory()?walk(n):e.isFile()?[n]:(()=>{throw Error('unsafe '+n)})()});
const entries=walk().sort().map(p=>({path:p,sha256:digest(path.join(root,p))}));
const allowed=p=>p==='_headers'||/^(?:en\/)?index\.html$/.test(p)||/^(?:en\/)?festive\/bp-[12]-\d{2}\/index\.html$/.test(p);
const revision=fs.readFileSync(path.join(root,'exhibition-revision.txt'),'utf8').trim();if(!/^[a-f0-9]{40}$/.test(revision))throw Error('invalid exhibition revision');
if(mode==='snapshot'){
 if(fs.existsSync(baseline))throw Error('baseline exists');
 fs.writeFileSync(baseline,JSON.stringify({schema:1,revision,files:entries},null,2)+'\n');
 console.log('R35 exhibition baseline: '+revision+' · '+entries.length+' files');
}else{
 const old=JSON.parse(fs.readFileSync(baseline,'utf8'));if(old.schema!==1||old.revision!==revision)throw Error('baseline revision mismatch');
 const map=new Map(entries.map(e=>[e.path,e.sha256]));let changed=0;
 for(const e of old.files){if(!map.has(e.path))throw Error('exhibition file removed '+e.path);if(map.get(e.path)!==e.sha256){if(!allowed(e.path))throw Error('exhibition file changed '+e.path);changed++}}
 console.log('R35 preserved '+(old.files.length-changed)+' original exhibition files byte-for-byte; '+changed+' authorized entry/header files changed; '+(entries.length-old.files.length)+' additions; '+(kind||'preview'));
}
