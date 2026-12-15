// R33 Cloudflare read-only preflight. Never output account IDs, binding IDs, env values, tokens, or API bodies.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const switchNames=['ORDER_OPEN','ORDER_PAYMENT_ENABLED','ORDER_MAIL_ENABLED','ORDER_HOSTED_ENABLED','ORDER_NEW_PUBLICATION_ENABLED','ORDER_SETTINGS_ENABLED','ORDER_CART_ENABLED','ORDER_TAX_ENABLED','ORDER_INTERAC_ENABLED','ORDER_CASH_ENABLED','ORDER_STRIPE_ENABLED','ORDER_PAYPAL_ENABLED','ORDER_BACKUP_RESTORE_VERIFIED','ORDER_EDGE_SECURITY_VERIFIED','ORDER_PRIVACY_REVIEWED','ORDER_E2E_VERIFIED','ORDER_LAUNCH_APPROVED'];
const presenceNames=['ORDER_ADMIN_TOKEN','ORDER_VIEWER_TOKEN','ORDER_SELLER','ORDER_CONTACT','ORDER_TERMS_URL','ORDER_PRIVACY_URL','ORDER_TRANSFER_RECIPIENT','ORDER_TRANSFER_NAME','ORDER_PICKUP_INSTRUCTIONS','TURNSTILE_SITE_KEY','TURNSTILE_SECRET_KEY','ORDER_SHIPPING_CONFIG','ORDER_INVENTORY_MODE','STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET','PAYPAL_CLIENT_ID','PAYPAL_CLIENT_SECRET','PAYPAL_MERCHANT_ID','RESEND_API_KEY','ORDER_MAIL_FROM','ORDER_RUNTIME_MODE'];
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const present=(v,k)=>Object.hasOwn(v,k)&&v[k]!=null;
const value=x=>object(x)&&x.type==='plain_text'&&typeof x.value==='string'?x.value:null;
const switchState=(vars,k)=>!present(vars,k)?'absent':value(vars[k])==='1'?'on':value(vars[k])==='0'?'off':'unverified';
const bindingId=x=>typeof x==='string'?x:object(x)&&typeof x.id==='string'?x.id:null;
export function summarizeProject(project){
 const cfg=project?.deployment_configs;
 const parse=c=>{
  if(!object(c))return {known:false};
  const vars=object(c.env_vars)?c.env_vars:null,d1=object(c.d1_databases)?c.d1_databases:null;
  return {known:true,variables_known:!!vars,bindings_known:!!d1,orders_db:d1?present(d1,'ORDERS_DB'):null,variables:vars?Object.fromEntries(presenceNames.map(k=>[k,present(vars,k)?'present_not_verified':'absent'])):null,switches:vars?Object.fromEntries(switchNames.map(k=>[k,switchState(vars,k)])):null,runtime_mode:vars?value(vars.ORDER_RUNTIME_MODE)==='production'?'production':!present(vars,'ORDER_RUNTIME_MODE')?'absent':'unverified':null};
 };
 const production=parse(cfg?.production),preview=parse(cfg?.preview);
 const pid=bindingId(cfg?.production?.d1_databases?.ORDERS_DB),qid=bindingId(cfg?.preview?.d1_databases?.ORDERS_DB);
 const same=pid&&qid?pid===qid:null;
 const deployed=project?.canonical_deployment;
 const revision=deployed?.deployment_trigger?.metadata?.commit_hash;
 return {production,preview,shared_orders_database:same,production_revision:typeof revision==='string'&&/^[a-f0-9]{40}$/.test(revision)?revision:null};
}
export async function preflight({account,token,fetcher=fetch}){
 const report={schema:1,checked_at:new Date().toISOString(),project:'holy-spirit-fm',read_only:true,production_modified:false,launch_authorized:false,project_query:'not_attempted',project:null,d1_metadata:'not_attempted',public_routes:{},external_verification_required:['merchant_identity','author_and_print','physical_packaging','payment_sandbox','tax_and_privacy','D1_backup_restore','edge_security','explicit_launch_approval']};
 const get=async url=>{try{const r=await fetcher(url,{method:'GET',headers:{authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(20000)});if(!r.ok)return {status:'http_'+r.status};const b=await r.json();return b.success===true&&object(b.result)?{status:'ok',result:b.result}:{status:'unverified_response'}}catch{return {status:'request_failed'}}};
 if(account&&token&&/^[a-f0-9]{32}$/i.test(account)){
  const base='https://api.cloudflare.com/client/v4/accounts/'+account,pr=await get(base+'/pages/projects/holy-spirit-fm');report.project_query=pr.status;
  if(pr.result){
   report.project=summarizeProject(pr.result);
   const id=bindingId(pr.result?.deployment_configs?.production?.d1_databases?.ORDERS_DB);
   if(id&&/^[a-f0-9-]{36}$/i.test(id)){const db=await get(base+'/d1/database/'+id);report.d1_metadata=db.status}
   else report.d1_metadata=report.project.production.orders_db===false?'not_bound':'binding_unverified';
  }
 }else report.project_query='credentials_unavailable';
 // Never send authorization headers to public sites. Do not collect any response body or customer records.
 for(const [key,url] of Object.entries({home:'https://holy-spirit-fm.pages.dev/',store:'https://holy-spirit-fm.pages.dev/store/',config:'https://holy-spirit-fm.pages.dev/api/commerce/config',preview:'https://commerce-site-r08.holy-spirit-fm.pages.dev/store/'})){
  try{const r=await fetcher(url,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(15000)});let cfg=null;if(key==='config'&&r.ok&&r.headers.get('content-type')?.includes('application/json')){const x=await r.json();cfg={open:typeof x.open==='boolean'?x.open:null,payments:typeof x.payments==='boolean'?x.payments:null,catalog_admin:typeof x.catalog_admin==='boolean'?x.catalog_admin:null}}else await r.body?.cancel();report.public_routes[key]={http:r.status,configuration:cfg}}
  catch{report.public_routes[key]={http:null,configuration:null}}
 }
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const report=await preflight({account:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_API_TOKEN});
 fs.writeFileSync(process.argv[2]||'production-preflight.json',JSON.stringify(report,null,2)+'\n');
 console.log('R33 sanitized report:',JSON.stringify(report)); 
}
