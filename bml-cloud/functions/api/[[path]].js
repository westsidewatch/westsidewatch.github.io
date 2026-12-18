const KEY_HASH='e0b07b148996bbb6dbe9d5f61ab781fdc8ba2228107521a1f27ac3dbbee23e8e';
const layers={art:'.leaf .art-region',ink:'.leaf .ink',rail:'.leaf .rail',cn:'.leaf .cn',en:'.leaf .en',brand:'.leaf .brand',frame:'.leaf .frame',paper:'.leaf .material'};
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(v,s=200,h={})=>new Response(JSON.stringify(v),{status:s,headers:{...headers,'Content-Type':'application/json; charset=utf-8',...h}});
async function hash(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('')}
function esc(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const validWork=s=>typeof s==='string'&&/^BM[0-9]{3}$/.test(s);
const validVersion=s=>typeof s==='string'&&/^[A-Z0-9-]{1,48}$/.test(s);
function validate(p){
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid edits');
 for(const [k,v] of Object.entries(p)){
 if(!Object.hasOwn(layers,k)||!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid layer');
 for(const [a,b] of Object.entries(v)){
 if(['x','y'].includes(a)){if(!Number.isFinite(b)||Math.abs(b)>25)throw Error('Invalid offset')}
 else if(a==='size'){if(!['rail','cn','en','brand'].includes(k)||!Number.isFinite(b)||b<1||b>24)throw Error('Invalid size')}
 else if(a==='color'){if(!['rail','cn','en','brand'].includes(k)||typeof b!=='string'||!/^#[0-9a-f]{6}$/i.test(b))throw Error('Invalid color')}
 else if(a==='text'){if(k!=='brand'||typeof b!=='string'||b.length<1||b.length>100||/[\x00-\x1f]/.test(b))throw Error('Invalid title')}
 else throw Error('Invalid property')
 }}return p;
}
function merge(a,b){const out=structuredClone(a);for(const [k,v] of Object.entries(b))out[k]={...out[k],...v};return out}
async function getRevision(db,work,v){
 const row=await db.prepare('SELECT * FROM revisions WHERE work=? AND id=?').bind(work,v).first();
 if(row)return {master:row.master,edits:JSON.parse(row.edits)};
 const m=await db.prepare('SELECT version FROM masters WHERE work=? AND version=? AND ready=1').bind(work,v).first();
 if(!m)throw Error('Unknown revision');return {master:v,edits:{}}
}
async function readChunks(db,w,v,count){
 const result=[];
 for(let seq=0;seq<count;seq+=8){const rows=(await db.prepare('SELECT seq,body FROM master_chunks WHERE work=? AND version=? AND seq>=? AND seq<? ORDER BY seq').bind(w,v,seq,seq+8).all()).results;result.push(...rows)}
 if(result.length!==count||result.some((r,i)=>r.seq!==i))throw Error('Incomplete master');return result.map(r=>r.body).join('');
}
async function source(db,w,v){
 const m=await db.prepare('SELECT * FROM masters WHERE work=? AND version=? AND ready=1').bind(w,v).first();
 if(!m)throw Error('Master unavailable');
 return await readChunks(db,w,v,m.chunks);
}
function render(s,edits,guides){
 let css='html,body{margin:0!important;padding:0!important;background:transparent!important}.leaf{margin:0!important;position:relative!important}body>*:not(.leaf){display:none!important}';
 for(const [k,v] of Object.entries(edits)){
 let p=[];if('x' in v||'y' in v)p.push('translate:'+(v.x||0)+'mm '+(v.y||0)+'mm!important');
 if('size' in v)p.push('font-size:'+v.size+'pt!important');
 if('color' in v)p.push('color:'+v.color+'!important');
 if(p.length)css+=layers[k]+'{'+p.join(';')+'}';
 if('text' in v){let found=false;s=s.replace(/(<div\b[^>]*class=["']brand["'][^>]*>)[\s\S]*?(<\/div>)/i,(_,a,b)=>{found=true;return a+esc(v.text)+b});if(!found)throw Error('Title layer missing')}
 }
 if(guides)css+='.leaf::after{content:"";position:absolute;inset:8mm;border:1px dashed #267957;z-index:10000;pointer-events:none}.leaf::before{content:"";position:absolute;inset:3mm;border:1px dashed #b94a42;z-index:10000;pointer-events:none}';
 return s+'<style>'+css+'</style>'
}
export async function onRequest({request,env}){
 const u=new URL(request.url),p=u.pathname,db=env.BML_DB;
 try{
 if(p==='/api/health'){await db.prepare('SELECT 1').first();return json({service:'bml-cloud',database:true})}
 if(p==='/api/login'&&request.method==='POST'){
 const {key}=await request.json();if(typeof key!=='string'||await hash(key)!==KEY_HASH)return json({error:'Invalid key'},401);
 return json({ok:true},200,{'Set-Cookie':'bml='+encodeURIComponent(key)+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'})
 }
 const token=(request.headers.get('Cookie')||'').match(/(?:^|;\s*)bml=([^;]+)/)?.[1]||'';
 if(!token||await hash(decodeURIComponent(token))!==KEY_HASH)return json({error:'Authentication required'},401);
 if(request.method==='POST'&&request.headers.get('Origin')!==u.origin)return json({error:'Cross-origin request denied'},403);
 if(p==='/api/works'){
 const m=(await db.prepare('SELECT work,version,name,status,digest FROM masters WHERE ready=1 ORDER BY work,version').all()).results;
 const v=(await db.prepare('SELECT * FROM revisions ORDER BY created').all()).results;
 return json({masters:m,revisions:v.map(r=>({...r,edits:JSON.parse(r.edits)}))});
 }
 if(p==='/api/master/start'&&request.method==='POST'){
 const b=await request.json();
 if(!validWork(b.work)||!validVersion(b.version)||typeof b.name!=='string'||b.name.length>80||!['approved','candidate'].includes(b.status)||!Number.isInteger(b.chunks)||b.chunks<1||b.chunks>200||!/^([0-9a-f]{64})$/.test(b.digest))throw Error('Invalid master metadata');
 const existing=await db.prepare('SELECT * FROM masters WHERE work=? AND version=?').bind(b.work,b.version).first();
 if(existing){if(existing.ready||existing.digest!==b.digest||existing.chunks!==b.chunks||existing.status!==b.status||existing.name!==b.name)throw Error('Version exists or metadata differs');return json({ok:true,resumed:true})}
 await db.prepare('INSERT INTO masters(work,version,name,digest,chunks,status) VALUES(?,?,?,?,?,?)').bind(b.work,b.version,b.name,b.digest,b.chunks,b.status).run();
 return json({ok:true},201)
 }
 if(p==='/api/master/chunk'&&request.method==='POST'){
 const b=await request.json();if(!validWork(b.work)||!validVersion(b.version)||!Number.isInteger(b.seq)||typeof b.body!=='string'||new TextEncoder().encode(b.body).length>500000)throw Error('Invalid chunk');
 const m=await db.prepare('SELECT ready,chunks FROM masters WHERE work=? AND version=?').bind(b.work,b.version).first();
 if(!m||m.ready||b.seq<0||b.seq>=m.chunks)throw Error('Master locked or chunk invalid');
 await db.prepare('INSERT INTO master_chunks(work,version,seq,body) VALUES(?,?,?,?) ON CONFLICT(work,version,seq) DO UPDATE SET body=excluded.body').bind(b.work,b.version,b.seq,b.body).run();return json({ok:true})
 }
 if(p==='/api/master/finish'&&request.method==='POST'){
 const b=await request.json();const m=await db.prepare('SELECT * FROM masters WHERE work=? AND version=?').bind(b.work,b.version).first();
 if(!m||m.ready)throw Error('Master missing or locked');
 const s=await readChunks(db,b.work,b.version,m.chunks);if(await hash(s)!==m.digest||!s.includes('class="leaf"'))throw Error('Master checksum or source structure mismatch');
 await db.prepare('UPDATE masters SET ready=1 WHERE work=? AND version=? AND ready=0').bind(b.work,b.version).run();return json({ok:true})
 }
 if(p==='/api/preview'){
 const w=u.searchParams.get('work'),v=u.searchParams.get('version');
 const r=await getRevision(db,w,v),s=await source(db,w,r.master),edits=merge(r.edits,validate(JSON.parse(u.searchParams.get('edits')||'{}')));
 return new Response(render(s,edits,u.searchParams.get('guides')==='1'),{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-ancestors 'self'; script-src 'none'; base-uri 'none'; form-action 'none'"}});
 }
 if(p==='/api/candidate'&&request.method==='POST'){
 const b=await request.json(),r=await getRevision(db,b.work,b.parent),edits=merge(r.edits,validate(b.edits));
 if(!Object.keys(b.edits).length)throw Error('No edits');
 const s=await source(db,b.work,r.master);render(s,edits,false);
 const id='C-'+crypto.randomUUID().toUpperCase(),created=new Date().toISOString();
 await db.prepare('INSERT INTO revisions VALUES(?,?,?,?,?,?,?)').bind(id,b.work,b.parent,r.master,JSON.stringify(edits),String(b.note||'').slice(0,120),created).run();
 return json({id,created},201)
 }
 return json({error:'Not found'},404)
 }catch(e){return json({error:String(e.message||e).slice(0,200)},400)}
}
