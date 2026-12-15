import {SEED_PRODUCTS} from './catalog.mjs';
const skus=new Set(SEED_PRODUCTS.filter(x=>x.kind==='single').map(x=>x.sku));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const str=(v,max)=>typeof v==='string'&&v.length<=max&&!/[\x00-\x1f\x7f]/.test(v);
export const inventoryMode=e=>['stock','preorder'].includes(e.ORDER_INVENTORY_MODE)?e.ORDER_INVENTORY_MODE:'off';
export const blankInventory=()=>[...skus].map(sku=>({sku,on_hand:0,reserved:0,available:0,preorder_demand:0}));
export async function inventoryData(db){
 const [totals,batches,adjustments]=await Promise.all([db.prepare('SELECT * FROM inventory_totals ORDER BY sku').bind().all(),db.prepare('SELECT * FROM print_batches ORDER BY created_at DESC LIMIT 200').bind().all(),db.prepare('SELECT * FROM inventory_adjustments ORDER BY created_at DESC LIMIT 200').bind().all()]);
 return {totals:totals.results,batches:batches.results,adjustments:adjustments.results};
}
export function validateBatch(v){if(!v||!skus.has(v.sku)||!int(v.planned,1,1000000)||!str(v.supplier,150)||!str(v.note,300))throw Error('invalid_batch');return {sku:v.sku,planned:v.planned,supplier:v.supplier.trim(),note:v.note.trim()}}
export function validateReceipt(v){if(!v||!str(v.id,80)||!v.id||!int(v.accepted,0,1000000)||!int(v.rejected,0,1000000)||!(v.cost_cents===null||int(v.cost_cents,0,100000000)))throw Error('invalid_receipt');return v}
export function validateAdjustment(v){if(!v||!skus.has(v.sku)||!int(v.delta,-1000000,1000000)||!v.delta||!str(v.reason,300)||!v.reason.trim())throw Error('invalid_adjustment');return v}
export async function createBatch(db,v){v=validateBatch(v);const id='PRINT-'+crypto.randomUUID();await db.prepare('INSERT INTO print_batches(id,sku,planned,supplier,note,created_at) VALUES (?,?,?,?,?,?)').bind(id,v.sku,v.planned,v.supplier,v.note,new Date().toISOString()).run();return id}
export async function receiveBatch(db,v){v=validateReceipt(v);const x=await db.prepare('UPDATE print_batches SET received_at=?,accepted=?,rejected=?,cost_cents=? WHERE id=? AND received_at IS NULL AND planned>=?').bind(new Date().toISOString(),v.accepted,v.rejected,v.cost_cents,v.id,v.accepted+v.rejected).run();if(x.meta.changes!==1)throw Error('batch_conflict')}
export async function adjustInventory(db,v){v=validateAdjustment(v);const id='ADJ-'+crypto.randomUUID();await db.prepare('INSERT INTO inventory_adjustments(id,sku,delta,reason,created_at) VALUES (?,?,?,?,?)').bind(id,v.sku,v.delta,v.reason.trim(),new Date().toISOString()).run();return id}
