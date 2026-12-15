import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {polish} from './publication-presentation.mjs';
const root=path.resolve(process.argv[2]),rev=process.env.GITHUB_SHA;
assert(/^[a-f0-9]{40}$/.test(rev||''));
const mf=path.join(root,'publication-release-manifest.json'),m=JSON.parse(fs.readFileSync(mf,'utf8'));
assert.equal(m.commerce_revision,'4e799e89c358658d51ccd123483889d6a121f5f3');assert.equal(m.transactions_possible,false);
const digest=n=>{const b=fs.readFileSync(path.join(root,n));return {path:n,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')}};
for(const e of m.files)assert.deepEqual(digest(e.path),e);
const changed=polish(root),set=new Set(changed);assert(set.has('index.html')&&set.has('en/index.html'));assert(set.has('store/index.html')&&set.has('en/store/index.html'));
for(const e of m.files){if(!set.has(e.path))assert.deepEqual(digest(e.path),e);else assert(/^(?:en\/)?(?:index\.html|(?:store|preorder|admin)\/index\.html|festive\/bp-[12]-\d{2}\/index\.html)$/.test(e.path))}
fs.writeFileSync(path.join(root,'publication-fix-revision.txt'),rev+'\n');m.files=m.files.map(e=>set.has(e.path)?digest(e.path):e).concat(digest('publication-fix-revision.txt')).sort((a,b)=>a.path<b.path?-1:1);m.presentation_revision=rev;fs.writeFileSync(mf,JSON.stringify(m,null,2)+'\n');
console.log('Presentation fix only: '+changed.join(', ')+'; all remaining original files verified unchanged');
