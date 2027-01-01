'use strict';
// R26 approved three chapters. Only lettered 360×1080 exhibition derivatives enter this public tree.
module.exports=({fs,path,root,src,out,read,langPath,e,writePage,directData,directMark,appendShareAssets})=>{
 const assert=require('node:assert/strict'),crypto=require('node:crypto');
 const dir=path.join(src,'bible-windows'),data=JSON.parse(read(path.join(dir,'reading.json')));
 const {section:s,chapters,entries}=data;const base='/editorial/bible-windows/',asset='/images/bible-windows/';
 const map=new Map(entries.map(x=>[x.id,x])),order=chapters.flatMap(g=>g.leaves),isEn=l=>l==='en';
 assert.deepEqual(order,['W01','W04','W09','W02','W05','W07','W03','W06','W08']);
 assert.equal(map.size,9);
 const route=x=>base+'leaf-'+x.id.slice(1)+'/',pic=x=>asset+x.id.toLowerCase()+'.webp',id=x=>'window-'+x.id.slice(1);
 const local=(l,z,n)=>isEn(l)?n:z;
 const sectionTitle=l=>local(l,s.zh,s.en),edition={zh:s.zh,en:s.en};
 for(const name of [...order.map(x=>x.toLowerCase()+'.webp'),'collection.webp']){
  const b=fs.readFileSync(path.join(dir,'web',name));
  assert.equal(crypto.createHash('sha256').update(b).digest('hex'),data.display_sha256[name],name);
  out(asset.slice(1)+name,b);
 }
 const style=`<style id="windows-r26-style">
 .bw{color:#383e33;background-color:#e5e5d8;background-image:linear-gradient(112deg,#e2e6d8,#ede2d1 52%,#e8dbd6);padding:clamp(18px,4vw,56px);text-align:center;line-height:1.75;box-sizing:border-box}
 .bw *{box-sizing:border-box}.bw a{color:inherit;text-decoration:none}.bw a:focus-visible{outline:2px solid #903d32;outline-offset:4px}.bw img{display:block;width:100%;height:auto!important;max-height:none!important;aspect-ratio:1/3;object-fit:contain!important}
 .bw h1,.bw h2,.bw h3{font-weight:400;line-height:1.35;margin:.5em 0}.bw h1{font-size:clamp(2.3rem,5vw,4rem);letter-spacing:.12em}.bw h2{font-size:clamp(1.45rem,3vw,2.2rem)}.bw-kicker{font-family:Cinzel,serif;font-size:.8rem;letter-spacing:.14em;color:#903d32}.bw-sub{margin:0 auto 1.4rem;color:#75473b}.bw-ref{color:#715d48;font-size:.8rem}.bw-intro,.bw-reading,.bw-verse,.bw-prayer{max-width:46rem;margin:1.6rem auto;text-align:left}.bw-intro h2,.bw-reading h2,.bw-prayer h2{text-align:center}.bw-intro p,.bw-reading p,.bw-prayer p{margin:.8em 0}.bw-verse blockquote,.bw-poem{max-width:46rem;margin:1rem auto;padding:1rem;border-block:1px solid #ab998088;color:#453d31}.bw-poem cite{display:block;font-style:normal;font-size:.85rem;color:#795b44}.bw-poem a{text-decoration:underline}.bw-chapters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(8px,1.3vw,20px);max-width:1320px;margin:1.8rem auto}.bw-chapter{background:var(--bw-surface);padding:clamp(8px,1.25vw,20px);min-width:0;border-block-start:1px solid #b6a17c}.bw-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,.9vw,12px);align-items:start}.bw-tiles figure{margin:0;min-width:0}.bw-tiles figcaption{margin-top:.6em;font-size:clamp(.85rem,1vw,1rem);overflow-wrap:anywhere}.bw-tiles figcaption small{display:block;color:#745b48;font-size:.78em}.bw-heading{display:block}.bw-individual{max-width:980px;margin:auto;display:grid;grid-template-columns:minmax(180px,300px) minmax(0,1fr);gap:clamp(20px,4vw,54px);align-items:start}.bw-individual figure{margin:0 auto;width:100%;max-width:360px}.bw-individual .bw-reading{margin:0}.bw-individual .bw-verse{margin:1em 0}.bw-leaf-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:.7em 1.2em;max-width:900px;margin:2rem auto}.bw-leaf-nav a,.bw-cta{color:#903d32;border-bottom:1px solid #a48c72}.bw-leaf-nav a[aria-current=page]{font-weight:700}.bw-cta{display:inline-block;padding:.3em;margin:1rem auto}.bw-poem p{margin:.6em auto}.bw-prayer{border-top:1px solid #a48c72;padding-top:1.2rem}.bw .cross-share-button{color:#903d32!important}.bw-index{margin:1.5rem auto}.bw-index .bw-chapters{max-width:950px}
 @media(max-width:1100px){.bw-chapters{grid-template-columns:minmax(0,1fr);max-width:680px}.bw-chapter{padding:16px}.bw-tiles{gap:10px}.bw-tiles img{max-width:180px;margin:auto}}
 @media(max-width:680px){.bw{padding:18px 12px}.bw-chapter{padding:10px}.bw-tiles{gap:6px}.bw-tiles figcaption{font-size:.78rem;line-height:1.45}.bw-tiles figcaption small{font-size:.68rem}.bw-individual{grid-template-columns:minmax(0,1fr);gap:1rem}.bw-individual figure{width:min(75%,280px)}.bw-reading,.bw-intro,.bw-prayer{padding:0 8px}.bw-kicker{font-size:.72rem}.bw-sub{font-size:.95rem}.bw-ref{font-size:.72rem}}
 </style>`;
 const bilingual=(l,z,n)=>isEn(l)?`<p lang="en">${e(n)}</p><p lang="zh-Hant">${e(z)}</p>`:`<p lang="zh-Hant">${e(z)}</p><p lang="en">${e(n)}</p>`;
 const verses=(l,z,n,zr,nr)=>{const a=`<blockquote lang="zh-Hant">${e(z)}<br><small>${e(zr)}・和合本</small></blockquote>`,b=`<blockquote lang="en">${e(n)}<br><small>${e(nr)} · KJV</small></blockquote>`;return '<div class="bw-verse">'+(isEn(l)?b+a:a+b)+'</div>'};
 const prayer=(l,z,n)=>`<section class="bw-prayer"><h2>${local(l,'一起禱告','Pray Together')}</h2>${bilingual(l,z,n)}</section>`;
 const chapterGrid=l=>`<div class="bw-chapters">${chapters.map(g=>`<section id="window-chapter-${g.id}" class="bw-chapter" data-window-chapter="${g.id}" style="--bw-surface:${g.color}"><h3>${local(l,g.zh,g.en)} <span lang="${isEn(l)?'zh-Hant':'en'}">${local(l,g.en,g.zh)}</span></h3><div class="bw-tiles">${g.leaves.map(i=>{const x=map.get(i);return `<figure data-window-leaf="${x.id}"><a href="${langPath(l,route(x))}"><img src="${pic(x)}" width="360" height="1080" loading="lazy" alt="${e(local(l,x.zh,x.en))}"><figcaption>${e(local(l,x.zh,x.en))}<small>${e(local(l,x.refZh,x.refEn))}</small></figcaption></a>${directMark(id(x))}</figure>`}).join('')}</div></section>`).join('')}</div>`;
 const nav=(l,active)=>`<nav class="bw-leaf-nav" aria-label="${local(l,'九窗','Nine windows')}">${order.map(i=>{const x=map.get(i);return `<a href="${langPath(l,route(x))}"${i===active?' aria-current="page"':''}>${e(local(l,x.zh,x.en))}</a>`}).join('')}</nav>`;
 // Share the biblical window story, not just the verse and prayer. Reuse the
 // reviewed reading verbatim and finish with the same personal prayer.
 const storyRef=(x,l)=>local(l,...x.story.split(' / ')).replace(/(?:；|; )[^；;]*(?:（書法來源）|（書法題意互讀）|\(calligraphy source\)|\(thematic reflection\))/g,'');
 const prayerText=(x,l)=>[local(l,x.zh,x.en),local(l,x.verseZh,x.verseEn)+'\n'+local(l,x.refZh,x.refEn),local(l,x.readingZh,x.readingEn)+'\n'+local(l,'參閱：','Read: ')+storyRef(x,l),local(l,x.prayerZh,x.prayerEn)].join('\n\n');
 const collectionShare=l=>[local(l,s.zh,s.en)+'｜'+local(l,s.subtitleZh,s.subtitleEn),local(l,s.introZh,s.introEn),local(l,'瑪拉基書三章十節','Malachi 3:10'),local(l,s.prayerZh,s.prayerEn)].join('\n\n');
 directData['windows-collection']={title:edition,edition:{zh:s.subtitleZh,en:s.subtitleEn},route:base,src:asset+'collection.webp',art:asset+'collection.webp',ref:{zh:'瑪拉基書三章十節',en:'Malachi 3:10'},reading:{zh:collectionShare('zh'),en:collectionShare('en')}};
 for(const x of entries){
  directData[id(x)]={title:{zh:x.zh,en:x.en},edition,route:route(x),src:pic(x),art:pic(x),ref:{zh:x.refZh,en:x.refEn},reading:{zh:prayerText(x,'zh'),en:prayerText(x,'en')}};
  for(const l of ['zh','en']){const share=directData[id(x)].reading[l];assert(share.includes(local(l,x.readingZh,x.readingEn))&&share.endsWith(local(l,x.prayerZh,x.prayerEn)),id(x)+' incomplete devotional share '+l);}
  writePage(route(x),x.zh+' · '+s.zh,x.en+' · '+s.en,l=>{
   const po=x.poeticEpigraph;
   return style+`<section class="bw bw-detail" data-editorial-unit="bible-windows" data-hs-no-translate><p class="bw-kicker"><a href="${langPath(l,base)}">${sectionTitle(l)} · ${local(l,'九窗','Nine windows')}</a></p><h1>${e(local(l,x.zh,x.en))}</h1><p class="bw-sub">${e(local(l,x.en,x.zh))}</p><div class="bw-individual"><figure><img src="${pic(x)}" width="360" height="1080" alt="${e(local(l,x.zh,x.en))}">${directMark(id(x))}</figure><article class="bw-reading">${verses(l,x.verseZh,x.verseEn,x.refZh,x.refEn)}<div class="bw-poem">${bilingual(l,po.zh,po.en)}<cite>${e(po.dynastyZh+' · '+po.authorZh+'《'+po.titleZh+'》')} / ${e(po.authorEn)} · <a href="${e(po.sourceUrl)}">${local(l,'原作','Original text')}</a></cite></div><h2>${local(l,'窗裡的故事','The Story at the Window')}</h2>${bilingual(l,x.readingZh,x.readingEn)}<p class="bw-ref">${local(l,'延伸經文','Further reading')}: ${e(x.story)}</p>${prayer(l,x.prayerZh,x.prayerEn)}</article></div>${nav(l,x.id)}<a class="bw-cta" href="${langPath(l,base)}">${local(l,'展讀九窗','Read the Nine Windows')}</a></section>`;
  });
 }
 const v=s.anchorScriptures[0];
 writePage(base,s.zh,s.en,l=>style+`<section class="bw bw-full" data-editorial-unit="bible-windows" data-hs-no-translate><p class="bw-kicker">HOLY SPIRIT FM · ${local(l,'編輯專題','Editorial Collection')}</p><h1>${sectionTitle(l)}</h1><p class="bw-sub">${e(local(l,s.subtitleZh,s.subtitleEn))}</p><p class="bw-ref">${local(l,'瑪拉基書三章十節','Malachi 3:10')}</p>${chapterGrid(l)}${directMark('windows-collection')}<article class="bw-intro"><h2>${e(local(l,s.editorialHeadingZh,s.editorialHeadingEn))}</h2>${bilingual(l,s.introZh,s.introEn)}</article>${verses(l,v.zh,v.en,v.refZh,v.refEn)}<div class="bw-intro"><h2>${local(l,'九窗的藝術語言','Nine Windows, One Visual Language')}</h2>${bilingual(l,'同一扇芥菜籽窗，窗內宋意山水、細筆人物與聖經故事，窗外硫酸紙般的花鳥白描、若隱若現的光影與自然鎏金。以信、望、愛三枚帶領，九窗相連，讓原筆書法與古典畫意成為閱讀聖言的邀請。','A single mustard-seed window shape, Song-inspired landscape and finely drawn figures within; translucent botanical linework, light and naturally varied gilding beyond. Faith, hope and love lead the three chapters, bringing original calligraphy and classical imagery together as an invitation to read Scripture.')}</div>${prayer(l,s.prayerZh,s.prayerEn)}${nav(l)}</section>`);
 const tile=(l,index=false)=>`<section class="bw ${index?'bw-index':'bw-entry'}" id="edition-bible-windows" data-editorial-unit="bible-windows" data-hs-no-translate><p class="bw-kicker">HOLY SPIRIT FM · ${local(l,'編輯專題','Editorial Collection')}</p><h2><a href="${langPath(l,base)}">${sectionTitle(l)}</a></h2><p class="bw-sub">${e(local(l,s.subtitleZh,s.subtitleEn))}</p>${chapterGrid(l)}<a class="bw-cta" href="${langPath(l,base)}">${local(l,'展讀九窗','Read the Nine Windows')}</a></section>`;
 return ()=>{
  for(const l of ['zh','en']){
   const pre=isEn(l)?'en/':'';
   for(const r of [base,...entries.map(route)]){
    const f=pre+r.slice(1)+'index.html';out(f,appendShareAssets(read(path.join(root,f)),true));
   }
   for(const [f,hook,index] of [[pre+'index.html','<p class="feature-directory">',false],[pre+'editorial/index.html','</main>',true]]){
    const old=read(path.join(root,f));assert.equal(old.split(hook).length,2,f);
    const next=old.replace('</head>',style+'</head>').replace(hook,()=>tile(l,index)+hook);
    assert.equal((next.match(/id="edition-bible-windows"/g)||[]).length,1);out(f,appendShareAssets(next,true));
   }
  }
  fs.rmSync(path.join(root,'editorial','bible-windows','web'),{recursive:true,force:true});
  for(const name of ['build.cjs','reading.json'])fs.rmSync(path.join(root,'editorial','bible-windows',name),{force:true});
 };
};
