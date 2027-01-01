'use strict';
module.exports=({fs,path,root,src,out,read,assert})=>{
 const zh="時宜文集為十二冊持續編輯出版計劃。現開放第一冊《靠聖靈行事》第二章〈生根〉完整試讀；第一冊其餘章節及其他各冊將隨編輯完成進度陸續更新，敬請留意。",en="This twelve-volume collection is an ongoing publishing project. The full second chapter, “Rooted”, from the first volume, Walk by the Spirit, is now available to read. The remaining chapters and other volumes will be added as editing progresses.";
 for(const lang of ['zh','en']){
  const file=(lang==='en'?'en/':'')+'index.html',before=read(path.join(root,file));
  const anchor=before.match(/<aside id="group-order-notice"[\s\S]*?<\/aside>/)?.[0];assert(anchor,file+' notice anchor missing');
  const url=(lang==='en'?'/en':'')+'/editorial/author-books/';
  const zhBlock='<div class="group-order-copy" lang="zh-Hant"><h2>電子書出版通告</h2><p>'+zh+' <a href="'+url+'">閱讀完整一章</a></p></div>';
  const enBlock='<div class="group-order-copy" lang="en"><h2>Book Series Announcement</h2><p>'+en+' <a href="'+url+'">Read the full chapter</a></p></div>';
  const css='#author-books-notice{box-sizing:border-box;width:min(94%,1180px);margin:clamp(12px,2vw,24px) auto;padding:clamp(16px,2.4vw,28px);border-block:1px solid #a38d7080;background:#eae9da;color:#3e483b;text-align:left}#author-books-notice .group-order-bilingual{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 32px;align-items:start}#author-books-notice h2{font:400 1.34em/1.3 "Zhuque Fangsong",serif;color:#903d32;margin:0 0 .4em}#author-books-notice p{margin:0;line-height:1.65}#author-books-notice [lang=en]{font-family:"Instrument Serif",Georgia,serif}#author-books-notice a{color:#903d32;text-underline-offset:.2em}@media(max-width:650px){#author-books-notice .group-order-bilingual{grid-template-columns:1fr}}';
  const style='<style id="author-books-notice-style">'+css+'</style>';
  const markup='<aside id="author-books-notice" data-hs-no-translate><div class="group-order-bilingual">'+(lang==='en'?enBlock+zhBlock:zhBlock+enBlock)+'</div></aside>';
  assert(!before.includes('id="author-books-notice"'));let after=before.replace(anchor,()=>anchor+markup).replace('</head>',style+'</head>');
  assert.equal(after.replace(markup,'').replace(style,''),before);
  out(file,after);
  const index=(lang==='en'?'en/':'')+'editorial/index.html',editorial=read(path.join(root,index));
  const entry='<section id="author-books-entry" class="unit-index"><h2>時宜文集 <span lang="en">Reading Series</span></h2><p lang="zh-Hant">'+zh+'</p><p lang="en">'+en+'</p><a href="'+url+'">閱讀〈生根〉完整一章 · Read Rooted</a></section>';
  assert(!editorial.includes('id="author-books-entry"')&&editorial.includes('</main>'),index);
  const updated=editorial.replace('</main>',entry+'</main>');
  assert.equal(updated.replace(entry,''),editorial);out(index,updated);
 }
};
