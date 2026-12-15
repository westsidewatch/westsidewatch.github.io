import {readPlans,savePlan,commercialReview,releaseHistory,saveRelease,releasedSingles,assetReleaseMatch,PUBLICATION_ITEMS,PUBLICATION_SERIES,PUBLICATION_VOLUMES,summarizeAssets} from './publishing.mjs';
import {dashboard} from './dashboard.mjs';
import {cases,details,newCase,updateCase,recordRefund,receiveReturn} from './service.mjs';
import {hostedMethods,hostedReady,createHosted,verifyHosted,verifyStripeEvent} from './hosted.mjs';
import {customers,saveCustomer,mailReady,notificationList,queueReminder,sendNotification} from './customers.mjs';
import {blankTax,readTax,saveTax,taxQuote,receipt,financeReport} from './finance.mjs';
import {defaultSettings,readSettings,saveSettings,publicSettings,applyPricing} from './settings.mjs';
import {inventoryMode,inventoryData,createBatch,receiveBatch,adjustInventory,registerPhysical} from './inventory.mjs';
import {resolveCart,packingOrder} from './cart.mjs';
import {catalogRows,readCatalog,saveProduct,SERIES,VOLUMES} from './catalog.mjs';
import {carrierRates,providerStatus} from './carrier-rates.mjs';
import {shippingOptions,postal} from './shipping.mjs';
import {reconcileSettlement} from './fees.mjs';
const DEADLINE=Date.parse('2026-12-20T05:00:00Z'),enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const eq=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const fail=(status,code)=>{throw Object.assign(new Error(code),{status})};
const bearer=r=>r.headers.get('authorization')?.replace(/^Bearer /,'')||'';
const safe=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.trim().length<=max&&!/[\x00-\x1f\x7f]/.test(s);
const https=s=>typeof s==='string'&&s.startsWith('https://');
const configured=e=>!!(e.ORDERS_DB&&e.ORDER_ADMIN_TOKEN?.length>=32&&e.ORDER_SELLER&&e.ORDER_CONTACT&&https(e.ORDER_TERMS_URL)&&https(e.ORDER_PRIVACY_URL)&&e.TURNSTILE_SITE_KEY&&e.TURNSTILE_SECRET_KEY);
const METHODS=[{"id":"interac","zh":"Interac e-Transfer","en":"Interac e-Transfer","type":"manual","provider":"interac"},{"id":"card","zh":"Visa / Mastercard","en":"Visa / Mastercard","type":"hosted","provider":""},{"id":"apple_pay","zh":"Apple Pay","en":"Apple Pay","type":"hosted","provider":""},{"id":"google_pay","zh":"Google Pay","en":"Google Pay","type":"hosted","provider":""},{"id":"paypal","zh":"PayPal","en":"PayPal","type":"hosted","provider":"paypal"},{"id":"wechat_pay","zh":"微信支付","en":"WeChat Pay","type":"hosted","provider":""},{"id":"alipay","zh":"支付寶","en":"Alipay","type":"hosted","provider":""},{"id":"cash","zh":"現場現金","en":"Cash on pickup","type":"manual","provider":"cash"}];
const payReady=e=>configured(e)&&e.ORDER_PAYMENT_ENABLED==='1';
function channels(e,order){
 return METHODS.map(m=>({...m,enabled:!!(payReady(e)&&(
 m.id==='interac'&&e.ORDER_INTERAC_ENABLED==='1'&&safe(e.ORDER_TRANSFER_RECIPIENT,160)&&safe(e.ORDER_TRANSFER_NAME,160)||
 m.type==='hosted'&&hostedReady(e,m.id)||
 m.id==='cash'&&e.ORDER_CASH_ENABLED==='1'&&safe(e.ORDER_PICKUP_INSTRUCTIONS,300)&&(!order||order.delivery==='pickup')
 )),implemented:true,provider:m.type==='hosted'?(m.id==='paypal'?'paypal':'stripe'):m.provider}));
}
const methodEnabled=(e,id,o)=>channels(e,o).some(m=>m.id===id&&m.enabled);

