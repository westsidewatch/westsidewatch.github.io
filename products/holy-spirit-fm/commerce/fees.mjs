// Integer CAD cents and integer basis points; isolated estimates, never a charge.
const MAX=100000000;
const integer=(v,max=MAX)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const nullable=(v,max=MAX)=>v==null||integer(v,max);
export const blankFeePolicy=()=>({mode:'merchant',rate_bps:null,fixed_cents:null,buyer_share_bps:null,cap_bps:null,cap_cents:null,discount_cents:null,surcharge_enabled:false,eligibility_verified:false,policy_reference:''});
export function calculateFees(base,input={}){
 if(!integer(base))throw Error('invalid_base');
 const p={...blankFeePolicy(),...input};
 if(!['merchant','buyer','split','discount'].includes(p.mode)||!nullable(p.rate_bps,10000)||!nullable(p.fixed_cents)||!nullable(p.buyer_share_bps,10000)||!nullable(p.cap_bps,10000)||!nullable(p.cap_cents)||!nullable(p.discount_cents))throw Error('invalid_fee_policy');
 const discount=p.mode==='discount'&&p.discount_cents!=null?Math.min(base,p.discount_cents):0;
 const adjusted=base-discount, known=p.rate_bps!=null&&p.fixed_cents!=null;
 const estimate=gross=>known?Math.round(gross*p.rate_bps/10000)+p.fixed_cents:null;
 let surcharge=0,reason=p.mode==='discount'?'discount_only':'merchant_absorbs';
 if(['buyer','split'].includes(p.mode)){
  const share=p.mode==='buyer'?10000:p.buyer_share_bps;
  if(!p.surcharge_enabled||!p.eligibility_verified||typeof p.policy_reference!=='string'||!p.policy_reference.trim())reason='not_approved';
  else if(!known||share==null||p.cap_bps==null)reason='missing_fee_or_cap';
  else{
   let low=0,high=Math.min(Math.floor(adjusted*p.cap_bps/10000),p.cap_cents??MAX,MAX-adjusted);
   while(low<high){const mid=Math.ceil((low+high)/2);if(mid<=Math.floor(estimate(adjusted+mid)*share/10000))low=mid;else high=mid-1}
   surcharge=low;reason='capped_estimate';
  }
 }
 const gross=adjusted+surcharge,fee=estimate(gross);
 return {currency:'CAD',base_cents:base,discount_cents:discount,surcharge_cents:surcharge,gross_cents:gross,estimated_fee_cents:fee,estimated_net_cents:fee==null?null:gross-fee,estimated_merchant_fee_cents:fee==null?null:Math.max(0,fee-surcharge),reason};
}
export function reconcileSettlement(gross,fee,net){
 if(!integer(gross)||!integer(fee)||!integer(net)||gross-fee!==net)throw Error('settlement_mismatch');
 return {currency:'CAD',gross_cents:gross,actual_fee_cents:fee,actual_net_cents:net};
}
