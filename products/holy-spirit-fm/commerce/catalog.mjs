// R10 — published artwork identities are distinct from commercial SKUs.
export const SERIES=[{id:'banlan-festive',zh:'斒斕・節慶星光特別版',en:'BANLAN Festive Edition'}];
export const VOLUMES=[{id:'banlan-festive-v01',series_id:'banlan-festive',zh:'喜慶節日',en:'Festive Celebrations',number:1}];
const works=[
['01','以馬內利','God With Us'],['08','重生得救','Born of the Spirit'],['02','五福臨門','Grace Abounds'],['03','繁榮昌盛','Flourishing Grace'],['09','福杯滿溢','Overflowing Cup'],['07','凱旋而歸','Risen in Victory'],['06','好事將近','The Promise Nears'],['04','佳偶天成','Joined by God'],['05','百年好合','Covenant Love'],['10','奇妙','Wonderful Counsellor']];
export const SEED_PRODUCTS=works.map(([id,zh,en],i)=>({sku:'BP-1-'+id,kind:'single',volume_id:'banlan-festive-v01',work_id:'bp-1-'+id,title_zh:zh,title_en:en,sort_order:i+1,status:'draft',price_cents:null,weight_g:null,width_mm:50,length_mm:150,thickness_mm:null,components:[],revision:0}));
SEED_PRODUCTS.push({sku:'BP-1-SET10',kind:'set',volume_id:'banlan-festive-v01',work_id:null,title_zh:'斒斕第一冊・完整十枚套裝',title_en:'BANLAN Volume I · Complete set of ten',sort_order:0,status:'draft',price_cents:null,weight_g:null,width_mm:null,length_mm:null,thickness_mm:null,components:works.map(([id])=>({sku:'BP-1-'+id,quantity:1})),revision:0});
const text=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.trim().length<=max&&!/[\x00-\x1f\x7f]/.test(s);
const optional=(x,max)=>x===null||Number.isFinite(x)&&x>0&&x<=max;
export function productPatch(v){
 if(!v||!text(v.sku,40)||!Number.isSafeInteger(v.revision)||v.revision<0||!text(v.title_zh,100)||!text(v.title_en,120)||!Number.isSafeInteger(v.sort_order)||v.sort_order<0||v.sort_order>100000||!['draft','listed','archived'].includes(v.status)||!(v.price_cents===null||Number.isSafeInteger(v.price_cents)&&v.price_cents>0&&v.price_cents<=100000000)||!optional(v.weight_g,100000)||!optional(v.width_mm,2000)||!optional(v.length_mm,2000)||!optional(v.thickness_mm,2000))throw Error('invalid_product');
 if(v.status==='listed'&&v.price_cents===null)throw Error('listed_product_requires_price');
 return {sku:v.sku,revision:v.revision,title_zh:v.title_zh.trim(),title_en:v.title_en.trim(),sort_order:v.sort_order,status:v.status,price_cents:v.price_cents,weight_g:v.weight_g,width_mm:v.width_mm,length_mm:v.length_mm,thickness_mm:v.thickness_mm};
}
export function catalogRows(rows=[]){
 const map=new Map(rows.map(r=>[r.sku,r]));
 return SEED_PRODUCTS.map(p=>{const saved=map.get(p.sku);if(!saved)return {...p};return {...p,title_zh:saved.title_zh,title_en:saved.title_en,sort_order:saved.sort_order,status:saved.status,price_cents:saved.price_cents,weight_g:saved.weight_g,width_mm:saved.width_mm,length_mm:saved.length_mm,thickness_mm:saved.thickness_mm,revision:saved.revision}}).sort((a,b)=>a.sort_order-b.sort_order||a.sku.localeCompare(b.sku));
}
export async function readCatalog(db){const x=await db.prepare('SELECT * FROM catalog_overrides').bind().all();return catalogRows(x.results)}
export async function saveProduct(db,patch){
 const p=productPatch(patch);if(!SEED_PRODUCTS.some(x=>x.sku===p.sku))throw Error('unknown_sku');
 const fields=[p.title_zh,p.title_en,p.sort_order,p.status,p.price_cents,p.weight_g,p.width_mm,p.length_mm,p.thickness_mm];
 let x;
 if(p.revision===0)x=await db.prepare('INSERT INTO catalog_overrides(sku,title_zh,title_en,sort_order,status,price_cents,weight_g,width_mm,length_mm,thickness_mm,revision,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,1,?) ON CONFLICT(sku) DO NOTHING').bind(p.sku,...fields,new Date().toISOString()).run();
 else x=await db.prepare('UPDATE catalog_overrides SET title_zh=?,title_en=?,sort_order=?,status=?,price_cents=?,weight_g=?,width_mm=?,length_mm=?,thickness_mm=?,revision=revision+1,updated_at=? WHERE sku=? AND revision=?').bind(...fields,new Date().toISOString(),p.sku,p.revision).run();
 if(x.meta.changes!==1)throw Error('revision_conflict');
 return (await readCatalog(db)).find(x=>x.sku===p.sku);
}
