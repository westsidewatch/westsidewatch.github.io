import {PUBLICATION_ITEMS} from './publishing.mjs';
import {SEED_PRODUCTS} from './catalog.mjs';
const skus=new Set(SEED_PRODUCTS.filter(x=>x.kind==='single').map(x=>x.sku));
const candidates=PUBLICATION_ITEMS.filter(x=>x.kind==='bookmark'&&x.volume_id==='banlan-festive-v02');
const candidateIds=new Set(candidates.map(x=>x.id));
const physical=sku=>skus.has(sku)||candidateIds.has(sku);
export async function registerPhysical(db,v){if(!v||!candidateIds.has(v.sku)||v.confirm!==true)throw Error('invalid_physical_registration');const x=candidates.find(x=>x.id===v.sku);await db.prepare('INSERT INTO inventory_skus(sku,volume_id,registered_at) VALUES (?,?,?) ON CONFLICT(sku) DO NOTHING').bind(x.id,x.volume_id,new Date().toISOString()).run();return x.id}
async function registered(db,sku){if(!await db.prepare('SELECT sku FROM inventory_skus WHERE sku=?').bind(sku).first())throw Error('unknown_inventory_sku')}
export function bundleCapacity(items,totals){const m=new Map(totals.map(x=>[x.sku,x.available]));return items.filter(x=>x.kind==='bundle').map(x=>({id:x.id,registered:x.components.every(z=>m.has(z.sku)),capacity:x.components.every(z=>m.has(z.sku))?Math.max(0,Math.min(...x.components.map(z=>Math.floor(m.get(z.sku)/z.quantity)))):null}))}
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const str=(v,max)=>typeof v==='string'&&v.length<=max&&!/[\x00-\x1f\x7f]/.test(v);
export const inventoryMode=e=>['stock','preorder'].includes(e.ORDER_INVENTORY_MODE)?e.ORDER_INVENTORY_MODE:'off';
export const blankInventory=()=>[...skus].map(sku=>({sku,on_hand:0,reserved:0,available:0,preorder_demand:0}));
export async function inventoryData(db){
 const [totals,batches,adjustments]=await Promise.all([db.prepare('SELECT * FROM inventory_totals ORDER BY sku').bind().all(),db.prepare('SELECT * FROM print_batches ORDER BY created_at DESC LIMIT 200').bind().all(),db.prepare('SELECT * FROM inventory_adjustments ORDER BY created_at DESC LIMIT 200').bind().all()]);
 return {totals:totals.results,batches:batches.results,adjustments:adjustments.results,bundles:bundleCapacity(PUBLICATION_ITEMS,totals.results),unregistered:candidates.filter(x=>!totals.results.some(y=>y.sku===x.id)).map(x=>({sku:x.id,title_zh:x.title_zh,title_en:x.title_en}))};
}
export function validateBatch(v){if(!v||!physical(v.sku)||!int(v.planned,1,1000000)||!str(v.supplier,150)||!str(v.note,300))throw Error('invalid_batch');const edition=v.edition_ref??'legacy-unrecorded';if(!str(edition,120)||!edition.trim()||candidateIds.has(v.sku)&&edition.trim()==='legacy-unrecorded')throw Error('edition_reference_required');return {sku:v.sku,planned:v.planned,supplier:v.supplier.trim(),note:v.note.trim(),edition_ref:edition.trim()}}
export function validateReceipt(v){if(!v||!str(v.id,80)||!v.id||!int(v.accepted,0,1000000)||!int(v.rejected,0,1000000)||!(v.cost_cents===null||int(v.cost_cents,0,100000000)))throw Error('invalid_receipt');return v}
export function validateAdjustment(v){if(!v||!physical(v.sku)||!int(v.delta,-1000000,1000000)||!v.delta||!str(v.reason,300)||!v.reason.trim())throw Error('invalid_adjustment');return v}
export async function createBatch(db,v){v=validateBatch(v);await registered(db,v.sku);const id='PRINT-'+crypto.randomUUID();await db.prepare('INSERT INTO print_batches(id,sku,planned,supplier,note,created_at,edition_ref) VALUES (?,?,?,?,?,?,?)').bind(id,v.sku,v.planned,v.supplier,v.note,new Date().toISOString(),v.edition_ref).run();return id}
export async function receiveBatch(db,v){v=validateReceipt(v);const x=await db.prepare('UPDATE print_batches SET received_at=?,accepted=?,rejected=?,cost_cents=? WHERE id=? AND received_at IS NULL AND planned>=?').bind(new Date().toISOString(),v.accepted,v.rejected,v.cost_cents,v.id,v.accepted+v.rejected).run();if(x.meta.changes!==1)throw Error('batch_conflict')}
export async function adjustInventory(db,v){v=validateAdjustment(v);await registered(db,v.sku);const id='ADJ-'+crypto.randomUUID();await db.prepare('INSERT INTO inventory_adjustments(id,sku,delta,reason,created_at) VALUES (?,?,?,?,?)').bind(id,v.sku,v.delta,v.reason.trim(),new Date().toISOString()).run();return id}