const shippingSettings=e=>{try{return JSON.parse(e.ORDER_SHIPPING_CONFIG||'{}')}catch{return {}}};
const services=['lettermail','tracked','courier'];
function destination(a){return a&&typeof a==='object'&&!Array.isArray(a)&&safe(a.street,180)&&safe(a.city,100)&&safe(a.region,100)&&/^[A-Z]{2}$/.test(a.country||'')&&safe(a.postal_code,24)&&(a.country!=='CA'||postal(a.postal_code))}
const cartEnabled=e=>e.ORDER_CART_ENABLED==='1';
const packing=(o,e)=>{const p=packingOrder(o,shippingSettings(e));const c=o.cart_snapshot?JSON.parse(o.cart_snapshot):null;if(c&&Object.hasOwn(c,'free_over_cents'))p.settings={...p.settings,free_over_cents:c.free_over_cents};return p};
const open=e=>configured(e)&&e.ORDER_OPEN==='1'&&(e.ORDER_SETTINGS_ENABLED==='1'?cartEnabled(e)&&e._settings?.orders_allowed===true&&e._settings.mode!=='closed'&&(e._settings.mode==='stock'||Date.now()<Date.parse(e._settings.deadline)):Date.now()<DEADLINE);
async function body(r){if(!r.headers.get('content-type')?.includes('application/json'))fail(415,'json_required');const s=await r.text();if(s.length>8192)fail(413,'too_large');try{const v=JSON.parse(s);if(!v||typeof v!=='object'||Array.isArray(v))fail(400,'invalid_json');return v}catch{fail(400,'invalid_json')}}
async function admin(r,e){if(!eq(await hash(bearer(r)),await hash(e.ORDER_ADMIN_TOKEN||'')))fail(401,'unauthorized')}
async function customer(r,db){const t=bearer(r);if(!/^[a-f0-9]{64}$/.test(t))fail(401,'unauthorized');const o=await db.prepare('SELECT * FROM orders WHERE token_hash=?').bind(await hash(t)).first();if(!o)fail(404,'not_found');return o}
const publicOrder=o=>({id:o.id,created_at:o.created_at,quantity:o.quantity,inventory_mode:o.inventory_mode,inventory_state:o.inventory_state,cart:o.cart_snapshot?JSON.parse(o.cart_snapshot):null,receipt_available:!!(o.tax_snapshot&&o.paid_at&&['paid','fulfilled'].includes(o.state)),delivery:o.delivery,state:o.state,subtotal:o.subtotal,tax:o.tax,shipping:o.shipping,total:o.total,delivery_note:o.delivery_note,quote_terms:o.quote_terms,payment_method:o.payment_method,checkout_state:o.checkout_state,actual_payment_method:o.actual_payment_method,shipping_service:o.shipping_service,shipping_confirmed:o.shipping_confirmed===1,shipping_tracking:o.shipping_tracking,shipping_carrier:o.shipping_carrier,shipped_at:o.shipped_at,paid_at:o.paid_at,fulfilled_at:o.fulfilled_at});
async function change(db,sql,args){const x=await db.prepare(sql).bind(...args).run();if(x.meta.changes!==1)fail(409,'state_conflict')}
export async function api(r,e,{verifyCaptcha,mailFetch,paymentFetch}={}){
 const u=new URL(r.url),p=u.pathname,db=e.ORDERS_DB;
 try{
  // Only a separately provisioned master switch can make persisted rules operational.
  if(e.ORDER_SETTINGS_ENABLED==='1'){
   const s=db?await readSettings(db):defaultSettings();
   e={...e,_settings:s,ORDER_INVENTORY_MODE:s.mode==='closed'?'off':s.mode};
  }
  const pricing=e._settings;
  // R24: owner-only configuration inspection; never return secrets or call providers.
  if(p==='/api/commerce/admin/releases'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'release_not_configured');
   await admin(r,e);if(r.method==='POST'&&r.headers.get('origin')!==u.origin)fail(403,'origin');
   try{if(r.method==='GET')return json({history:(await releaseHistory(db)).map(x=>({...x,asset_match:x.action==='approve'&&assetReleaseMatch(x.evidence,e._publication_asset_manifest)})),asset_manifest_revision:e._publication_asset_manifest?.revision||null,live_switch:e.ORDER_NEW_PUBLICATION_ENABLED==='1'});
    if(r.method==='POST')return json({release:await saveRelease(db,await body(r))});
   }catch(x){if(x.status)throw x;if(['invalid_release','invalid_release_evidence'].includes(x.message))fail(400,x.message);if(['release_not_active','release_prerequisites_or_revision','revision_conflict'].includes(x.message))fail(409,x.message);if(/no such table.*publication_releases/i.test(x.message))fail(503,'publication_release_migration_required');throw x}
   fail(405,'method');
  }
  if(p==='/api/commerce/admin/publications'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'publication_not_configured');
   await admin(r,e);
   if(r.method==='POST'&&r.headers.get('origin')!==u.origin)fail(403,'origin');
   try{if(r.method==='GET')return json({plans:await readPlans(db),review:await commercialReview(db),commercial_enabled:false});
    if(r.method==='POST')return json({plan:await savePlan(db,await body(r)),commercial_enabled:false});
   }catch(x){if(x.status)throw x;if(x.message==='invalid_publication_plan')fail(400,x.message);if(x.message==='revision_conflict')fail(409,x.message);if(/no such table.*publication_plans/i.test(x.message))fail(503,'publication_migration_required');throw x}
   fail(405,'method');
  }
  if(p==='/api/commerce/admin/control'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'control_not_configured');
   await admin(r,e);if(r.method!=='GET')fail(405,'method');
   return json(await controlStatus(db,e));
  }
  if(p==='/api/commerce/admin/setup'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'setup_not_configured');
   await admin(r,e);if(r.method!=='GET')fail(405,'method');
   return json(await setupStatus(db,e));
  }
  if(p==='/api/commerce/admin/dashboard'&&r.method==='GET'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'dashboard_not_configured');
   await admin(r,e);
   try{return json({...await dashboard(db,u.searchParams.get('from'),u.searchParams.get('to'),Number(u.searchParams.get('threshold')||0),{pricing,configuration:{seller:!!(e.ORDER_SELLER&&e.ORDER_CONTACT),policies:https(e.ORDER_TERMS_URL)&&https(e.ORDER_PRIVACY_URL),captcha:!!(e.TURNSTILE_SITE_KEY&&e.TURNSTILE_SECRET_KEY),catalog_pricing:!!pricing,shipping:shippingSettings(e).enabled===true,tax:e.ORDER_TAX_ENABLED==='1',mail:mailReady(e),payment:channels(e).some(m=>m.enabled)}}),readiness:{orders:open(e),settings:!!pricing,inventory:inventoryMode(e),tax:e.ORDER_TAX_ENABLED==='1',mail:mailReady(e),payments:channels(e).map(m=>({id:m.id,enabled:m.enabled,provider:m.provider})),carriers:providerStatus(shippingSettings(e),e)}})}catch(x){if(x.message==='invalid_dashboard_range')fail(400,x.message);throw x}
  }
  if(['/api/commerce/admin/service','/api/commerce/admin/service/update','/api/commerce/admin/service/refund','/api/commerce/admin/service/return'].includes(p)){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'service_not_configured');
   await admin(r,e);
   if(r.method==='POST'&&r.headers.get('origin')!==u.origin)fail(403,'origin');
   if(p==='/api/commerce/admin/service'&&r.method==='GET'){
    const list=await cases(db);return json({cases:await Promise.all(list.map(async c=>({...c,...await details(db,c.order_id)})))});
   }
   if(r.method!=='POST')fail(405,'method');
   const v=await body(r);
   if(p==='/api/commerce/admin/service/update'){await updateCase(db,v);return json({updated:true})}
   if(p==='/api/commerce/admin/service/refund')return json({id:await recordRefund(db,v)},201);
   if(p==='/api/commerce/admin/service/return')return json({id:await receiveReturn(db,v)},201);
  }
  if(['/api/commerce/admin/customers','/api/commerce/admin/notifications','/api/commerce/admin/notifications/remind','/api/commerce/admin/notifications/send'].includes(p)){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'customers_not_configured');
   await admin(r,e);
   if(r.method==='POST'&&r.headers.get('origin')!==u.origin)fail(403,'origin');
   try{
    if(p==='/api/commerce/admin/customers'&&r.method==='GET')return json({customers:await customers(db,u.searchParams.get('q')||'',Number(u.searchParams.get('offset')||0))});
    if(p==='/api/commerce/admin/customers'&&r.method==='POST')return json({customer:await saveCustomer(db,await body(r))});
    if(p==='/api/commerce/admin/notifications'&&r.method==='GET')return json({notifications:await notificationList(db),ready:mailReady(e)});
    if(p==='/api/commerce/admin/notifications/remind'&&r.method==='POST'){const v=await body(r);await queueReminder(db,v.id);return json({queued:true})}
    if(p==='/api/commerce/admin/notifications/send'&&r.method==='POST'){const v=await body(r);if(v.confirm!==true)fail(400,'confirm_send');return json(await sendNotification(db,e,v.id,mailFetch||fetch))}
   }catch(x){if(['invalid_customer','invalid_search','invalid_order','invalid_notification'].includes(x.message))fail(400,x.message);if(x.message==='mail_not_configured')fail(503,x.message);if(['customer_not_found','revision_conflict','reminder_unavailable','notification_conflict','notification_budget_or_conflict'].includes(x.message))fail(409,x.message);throw x}
   fail(405,'method');
  }
  if(p==='/api/commerce/admin/tax'||p==='/api/commerce/admin/finance'||p==='/api/commerce/admin/finance/cogs'||p==='/api/commerce/admin/tax/quote'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'finance_not_configured');
   await admin(r,e);
   if(r.method==='POST'&&r.headers.get('origin')!==u.origin)fail(403,'origin');
   try{
    if(p==='/api/commerce/admin/tax'&&r.method==='GET')return json({policy:await readTax(db),master_enabled:e.ORDER_TAX_ENABLED==='1'});
    if(p==='/api/commerce/admin/tax'&&r.method==='POST')return json({policy:await saveTax(db,await body(r)),master_enabled:e.ORDER_TAX_ENABLED==='1'});
    if(p==='/api/commerce/admin/finance'&&r.method==='GET')return json(await financeReport(db,u.searchParams.get('from'),u.searchParams.get('to')));
    if(p==='/api/commerce/admin/tax/quote'&&r.method==='POST'){
     const v=await body(r),o=await db.prepare('SELECT * FROM orders WHERE id=?').bind(v.id).first();if(!o||o.state!=='requested')fail(409,'state_conflict');
     if(o.cart_snapshot&&JSON.parse(o.cart_snapshot).subtotal_cents!==v.subtotal)fail(409,'cart_subtotal_mismatch');
     const policy=await readTax(db);if(policy.seller_name!==e.ORDER_SELLER)fail(409,'seller_mismatch');
     return json(taxQuote(o,v.subtotal,v.shipping,policy));
    }
    if(p==='/api/commerce/admin/finance/cogs'&&r.method==='POST'){
     const v=await body(r);if(!safe(v.id,60)||!safe(v.reference,300)||!Number.isSafeInteger(v.cost)||v.cost<0||v.cost>100000000||v.verified!==true)fail(400,'invalid_cogs');
     await change(db,"UPDATE orders SET cogs_cents=?,cogs_reference=? WHERE id=? AND state IN ('paid','fulfilled') AND (inventory_state='consumed' OR state='fulfilled') AND cogs_cents IS NULL",[v.cost,v.reference.trim(),v.id]);return json({recorded:true});
    }
   }catch(x){if(['invalid_tax_policy','tax_policy_incomplete','tax_registration_required','invalid_tax_rule','provincial_registration_required','invalid_report_range','invalid_tax_amount'].includes(x.message))fail(400,x.message);if(['revision_conflict','tax_policy_unverified','tax_jurisdiction_unverified'].includes(x.message))fail(409,x.message);throw x}
   fail(405,'method');
  }
  if(p==='/api/commerce/admin/settings'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'settings_not_configured');
   await admin(r,e);
   if(r.method==='GET')return json({settings:await readSettings(db),master_enabled:e.ORDER_SETTINGS_ENABLED==='1'});
   if(r.method!=='POST')fail(405,'method');
   if(r.headers.get('origin')!==u.origin)fail(403,'origin');
   const v=await body(r);
   try{return json({settings:await saveSettings(db,v),master_enabled:e.ORDER_SETTINGS_ENABLED==='1'})}
   catch(x){if(x.message==='revision_conflict')fail(409,x.message);if(['invalid_settings','coupon_incomplete','price_tiers_not_descending'].includes(x.message))fail(400,x.message);throw x}
  }
  const publicationEnabled=()=>e.ORDER_NEW_PUBLICATION_ENABLED==='1'&&e.ORDER_SETTINGS_ENABLED==='1'&&e.ORDER_TAX_ENABLED==='1'&&['preorder','stock'].includes(inventoryMode(e))&&open(e);
  const commercialProducts=async()=>{const rows=await readCatalog(db);if(!publicationEnabled())return rows;try{return [...rows,...await releasedSingles(db,e._publication_asset_manifest)]}catch{return rows}};
  const pricedCart=async(v)=>{let c;try{const rows=await commercialProducts();c=resolveCart(v.cart,rows);
    const newIds=new Set(rows.filter(x=>x.pickup_only).map(x=>x.sku));
    if(c.components.some(x=>newIds.has(x.sku))){
     if(c.lines.some(x=>x.kind!=='single'&&x.components?.some(y=>newIds.has(y.sku))))fail(400,'publication_single_only');
     c.lines=c.lines.map(x=>newIds.has(x.sku)?{...x,release_revision:rows.find(y=>y.sku===x.sku).release_revision,pickup_only:true}:x);
    }if(pricing)c=applyPricing(c,pricing,{code:v.coupon||''});else if(v.coupon)fail(400,'coupon_unavailable');return c}catch(x){fail(400,x.message)}};
  if(p==='/api/commerce/config'&&r.method==='GET')return json({mail_ready:mailReady(e),tax_live:e.ORDER_TAX_ENABLED==='1',store_settings:publicSettings(pricing||defaultSettings()),settings_live:!!pricing,inventory_mode:inventoryMode(e),cart_enabled:cartEnabled(e)&&open(e),catalog_admin:!!(db&&e.ORDER_ADMIN_TOKEN?.length>=32),open:open(e),payments:channels(e).some(m=>m.enabled),methods:channels(e),carrier_providers:providerStatus(shippingSettings(e),e),deadline:pricing?pricing.deadline:'2026-12-19T23:59:59-05:00',seller:e.ORDER_SELLER||null,contact:e.ORDER_CONTACT||null,terms:e.ORDER_TERMS_URL||null,privacy:e.ORDER_PRIVACY_URL||null,captcha:configured(e)?e.TURNSTILE_SITE_KEY:null});
  if(p==='/api/commerce/catalog'&&r.method==='GET'){
   const rows=db?await commercialProducts():catalogRows();
   return json({series:SERIES,volumes:VOLUMES,products:rows.filter(x=>x.status!=='archived').map(x=>({...x,price_cents:x.status==='listed'?x.price_cents:null,available:false})),purchase_enabled:cartEnabled(e)&&open(e)});
  }
  if(p==='/api/commerce/admin/catalog'){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'catalog_not_configured');
   await admin(r,e);
   if(r.method==='GET')return json({series:SERIES,volumes:VOLUMES,products:await readCatalog(db),persistent:true});
   if(r.method==='POST'){
    if(r.headers.get('origin')!==u.origin)fail(403,'origin');
    const v=await body(r);try{return json({product:await saveProduct(db,v),persistent:true})}catch(x){if(x.message==='revision_conflict')fail(409,x.message);if(['invalid_product','listed_product_requires_price','unknown_sku'].includes(x.message))fail(400,x.message);throw x}
   }
   fail(405,'method');
  }
  if(p.startsWith('/api/commerce/admin/inventory')){
   if(!db||!e.ORDER_ADMIN_TOKEN||e.ORDER_ADMIN_TOKEN.length<32)fail(503,'inventory_not_configured');
   await admin(r,e);
   if(p==='/api/commerce/admin/inventory'&&r.method==='GET')return json({...await inventoryData(db),mode:inventoryMode(e)});
   if(r.method!=='POST')fail(405,'method');
   if(r.headers.get('origin')!==u.origin)fail(403,'origin');
   const v=await body(r);
   try{
    if(p==='/api/commerce/admin/inventory/register')return json({sku:await registerPhysical(db,v)},201);
    if(p==='/api/commerce/admin/inventory/batch')return json({id:await createBatch(db,v)},201);
    if(p==='/api/commerce/admin/inventory/receive'){await receiveBatch(db,v);return json({received:true})}
    if(p==='/api/commerce/admin/inventory/adjust')return json({id:await adjustInventory(db,v)},201);
    if(p==='/api/commerce/admin/inventory/reserve'){
     if(!safe(v.id,60))fail(400,'invalid_order');
     await change(db,"UPDATE orders SET inventory_state='reserved' WHERE id=? AND inventory_mode='preorder' AND inventory_state='unallocated' AND state IN ('quoted','accepted','reported','paid')",[v.id]);return json({reserved:true});
    }
   }catch(x){if(['invalid_batch','invalid_receipt','invalid_adjustment','invalid_physical_registration','unknown_inventory_sku','edition_reference_required'].includes(x.message))fail(400,x.message);if(x.message==='batch_conflict')fail(409,x.message);throw x}
   fail(404,'not_found');
  }
  const settleHosted=async(o,capture=false)=>{
   let v;try{v=await verifyHosted(e,o,{capture,fetcher:paymentFetch||fetch})}catch(x){fail(409,x.message)}
   if(!v.paid)return {state:'accepted',paid:false};
   if(['paid','fulfilled'].includes(o.state)){
    if(o.payment_ref!==v.ref)fail(409,'payment_mismatch');return {state:o.state,paid:true};
   }
   const fee=v.settlement_ref&&v.fee!==null&&v.net!==null?v.fee:null;
   await change(db,"UPDATE orders SET state='paid',payment_ref=?,paid_at=?,actual_payment_method=?,actual_fee_cents=?,actual_net_cents=?,settlement_reference=?,settled_at=? WHERE id=? AND state='accepted' AND checkout_id=? AND total=? AND payment_method=?",[v.ref,new Date().toISOString(),v.actual_method,fee,fee===null?null:v.net,fee===null?null:v.settlement_ref,fee===null?null:new Date().toISOString(),o.id,o.checkout_id,o.total,o.payment_method]);return {state:'paid',paid:true}
  };
  if(p==='/api/commerce/webhook/stripe'&&r.method==='POST'){
   if(!db||!e.STRIPE_WEBHOOK_SECRET)fail(503,'provider_not_connected');
   const raw=await r.text(),event=await verifyStripeEvent(raw,r.headers.get('stripe-signature'),e.STRIPE_WEBHOOK_SECRET);
   if(!event||event.livemode!==true)fail(400,'invalid_signature');
   if(!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type))return json({ignored:true});
   const sid=event.data?.object?.id;
   if(typeof sid!=='string'||!sid.startsWith('cs_live_'))fail(400,'invalid_event');
   const o=await db.prepare("SELECT * FROM orders WHERE checkout_provider='stripe' AND checkout_id=?").bind(sid).first();
   if(!o)fail(503,'checkout_not_found');
   return json(await settleHosted(o));
  }
  if(!configured(e))fail(503,'not_configured');
  if(r.method==='POST'&&r.headers.get('origin')!==u.origin)fail(403,'origin');
  if(p==='/api/commerce/cart/price'&&r.method==='POST'){
   if(!open(e)||!cartEnabled(e))fail(409,'closed');
   const v=await body(r);return json(await pricedCart(v))
  }
  if(p==='/api/commerce/shipping/quote'&&r.method==='POST'){
   const v=await body(r);if(!open(e))fail(409,'closed');
   let pack={quantity:v.quantity,settings:shippingSettings(e)};
   if(v.cart!==undefined){if(!cartEnabled(e))fail(409,'cart_not_enabled');const c=await pricedCart(v);pack=packing({cart_snapshot:JSON.stringify(c)},e);v.subtotal_cents=c.subtotal_cents}
   return json(shippingOptions({quantity:pack.quantity,country:v.country,postal_code:v.postal_code,subtotal_cents:v.cart!==undefined?v.subtotal_cents:undefined},pack.settings))
  }
  if(p==='/api/commerce/shipping/providers'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);const o=await db.prepare('SELECT * FROM orders WHERE id=?').bind(v.id).first();
   if(!o||o.delivery!=='shipping'||o.state!=='requested'||!['tracked','courier'].includes(o.shipping_service))fail(409,'carrier_quote_state');
   // Cache by order for 15 minutes; no public endpoint can trigger external rate calls.
   const prev=JSON.parse(o.carrier_rate_cache||'null');
   if(prev&&prev.expires_at>Date.now()&&prev.service===o.shipping_service)return json(prev);
   const pack=packing(o,e),s=pack.settings;const a=JSON.parse(o.shipping_address||'null');
   if(!destination(a))fail(409,'shipping_address_required');
   if(v.authorize_rate_lookup!==true)fail(400,'authorize_rate_lookup');
   const result=await carrierRates(e,s,{quantity:pack.quantity,address:a});
   const cache={...result,service:o.shipping_service,expires_at:Date.now()+15*60*1000,options:result.options.map(x=>({...x,quote_id:crypto.randomUUID()}))};
   await change(db,"UPDATE orders SET carrier_rate_cache=? WHERE id=? AND state='requested' AND shipping_service=?",[JSON.stringify(cache),o.id,o.shipping_service]);return json(cache)
  }
  if(p==='/api/commerce/orders'&&r.method==='POST'){
   if(!open(e))fail(409,'closed');const v=await body(r);
   if(!safe(v.name,100)||!safe(v.email,254)||!/^\S+@\S+\.\S+$/.test(v.email)||!Number.isInteger(v.quantity)||v.quantity<1||v.quantity>10000||!['pickup','shipping'].includes(v.delivery)||!['en','zh'].includes(v.locale)||v.consent!==true||v.website||!/^([a-f0-9]{64})$/.test(v.token||''))fail(400,'invalid_order');
   if(v.delivery==='shipping'&&(!destination(v.address)||!services.includes(v.shipping_service)))fail(400,'shipping_address_or_service_required');
   const address=v.delivery==='shipping'?JSON.stringify({street:v.address.street.trim(),city:v.address.city.trim(),region:v.address.region.trim(),country:v.address.country,postal_code:v.address.postal_code.trim().toUpperCase()}):null;
   const digest=await hash(v.token);const existing=await db.prepare('SELECT * FROM orders WHERE token_hash=?').bind(digest).first();if(existing)return json(publicOrder(existing));
   let ok=false;if(verifyCaptcha)ok=await verifyCaptcha(v.captcha);else if(safe(v.captcha,2048)){const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:e.TURNSTILE_SECRET_KEY,response:v.captcha})});const result=await response.json();ok=result.success===true&&result.hostname===u.hostname&&result.action==='preorder'}
   if(!ok)fail(400,'captcha_failed');
   let cart=null;
   if(v.cart!==undefined){
    if(!cartEnabled(e))fail(409,'cart_not_enabled');
    cart=await pricedCart(v)
    if(cart.lines.some(x=>x.pickup_only)&&v.delivery!=='pickup')fail(400,'publication_pickup_only');
    if(v.quantity!==Math.ceil(cart.piece_count/10))fail(400,'cart_quantity_mismatch');
   }else if(cartEnabled(e))fail(400,'cart_required');
   const inv=inventoryMode(e);
   if((inv!=='off'||pricing)&&!cart)fail(409,'inventory_requires_cart');
   const id='HSFM-'+crypto.randomUUID().toUpperCase();
   try{await db.prepare('INSERT INTO orders(id,token_hash,created_at,name,email,quantity,delivery,locale,shipping_address,shipping_service,cart_snapshot,inventory_mode) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,digest,new Date().toISOString(),v.name.trim(),v.email.trim().toLowerCase(),v.quantity,v.delivery,v.locale,address,v.delivery==='shipping'?v.shipping_service:'pickup',cart?JSON.stringify(cart):null,inv).run()}catch(x){if(/publication_release_changed|publication_pickup_only/.test(x.message))fail(409,'publication_release_changed');throw x}
   return json({id,state:'requested',quantity:v.quantity,cart,inventory_mode:inv,inventory_state:'unallocated',delivery:v.delivery,shipping_service:v.delivery==='shipping'?v.shipping_service:'pickup',shipping_confirmed:false},201)
  }
  if(p==='/api/commerce/receipt'&&r.method==='GET'){const o=await customer(r,db);try{return json(receipt(o))}catch{fail(409,'receipt_unavailable')}}
  if(p==='/api/commerce/service'){
   const o=await customer(r,db);
   if(r.method==='GET')return json({cases:await cases(db,o.id),...await details(db,o.id)});
   if(r.method==='POST')return json({id:await newCase(db,o,await body(r))},201);
   fail(405,'method');
  }
  if(p==='/api/commerce/status'&&r.method==='GET'){const o=await customer(r,db);return json(publicOrder(o))}
  if(p==='/api/commerce/accept'&&r.method==='POST'){
   const o=await customer(r,db),v=await body(r);
   if(v.accepted!==true||v.total!==o.total||o.shipping_confirmed!==1||!methodEnabled(e,v.method,o))fail(409,'quote_or_method_not_accepted');
   await change(db,"UPDATE orders SET state='accepted',payment_method=?,accepted_at=? WHERE id=? AND state='quoted' AND shipping_confirmed=1 AND total=?",[v.method,new Date().toISOString(),o.id,o.total]);
   return json({state:'accepted'})
  }
  if(p==='/api/commerce/payment-instructions'&&r.method==='GET'){
   const o=await customer(r,db);if(!methodEnabled(e,o.payment_method,o)||!['accepted','reported'].includes(o.state))fail(409,'payment_unavailable');
   if(hostedMethods.includes(o.payment_method))return json({method:o.payment_method,hosted:true,total:o.total,currency:'CAD'});
   if(o.payment_method==='cash')return json({method:'cash',instructions:e.ORDER_PICKUP_INSTRUCTIONS,total:o.total,currency:'CAD',memo:o.id});
   return json({method:'interac',recipient:e.ORDER_TRANSFER_RECIPIENT,recipient_name:e.ORDER_TRANSFER_NAME,total:o.total,currency:'CAD',memo:o.id})
  }
  if(p==='/api/commerce/report-payment'&&r.method==='POST'){
   const o=await customer(r,db),v=await body(r);if(v.sent!==true||o.payment_method!=='interac'||!methodEnabled(e,'interac',o))fail(400,'confirm_transfer_sent');
   await change(db,"UPDATE orders SET state='reported' WHERE id=? AND state='accepted'",[o.id]);return json({state:'reported'})
  }
  if(p==='/api/commerce/checkout'&&r.method==='POST'){
   const o=await customer(r,db),v=await body(r);
   if(await db.prepare("SELECT id FROM service_cases WHERE order_id=? AND kind='cancel' AND state IN ('open','approved')").bind(o.id).first())fail(409,'service_hold');
   if(!hostedMethods.includes(v.method))fail(400,'invalid_method');
   if(!payReady(e)||!hostedReady(e,v.method))fail(503,'provider_not_connected');
   if(o.state!=='accepted'||o.payment_method!==v.method||o.shipping_confirmed!==1)fail(409,'checkout_state');
   if(o.checkout_state==='ready')return json({url:o.checkout_url,provider:o.checkout_provider});
   if(o.checkout_state!=='none')fail(409,'checkout_requires_review');
   await change(db,"UPDATE orders SET checkout_state='creating' WHERE id=? AND state='accepted' AND checkout_state='none'",[o.id]);
   let s;try{s=await createHosted(e,o,paymentFetch||fetch)}catch{
    await change(db,"UPDATE orders SET checkout_state='uncertain' WHERE id=? AND checkout_state='creating'",[o.id]);fail(502,'checkout_requires_review')
   }
   await change(db,"UPDATE orders SET checkout_state='ready',checkout_id=?,checkout_url=?,checkout_provider=? WHERE id=? AND checkout_state='creating'",[s.id,s.url,s.provider,o.id]);return json({url:s.url,provider:s.provider})
  }
  if(p==='/api/commerce/checkout/verify'&&r.method==='POST'){
   const o=await customer(r,db),v=await body(r);if(!hostedMethods.includes(o.payment_method)||o.checkout_state!=='ready'||!['accepted','paid','fulfilled'].includes(o.state))fail(409,'checkout_state');
   return json(await settleHosted(o,v.capture===true&&o.state==='accepted'));
  }
  if(p==='/api/commerce/admin/checkout/verify'&&r.method==='POST'){
   await admin(r,e);const v=await body(r),o=await db.prepare('SELECT * FROM orders WHERE id=?').bind(v.id).first();if(!o||o.checkout_state!=='ready'||!['accepted','paid','fulfilled'].includes(o.state))fail(409,'checkout_state');
   return json(await settleHosted(o,false));
  }
  if(p==='/api/commerce/admin/orders'&&r.method==='GET'){
   await admin(r,e);const x=await db.prepare('SELECT id,created_at,name,email,quantity,delivery,locale,state,subtotal,tax,shipping,total,delivery_note,quote_terms,payment_method,actual_payment_method,checkout_state,checkout_provider,payment_ref,paid_at,accepted_at,fulfilled_at,actual_fee_cents,actual_net_cents,settlement_reference,settled_at,shipping_address,shipping_service,shipping_confirmed,shipping_snapshot,cart_snapshot,tax_snapshot,quoted_at,cogs_cents,cogs_reference,inventory_mode,inventory_state,shipping_carrier,shipping_tracking,actual_shipping_cents,shipped_at FROM orders ORDER BY created_at DESC LIMIT 200').all();return json({orders:x.results})
  }
  if(p==='/api/commerce/admin/shipping-quote'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);const o=await db.prepare('SELECT * FROM orders WHERE id=?').bind(v.id).first();if(!o||o.state!=='requested')fail(409,'state_conflict');
   if(o.delivery==='pickup')return json({options:[{id:'pickup',shipping_cents:0,currency:'CAD'}]});
   const a=JSON.parse(o.shipping_address||'null');if(!destination(a))fail(409,'shipping_address_required');
   const pack=packing(o,e);return json(shippingOptions({quantity:pack.quantity,country:a.country,postal_code:a.postal_code,subtotal_cents:v.subtotal},pack.settings))
  }
  if(p==='/api/commerce/shipping/change'&&r.method==='POST'){
   const o=await customer(r,db),v=await body(r);if(o.delivery!=='shipping'||!services.includes(v.service))fail(400,'invalid_service');
   await change(db,"UPDATE orders SET shipping_service=?,carrier_rate_cache=NULL WHERE id=? AND state='requested'",[v.service,o.id]);return json({state:'requested',shipping_service:v.service})
  }
  if(p==='/api/commerce/admin/quote'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);
   if(!safe(v.id,60)||!safe(v.delivery_note,300)||!safe(v.quote_terms,800)||![v.subtotal,v.tax,v.shipping].every(n=>Number.isInteger(n)&&n>=0&&n<=100000000))fail(400,'invalid_quote');
   const o=await db.prepare('SELECT * FROM orders WHERE id=?').bind(v.id).first();if(!o||o.state!=='requested')fail(409,'state_conflict');
   if(o.cart_snapshot&&JSON.parse(o.cart_snapshot).subtotal_cents!==v.subtotal)fail(409,'cart_subtotal_mismatch');
   let amount=0,snapshot={id:'pickup',shipping_cents:0,currency:'CAD'};
   if(o.delivery==='shipping'){
    const address=JSON.parse(o.shipping_address||'null');if(!destination(address))fail(409,'shipping_address_required');
    if(o.shipping_service==='lettermail'){
     const pack=packing(o,e);const result=shippingOptions({quantity:pack.quantity,country:address.country,postal_code:address.postal_code,subtotal_cents:v.subtotal},pack.settings);
     if(!result.options.length)fail(409,'lettermail_unavailable_choose_parcel');
     snapshot=result.options[0];amount=snapshot.shipping_cents;
    }else{
     if(!['tracked','courier'].includes(o.shipping_service))fail(409,'verified_carrier_quote_required');
     if(v.carrier_quote_id){
      const cache=JSON.parse(o.carrier_rate_cache||'null');const q=cache?.options?.find(x=>x.quote_id===v.carrier_quote_id);
      if(!q||cache.expires_at<=Date.now()||cache.service!==o.shipping_service||q.currency!=='CAD'||v.shipping_verified!==true)fail(409,'carrier_quote_expired_or_unverified');
      if(o.shipping_service==='tracked'&&q.carrier.replace(/[^a-z]/gi,'').toLowerCase()!=='canadapost')fail(409,'wrong_carrier');
      amount=q.shipping_cents;snapshot={...q,id:o.shipping_service,expires_at:cache.expires_at,package:cache.package};
     }else{
      if(v.shipping_verified!==true||!safe(v.shipping_carrier,80)||!safe(v.shipping_reference,160))fail(409,'verified_carrier_quote_required');
      amount=v.shipping;snapshot={id:o.shipping_service,shipping_cents:amount,currency:'CAD',carrier:v.shipping_carrier.trim(),reference:v.shipping_reference.trim()};
     }
    }
   }
   if(v.shipping!==amount)fail(409,'shipping_amount_changed');
   let taxSnapshot=null;
   if(e.ORDER_TAX_ENABLED==='1'){
    const policy=await readTax(db);if(policy.seller_name!==e.ORDER_SELLER)fail(409,'seller_mismatch');
    try{taxSnapshot=taxQuote(o,v.subtotal,amount,policy)}catch(x){fail(409,x.message)}
    if(v.tax!==taxSnapshot.total_cents)fail(409,'tax_amount_changed');
   }
   const total=v.subtotal+v.tax+amount;if(total<1||total>100000000)fail(400,'invalid_total');
   await change(db,"UPDATE orders SET state='quoted',inventory_state=CASE WHEN inventory_mode='stock' THEN 'reserved' ELSE inventory_state END,subtotal=?,tax=?,shipping=?,total=?,delivery_note=?,quote_terms=?,shipping_confirmed=1,shipping_snapshot=?,tax_snapshot=?,quoted_at=? WHERE id=? AND state='requested'",[v.subtotal,v.tax,amount,total,v.delivery_note,v.quote_terms,JSON.stringify(snapshot),taxSnapshot?JSON.stringify(taxSnapshot):null,new Date().toISOString(),v.id]);
   return json({id:v.id,total,state:'quoted'})
  }
  if(p==='/api/commerce/admin/confirm-payment'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);
   if(!safe(v.payment_ref,100)||v.receipt_verified!==true||!Number.isInteger(v.received)||v.received<1)fail(400,'verify_receipt');
   await change(db,"UPDATE orders SET state='paid',payment_ref=?,paid_at=? WHERE id=? AND state IN ('accepted','reported') AND payment_method=? AND payment_method IN ('interac','cash') AND total=?",[v.payment_ref.trim(),new Date().toISOString(),v.id,v.method,v.received]);return json({state:'paid'})
  }
  if(p==='/api/commerce/admin/settlement'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);
   if(!safe(v.id,60)||!safe(v.reference,160)||v.verified!==true)fail(400,'verify_settlement');
   const o=await db.prepare('SELECT total,state,settled_at FROM orders WHERE id=?').bind(v.id).first();
   if(!o||!['paid','fulfilled'].includes(o.state)||o.settled_at)fail(409,'settlement_state');
   try{reconcileSettlement(o.total,v.fee,v.net)}catch{fail(400,'settlement_mismatch')}
   await change(db,"UPDATE orders SET actual_fee_cents=?,actual_net_cents=?,settlement_reference=?,settled_at=? WHERE id=? AND state IN ('paid','fulfilled') AND settled_at IS NULL AND total=?",[v.fee,v.net,v.reference.trim(),new Date().toISOString(),v.id,o.total]);
   return json({state:'settled',currency:'CAD'})
  }
  if(p==='/api/commerce/admin/dispatch'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);
   const o=await db.prepare('SELECT * FROM orders WHERE id=?').bind(v.id).first();if(!o||o.delivery!=='shipping'||o.state!=='paid'||o.shipped_at)fail(409,'dispatch_state');
   if(!safe(v.carrier,80)||!Number.isInteger(v.actual_cost)||v.actual_cost<0||v.actual_cost>100000000||v.verified!==true||(o.shipping_service!=='lettermail'&&!safe(v.tracking,160))||(v.tracking&&!safe(v.tracking,160)))fail(400,'dispatch_details');
   await change(db,"UPDATE orders SET inventory_state=CASE WHEN inventory_mode<>'off' THEN 'consumed' ELSE inventory_state END,shipping_carrier=?,shipping_tracking=?,actual_shipping_cents=?,shipped_at=? WHERE id=? AND state='paid' AND shipped_at IS NULL AND (inventory_mode='off' OR inventory_state='reserved')",[v.carrier.trim(),v.tracking?.trim()||null,v.actual_cost,new Date().toISOString(),v.id]);return json({state:'shipped'})
  }
  if(p==='/api/commerce/admin/fulfill'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);await change(db,"UPDATE orders SET state='fulfilled',inventory_state=CASE WHEN inventory_mode<>'off' THEN 'consumed' ELSE inventory_state END,fulfilled_at=? WHERE id=? AND state='paid' AND (delivery='pickup' OR shipped_at IS NOT NULL) AND (inventory_mode='off' OR inventory_state IN ('reserved','consumed'))",[new Date().toISOString(),v.id]);return json({state:'fulfilled'})
  }
  if(p==='/api/commerce/admin/cancel'&&r.method==='POST'){
   await admin(r,e);const v=await body(r);await change(db,"UPDATE orders SET state='cancelled',inventory_state=CASE WHEN inventory_mode<>'off' THEN 'released' ELSE inventory_state END WHERE id=? AND state IN ('requested','quoted')",[v.id]);return json({state:'cancelled'})
  }
  fail(404,'not_found')
 }catch(x){const serviceError=['invalid_case','invalid_refund','invalid_return','service_state','service_conflict','refund_state','refund_exceeds_original','cancel_requires_full_remaining','return_receipt_required','service_hold','return_state','return_exceeds_original','service_not_resolved'].find(c=>String(x.message).includes(c));if(serviceError)return json({error:serviceError},serviceError.startsWith('invalid_')?400:409);if(String(x.message).includes('UNIQUE constraint failed: refund_records.reference'))return json({error:'duplicate_refund_reference'},409);const inventoryError=['insufficient_inventory','inventory_transition','inventory_not_reserved'].find(c=>String(x.message).includes(c));if(inventoryError)return json({error:inventoryError},409);return json({error:x.status?x.message:'operation_failed'},x.status||500)}
}
export default {fetch(r,e){const p=new URL(r.url).pathname;if(p.startsWith('/api/commerce/'))return api(r,e);return e.ASSETS.fetch(r)}};


