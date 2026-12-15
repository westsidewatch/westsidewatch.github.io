import {postal} from './shipping.mjs';
// Rate-only adapters. No label purchase, pickup, tracking subscription or payment.
export const PROVIDERS=[
 {id:'canada_post',name:'Canada Post',kind:'direct',implemented:true},
 {id:'shippo',name:'Shippo Starter',kind:'aggregator',implemented:true},
 {id:'easypost',name:'EasyPost Wallet',kind:'aggregator',implemented:true},
 {id:'ups',name:'UPS',kind:'direct',implemented:false},
 {id:'fedex',name:'FedEx',kind:'direct',implemented:false},
 {id:'purolator',name:'Purolator',kind:'direct',implemented:false},
 {id:'dhl',name:'DHL',kind:'direct',implemented:false},
 {id:'canpar',name:'Canpar',kind:'direct',implemented:false},
 {id:'shipstation',name:'ShipStation',kind:'aggregator',implemented:false}
];
const valid=v=>typeof v==='string'&&v.trim().length>0&&v.length<=200;
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const numberCents=v=>{const s=String(v);return /^\d{1,7}(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):null};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const basic=(a,b='')=>'Basic '+btoa(a+':'+b);
const code=s=>String(s||'').replace(/\s/g,'').toUpperCase();
const allow=(p,c)=>p?.enabled===true&&p?.zero_monthly_verified===true&&p?.rate_calls_free_verified===true&&valid(p.policy_reference)&&p?.data_processing_approved===true&&p?.mode==='live';
export function providerStatus(settings,env){
 return PROVIDERS.map(p=>({...p,ready:p.implemented&&allow(settings.providers?.[p.id])&&!!(p.id==='canada_post'?env.CPC_API_USER&&env.CPC_API_PASSWORD:p.id==='shippo'?env.SHIPPO_API_TOKEN&&String(env.SHIPPO_API_TOKEN).startsWith('shippo_live_'):env.EASYPOST_API_KEY),reason:p.implemented?'credentials_and_cost_review_required':'adapter_pending'}));
}
export function parcelFor(quantity,s){
 if(!Number.isSafeInteger(quantity)||quantity<1||quantity>10000||!positive(s.unit_weight_g)||!Array.isArray(s.profiles))return null;
 const p=s.profiles.filter(x=>x.verified===true&&x.capacity>=quantity&&[x.tare_g,x.max_packed_weight_g,x.length_mm,x.width_mm,x.thickness_mm].every(positive)).sort((a,b)=>a.max_packed_weight_g-b.max_packed_weight_g)[0];
 return p?{weight_g:Math.ceil(Math.max(quantity*s.unit_weight_g+p.tare_g,p.max_packed_weight_g)),length_mm:p.length_mm,width_mm:p.width_mm,height_mm:p.thickness_mm,profile:p.id}:null;
}
const addr=a=>a&&a.country==='CA'&&postal(a.postal_code)&&['street','city','region'].every(k=>valid(a[k]));
const out=(provider,carrier,service,amount,currency,reference,days)=>{const c=numberCents(amount);if(currency!=='CAD'||c===null||c<=0||!valid(carrier)||!valid(service)||!valid(reference))return null;return {provider,carrier,service,shipping_cents:c,currency:'CAD',reference,estimated_days:Number.isInteger(days)&&days>0&&days<100?days:null}};
async function get(fetcher,url,headers,body,json=true){
 const r=await fetcher(url,{method:'POST',headers,body,redirect:'error',signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error('provider_http_'+r.status);
 const raw=await r.text();if(raw.length>1000000)throw Error('response_too_large');
 return json?JSON.parse(raw):raw;
}
const tag=(s,t)=>s.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([^<]*)</'+t+'>'))?.[1]?.trim()||'';
async function canadaPost(e,s,a,p,f){
 const xml='<mailing-scenario xmlns="http://www.canadapost.ca/ws/ship/rate-v4">'+(valid(s.providers.canada_post.customer_number)?'<customer-number>'+esc(s.providers.canada_post.customer_number)+'</customer-number>':'')+'<parcel-characteristics><weight>'+(p.weight_g/1000).toFixed(3)+'</weight><dimensions><length>'+Math.ceil(p.length_mm/10)+'</length><width>'+Math.ceil(p.width_mm/10)+'</width><height>'+Math.ceil(p.height_mm/10)+'</height></dimensions></parcel-characteristics><origin-postal-code>'+code(s.origin.postal_code)+'</origin-postal-code><destination><domestic><postal-code>'+code(a.postal_code)+'</postal-code></domestic></destination></mailing-scenario>';
 const mime='application/vnd.cpc.ship.rate-v4+xml',r=await get(f,'https://soa-gw.canadapost.ca/rs/ship/price',{'Authorization':basic(e.CPC_API_USER,e.CPC_API_PASSWORD),'Accept':mime,'Content-Type':mime,'Accept-language':'en-CA'},xml,false);
 if(!r.includes('price-quotes')||/<!DOCTYPE|<!ENTITY/i.test(r))throw Error('invalid_xml');
 return [...r.matchAll(/<price-quote(?:\s[^>]*)?>([\s\S]*?)<\/price-quote>/g)].map(m=>out('canada_post','Canada Post',tag(m[1],'service-name'),tag(m[1],'due'),'CAD',tag(m[1],'service-code'),Number(tag(m[1],'expected-transit-time')))).filter(Boolean);
}
const shippoAddr=a=>({street1:a.street,city:a.city,state:a.region,zip:code(a.postal_code),country:'CA'});
async function shippo(e,s,a,p,f){
 const r=await get(f,'https://api.goshippo.com/shipments/',{'Authorization':'ShippoToken '+e.SHIPPO_API_TOKEN,'Content-Type':'application/json'},JSON.stringify({address_from:shippoAddr(s.origin),address_to:shippoAddr(a),parcels:[{length:String(p.length_mm/10),width:String(p.width_mm/10),height:String(p.height_mm/10),distance_unit:'cm',weight:String(p.weight_g/1000),mass_unit:'kg'}],async:false}));
 if(r.test===true||r.status!=='SUCCESS'||!Array.isArray(r.rates))throw Error('invalid_shippo_response');
 return r.rates.map(x=>out('shippo',x.provider,x.servicelevel?.name,x.amount,x.currency,x.object_id,x.estimated_days)).filter(Boolean);
}
async function easypost(e,s,a,p,f){
 const accounts=s.providers.easypost.wallet_carrier_ids;
 if(!Array.isArray(accounts)||!accounts.length||!accounts.every(x=>/^ca_[a-zA-Z0-9]+$/.test(x)))throw Error('wallet_accounts_required');
 const r=await get(f,'https://api.easypost.com/v2/shipments',{'Authorization':basic(e.EASYPOST_API_KEY),'Content-Type':'application/json'},JSON.stringify({shipment:{from_address:shippoAddr(s.origin),to_address:shippoAddr(a),parcel:{length:Math.ceil(p.length_mm/25.4*100)/100,width:Math.ceil(p.width_mm/25.4*100)/100,height:Math.ceil(p.height_mm/25.4*100)/100,weight:Math.ceil(p.weight_g/28.349523125*100)/100},carrier_accounts:accounts}}));
 if(r.mode!=='production'||!Array.isArray(r.rates))throw Error('invalid_easypost_response');
 return r.rates.filter(x=>accounts.includes(x.carrier_account_id)).map(x=>out('easypost',x.carrier,x.service,x.rate,x.currency,x.id,x.delivery_days)).filter(Boolean);
}
export async function carrierRates(env,s,order,{fetcher=fetch}={}){
 const a=order.address,p=parcelFor(order.quantity,s);
 if(s.enabled!==true||!addr(s.origin)||!addr(a)||!p)return {options:[],reason:'verified_domestic_address_and_package_required',errors:[]};
 const ready=providerStatus(s,env).filter(x=>x.ready),options=[],errors=[];
 const funcs={canada_post:canadaPost,shippo,easypost};
 for(const x of ready){try{options.push(...await funcs[x.id](env,s,a,p,fetcher))}catch{errors.push({provider:x.id,reason:'rate_unavailable'})}}
 const unique=new Map();for(const x of options){const key=[x.provider,x.carrier,x.service,x.reference].join('|');if(!unique.has(key))unique.set(key,x)}
 return {options:[...unique.values()].sort((a,b)=>a.shipping_cents-b.shipping_cents).slice(0,40),reason:ready.length?'rated':'no_approved_provider',errors,package:p};
}
