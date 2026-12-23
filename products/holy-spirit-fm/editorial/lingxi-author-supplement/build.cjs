'use strict';
// Author calligraphy supplementary reading edition.  Preserve base 132 leaf sequence and all artwork.
module.exports=({fs,path,root,src,out,read,e,pad,volumes,bi,langPath})=>{
 const assert=require('node:assert/strict'), source=path.join(src,'lingxi-author-supplement');
 const data=JSON.parse(read(path.join(source,'readings.json')));
 const rows=data.rows;
 assert.equal(rows.length,28);
 const orig=rows.filter(r=>r[1]!==null), extra=rows.filter(r=>r[1]===null);
 assert.equal(orig.length,12);assert.equal(extra.length,16);
 assert.equal(new Set(rows.map(r=>r[3])).size,28);
 assert.equal(new Set(rows.flatMap(r=>r[2])).size,31);
 const baseLeaves=volumes.flatMap(v=>v.leaves);
 const numeric=n=>String(n).padStart(3,'0');
 for(const r of orig){const v=volumes.find(v=>v.number===r[0]);assert(v&&v.leaves.some(l=>l.number===r[1]&&l.title===r[3]),'Mismatched original leaf '+r[3]);}
 for(const r of extra){assert(!baseLeaves.some(l=>l.title===r[3]),'New entry duplicates base leaf '+r[3]);}
 const numbered=extra.map((r,i)=>({r,no:133+i}));
 const styles='<style>.lingxi-author-reading,.lingxi-author-preview{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}.lingxi-author-reading{border-top:1px solid currentColor;padding-top:.8em;margin:1em 0;text-align:left}.lingxi-author-reading .author-edition-label{font-size:.82rem;letter-spacing:.04em;color:inherit;opacity:.85}.lingxi-author-reading .author-quote{display:block;text-align:left;line-height:1.65;margin:.8em 0;border-left:1px solid currentColor;padding:.1em .55em}.author-quote p{margin:.2em 0;font:400 1rem/1.8 "Zhuque Fangsong",serif}.author-quote[lang=en] p{font:400 1.1rem/1.5 "Instrument Serif",Georgia,serif}.author-quote cite{font-size:.76rem;font-style:normal;display:block;line-height:1.4}.lingxi-author-reading .author-motif{font-size:.9em;opacity:.9}.lingxi-author-preview .author-heading{font-size:clamp(1.3rem,2.8vw,1.85rem);margin:.4em 0;line-height:1.4}.lingxi-author-preview .chapter{min-width:0}.lingxi-author-preview .chapter .lingxi-author-reading{border-top:0;margin:.5em 0;padding-top:0}.lingxi-author-note{font-size:.9em}.lingxi-author-preview .chapter h3 span[lang=en]{display:block;font-size:.75em}</style>';
 const reading=(r,k,old)=>{const quotes=[['zh-Hant',r[5],r[7]],['en',r[6],r[8]]],quote=([lang,ref,text])=>'<blockquote class="author-quote" lang="'+lang+'"><p>'+e(text)+'</p><cite>'+e(ref)+' · '+(lang==='en'?'KJV (excerpt)':'和合本（節選）')+'</cite></blockquote>';
 const edition=old?(k?'Supplementary reading with author calligraphy':'新增作者原筆 · 經文補讀'):(k?'Text editorial preview':'文字編輯預覽');
 return '<div class="lingxi-author-reading" data-hs-no-translate'+(old?' data-author-supplement="'+numeric(r[1])+'"':'')+'><p class="author-edition-label">'+edition+'</p>'+quote(quotes[k])+quote(quotes[1-k])+bi(r[9],r[10])+'<div class="author-motif">'+bi('畫意：'+r[11],'Artistic motif: '+r[12])+'</div>'+(r[13]?.length?'<p class="lingxi-author-note">'+(k?'Related published work using this calligraphy: ':'並讀採用此原筆的已出版作品：')+r[13].map((route,i)=>'<a data-author-existing-publication href="'+langPath(k?'en':'zh',route)+'">'+(k?'Read '+(i+1):'展讀 '+(i+1))+'</a>').join(' · ')+'</p>':'')+'</div>';};
 const newLeaf=({r,no},k)=>'<article class="chapter leaf-card" data-supplement-leaf="'+numeric(no)+'" data-artwork="text-preview" data-hs-no-translate id="supplement-leaf-'+numeric(no)+'"><p class="eyebrow">'+numeric(no)+' · '+(k?'Supplement':'續葉')+'</p><h3>'+e(r[3])+(r[14]?' <small>'+(k?'(provisional title)':'（題名暫錄）')+'</small>':'')+'<span lang="en">'+e(r[4])+'</span></h3>'+reading(r,k,false)+'<p class="status">'+(r[13]?.length?(k?'Text preview · related artwork already published':'文字編輯預覽 · 同一原筆已有專題作品'):(k?'Text preview · artwork not yet published':'文字編輯預覽 · 畫稿待製作'))+'</p></article>';
 let count=0;
 for(const lang of ['zh','en']){
  const k=+(lang==='en'),prefix=k?'en/':'';
  for(const r of rows)for(const route of r[13]||[]){const target=path.join(root,langPath(lang,route).slice(1),'index.html');assert(fs.existsSync(target),'Missing related publication '+route+' '+lang);}
  for(const volume of volumes){
   const v=volume.number,file=prefix+'editorial/lingxi-'+pad(v)+'/index.html',matches=orig.filter(r=>r[0]===v),news=numbered.filter(x=>x.r[0]===v);
   if(!matches.length&&!news.length)continue;
   const previous=read(path.join(root,file));let html=previous;
   assert(!html.includes('class="lingxi-author-reading"'));
   for(const r of matches){const index=numeric(r[1]),pattern=new RegExp('<article\\b[^>]*data-leaf="'+index+'"[^>]*>[\\s\\S]*?<\\/article>','g');const found=html.match(pattern)||[];assert.equal(found.length,1,'Existing leaf '+index+' '+file);html=html.replace(pattern,m=>m.replace('</article>',()=>reading(r,k,true)+'</article>'));}
   if(news.length){const marker='<section class="unit-group"><h3>綜合研讀';assert.equal(html.split(marker).length,2,'supplement insertion '+file);const section='<section class="unit-group lingxi-author-preview" id="author-supplement" data-hs-no-translate><h3 class="author-heading">'+(k?'Supplementary leaves · Text editorial preview':'續葉 · 文字編輯預覽')+'</h3><p class="lingxi-author-note">'+(k?'These newly catalogued author calligraphy titles are matched with Scripture and proposed bird-and-flower motifs. They are not finished bookmarks. The original leaf sequence and artwork remain unchanged.':'這些新增作者原筆已配入經文與花鳥畫意，先作文字編輯預覽，並非已製作的書籤。原有葉序及已出版作品保持不變。')+'</p><div class="chapters">'+news.map(r=>newLeaf(r,k)).join('')+'</div></section>';html=html.replace(marker,()=>section+marker);}
   assert.equal((html.match(/data-leaf="/g)||[]).length,(previous.match(/data-leaf="/g)||[]).length,file+' original leaf sequence');
   assert.equal((html.match(/data-editorial-direct="/g)||[]).length,(previous.match(/data-editorial-direct="/g)||[]).length,file+' original sharing controls');
   out(file,html.replace('</head>',()=>styles+'</head>'));count+=matches.length+news.length;
  }
  const file=prefix+'editorial/index.html',html=read(path.join(root,file)),anchor='<p>十冊 · 一卷 · 一百三十二葉 / Ten volumes · One scroll · 132 leaves</p>';
  assert(html.includes(anchor));out(file,html.replace(anchor,()=>anchor+'<p class="lingxi-author-note" data-hs-no-translate>'+ (k?'Lingxi follows the Scripture, Calligraphy &amp; Bird-and-Flower bookmark format. The original 132 leaves are preserved; 16 supplementary calligraphy readings and 12 enriched original readings now appear as text editorial previews in their respective volumes.':'靈溪山澗沿用《聖言花鳥志》書籤體例。原132葉保留；新增16續葉與12題原葉補讀，按各冊主題編入文字編輯預覽。')+'</p>'));
 }
 assert.equal(count,56);
 // These editorial/source data stay in the shared source, not in the public deployment.
 fs.rmSync(path.join(root,'editorial','lingxi-author-supplement'),{force:true,recursive:true});
 console.log('Lingxi author supplement: 31 author originals, 28 unique titles, 12 original leaves edited and 16 new text-only leaves, both languages.');
};
