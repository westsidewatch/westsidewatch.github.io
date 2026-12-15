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
   // Account-level metadata permission probe; do not retain database names, IDs, count or response body.
   try{const rr=await fetcher(base+'/d1/database?per_page=1',{method:'GET',headers:{authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(20000)});if(rr.ok){const j=await rr.json();report.d1_list_permission=j.success===true&&Array.isArray(j.result)?'readable':'unverified_response'}else{report.d1_list_permission='http_'+rr.status;await rr.body?.cancel()}}catch{report.d1_list_permission='request_failed'}
   const id=bindingId(pr.result?.deployment_configs?.production?.d1_databases?.ORDERS_DB);
   if(id&&/^[a-f0-9-]{36}$/i.test(id)){const db=await get(base+'/d1/database/'+id);report.d1_metadata=db.status}
   else report.d1_metadata=report.project.production.orders_db===false?'not_bound':'binding_unverified';
  }
 }else report.project_query='credentials_unavailable';
 // Never send authorization headers to public sites. Do not collect any response body or customer records.
 const origins={production:'https://holy-spirit-fm.pages.dev',preview:'https://commerce-site-r08.holy-spirit-fm.pages.dev'};
 for(const [environment,origin] of Object.entries(origins)){
  const routes={home:'/',store:'/store/',admin:'/admin/',config:'/api/commerce/config',revision:'/store-revision.txt'};
  for(const [key,route] of Object.entries(routes)){
   const name=environment+'_'+key;
   try{
    const rr=await fetcher(origin+route,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(15000)}),type=rr.headers.get('content-type')||'';
    const row={http:rr.status,kind:type.includes('application/json')?'json':type.includes('text/html')?'html':type.includes('text/plain')?'text':'other',recognized:false};
    if(rr.ok&&key==='config'&&row.kind==='json'){
     const x=await rr.json();if(typeof x.open==='boolean'&&typeof x.payments==='boolean'&&typeof x.cart_enabled==='boolean'&&typeof x.catalog_admin==='boolean'){row.recognized=true;row.configuration={open:x.open,payments:x.payments,cart_enabled:x.cart_enabled,catalog_admin:x.catalog_admin}}
    }else if(rr.ok&&key==='revision'&&row.kind==='text'){
     const x=(await rr.text()).trim();if(/^[a-f0-9]{40}$/.test(x)){row.recognized=true;row.revision=x}
    }else if(rr.ok&&row.kind==='html'&&['store','admin'].includes(key)){
     const x=await rr.text();row.recognized=x.includes('commerce.js')&&(key==='store'?x.includes('Online Store')&&x.includes('網上商店'):x.includes('Administration')||x.includes('營運管理'));
    }else await rr.body?.cancel();
    report.public_routes[name]=row;
   }catch{report.public_routes[name]={http:null,kind:'unknown',recognized:false}}
  }
 }
 const p=report.public_routes,prod=report.project?.production,prev=report.project?.preview;
 report.gaps=[
  ...(!p.production_config.recognized?[{code:'production_commerce_api_not_verified',status:'blocked'}]:[]),
  ...(!p.production_store.recognized||!p.production_admin.recognized?[{code:'production_store_admin_not_verified',status:'blocked'}]:[]),
  ...(!p.production_revision.recognized?[{code:'production_commerce_revision_not_verified',status:'blocked'}]:[]),
  ...(!prod?.variables_known?[{code:'production_variables_unknown',status:'unknown'}]:[]),
  ...(prod?.orders_db!==true?[{code:'production_d1_binding',status:prod?.orders_db===false?'missing':'unknown'}]:[]),
  ...(report.shared_orders_database!==false?[{code:'database_isolation_not_verified',status:report.shared_orders_database===true?'blocked':'unknown'}]:[]),
  ...(!p.preview_config.recognized||p.preview_config.configuration?.open!==false||p.preview_config.configuration?.payments!==false?[{code:'preview_safety_not_verified',status:'blocked'}]:[]),
  ...(report.d1_list_permission!=='readable'?[{code:'d1_metadata_access_not_verified',status:'unknown'}]:[])
 ];
 report.launch_authorized=false;
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const report=await preflight({account:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_API_TOKEN});
 fs.writeFileSync(process.argv[2]||'production-preflight.json',JSON.stringify(report,null,2)+'\n');
 console.log('R34 sanitized report:',JSON.stringify(report)); 
}
