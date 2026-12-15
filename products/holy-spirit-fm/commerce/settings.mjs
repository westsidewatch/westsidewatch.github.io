// R13: non-secret, revisioned operational settings. Secrets and master launch switches remain external.
export const DEFAULT_DEADLINE='2026-12-20T04:59:59Z';
export const defaultSettings=()=>({revision:0,mode:'preorder',orders_allowed:false,deadline:DEFAULT_DEADLINE,regular_set_cents:null,christmas_set_cents:null,group_5_9_cents:null,group_10_19_cents:null,group_20_plus_cents:null,free_over_cents:null,coupon_enabled:false,coupon_code:'',coupon_kind:'percent',coupon_value:null,coupon_min_cents:null,coupon_expires_at:null});
const cents=x=>Number.isSafeInteger(x)&&x>0&&x<=100000000;
const optional=x=>x===null||cents(x);
const date=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().replace('.000Z','Z')===x;
export function validateSettings(v){
 if(!v||!Number.isSafeInteger(v.revision)||v.revision<0||!['preorder','stock','closed'].includes(v.mode)||typeof v.orders_allowed!=='boolean'||!date(v.deadline)||!['regular_set_cents','christmas_set_cents','group_5_9_cents','group_10_19_cents','group_20_plus_cents','free_over_cents','coupon_min_cents'].every(k=>optional(v[k]))||typeof v.coupon_enabled!=='boolean'||typeof v.coupon_code!=='string'||(v.coupon_code!==''&&!/^[A-Z0-9_-]{3,32}$/.test(v.coupon_code))||!['percent','fixed'].includes(v.coupon_kind)||!(v.coupon_value===null||(cents(v.coupon_value)&&(v.coupon_kind!=='percent'||v.coupon_value<=10000)))||!(v.coupon_expires_at===null||date(v.coupon_expires_at)))throw Error('invalid_settings');
 if(v.coupon_enabled&&(!v.coupon_code||!v.coupon_value||!v.coupon_expires_at))throw Error('coupon_incomplete');
 const tiers=[v.regular_set_cents,v.christmas_set_cents,v.group_5_9_cents,v.group_10_19_cents,v.group_20_plus_cents].filter(x=>x!==null);
 if(tiers.some((x,i)=>i>0&&x>tiers[i-1]))throw Error('price_tiers_not_descending');
 const o=defaultSettings();for(const k of Object.keys(o))o[k]=v[k];return o;
}
export async function readSettings(db){
 const r=await db.prepare('SELECT revision,settings_json FROM commerce_settings WHERE id=1').bind().first();
 return r?validateSettings({...JSON.parse(r.settings_json),revision:r.revision}):defaultSettings();
}
export async function saveSettings(db,v){
 const q=validateSettings(v),next={...q,revision:q.revision+1};let r;
 if(q.revision===0)r=await db.prepare('INSERT INTO commerce_settings(id,revision,settings_json,updated_at) VALUES (1,1,?,?) ON CONFLICT(id) DO NOTHING').bind(JSON.stringify(next),new Date().toISOString()).run();
 else r=await db.prepare('UPDATE commerce_settings SET revision=revision+1,settings_json=?,updated_at=? WHERE id=1 AND revision=?').bind(JSON.stringify(next),new Date().toISOString(),q.revision).run();
 if(r.meta.changes!==1)throw Error('revision_conflict');return next;
}
export function publicSettings(s){return {mode:s.mode,deadline:s.deadline,regular_set_cents:s.regular_set_cents,christmas_set_cents:s.christmas_set_cents,group_5_9_cents:s.group_5_9_cents,group_10_19_cents:s.group_10_19_cents,group_20_plus_cents:s.group_20_plus_cents,free_over_cents:s.free_over_cents,coupon_enabled:s.coupon_enabled}}
export function applyPricing(cart,s,{code='',now=Date.now()}={}){
 if(cart.subtotal_cents===null)return {...cart,base_subtotal_cents:null,discount_cents:null,promotion:null};
 // Product catalog is the regular-price source; configured complete-set price may reduce it, never increase it.
 const base=cart.subtotal_cents,sets=cart.lines.filter(x=>x.kind==='set'&&x.sku==='BP-1-SET10'),qty=sets.reduce((a,x)=>a+x.quantity,0);
 const candidates=[s.regular_set_cents,s.mode==='preorder'&&now<Date.parse(s.deadline)?s.christmas_set_cents:null,qty>=5?s.group_5_9_cents:null,qty>=10?s.group_10_19_cents:null,qty>=20?s.group_20_plus_cents:null].filter(cents);
 const unit=candidates.length?Math.min(...candidates):null;
 const group=unit===null?0:sets.reduce((a,x)=>a+Math.max(0,x.unit_price_cents-unit)*x.quantity,0);
 let coupon=0;
 if(code){
  if(typeof code!=='string'||!s.coupon_enabled||code.trim().toUpperCase()!==s.coupon_code||now>=Date.parse(s.coupon_expires_at)||base<(s.coupon_min_cents||0))throw Error('coupon_unavailable');
  coupon=s.coupon_kind==='percent'?Math.floor(base*s.coupon_value/10000):s.coupon_value;
 }
 // One promotion per cart: choose the larger saving, do not stack. Keep merchandise total positive.
 const discount=Math.min(Math.max(group,coupon),Math.max(0,base-1));
 return {...cart,base_subtotal_cents:base,discount_cents:discount,subtotal_cents:base-discount,promotion:discount?coupon>group?'coupon':'set_price':null,free_over_cents:s.free_over_cents,settings_revision:s.revision};
}
