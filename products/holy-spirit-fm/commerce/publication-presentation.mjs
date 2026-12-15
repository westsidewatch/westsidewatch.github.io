// Publication presentation only; no original art, shares, routes, or transaction code changed.
import fs from 'node:fs';import path from 'node:path';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const status=en=>en?'Viewing only · Free sharing':'僅供觀賞・免費分享';
const motto=en=>en?'Let blessings become gifts, and gifts carry the Gospel.':'讓祝福成為禮物，讓禮物成為福音。';
const oldNoticeEn='Free sharing of published digital works and links only. Printed bookmarks are not offered free of charge. No orders or payments are accepted.';
const oldNoticeZh='已公開的數位作品及分享連結可免費分享，並非免費贈送實體書籤。目前不接受訂單或付款。';
const css='<style id="hs-publication-hero-layout">.hs-publication-hero .hs-christmas-copy{min-width:0}.hs-publication-hero .hs-christmas-art{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;min-width:0;align-items:center}.hs-publication-hero .hs-christmas-art figure{width:min(100%,170px);max-width:170px;margin:0 auto}.hs-publication-hero .hs-christmas-art figure img{display:block;width:100%;height:auto;aspect-ratio:1/3;object-fit:contain;max-width:100%;box-sizing:border-box}.hs-publication-hero .hs-christmas-cta{max-width:100%;box-sizing:border-box;white-space:normal}.hs-publication-hero .hs-christmas-copy .hs-publication-status{margin:1rem auto;color:#f1efe7;border-color:#d7b778;font-size:clamp(13px,1.6vw,18px)}@media(max-width:650px){.hs-publication-hero .hs-christmas-art figure{width:min(100%,132px);max-width:132px}}</style>';
export function polish(root){
 const modified=[];
 for(const dir of ['', 'en/']){
  const en=dir==='en/',names=[dir+'index.html',...['store','preorder','admin'].map(r=>dir+r+'/index.html'),...fs.readdirSync(path.join(root,dir,'festive'),{withFileTypes:true}).filter(x=>x.isDirectory()&&/^bp-[12]-\d{2}$/.test(x.name)).map(x=>dir+'festive/'+x.name+'/index.html')];
  for(const n of names){
   const file=path.join(root,n),before=fs.readFileSync(file,'utf8');let h=before;
   if(n===dir+'index.html'){
    const re=/<aside\b[^>]*\bclass="hs-christmas-hero hs-publication-hero"[^>]*>[\s\S]*?<\/aside>/;
    if(!re.test(h))throw Error('publication banner missing '+n);
    h=h.replace(re,old=>{
     const star=old.match(/<svg\b[^>]*viewBox="0 0 100 100"[^>]*>[\s\S]*?<\/svg>/)?.[0],seed=old.match(/<svg\b[^>]*class="hs-promo-seed"[^>]*>[\s\S]*?<\/svg>/)?.[0],img=old.match(/<img\b[^>]*>/i)?.[0];
     if(!star||!seed||!img)throw Error('original banner artwork or ornaments missing');
     return '<aside class="hs-christmas-hero hs-publication-hero" aria-label="'+esc(status(en))+'"><div class="hs-christmas-copy"><p class="hs-christmas-kicker" lang="en">Holy Spirit FM · BANLAN</p><div class="hs-christmas-star" aria-hidden="true">'+star+'</div><h2>'+(en?'BANLAN':'斒斕')+'</h2><p class="hs-christmas-subtitle">'+(en?'Festive Edition · Volume I':'節慶星光特別版・第一冊')+'</p><p class="hs-christmas-motto">'+esc(motto(en))+'</p><p class="hs-publication-status" data-publication-status="view-share">'+esc(status(en))+'</p><a class="hs-christmas-cta hs-store-banner-cta" href="/'+dir+'store/">'+(en?'Explore the collection':'欣賞作品')+' '+seed+'</a></div><div class="hs-christmas-art"><figure>'+img+'<figcaption>'+(en?'Emmanuel':'以馬內利')+'</figcaption></figure></div></aside>';
    });
    h=h.replace('</head>',css+'</head>');
   }
   h=h.replaceAll('Opening in preparation. '+oldNoticeEn+' No personal information is collected.',status(true))
     .replaceAll('商店開業籌備中。'+oldNoticeZh+' 不收集個人資料。',status(false))
     .replaceAll(oldNoticeEn,motto(true)).replaceAll(oldNoticeZh,motto(false))
     .replaceAll('The production operations environment has not been provisioned or authorized. No credentials are accepted.','Administration is not open yet.')
     .replaceAll('正式營運環境尚未完成配置及批准，本站不接收管理憑證。','營運管理尚未開放。')
     .replaceAll('目前只供欣賞及免費分享，尚未接受訂單。','歡迎欣賞與分享。')
     .replaceAll('Viewing and free sharing only; orders are not available.','Enjoy and share the works.')
     .replaceAll('網上商店・開業籌備中','作品欣賞・免費分享')
     .replaceAll('Online Store · opening in preparation','Explore the collection')
     .replaceAll('聖靈FM網上商店・開業籌備中','聖靈FM・作品欣賞')
     .replaceAll('Holy Spirit FM Online Store · Opening in preparation','Holy Spirit FM · Explore the collection');
   if(h!==before){fs.writeFileSync(file,h);modified.push(n)}
  }
 }
 return modified.sort();
}
