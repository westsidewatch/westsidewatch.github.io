// Canada domestic Lettermail, consumer single-stamp rate; CAD cents.
export const POSTAL_TABLE={verified_on:'2026-12-15',source:'https://www.canadapost-postescanada.ca/cpc/en/support/articles/lettermail/pricing.page',standard:[[30,144],[50,175]],other:[[100,261],[200,429],[300,598],[400,685],[500,736]]};
export const CARRIERS=['Canada Post','UPS','FedEx','Purolator','DHL','Canpar'];
export const blankShipping=()=>({enabled:false,verified_until:'',unit_weight_g:null,profiles:[],rates:POSTAL_TABLE,packaging_cents:null,free_over_cents:null,origin_postal:'',providers:{canada_post:{enabled:false},shippo:{enabled:false},easypost:{enabled:false},shipstation:{enabled:false}}});
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const cents=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000;
export const postal=v=>typeof v==='string'&&/^[ABCEGHJ-NPRSTVXY][0-9][ABCEGHJ-NPRSTV-Z] ?[0-9][ABCEGHJ-NPRSTV-Z][0-9]$/i.test(v.trim());
export function letterRate(weight,l,w,h,standardApproved=false,rates=POSTAL_TABLE){
 if(![weight,l,w,h].every(positive))return null;
 const [L,W]=[Math.max(l,w),Math.min(l,w)];
 if(weight>500||weight<2||L<140||W<90||h<0.18||L>380||W>270||h>20)return null;
 const standard=standardApproved&&weight<=50&&L<=245&&W<=156&&h<=5&&L/W>=1.3&&L/W<=2.6;
 const band=standard?'standard':'other',limits=standard?[30,50]:[100,200,300,400,500],table=rates?.[band];
 if(!Array.isArray(table)||table.length!==limits.length||!table.every((r,i)=>Array.isArray(r)&&r[0]===limits[i]&&cents(r[1])&&r[1]>0))return null;
 const row=table.find(r=>weight<=r[0]);return row?{band,weight_g:weight,length_mm:L,width_mm:W,thickness_mm:h,postage_cents:row[1],tracking:false}:null;
}
// Each profile must be physically tested at its stated maximum capacity.
// Use conservative measured outer dimensions; no extrapolating from untested layouts.
export function shippingOptions({quantity,country,postal_code,subtotal_cents},settings={},now=Date.now()){
 if(!Number.isSafeInteger(quantity)||quantity<1||quantity>10000||country!=='CA'||!postal(postal_code))return {options:[],reason:'destination_or_quantity'};
 if(!settings.enabled||!settings.verified_until||!Number.isFinite(Date.parse(settings.verified_until))||Date.parse(settings.verified_until)<=now||!positive(settings.unit_weight_g)||!Array.isArray(settings.profiles)||!cents(settings.packaging_cents))return {options:[],reason:'measurements_or_rates_unverified'};
 const options=[];
 for(const p of settings.profiles){
  if(p.verified!==true||typeof p.id!=='string'||!p.id||!Number.isSafeInteger(p.capacity)||p.capacity<quantity||!positive(p.tare_g)||!positive(p.max_packed_weight_g))continue;
  const weight=Math.ceil(Math.max(quantity*settings.unit_weight_g+p.tare_g,p.max_packed_weight_g));
  const r=letterRate(weight,p.length_mm,p.width_mm,p.thickness_mm,p.standard_approved===true,settings.rates);if(!r)continue;
  const amount=r.postage_cents+settings.packaging_cents;if(!cents(amount))continue;
  const free=cents(settings.free_over_cents)&&cents(subtotal_cents)&&subtotal_cents>=settings.free_over_cents;
  options.push({...r,id:'lettermail',profile:p.id,packaging_cents:settings.packaging_cents,shipping_cents:free?0:amount,free_shipping:free,currency:'CAD',rate_verified_on:settings.rates?.verified_on||null});
 }
 options.sort((a,b)=>a.shipping_cents-b.shipping_cents||a.weight_g-b.weight_g);
 return {options:options.slice(0,1),reason:options.length?'quoted':'parcel_quote_required'};
}
export function providerQuote(){return {options:[],reason:'provider_not_connected'}}