// R24 checks are local configuration checks, not legal/provider verification or launch authority.
async function setupStatus(db,e){
 const now=Date.now(),[products,s,tax]=await Promise.all([readCatalog(db),readSettings(db),readTax(db)]);
 const shipping=shippingSettings(e),mixed={...shipping,...(shipping.mixed_cart||{}),enabled:shipping.enabled===true&&shipping.mixed_cart?.enabled===true};
 const listed=products.filter(x=>x.status==='listed'&&Number.isSafeInteger(x.price_cents)&&x.price_cents>0);
 const single=listed.filter(x=>x.kind==='single').length,set=listed.some(x=>x.kind==='set');
 const emailOK=x=>typeof x==='string'&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(x);
 const present=x=>typeof x==='string'&&x.trim().length>0;
 const policy=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password}catch{return false}};
 const sample={quantity:1,country:'CA',postal_code:'M5V 2T6'};
 const shippingSet=shippingOptions(sample,shipping,now).options.length>0;
 const shippingMixed=shippingOptions(sample,mixed,now).options.length>0;
 const taxCurrent=tax.mode!=='unconfigured'&&!!tax.verified_until&&now<Date.parse(tax.verified_until+'T00:00:00Z')+86400000&&tax.rules.some(x=>x.province===tax.pickup_province);
 const paymentConfig=channels({...e,ORDER_PAYMENT_ENABLED:'1'}).map(x=>({id:x.id,configured:x.enabled,enabled:channels(e).find(y=>y.id===x.id).enabled}));
 const checks={
  seller:present(e.ORDER_SELLER)&&emailOK(e.ORDER_CONTACT),
  policies:policy(e.ORDER_TERMS_URL)&&policy(e.ORDER_PRIVACY_URL),
  catalog:single===10&&set,
  pricing_settings:s.revision>0&&e.ORDER_SETTINGS_ENABLED==='1',
  cart:e.ORDER_CART_ENABLED==='1',
  sales_mode:s.mode==='stock'||s.mode==='preorder'&&now<Date.parse(s.deadline),
  interac:emailOK(e.ORDER_TRANSFER_RECIPIENT)&&present(e.ORDER_TRANSFER_NAME),
  payment_channel:paymentConfig.some(x=>x.configured),
  packaging_set:shippingSet,packaging_mixed:shippingMixed,
  tax:taxCurrent&&e.ORDER_TAX_ENABLED==='1',
  email:mailReady({...e,ORDER_MAIL_ENABLED:'1'}),
  captcha:present(e.TURNSTILE_SITE_KEY)&&present(e.TURNSTILE_SECRET_KEY)
 };
 return {as_of:new Date(now).toISOString(),mode:'configuration_only',checks,catalog:{listed_singles:single,total_singles:10,listed_set:set},sales:{mode:s.mode,revision:s.revision,orders_allowed:s.orders_allowed,deadline:s.deadline,coupon_enabled:s.coupon_enabled},payment:paymentConfig,carriers:providerStatus(shipping,e).map(x=>({id:x.id,implemented:x.implemented,configured:x.ready})),switches:{orders:e.ORDER_OPEN==='1',payments:e.ORDER_PAYMENT_ENABLED==='1',mail:e.ORDER_MAIL_ENABLED==='1'},external_verification_required:true};
}

