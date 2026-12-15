// Transactional notifications only; never send lookup tokens, payment credentials or attachments.
export const categories=['unclassified','individual','group','church_order','organization'];
const emailOK=x=>typeof x==='string'&&x.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(x);
const text=(x,n)=>typeof x==='string'&&x.length<=n&&!/[\x00-\x1f\x7f]/.test(x);
export async function customers(db,q='',offset=0){
 if(!text(q,100)||!Number.isSafeInteger(offset)||offset<0||offset>100000)throw Error('invalid_search');
 const x=await db.prepare("SELECT o.email,COUNT(*) order_count,MAX(o.created_at) last_order, SUM(CASE WHEN o.state IN ('paid','fulfilled') THEN o.total ELSE 0 END) paid_cents,COALESCE(p.category,'unclassified') category,COALESCE(p.organization,'') organization,COALESCE(p.revision,0) revision FROM orders o LEFT JOIN customer_profiles p ON p.email=o.email WHERE instr(lower(o.email),lower(?))>0 OR instr(lower(COALESCE(p.organization,'')),lower(?))>0 GROUP BY o.email ORDER BY last_order DESC,o.email LIMIT 100 OFFSET ?").bind(q,q,offset).all();
 return x.results;
}
export async function saveCustomer(db,v){
 if(!v||!emailOK(v.email)||!categories.includes(v.category)||!text(v.organization,160)||!Number.isSafeInteger(v.revision)||v.revision<0)throw Error('invalid_customer');
 const email=v.email.trim().toLowerCase();
 if(!await db.prepare('SELECT id FROM orders WHERE email=? LIMIT 1').bind(email).first())throw Error('customer_not_found');
 const r=v.revision===0?await db.prepare('INSERT INTO customer_profiles(email,category,organization,revision,updated_at) VALUES(?,?,?,1,?) ON CONFLICT(email) DO NOTHING').bind(email,v.category,v.organization.trim(),new Date().toISOString()).run():await db.prepare('UPDATE customer_profiles SET category=?,organization=?,revision=revision+1,updated_at=? WHERE email=? AND revision=?').bind(v.category,v.organization.trim(),new Date().toISOString(),email,v.revision).run();
 if(r.meta.changes!==1)throw Error('revision_conflict');
 return {email,category:v.category,organization:v.organization.trim(),revision:v.revision+1};
}
export function mailReady(e){return e.ORDER_MAIL_ENABLED==='1'&&e.ORDER_MAIL_FREE_PLAN_VERIFIED==='1'&&e.ORDER_MAIL_DATA_APPROVED==='1'&&e.ORDER_MAIL_DOMAIN_VERIFIED==='1'&&emailOK(e.ORDER_MAIL_FROM)&&!!e.RESEND_API_KEY}
const titles={
 requested:['預購登記已收到','Order request received'],
 quoted:['訂單核價完成','Your quote is ready'],
 accepted:['訂單已確認，待付款','Order accepted — awaiting payment'],
 payment_reminder:['訂單付款提醒','Order payment reminder'],
 paid:['收款已核實','Payment verified'],
 receipt:['付款收據已備妥','Payment receipt available'],
 shipped:['訂單已寄出','Order dispatched'],
 fulfilled:['訂單已交付','Order fulfilled'],
 cancelled:['訂單已取消','Order cancelled']
};
export function eligible(n,o){
 if(!o||!titles[n.kind])return false;
 switch(n.kind){
 case 'requested':return o.state==='requested';
 case 'quoted':return o.state==='quoted';
 case 'accepted':case 'payment_reminder':return o.state==='accepted';
 case 'paid':return ['paid','fulfilled'].includes(o.state);
 case 'receipt':return ['paid','fulfilled'].includes(o.state)&&!!o.tax_snapshot&&!!o.paid_at;
 case 'shipped':return ['paid','fulfilled'].includes(o.state)&&!!o.shipped_at;
 case 'fulfilled':return o.state==='fulfilled';
 case 'cancelled':return o.state==='cancelled';
 }
}
export function notificationText(kind,o){
 if(!titles[kind])throw Error('invalid_notification');
 const en=o.locale==='en',title=titles[kind][en?1:0],url='https://holy-spirit-fm.pages.dev/'+(en?'en/':'')+'store/';
 return {subject:'Holy Spirit FM · '+title,text:en?title+'\nOrder: '+o.id+'\nVisit '+url+' and use your existing private access code to check details. Never send your code by email. This message does not request payment or contain banking instructions.':'聖靈FM網上商店\n'+title+'\n訂單：'+o.id+'\n請前往 '+url+' 並使用原有私人查詢碼查看詳情。請勿透過郵件傳送查詢碼。本郵件不提供收款帳戶或要求轉帳。'};
}
export async function notificationList(db){const x=await db.prepare('SELECT n.*,o.email,o.locale,o.state order_state FROM notification_outbox n JOIN orders o ON o.id=n.order_id ORDER BY n.created_at DESC,n.id LIMIT 200').bind().all();return x.results}
export async function queueReminder(db,id){
 if(!text(id,60)||!id)throw Error('invalid_order');
 const r=await db.prepare("INSERT OR IGNORE INTO notification_outbox(id,order_id,kind,created_at) SELECT id||':payment_reminder',id,'payment_reminder',? FROM orders WHERE id=? AND state='accepted' AND accepted_at IS NOT NULL AND accepted_at<=?").bind(new Date().toISOString(),id,new Date(Date.now()-86400000).toISOString()).run();
 if(r.meta.changes!==1)throw Error('reminder_unavailable');
}
export async function sendNotification(db,e,id,fetcher=fetch){
 if(!mailReady(e))throw Error('mail_not_configured');
 if(!text(id,100)||!id)throw Error('invalid_notification');
 const n=await db.prepare('SELECT * FROM notification_outbox WHERE id=?').bind(id).first();
 if(!n||n.state!=='queued')throw Error('notification_conflict');
 const o=await db.prepare('SELECT * FROM orders WHERE id=?').bind(n.order_id).first();
 if(!eligible(n,o)||!emailOK(o.email)){
  await db.prepare("UPDATE notification_outbox SET state='suppressed',finished_at=? WHERE id=? AND state='queued'").bind(new Date().toISOString(),id).run();return {state:'suppressed'};
 }
 // Conservative local budget: count attempted sends, even uncertain ones. No automatic retry.
 const now=new Date().toISOString(),day=now.slice(0,10),month=now.slice(0,7);
 const locked=await db.prepare("UPDATE notification_outbox SET state='sending',attempted_at=? WHERE id=? AND state='queued' AND (SELECT COUNT(*) FROM notification_outbox WHERE substr(attempted_at,1,10)=?)<90 AND (SELECT COUNT(*) FROM notification_outbox WHERE substr(attempted_at,1,7)=?)<2700").bind(now,id,day,month).run();
 if(locked.meta.changes!==1)throw Error('notification_budget_or_conflict');
 let providerId=null;
 try{
  const m=notificationText(n.kind,o);
  const res=await fetcher('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),headers:{Authorization:'Bearer '+e.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'hsfm/'+id},body:JSON.stringify({from:e.ORDER_MAIL_FROM,to:[o.email],subject:m.subject,text:m.text})});
  if(res.ok){const data=await res.json();if(text(data.id,150)&&data.id)providerId=data.id}
 }catch{}
 const state=providerId?'accepted_by_provider':'uncertain';
 await db.prepare("UPDATE notification_outbox SET state=?,provider_id=?,finished_at=? WHERE id=? AND state='sending'").bind(state,providerId,new Date().toISOString(),id).run();
 return {state};
}
