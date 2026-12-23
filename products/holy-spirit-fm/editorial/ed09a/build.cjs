'use strict';
// ED09-A R06: exact approved cover and first-volume artwork, display-only derivatives.
module.exports=({fs,path,root,src,out,read,langPath,e,pad,writePage,directData,directMark,appendShareAssets})=>{
 const assert=require('node:assert/strict'),source=path.join(src,'ed09a'),base='/editorial/parables/',asset='/images/ed09a/';
 const rows=JSON.parse(read(path.join(source,'readings.json'))),names=['天國的比喻','Parables of the Kingdom'],volNames=['天國的奧祕','Mysteries of the Kingdom'];
 const volumes=[['天國的奧祕','Mysteries of the Kingdom'],['聖言與生命','The Word and Life'],['恩典與救贖','Grace and Redemption'],['憐憫與饒恕','Mercy and Forgiveness'],['門徒的道路','The Way of Discipleship'],['信心與禱告','Faith and Prayer'],['財富與價值','Wealth and Value'],['真實與虛偽','Truth and Hypocrisy'],['忠心與託付','Faithfulness and Stewardship'],['警醒與審判','Watchfulness and Judgment'],['基督與救恩','Christ and Salvation'],['光明與永恆','Light and Eternity']];
 const colors=['#a2813b','#a75053','#6c879a','#a98091','#527f8e','#766181','#aa7350','#45647c','#617b65','#a94437','#ae8736','#a69a77'];
 const first=[1,13,14,15,16,17,18,19,20,21],covers=Array.from({length:12},(_,i)=>i+1),id=n=>'parable-'+pad(n),route=n=>base+id(n)+'/',pic=n=>asset+(n<=12?'cover-'+pad(n):'leaf-'+pad(n-11))+'.webp',both=([zh,en])=>({zh,en}),row=n=>rows[n-1];
 assert.equal(rows.length,21);assert(rows.every((r,i)=>r.no===i+1));
 const files=new Set();
 for(const group of ['cover','leaf','scroll']){
  const data=JSON.parse(read(path.join(source,group+'-web.json')));
  for(const [f,b64] of Object.entries(data)){
   assert(/^(?:cover-\d{2}|leaf-\d{2}|scroll)\.webp$/.test(f)&&!files.has(f),f);const bytes=Buffer.from(b64,'base64');
   assert(bytes.length<85000&&bytes.toString('ascii',8,12)==='WEBP',f);files.add(f);out(asset.slice(1)+f,bytes);
  }
 }
 assert.equal(files.size,22);assert(rows.every(r=>files.has(pic(r.no).split('/').pop())));
 // The sources are tracked in the private release branch. Do not deploy packed source duplicates.
 fs.rmSync(path.join(root,'editorial','ed09a'),{recursive:true,force:true});
 const paper='#f2e8d5',style='<style>.parable-vol{box-sizing:border-box;background:'+paper+';color:#383227;padding:clamp(24px,5vw,70px) max(4vw,16px);text-align:center;line-height:1.7}.parable-vol *{box-sizing:border-box}.parable-vol a{color:inherit;text-decoration:none}.parable-vol a:hover,.parable-vol a:focus-visible{text-decoration:underline}.parable-vol :is(h1,h2){font-weight:400;line-height:1.25;margin:.5em auto;font-family:"Zhuque Fangsong","Instrument Serif",serif}.parable-vol h1{font-size:clamp(2rem,4vw,3.6rem)}.parable-vol h2{font-size:clamp(1.55rem,3vw,2.3rem)}.parable-vol p{overflow-wrap:anywhere}.parable-kicker{letter-spacing:.12em;color:#806430;font-size:.8rem}.parable-title{display:inline-block;border-bottom:1px solid #a58b57;padding:.1em 1em .5em}.parable-scroll{display:block;width:min(100%,1080px);aspect-ratio:1200/188;background:center/contain no-repeat url(/images/ed09a/scroll.webp);margin:clamp(10px,3vw,38px) auto}.parable-intro{max-width:36rem;margin:2rem auto;text-align:left}.parable-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.5rem clamp(8px,2vw,24px);max-width:1080px;margin:1.5rem auto 3rem}.parable-grid.parable-covers{grid-template-columns:repeat(6,minmax(0,1fr))}.parable-grid figure{margin:0;min-width:0;border-top:2px solid var(--vol-color,#a2813b);padding-top:8px}.parable-grid img{display:block;max-width:100%;width:100%;height:auto;object-fit:contain;margin:auto}.parable-grid figcaption{padding:.6rem 0 0;line-height:1.35;overflow-wrap:anywhere}.parable-grid small{display:block;color:#655d4a;font-size:.83em}.parable-pair{max-width:900px;margin:auto;display:grid;grid-template-columns:minmax(140px,290px) minmax(0,1fr);gap:clamp(22px,6vw,65px);text-align:left;align-items:start}.parable-pair img{display:block;width:100%;height:auto;object-fit:contain;margin:auto}.parable-pair h1{text-align:left}.parable-pair blockquote{margin:1.6em 0;padding-left:1em;border-left:2px solid var(--vol-color,#a2813b);font-size:1.2em}.parable-pair small{display:block;font-size:.83rem}.parable-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:1rem 2.5rem;margin-top:2rem}.parable-cta{display:inline-block;padding:.55rem 1.5rem;border:1px solid #a58b57;color:#806430!important}.parable-page .unit-mast,.parable-page .unit-mast nav,.parable-page main{background:transparent}.parable-page{background:'+paper+'}.parable-page .parable-vol{min-height:55vh}.parable-vol .editorial-cross-entry{color:#806430}@media(max-width:700px){.parable-grid,.parable-grid.parable-covers{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2rem 1rem}.parable-grid figure{max-width:185px;justify-self:center;width:100%}.parable-pair{display:block}.parable-pair img{max-width:220px}.parable-pair h1{font-size:2rem}.parable-scroll{aspect-ratio:1200/188}.parable-grid figcaption{font-size:.95rem}}</style>';
 const intro=['耶穌用芥菜種、撒種的人、藏在田裡的寶貝，講述眼睛看不見的天國。微小的種子長成可以遮蔭的樹；麵中的酵安靜地使全團發起。讀這十個比喻，我們不只問天國是甚麼，也問主的話如何在我們心裡扎根、結果。','Jesus speaks of the unseen kingdom through a mustard seed, a sower, and treasure hidden in a field. The smallest seed grows into a shelter; leaven quietly transforms the whole lump. As we read these ten parables, we consider not only what the kingdom is, but how his Word takes root and bears fruit in us.'];
 const link=(lang,n)=>langPath(lang,route(n)),vol=n=>n<=12?n:1,kfor=l=>+(l==='en');
 const renderImage=(n,k)=>'<img src="'+pic(n)+'" alt="'+e(row(n).title[k])+'" width="360" height="1080" loading="lazy">';
 const catalogue=require('./catalogue.cjs')({fs,path,root,source,base,volumes,colors,rows,pad,link,pic,renderImage,directMark,id,writePage,langPath,e,style});
 const heading=(k,tag)=>'<p class="parable-kicker">HOLY SPIRIT FM · PARABLES</p><'+tag+' class="parable-title">'+e(names[k])+'</'+tag+'>';
 const scroll=(lang,k)=>'<a class="parable-scroll" aria-label="'+(k?'Explore the twelve-volume scroll':'展讀十二冊長卷')+'" href="'+langPath(lang,base)+'#twelve-covers"></a>';
 const cards=(lang,list,showVol=false)=>{const k=kfor(lang);return '<div class="parable-grid'+(showVol?' parable-covers':'')+'">'+list.map(n=>'<figure data-parable-id="'+id(n)+'" style="--vol-color:'+colors[vol(n)-1]+'"><a href="'+(showVol?catalogue.volLink(lang,n):link(lang,n))+'">'+renderImage(n,k)+'<figcaption>'+e(showVol?volumes[n-1][k]:row(n).title[k])+'<small>'+e(showVol?row(n).title[k]:row(n).ref[k])+'</small></figcaption></a>'+directMark(id(n))+'</figure>').join('')+'</div>'};
 rows.forEach(r=>{
  const n=r.no,v=vol(n);
  directData[id(n)]={title:both(r.title),edition:both(names),route:route(n),src:pic(n),art:pic(n),ref:both(r.ref),reading:both([0,1].map(k=>[r.share[k],r.verse[k]+' — '+r.ref[k],names[k]+' · Holy Spirit FM'].join('\n\n')))};
  writePage(route(n),r.title[0]+' · '+names[0],r.title[1]+' · '+names[1],lang=>{
   const k=kfor(lang),siblings=v===1?first:covers,i=siblings.indexOf(n),a=(j)=>'<a href="'+link(lang,siblings[(i+j+siblings.length)%siblings.length])+'">'+e(row(siblings[(i+j+siblings.length)%siblings.length]).title[k])+'</a>';
   return style+'<section class="parable-vol" data-hs-no-translate><div class="parable-pair" style="--vol-color:'+colors[v-1]+'">'+renderImage(n,k)+'<div><a href="'+langPath(lang,base)+'">'+names[k]+'</a><p class="parable-kicker">'+pad(v)+' · '+volumes[v-1][k]+'</p><h1>'+e(r.title[k])+'</h1><blockquote>'+e(r.verse[k])+'<small>'+e(r.ref[k])+'</small></blockquote><p>'+e(r.note[k])+'</p>'+directMark(id(n))+(v>1?'<p><a class="parable-cta" href="'+catalogue.volLink(lang,v)+'">'+(k?'Read this volume':'展讀本冊')+'</a></p>':'')+'</div></div><nav class="parable-nav">'+a(-1)+'<a href="'+langPath(lang,base)+'#'+(v===1?'volume-one':'twelve-covers')+'">'+(k?'Back to the collection':'返回專題')+'</a>'+a(1)+'</nav></section>';
  });
 });
 writePage(base,...names,lang=>{
  const k=kfor(lang);return style+'<section class="parable-vol" data-hs-no-translate>'+heading(k,'h1')+scroll(lang,k)+'<p>'+(k?'Twelve volumes · One scroll':'十二冊 · 一卷')+'</p><div class="parable-intro"><h2>'+volNames[k]+'</h2><p>'+intro[k]+'</p></div><section id="volume-one"><h2>01 · '+volNames[k]+'</h2>'+cards(lang,first)+'</section><section id="twelve-covers"><h2>'+(k?'Twelve volumes':'十二冊導讀')+'</h2><p>'+(k?'Read all twelve volumes. The first volume contains ten published bookmarks; the other volumes have published covers and scripture readings.':'十二冊均可逐葉展讀。第一冊十張書籤已出版；其餘十一冊可從卷首書籤進入經文及默想。')+'</p>'+cards(lang,covers,true)+'</section></section>';
 });
 return ()=>{
  for(const lang of ['zh','en']){
   const k=kfor(lang),prefix=k?'en/':'',f=prefix+base.slice(1)+'index.html';
   for(const file of [f,...rows.map(r=>prefix+route(r.no).slice(1)+'index.html'),...catalogue.paths.map(p=>prefix+p.slice(1)+'index.html')]){
    let html=read(path.join(root,file));html=appendShareAssets(html).replace(/<body(?=[\s>])/,'<body class="parable-page"');out(file,html);
   }
   const tile=style+'<section id="edition-parables" class="parable-vol" data-hs-no-translate style="background-color:'+paper+';color:#383227">'+heading(k,'h2')+scroll(lang,k)+'<h3>01 · '+volNames[k]+'</h3>'+cards(lang,first)+'<a class="parable-cta" href="'+langPath(lang,base)+'">'+(k?'Explore the twelve volumes':'展讀十二冊')+'</a></section>';
   for(const suffix of ['','editorial/']){
    const file=prefix+suffix+'index.html',html=read(path.join(root,file)),anchor=suffix?'</main>':'<p class="feature-directory">';
    assert(html.includes(anchor)&&!html.includes('id="edition-parables"'),file);
    out(file,html.replace(anchor,()=>tile+anchor).replace('Eight editorial collections','Nine editorial collections').replace('八個專題出版單元','九個專題出版單元'));
   }
  }
  console.log('Parables R06: 12 covers, 10 first-volume bookmarks, 21 individual bilingual sharing routes; 11 catalogue volumes and 152 reading entries.');
 };
};