// R30 unified read-only owner control; independent failures remain unknown, not zero.
async function controlStatus(db,e){
 const now=new Date(),day=now.toISOString().slice(0,10),assets=summarizeAssets(e._publication_asset_manifest);
 const parts=await Promise.allSettled([setupStatus(db,e),readPlans(db),releaseHistory(db),inventoryData(db),dashboard(db,day.slice(0,8)+'01',day,0,{pricing:e._settings}),releasedSingles(db,e._publication_asset_manifest||{})]);
 const get=i=>parts[i].status==='fulfilled'?parts[i].value:null;
 const setup=get(0),plans=get(1),history=get(2),inventory=get(3),dash=get(4),released=get(5);
 const latest=new Map();for(const x of history||[])if(!latest.has(x.sku))latest.set(x.sku,x);
 const byPlan=new Map((plans||[]).map(x=>[x.id,x])),byStock=new Map((inventory?.totals||[]).map(x=>[x.sku,x]));
 const approved=new Set((released||[]).map(x=>x.sku));
 const groups=PUBLICATION_VOLUMES.map(v=>{
  const works=PUBLICATION_ITEMS.filter(x=>x.volume_id===v.id&&x.kind!=='bundle'),rows=assets.rows.filter(x=>x.volume_id===v.id);
  return {id:v.id,series_id:v.series_id,works:works.length,asset_passed:rows.length?rows.filter(x=>x.status==='passed').length:null,asset_blocked:rows.length?rows.filter(x=>x.status==='blocked').length:null,asset_unknown:rows.length?rows.filter(x=>x.status==='unknown').length:null,physical_registered:inventory?works.filter(x=>byStock.has(x.id)).length:null,plan_review:plans?works.filter(x=>byPlan.get(x.id)?.stage==='in_review').length:null,release_eligible:released?works.filter(x=>approved.has(x.id)).length:null};
 });
 const launch=e._launch_state||null;
 const setupChecks=setup?.checks||null;
 const blockers=[];
 if(!launch?.approved)blockers.push({code:'launch_gate',target:'setup'});
 if(!setup)blockers.push({code:'setup_unknown',target:'setup'});
 else for(const [k,v] of Object.entries(setupChecks))if(!v)blockers.push({code:'setup_'+k,target:'setup'});
 if(assets.blocked||assets.unknown)blockers.push({code:'asset_audit',target:'releases',count:assets.blocked+assets.unknown});
 if(!plans||!history||!inventory||!released)blockers.push({code:'publication_data_unknown',target:'publications'});
 if(!dash)blockers.push({code:'operations_unknown',target:'dashboard'});
 if(e.ORDER_NEW_PUBLICATION_ENABLED!=='1')blockers.push({code:'new_publication_switch',target:'releases'});
 const first=setup?.catalog||null;
 return {as_of:now.toISOString(),mode:'owner_read_only',period:{from:day.slice(0,8)+'01',to:day,basis:'UTC'},registry:{series:PUBLICATION_SERIES.length,volumes:PUBLICATION_VOLUMES.length,items:PUBLICATION_ITEMS.length},assets,groups,sections:{setup:!!setup,plans:!!plans,releases:!!history,inventory:!!inventory,operations:!!dash,release_eligibility:!!released},launch,configuration:setupChecks,first_volume_catalog:first,switches:setup?{orders:e.ORDER_OPEN==='1',payments:e.ORDER_PAYMENT_ENABLED==='1',new_publications:e.ORDER_NEW_PUBLICATION_ENABLED==='1',effective_orders:!!launch?.approved&&open(e),effective_new_publications:!!launch?.approved&&e.ORDER_NEW_PUBLICATION_ENABLED==='1'&&e.ORDER_SETTINGS_ENABLED==='1'&&e.ORDER_TAX_ENABLED==='1'&&['stock','preorder'].includes(inventoryMode(e))&&open(e)}:null,
 publications:{plans_in_review:plans?plans.filter(x=>x.stage==='in_review').length:null,latest_approved:history?[...latest.values()].filter(x=>x.action==='approve').length:null,asset_matched:released?released.length:null},inventory:inventory?{registered:inventory.totals.length,on_hand:inventory.totals.reduce((a,x)=>a+x.on_hand,0),reserved:inventory.totals.reduce((a,x)=>a+x.reserved,0),preorder_demand:inventory.totals.reduce((a,x)=>a+x.preorder_demand,0),bundles:inventory.bundles}:null,queue:dash?.queue||null,finance:dash?{collected:dash.finance.collected,refunded:dash.finance.refunded,contribution_cents:dash.finance.contribution_cents}:null,blockers,external_verification_required:true};
}
