import {ASSET_MANIFEST} from './asset-manifest.mjs';
// R19 production boundary. Preview never imports or uses this boundary.
const HOST='holy-spirit-fm.pages.dev';
const keyOK=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const enc=new TextEncoder();
async function match(a,b){if(!keyOK(a)||!keyOK(b))return false;const [x,y]=await Promise.all([crypto.subtle.digest('SHA-256',enc.encode(a)),crypto.subtle.digest('SHA-256',enc.encode(b))]);const u=new Uint8Array(x),v=new Uint8Array(y);let z=0;for(let i=0;i<u.length;i++)z|=u[i]^v[i];return z===0}
const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow','content-security-policy':"default-src 'none'; frame-ancestors 'none'"}});
const configurationWrites=new Set(['/api/commerce/admin/releases','/api/commerce/admin/publications','/api/commerce/admin/catalog','/api/commerce/admin/settings','/api/commerce/admin/tax','/api/commerce/admin/inventory/register','/api/commerce/admin/inventory/batch','/api/commerce/admin/inventory/receive','/api/commerce/admin/inventory/adjust']);
const externalReads=new Set(['/api/commerce/admin/checkout/verify']);
const viewerRoutes=new Set(['/api/commerce/admin/dashboard','/api/commerce/admin/finance','/api/commerce/admin/catalog','/api/commerce/admin/inventory','/api/commerce/admin/readiness']);
const checks=['ORDER_BACKUP_RESTORE_VERIFIED','ORDER_EDGE_SECURITY_VERIFIED','ORDER_PRIVACY_REVIEWED','ORDER_E2E_VERIFIED','ORDER_LAUNCH_APPROVED'];
export async function readiness(e){
 let schema=false;try{schema=(await e.ORDERS_DB?.prepare('SELECT version FROM release_metadata WHERE id=1').bind().first())?.version===19}catch{}
 let complete=false;try{const rows=(await e.ORDERS_DB?.prepare("SELECT name,type FROM sqlite_master WHERE name IN ('inventory_skus','publication_plans','publication_releases','publication_order_guard','inventory_registered_batch','return_restock','inventory_totals')").bind().all())?.results||[];const m=new Map(rows.map(x=>[x.name,x.type]));complete=['inventory_skus','publication_plans','publication_releases'].every(k=>m.get(k)==='table')&&['publication_order_guard','inventory_registered_batch','return_restock'].every(k=>m.get(k)==='trigger')&&m.get('inventory_totals')==='view'}catch{}
 const gates={schema_complete:complete,environment:e.ORDER_RUNTIME_MODE==='production',database:schema,admin_key:keyOK(e.ORDER_ADMIN_TOKEN),viewer_key_distinct:!e.ORDER_VIEWER_TOKEN||keyOK(e.ORDER_VIEWER_TOKEN)&&e.ORDER_VIEWER_TOKEN!==e.ORDER_ADMIN_TOKEN,commerce_configuration:e.ORDER_SETTINGS_ENABLED==='1'&&e.ORDER_CART_ENABLED==='1'&&e.ORDER_TAX_ENABLED==='1'&&!!(e.ORDER_SELLER&&e.ORDER_CONTACT&&e.ORDER_TERMS_URL?.startsWith('https://')&&e.ORDER_PRIVACY_URL?.startsWith('https://')&&e.TURNSTILE_SITE_KEY&&e.TURNSTILE_SECRET_KEY),...Object.fromEntries(checks.map(k=>[k,e[k]==='1']))};
 return {gates,approved:Object.values(gates).every(Boolean)};
}
async function limitedRequest(r,limit){
 const length=r.headers.get('content-length');if(length!==null&&(!/^\d+$/.test(length)||Number(length)>limit))return null;
 if(!r.body)return r;
 const reader=r.body.getReader();const chunks=[];let n=0;
 try{while(true){const x=await reader.read();if(x.done)break;n+=x.value.byteLength;if(n>limit){await reader.cancel();return null}chunks.push(x.value)}}finally{reader.releaseLock()}
 const body=new Uint8Array(n);let offset=0;for(const c of chunks){body.set(c,offset);offset+=c.byteLength}
 return new Request(r.url,{method:r.method,headers:r.headers,body});
}
export async function productionApi(r,e,api){
 const u=new URL(r.url),p=u.pathname,admin=p.startsWith('/api/commerce/admin/'),webhook=p==='/api/commerce/webhook/stripe';
 if(u.protocol!=='https:'||u.hostname!==HOST||u.port||e.ORDER_RUNTIME_MODE!=='production')return response({error:'environment_not_authorized'},503);
 if(!['GET','POST'].includes(r.method))return response({error:'method'},405);
 if(r.method==='POST'){
  if(!webhook&&r.headers.get('origin')!==u.origin)return response({error:'origin'},403);
  r=await limitedRequest(r,webhook?1000000:8192);if(!r)return response({error:'too_large'},413);
 }
 const state=await readiness(e);
 if(admin){
  const k=r.headers.get('authorization')?.replace(/^Bearer /,'')||'';
  const owner=await match(k,e.ORDER_ADMIN_TOKEN),viewer=!owner&&await match(k,e.ORDER_VIEWER_TOKEN);
  if(!owner&&!viewer)return response({error:'unauthorized'},401);
  if(viewer&&(r.method!=='GET'||!viewerRoutes.has(p)))return response({error:'forbidden'},403);
  if(p==='/api/commerce/admin/readiness'&&r.method==='GET')return response(state);
  if(!state.gates.database||!state.gates.admin_key||!state.gates.viewer_key_distinct)return response({error:'database_or_credentials_unverified'},503);
  if(!state.approved&&(r.method==='POST'&&!configurationWrites.has(p)||externalReads.has(p)))return response({error:'launch_locked'},503);
  if(viewer){const h=new Headers(r.headers);h.set('authorization','Bearer '+e.ORDER_ADMIN_TOKEN);r=new Request(r,{headers:h})}
 }
 // R24 setup GET is a local inspection of raw configuration flags only.
 // Owner authentication and schema gates above are still required; viewerRoutes excludes setup.
 if(!state.approved&&!(admin&&r.method==='GET'&&['/api/commerce/admin/setup','/api/commerce/admin/control'].includes(p))){
  // Allow private configuration and public status of the closed store only.
  if(!admin&&!['/api/commerce/config','/api/commerce/catalog'].includes(p))return response({error:'launch_locked'},503);
  e={...e,ORDER_NEW_PUBLICATION_ENABLED:'0',ORDER_OPEN:'0',ORDER_PAYMENT_ENABLED:'0',ORDER_HOSTED_ENABLED:'0',ORDER_MAIL_ENABLED:'0',ORDER_SHIPPING_CONFIG:'{}'};
 }
 const result=await api(r,{...e,_publication_asset_manifest:ASSET_MANIFEST,_launch_state:state});
 const headers=new Headers(result.headers);headers.set('cache-control','no-store');headers.set('x-robots-tag','noindex, nofollow');headers.set('content-security-policy',"default-src 'none'; frame-ancestors 'none'");return new Response(result.body,{status:result.status,headers});
}
