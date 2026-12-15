// R16: hosted payment adapters. No card details enter this server.
// Only a provisioned live merchant can enable payment; tests inject mock fetch.
export const hostedMethods=['card','apple_pay','google_pay','alipay','wechat_pay','paypal'];
const stripeMethods=['card','apple_pay','google_pay','alipay','wechat_pay'];
const readyBase=e=>e.ORDER_HOSTED_ENABLED==='1'&&e.ORDER_HOSTED_TERMS_VERIFIED==='1'&&e.ORDER_HOSTED_DATA_APPROVED==='1';
export function hostedReady(e,m){
 if(!readyBase(e)||!hostedMethods.includes(m))return false;
 if(m==='paypal')return e.ORDER_PAYPAL_ENABLED==='1'&&e.PAYPAL_CLIENT_ID&&e.PAYPAL_CLIENT_SECRET&&e.PAYPAL_MERCHANT_ID?true:false;
 return !!(stripeMethods.includes(m)&&e.ORDER_STRIPE_ENABLED==='1'&&/^sk_live_/.test(e.STRIPE_SECRET_KEY||'')&&/^whsec_/.test(e.STRIPE_WEBHOOK_SECRET||'')&&(m==='card'||e['ORDER_'+m.toUpperCase()+'_ENABLED']==='1'));
}
const money=v=>Number.isSafeInteger(v)&&v>=50&&v<=99999999;
const idOK=(v,p)=>typeof v==='string'&&v.length>0&&v.length<=150&&v.startsWith(p)&&/^[A-Za-z0-9_-]+$/.test(v);
const urlOK=(v,host)=>{try{const u=new URL(v);return u.protocol==='https:'&&u.hostname===host&&!u.username&&!u.password&&!u.port}catch{return false}};
const returnURL=o=>'https://holy-spirit-fm.pages.dev/'+(o.locale==='en'?'en/':'')+'store/';
async function request(f,url,options){const r=await f(url,{...options,redirect:'error',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('provider_request_failed');const t=await r.text();if(t.length>1000000)throw Error('provider_response_large');return JSON.parse(t)}
const stripe=(f,e,path,body,key)=>request(f,'https://api.stripe.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+e.STRIPE_SECRET_KEY,'Stripe-Version':'2025-03-31.basil',...(body?{'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':key}:{})},...(body?{body}: {})});
async function ppToken(f,e){const v=await request(f,'https://api-m.paypal.com/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+btoa(e.PAYPAL_CLIENT_ID+':'+e.PAYPAL_CLIENT_SECRET),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});if(typeof v.access_token!=='string'||!v.access_token)throw Error('provider_token_failed');return v.access_token}
async function pp(f,e,path,body,key){const token=await ppToken(f,e);return request(f,'https://api-m.paypal.com/v2/checkout/orders'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...(body?{'PayPal-Request-Id':key,Prefer:'return=representation'}:{})},...(body?{body:JSON.stringify(body)}:{})})}
const methodType=m=>['card','apple_pay','google_pay'].includes(m)?'card':m;
export async function createHosted(e,o,f=fetch){
 if(!hostedReady(e,o.payment_method)||!money(o.total))throw Error('provider_not_connected');
 const key='hsfm-'+o.id;
 if(o.payment_method==='paypal'){
  const p=await pp(f,e,'',{intent:'CAPTURE',purchase_units:[{reference_id:o.id,custom_id:o.id,amount:{currency_code:'CAD',value:(o.total/100).toFixed(2)}}],payment_source:{paypal:{experience_context:{shipping_preference:'NO_SHIPPING',user_action:'PAY_NOW',return_url:returnURL(o),cancel_url:returnURL(o)}}}},'c-'+o.id.slice(5));
  const url=p.links?.find(x=>['payer-action','approve'].includes(x.rel))?.href;
  if(!idOK(p.id,'')||!urlOK(url,'www.paypal.com'))throw Error('provider_response_invalid');
  return {id:p.id,url,provider:'paypal'};
 }
 const b=new URLSearchParams({mode:'payment',success_url:returnURL(o),cancel_url:returnURL(o),client_reference_id:o.id,'metadata[order_id]':o.id,'payment_intent_data[metadata][order_id]':o.id,'payment_method_types[0]':methodType(o.payment_method),'line_items[0][price_data][currency]':'cad','line_items[0][price_data][product_data][name]':'Holy Spirit FM · '+o.id,'line_items[0][price_data][unit_amount]':String(o.total),'line_items[0][quantity]':'1','adaptive_pricing[enabled]':'false'});
 if(o.payment_method==='wechat_pay')b.set('payment_method_options[wechat_pay][client]','web');
 const p=await stripe(f,e,'checkout/sessions',b,key);
 if(!idOK(p.id,'cs_live_')||p.livemode!==true||!urlOK(p.url,'checkout.stripe.com'))throw Error('provider_response_invalid');
 return {id:p.id,url:p.url,provider:'stripe'};
}
export async function verifyHosted(e,o,{capture=false,fetcher=fetch}={}){
 const f=fetcher;
 if(!hostedReady(e,o.payment_method)||!money(o.total)||!o.checkout_id)throw Error('provider_not_connected');
 if(o.payment_method==='paypal'){
  if(!idOK(o.checkout_id,''))throw Error('provider_response_invalid');
  let p=await pp(f,e,'/'+o.checkout_id);
  const match=p=>p.id===o.checkout_id&&p.intent==='CAPTURE'&&p.purchase_units?.length===1&&p.purchase_units[0].reference_id===o.id&&p.purchase_units[0].custom_id===o.id&&p.purchase_units[0].amount?.currency_code==='CAD'&&p.purchase_units[0].amount?.value===(o.total/100).toFixed(2)&&p.purchase_units[0].payee?.merchant_id===e.PAYPAL_MERCHANT_ID;
  if(!match(p))throw Error('payment_mismatch');
  if(p.status==='APPROVED'&&capture)p=await pp(f,e,'/'+o.checkout_id+'/capture',{},'p-'+o.id.slice(5));
  // Capture responses may omit purchase-unit fields; retrieve authoritative order again.
  if(p.status==='COMPLETED')p=await pp(f,e,'/'+o.checkout_id);
  if(!match(p))throw Error('payment_mismatch');
  if(p.status!=='COMPLETED')return {paid:false};
  const c=p.purchase_units[0].payments?.captures;
  if(c?.length!==1||c[0].status!=='COMPLETED'||!idOK(c[0].id,'')||c[0].amount?.currency_code!=='CAD'||c[0].amount?.value!==(o.total/100).toFixed(2))throw Error('payment_mismatch');
  const a=c[0].seller_receivable_breakdown;const parse=x=>x?.currency_code==='CAD'&&/^\d{1,7}\.\d{2}$/.test(x.value)?Math.round(Number(x.value)*100):null;
  const fee=parse(a?.paypal_fee),net=parse(a?.net_amount);
  return {paid:true,ref:'paypal:'+c[0].id,actual_method:'paypal',fee:fee!==null&&net!==null&&fee+net===o.total?fee:null,net:fee!==null&&net!==null&&fee+net===o.total?net:null,settlement_ref:null};
 }
 if(!idOK(o.checkout_id,'cs_live_'))throw Error('payment_mismatch');
 const s=await stripe(f,e,'checkout/sessions/'+o.checkout_id+'?expand[]=payment_intent.latest_charge.balance_transaction');
 if(s.id!==o.checkout_id||s.livemode!==true||s.mode!=='payment'||s.client_reference_id!==o.id||s.metadata?.order_id!==o.id||s.currency!=='cad'||s.amount_total!==o.total)throw Error('payment_mismatch');
 if(s.payment_status!=='paid'||s.status!=='complete')return {paid:false};
 const pi=s.payment_intent,ch=pi?.latest_charge;
 if(!idOK(pi?.id,'pi_')||pi.livemode!==true||pi.status!=='succeeded'||pi.amount_received!==o.total||pi.currency!=='cad'||pi.metadata?.order_id!==o.id||!idOK(ch?.id,'ch_')||ch.paid!==true||ch.captured!==true||ch.refunded!==false||ch.amount_refunded!==0||ch.disputed!==false||ch.amount!==o.total||ch.currency!=='cad'||ch.payment_method_details?.type!==methodType(o.payment_method))throw Error('payment_mismatch');
 const actual=ch.payment_method_details.type==='card'?(ch.payment_method_details.card?.wallet?.type||'card'):ch.payment_method_details.type;
 const b=ch.balance_transaction,valid=b?.currency==='cad'&&b.amount===o.total&&Number.isSafeInteger(b.fee)&&b.fee>=0&&Number.isSafeInteger(b.net)&&b.net>=0&&b.fee+b.net===o.total&&idOK(b.id,'txn_');
 return {paid:true,ref:'stripe:'+pi.id,actual_method:actual,fee:valid?b.fee:null,net:valid?b.net:null,settlement_ref:valid?b.id:null};
}
export async function verifyStripeEvent(raw,signature,secret,now=Date.now()){
 if(typeof raw!=='string'||raw.length>1000000||typeof signature!=='string'||!secret)return null;
 const parts=signature.split(',').map(x=>x.trim().split('=')),ts=parts.find(x=>x[0]==='t')?.[1],sigs=parts.filter(x=>x[0]==='v1').map(x=>x[1]);
 if(!/^\d{1,12}$/.test(ts||'')||Math.abs(now/1000-Number(ts))>300)return null;
 const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 for(const s of sigs){if(!/^[a-f0-9]{64}$/i.test(s||''))continue;const bytes=Uint8Array.from(s.match(/../g),x=>parseInt(x,16));if(await crypto.subtle.verify('HMAC',key,bytes,enc.encode(ts+'.'+raw))){try{return JSON.parse(raw)}catch{return null}}}return null;
}
