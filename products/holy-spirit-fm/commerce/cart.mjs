// R11: prices and product names are resolved on the server, never trusted from a cart.
export const MAX_PIECES=100000;
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function resolveCart(cart,products,{preview=false,multiPreview=false}={}){
 if(!Array.isArray(cart)||cart.length<1||cart.length>50)throw Error('invalid_cart');
 multiPreview=preview===true&&multiPreview===true;
 const bySku=new Map(products.map(p=>[p.sku,p])),demand=new Map(),lines=[];let piece_count=0,subtotal=0,known=true;
 const item=(sku,kind)=>{const p=bySku.get(sku);if(!p||p.kind!==kind||p.status==='archived'||(p.planning_only&&!multiPreview)||(!preview&&(p.status!=='listed'||!integer(p.price_cents,1,100000000))))throw Error('product_unavailable');return p};
 const add=(sku,n)=>{demand.set(sku,(demand.get(sku)||0)+n);piece_count+=n;if(piece_count>MAX_PIECES)throw Error('cart_too_large')};
 const detail=(p,q)=>({sku:p.sku,title_zh:p.title_zh,title_en:p.title_en,quantity:q});
 for(const line of cart){
  if(!line||!integer(line.quantity,1,10000))throw Error('invalid_cart_quantity');
  const q=line.quantity;let unit=null,entry;
  if(line.kind==='single'){
   const p=item(line.sku,'single');add(p.sku,q);unit=p.price_cents;entry={kind:'single',...detail(p,q)};
  }else if(line.kind==='set'){
   const p=item(line.sku,'set');if(!Array.isArray(p.components)||p.components.reduce((a,c)=>a+c.quantity,0)!==(multiPreview&&p.sku==='BP-GIFT-SET20'?20:10)||new Set(p.components.map(c=>c.sku)).size!==p.components.length)throw Error('invalid_set');
   const parts=p.components.map(c=>{const child=bySku.get(c.sku);if(!child||child.kind!=='single'||child.status==='archived'||(child.planning_only&&!multiPreview)||!integer(c.quantity,1,10))throw Error('invalid_set');add(child.sku,c.quantity*q);return detail(child,c.quantity)});
   unit=p.price_cents;entry={kind:'set',...detail(p,q),components:parts};
  }else if(line.kind==='custom'){
   if(!Array.isArray(line.components)||line.components.length<1||line.components.length>10||new Set(line.components.map(c=>c?.sku)).size!==line.components.length||line.components.some(c=>!c||!integer(c.quantity,1,10))||line.components.reduce((a,c)=>a+c.quantity,0)!==10)throw Error('custom_requires_ten');
   let sum=0,priced=true,volume=null;const parts=line.components.map(c=>{const p=item(c.sku,'single');if(!multiPreview&&volume&&volume!==p.volume_id)throw Error('custom_volume_mismatch');volume=p.volume_id;add(p.sku,c.quantity*q);if(p.price_cents==null)priced=false;else sum+=p.price_cents*c.quantity;return detail(p,c.quantity)});
   unit=priced?sum:null;entry={kind:'custom',sku:null,title_zh:'自選十枚組套',title_en:'Build your own set of ten',quantity:q,components:parts};
  }else throw Error('invalid_cart_kind');
  if(unit===null){known=false}else{if(!integer(unit,1,100000000))throw Error('invalid_cart_price');subtotal+=unit*q;if(!integer(subtotal,0,100000000))throw Error('cart_too_large')}
  lines.push({...entry,unit_price_cents:unit,line_total_cents:unit===null?null:unit*q});
 }
 return {lines,piece_count,subtotal_cents:known?subtotal:null,components:[...demand].map(([sku,quantity])=>({sku,quantity}))};
}
// The legacy shipping profile is measured per complete set. Mixed carts must use separately verified per-piece profiles.
export function packingOrder(order,settings){
 if(!order.cart_snapshot)return {quantity:order.quantity,settings};
 const cart=JSON.parse(order.cart_snapshot);
 // Existing physically verified profiles cover only Volume I. Never extrapolate to new products.
 if(cart.components?.some(x=>!/^BP-1-(?:0[1-9]|10)$/.test(x.sku)))return {quantity:cart.piece_count,settings:{...settings,enabled:false,unit_weight_g:null,profiles:[]}};
 if(cart.lines.every(x=>x.kind==='set'&&x.sku==='BP-1-SET10'))return {quantity:cart.piece_count/10,settings};
 return {quantity:cart.piece_count,settings:{...settings,...(settings.mixed_cart||{}),enabled:settings.enabled===true&&settings.mixed_cart?.enabled===true,unit_weight_g:settings.mixed_cart?.unit_weight_g??null,profiles:settings.mixed_cart?.profiles??[]}};
}
