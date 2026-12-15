// R14: tax-exclusive prices; explicitly approved Canadian tax policies only.
export const blankTax=()=>({revision:0,mode:'unconfigured',seller_name:'',seller_address:'',registration:'',pickup_province:'',verified_until:'',reference:'',rules:[]});
const provinces=['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT'];
const text=(x,max)=>typeof x==='string'&&x.length<=max&&!/[\x00-\x1f\x7f]/.test(x);
const cents=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
const day=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export function validateTax(v){
 if(!v||!Number.isSafeInteger(v.revision)||v.revision<0||!['unconfigured','not_registered','registered'].includes(v.mode)||!text(v.seller_name,160)||!text(v.seller_address,300)||!text(v.registration,30)||!['',...provinces].includes(v.pickup_province)||!text(v.reference,300)||!(v.verified_until===''||day(v.verified_until))||!Array.isArray(v.rules)||v.rules.length>13)throw Error('invalid_tax_policy');
 if(v.mode!=='unconfigured'&&(!v.seller_name.trim()||!v.seller_address.trim()||!v.reference.trim()||!v.verified_until||!v.pickup_province))throw Error('tax_policy_incomplete');
 if(v.mode==='registered'&&!/^\d{9}RT\d{4}$/.test(v.registration))throw Error('tax_registration_required');
 if(v.mode!=='registered'&&v.registration)throw Error('invalid_tax_policy');
 const seen=new Set(),rules=v.rules.map(r=>{
 if(!r||!provinces.includes(r.province)||seen.has(r.province)||r.approved!==true||!text(r.reference,300)||!r.reference.trim()||!Array.isArray(r.taxes)||r.taxes.length>2)throw Error('invalid_tax_rule');seen.add(r.province);
 const names=new Set();const taxes=r.taxes.map(t=>{if(!['GST','HST','PST','RST','QST'].includes(t.name)||names.has(t.name)||!Number.isSafeInteger(t.bps)||t.bps<0||t.bps>2500||typeof t.shipping_taxable!=='boolean'||!text(t.registration,40))throw Error('invalid_tax_rule');names.add(t.name);if(['PST','RST','QST'].includes(t.name)&&t.bps>0&&!t.registration.trim())throw Error('provincial_registration_required');return {name:t.name,bps:t.bps,shipping_taxable:t.shipping_taxable,registration:t.registration}});
 if(names.has('HST')&&names.has('GST'))throw Error('invalid_tax_rule');
 if(v.mode==='not_registered'&&taxes.some(t=>['GST','HST'].includes(t.name)))throw Error('invalid_tax_rule');
 if(v.mode==='registered'&&(!names.has('GST')&&!names.has('HST')))throw Error('invalid_tax_rule');
 return {province:r.province,approved:true,reference:r.reference,taxes};
 });
 return {...blankTax(),revision:v.revision,mode:v.mode,seller_name:v.seller_name.trim(),seller_address:v.seller_address.trim(),registration:v.registration,pickup_province:v.pickup_province,verified_until:v.verified_until,reference:v.reference,rules};
}
export async function readTax(db){const r=await db.prepare('SELECT revision,policy_json FROM tax_settings WHERE id=1').bind().first();return r?validateTax({...JSON.parse(r.policy_json),revision:r.revision}):blankTax()}
export async function saveTax(db,v){const p=validateTax(v),n={...p,revision:p.revision+1};const r=p.revision===0?await db.prepare('INSERT INTO tax_settings(id,revision,policy_json) VALUES (1,1,?) ON CONFLICT(id) DO NOTHING').bind(JSON.stringify(n)).run():await db.prepare('UPDATE tax_settings SET revision=revision+1,policy_json=? WHERE id=1 AND revision=?').bind(JSON.stringify(n),p.revision).run();if(r.meta.changes!==1)throw Error('revision_conflict');return n}
export function taxQuote(o,subtotal,shipping,p,now=Date.now()){
 if(!cents(subtotal)||!cents(shipping))throw Error('invalid_tax_amount');
 if(p.mode==='unconfigured'||!p.verified_until||now>=Date.parse(p.verified_until+'T00:00:00Z')+86400000)throw Error('tax_policy_unverified');
 const a=o.shipping_address?JSON.parse(o.shipping_address):null;
 const province=o.delivery==='pickup'?p.pickup_province:a?.country==='CA'?a.region.trim().toUpperCase():null;
 const rule=p.rules.find(r=>r.province===province);if(!rule)throw Error('tax_jurisdiction_unverified');
 const taxes=rule.taxes.map(t=>({name:t.name,bps:t.bps,base_cents:subtotal+(t.shipping_taxable?shipping:0),amount_cents:Math.floor(((subtotal+(t.shipping_taxable?shipping:0))*t.bps+5000)/10000),registration:['GST','HST'].includes(t.name)?p.registration:t.registration}));
 return {province,mode:p.mode,revision:p.revision,reference:rule.reference,seller_name:p.seller_name,seller_address:p.seller_address,taxes,total_cents:taxes.reduce((a,t)=>a+t.amount_cents,0),currency:'CAD'};
}
export function receipt(o){
 if(!['paid','fulfilled'].includes(o.state)||!o.paid_at||!o.tax_snapshot||!cents(o.total))throw Error('receipt_unavailable');
 const tax=JSON.parse(o.tax_snapshot);
 return {number:'RC-'+o.id,order_id:o.id,issued_at:o.paid_at,invoice_date:o.quoted_at,customer:o.name,seller:tax.seller_name,seller_address:tax.seller_address,province:tax.province,cart:o.cart_snapshot?JSON.parse(o.cart_snapshot):null,quantity:o.quantity,subtotal:o.subtotal,shipping:o.shipping,tax:o.tax,taxes:tax.taxes,total:o.total,payment_method:o.payment_method,currency:'CAD'};
}
export async function financeReport(db,from,to){
 if(!day(from)||!day(to)||from>to||Date.parse(to)-Date.parse(from)>366*86400000)throw Error('invalid_report_range');
 const start=from+'T00:00:00.000Z',end=new Date(Date.parse(to)+86400000).toISOString();
 const r=await db.prepare("SELECT COUNT(*) orders,COALESCE(SUM(total),0) collected,COALESCE(SUM(subtotal),0) merchandise,COALESCE(SUM(shipping),0) shipping_collected,COALESCE(SUM(tax),0) tax_collected,COALESCE(SUM(actual_fee_cents),0) fees_known,COUNT(actual_fee_cents) fees_count,COALESCE(SUM(CASE WHEN delivery='pickup' THEN 0 ELSE actual_shipping_cents END),0) shipping_cost_known,SUM(CASE WHEN delivery='pickup' OR actual_shipping_cents IS NOT NULL THEN 1 ELSE 0 END) shipping_count,COALESCE(SUM(cogs_cents),0) cogs_known,COUNT(cogs_cents) cogs_count FROM orders WHERE state IN ('paid','fulfilled') AND paid_at>=? AND paid_at<?").bind(start,end).first();
 const b=await db.prepare('SELECT COUNT(*) batches,COUNT(cost_cents) known_batches,COALESCE(SUM(cost_cents),0) known_print_cost FROM print_batches WHERE received_at>=? AND received_at<?').bind(start,end).first();
 const refunds=await db.prepare("SELECT COUNT(*) refund_count,COALESCE(SUM(merchandise_cents),0) merchandise_refunded,COALESCE(SUM(tax_cents),0) tax_refunded,COALESCE(SUM(shipping_cents),0) shipping_refunded FROM refund_records WHERE verified_at>=? AND verified_at<?").bind(start,end).first();
 const refundTotal=refunds.merchandise_refunded+refunds.tax_refunded+refunds.shipping_refunded;
 const affected=await db.prepare("SELECT COUNT(*) n FROM refund_records f JOIN orders o ON o.id=f.order_id WHERE o.paid_at>=? AND o.paid_at<?").bind(start,end).first();
 const complete=!refunds.refund_count&&!affected.n&&r.orders===r.fees_count&&r.orders===(r.shipping_count||0)&&r.orders===r.cogs_count;
 return {from,to,basis:'paid_at_UTC',currency:'CAD',...r,...b,...refunds,refund_total_cents:refundTotal,net_collected_cents:r.collected-refundTotal,net_tax_collected_cents:r.tax_collected-refunds.tax_refunded,contribution_cents:complete?r.merchandise+r.shipping_collected-r.fees_known-r.shipping_cost_known-r.cogs_known:null};
}
