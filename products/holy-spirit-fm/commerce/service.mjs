// R17: immutable verified refund records, not payment initiation.
const kinds=['cancel','refund','return','exchange'];
const text=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n&&!/[\x00-\x1f\x7f]/.test(x);
const amount=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
export async function cases(db,orderId=null){
 const q=orderId?'SELECT * FROM service_cases WHERE order_id=? ORDER BY created_at DESC':'SELECT * FROM service_cases ORDER BY created_at DESC LIMIT 200';
 const rows=(await db.prepare(q).bind(...(orderId?[orderId]:[])).all()).results;
 // Avoid exposing transaction references or internal notes in customer view.
 return rows.map(c=>({id:c.id,order_id:c.order_id,kind:c.kind,state:c.state,reason:c.reason,created_at:c.created_at,resolved_at:c.resolved_at,resolution:c.resolution}));
}
export async function details(db,id){
 const [r,t]=await Promise.all([db.prepare('SELECT * FROM refund_records WHERE order_id=? ORDER BY verified_at').bind(id).all(),db.prepare('SELECT * FROM return_receipts WHERE order_id=? ORDER BY received_at').bind(id).all()]);
 return {refunds:r.results.map(x=>({id:x.id,case_id:x.case_id,merchandise_cents:x.merchandise_cents,tax_cents:x.tax_cents,shipping_cents:x.shipping_cents,verified_at:x.verified_at})),returns:t.results.map(x=>({id:x.id,case_id:x.case_id,components:JSON.parse(x.components),received_at:x.received_at}))};
}
export async function newCase(db,o,v){
 if(!v||!kinds.includes(v.kind)||!text(v.reason,500))throw Error('invalid_case');
 if(o.state==='cancelled'||(v.kind==='cancel'&&(o.shipped_at||o.state==='fulfilled'))||(['refund','return','exchange'].includes(v.kind)&&!['paid','fulfilled'].includes(o.state))||(['return','exchange'].includes(v.kind)&&o.inventory_state!=='consumed'&&o.state!=='fulfilled'&&!o.shipped_at))throw Error('service_state');
 const id='CASE-'+crypto.randomUUID();
 const r=await db.prepare("INSERT INTO service_cases(id,order_id,kind,reason,created_at) SELECT ?,id,?,?,? FROM orders WHERE id=? AND state=? AND shipped_at IS ? AND NOT EXISTS(SELECT 1 FROM service_cases WHERE order_id=? AND state IN ('open','approved'))").bind(id,v.kind,v.reason.trim(),new Date().toISOString(),o.id,o.state,o.shipped_at??null,o.id).run();
 if(r.meta.changes!==1)throw Error('service_conflict');return id;
}
export async function updateCase(db,v){
 if(!v||!text(v.id,80)||!['approved','rejected','closed'].includes(v.state)||!text(v.resolution,500))throw Error('invalid_case');
 const r=await db.prepare("UPDATE service_cases SET state=?,resolution=?,resolved_at=? WHERE id=? AND ((state='open' AND ? IN ('approved','rejected')) OR (state='approved' AND ?='closed'))").bind(v.state,v.resolution.trim(),v.state==='approved'?null:new Date().toISOString(),v.id,v.state,v.state).run();if(r.meta.changes!==1)throw Error('service_conflict')
}
export async function recordRefund(db,v){
 if(!v||!text(v.id,80)||!text(v.reference,160)||v.verified!==true||![v.merchandise_cents,v.tax_cents,v.shipping_cents].every(amount)||v.merchandise_cents+v.tax_cents+v.shipping_cents<1)throw Error('invalid_refund');
 const c=await db.prepare('SELECT * FROM service_cases WHERE id=?').bind(v.id).first();if(!c)throw Error('service_conflict');
 const id='REF-'+crypto.randomUUID();
 const r=await db.prepare("INSERT INTO refund_records(id,case_id,order_id,merchandise_cents,tax_cents,shipping_cents,reference,verified_at) SELECT ?,id,order_id,?,?,?,?,? FROM service_cases WHERE id=? AND state='approved' AND NOT EXISTS(SELECT 1 FROM refund_records WHERE case_id=?)").bind(id,v.merchandise_cents,v.tax_cents,v.shipping_cents,v.reference.trim(),new Date().toISOString(),v.id,v.id).run();if(r.meta.changes!==1)throw Error('service_conflict');return id;
}
export async function receiveReturn(db,v){
 if(!v||!text(v.id,80)||!text(v.reference,160)||v.verified!==true||!Array.isArray(v.components)||!v.components.length||v.components.length>10||new Set(v.components.map(x=>x?.sku)).size!==v.components.length||v.components.some(x=>!x||!/^BP-1-(0[1-9]|10)$/.test(x.sku)||!amount(x.received)||x.received===0||!amount(x.restock)||x.restock>x.received))throw Error('invalid_return');
 const id='RET-'+crypto.randomUUID(),components=v.components.map(x=>({sku:x.sku,received:x.received,restock:x.restock}));
 const r=await db.prepare("INSERT INTO return_receipts(id,case_id,order_id,components,reference,received_at) SELECT ?,id,order_id,?,?,? FROM service_cases WHERE id=? AND state='approved' AND NOT EXISTS(SELECT 1 FROM return_receipts WHERE case_id=?)").bind(id,JSON.stringify(components),v.reference.trim(),new Date().toISOString(),v.id,v.id).run();if(r.meta.changes!==1)throw Error('service_conflict');return id;
}
