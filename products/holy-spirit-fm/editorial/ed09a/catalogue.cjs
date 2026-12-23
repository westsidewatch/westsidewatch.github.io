'use strict';
// R08 catalogue: public reading pages for the eleven volumes not yet illustrated.
// Covers are the existing R06 exhibits. Never introduce substitute illustrations.
module.exports=({fs,path,root,source,base,volumes,colors,rows,pad,link,pic,renderImage,directMark,id,writePage,langPath,e,style})=>{
 const assert=require('node:assert/strict');
 const catalog=JSON.parse(fs.readFileSync(path.join(source,'catalogue-r08.json'),'utf8')).volumes;
 assert.equal(catalog.length,11);assert.equal(catalog.flat().length,152);
 assert.equal(catalog.flat().filter(r=>r.kind==='保留').length,141);
 assert.equal(catalog.flat().filter(r=>r.kind!=='保留').length,11);
 const volumePath=n=>base+'volume-'+pad(n)+'/',volLink=(lang,n)=>n===1?langPath(lang,base)+'#volume-one':langPath(lang,volumePath(n));
 const refs={太:'Matthew',可:'Mark',路:'Luke',約:'John',民:'Numbers',創:'Genesis'};
 const cleanRef=s=>s.replace(/（(?:節選|完整研讀範圍待核)）/g,'').replace('（異文待核）','（另參）').replace('（說話者界線待核）','');
 const ref=(s,k)=>{let t=cleanRef(s);if(!k)return t;return t.replace(/([太可路約民創])(?=\d)/g,(_,b)=>refs[b]+' ').replace(/；/g,'; ').replace('（相關）',' (related)').replace('（不同語境）',' (different context)').replace('（另參）',' (see also)').replace('（背景）',' (background)').replace('（差異）',' (compare)')};
 const related={
 'ED09-A-02-10': ['/editorial/i-am/i-am-07/','真葡萄樹','The True Vine'],
 'ED09-A-07-07': [volumePath(7)+'#leaf-07-03','天上的財寶','Treasure in Heaven'],
 'ED09-A-07-08': [volumePath(5)+'#leaf-05-07','背十字架','Taking Up the Cross'],
 'ED09-A-08-17': [volumePath(8)+'#leaf-08-13','關閉天國的門','Shutting the Kingdom of Heaven'],
 'ED09-A-09-09': [volumePath(5)+'#leaf-05-12','學生與先生','The Disciple and the Teacher'],
 'ED09-A-11-13': ['/editorial/i-am/i-am-01/','生命的糧','The Bread of Life'],
 'ED09-A-11-14': ['/editorial/i-am/i-am-04/','好牧人','The Good Shepherd'],
 'ED09-A-12-12': [base+'parable-14/','稗子','The Weeds']
 };
 const intro=[
 ['耶穌以鹽、果子、磐石和莊稼說明神的話如何進入生命。聽見、領受、遵行，並非可以分開的事。','In salt, fruit, rock and harvest, Jesus shows how God’s Word enters life. Hearing, receiving and doing belong together.'],
 ['誰是失落的人？耶穌用牧人、父親和赦免債務的人，叫我們看見天父尋找、接納與拯救的心。','Who is lost? Through the shepherd, father and forgiven debts, Jesus reveals the heart of the Father who searches, receives and saves.'],
 ['比喻中的鄰舍、僕人與筵席，讓我們看見憐憫、饒恕和謙卑如何成為天國生活的樣貌。','The neighbour, servant and banquet reveal what mercy, forgiveness and humility look like in the life of the kingdom.'],
 ['窄門、十字架與扶犁的手提醒我們，跟從基督是一條真實的生命道路。恩典如何改變我們的選擇與方向？','The narrow gate, cross and hand upon the plough remind us that discipleship is a real path of life. How does grace change our choices and direction?'],
 ['半夜的叩門聲、寡婦的呼求和微小的芥菜種，引我們認識天父的良善，在等待中仍然信靠祂。','A knock at midnight, a widow’s plea and a tiny mustard seed lead us to the Father’s goodness and trust in him while we wait.'],
 ['財寶、銀錢、主人與僕人，使我們思考究竟甚麼能存留，甚麼正在掌管我們的心。','Treasure, money, masters and servants invite us to consider what endures and what governs our hearts.'],
 ['杯盤的裡面、藏在羊皮下的狼和粉飾的墳墓，讓我們在神面前省察外在表現與內在生命。','The inside of the cup, a wolf hidden under sheep’s clothing and whitewashed tombs invite us to examine outward appearance and inner life before God.'],
 ['主將甚麼交在我們手中？從按才受託到牧養群羊，我們看見忠心不是索取功勞，而是回應所領受的恩典。','What has the Lord placed in our hands? From the talents to shepherding the flock, faithfulness is not a claim to merit but a response to grace.'],
 ['燈火、筵席與守門人領我們思考警醒。主未再來的日子，我們如何在平凡的生活中持守忠心與盼望？','Lamps, feasts and the porter lead us to consider watchfulness. How do we remain faithful and hopeful in ordinary life while we await the Lord?'],
 ['一粒麥子落地而死又結實。沿著聖殿、活水、苦杯與被舉起的人子，從基督的工作認識救贖。','A grain falls into the earth and dies, yet bears fruit. Through the temple, living water, cup and Son of Man lifted up, we encounter redemption in Christ’s work.'],
 ['耶穌談到光、燈和父家的住處，邀請人趁著有光信從祂，並以永恆的盼望面對今日。','Through light, lamps and the Father’s house, Jesus invites us to believe while we have light and to face today with eternal hope.']
 ];
 const gloss={'原文是發白':['原文是發白。','The original expression is “white”.'],'當得平安的人：原文是平安之子':['當得平安的人：原文是平安之子。','The literal expression is “son of peace”.'],'災難：原文是生產之難':['災難：原文是生產之難。','The original expression refers to birth pangs.'],'權柄：原文是門':['權柄：原文是門。','The original image is “gates”.']};
 const extraCss='<style>.parable-catalogue{--vol-color:#806430}.catalogue-hero{max-width:900px;display:grid;grid-template-columns:minmax(130px,200px) 1fr;gap:clamp(20px,4vw,55px);margin:0 auto 2rem;text-align:left;align-items:center}.catalogue-hero .catalogue-cover{max-width:200px;text-align:center;margin:auto}.catalogue-cover img{display:block;width:100%;height:auto}.catalogue-hero h1{text-align:left;margin:.15em 0;font-size:clamp(2rem,4vw,3.4rem)}.catalogue-hero .parable-kicker,.catalogue-heading .catalogue-number{color:var(--vol-color)}.catalogue-nav{max-width:1080px;margin:2rem auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.65rem;text-align:left}.catalogue-nav a{padding:.5rem .65rem;border-left:2px solid var(--volume-accent);line-height:1.35;min-width:0;overflow-wrap:anywhere}.catalogue-nav a[aria-current=page]{color:var(--volume-accent);font-weight:600;background:#ffffff35}.catalogue-entries{max-width:1080px;margin:2rem auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem 2rem;text-align:left}.catalogue-entry{min-width:0;border-top:1px solid var(--vol-color);padding:1rem .12rem 1.3rem;scroll-margin-top:100px}.catalogue-entry .catalogue-heading{display:grid;grid-template-columns:2.5em minmax(0,1fr);gap:0 .8rem;align-items:baseline}.catalogue-entry h3{font-size:clamp(1.2rem,2.1vw,1.65rem);margin:0;line-height:1.35}.catalogue-secondary{display:block;color:#665f53;font-size:.8rem;margin:.2em 0 .4em;font-weight:400}.catalogue-number{font:600 .82rem/1.4 Raleway,sans-serif;letter-spacing:.04em}.catalogue-entry blockquote{margin:.85rem 0 .6rem;padding:.1rem .7rem;border-left:2px solid var(--vol-color);font-size:1.04rem;line-height:1.65}.catalogue-entry blockquote p{margin:0 0 .3rem}.catalogue-entry cite{display:block;font-size:.79rem;color:#625d52;font-style:normal}.catalogue-reading{font-size:.93rem;color:#4a4439}.catalogue-link{color:var(--vol-color)!important;text-decoration:underline!important;text-underline-offset:.2em}.catalogue-label{font-size:.83rem;color:#625d52}.catalogue-section-title{border-bottom:1px solid var(--vol-color);padding-bottom:.4rem;max-width:1080px;text-align:left}.catalogue-index-note{max-width:36rem;margin:1rem 0}.catalogue-volume-nav{margin:2rem auto 0}.catalogue-volume-nav a{color:var(--vol-color);text-decoration:underline}.catalogue-related{border-top:1px solid var(--vol-color);margin:2.5rem auto;max-width:1080px;text-align:left}.catalogue-related .catalogue-entry{border-color:#bdb19a}.catalogue-entry details{margin:.75rem 0}.catalogue-entry summary{font-size:.85rem;color:#665f53;cursor:pointer}.catalogue-entry [lang=en]{font-family:"Instrument Serif",Georgia,serif}@media(max-width:700px){.catalogue-hero{display:block}.catalogue-hero .catalogue-cover{max-width:128px;margin:1rem auto}.catalogue-hero h1{text-align:center}.catalogue-hero .parable-kicker{text-align:center}.catalogue-nav{grid-template-columns:repeat(2,minmax(0,1fr))}.catalogue-entries{grid-template-columns:minmax(0,1fr);gap:.3rem}.catalogue-entry{padding:.85rem 0 1rem}.catalogue-entry .catalogue-heading{grid-template-columns:2.1em 1fr;gap:.5em}}</style>';
 const entry=(r,lang,k)=>{
  const key=r.id.replace('ED09-A-','leaf-'),rel=related[r.id],status=r.cover?(k?'Published cover bookmark':'卷首書籤'):(r.kind==='保留'?'':(k?'Related reading':'延伸研讀'));
  const title='<h3>'+e(r.title[k])+'<span class="catalogue-secondary" lang="'+(k?'zh-Hant':'en')+'">'+e(r.title[1-k])+'</span></h3>';
  const quotation=(j)=>'<blockquote lang="'+(j?'en':'zh-Hant')+'"><p>'+e(r.verse[j])+'</p><cite>'+e(ref(r.ref,j))+' · '+(j?'KJV (excerpt)':'和合本（節選）')+'</cite></blockquote>';
  const note=r.note&&gloss[r.note]?'<p class="catalogue-label">'+e(gloss[r.note][k])+'</p>':'';
  const contextual=r.id==='ED09-A-05-14'?'<p class="catalogue-label">'+(k?'This is emphatic figurative language about resisting sin, not an instruction to harm oneself.':'這是耶穌以強烈的誇張修辭談論遠離罪，並非傷害身體的指令。')+'</p>':'';
  const jump=rel?langPath(lang,rel[0]):null;
  return '<article id="'+key+'" class="catalogue-entry" data-ed09a-entry="'+e(r.id)+'" data-publication="'+(r.cover?'cover':(r.kind==='保留'?'reading':'related'))+'"><div class="catalogue-heading"><span class="catalogue-number">'+key.slice(-2)+'</span>'+title+'</div>'+(status?'<p class="catalogue-label">'+e(status)+'</p>':'')+
   quotation(k)+'<details><summary>'+(k?'中文經文':'English scripture')+'</summary>'+quotation(1-k)+'</details>'+note+contextual+'<p class="catalogue-reading"><strong>'+(k?'Read also':'參閱經文')+'：</strong>'+e(ref(r.study,k))+'</p><p class="catalogue-reading"><strong>'+(k?'Reflect':'默想')+'：</strong>'+e(r.questions[k])+'</p>'+
   (jump?'<a class="catalogue-link" href="'+jump+'">'+(k?'Read with ':'並讀：')+e(rel[1+k])+'</a>':'')+'</article>';
 };
 catalog.forEach((list,index)=>{
  const n=index+2,k0=volumes[n-1];assert(list[0].cover);assert(list.every((r,i)=>r.id==='ED09-A-'+pad(n)+'-'+pad(i+1)));const primary=list.filter(r=>r.kind==='保留'),secondary=list.filter(r=>r.kind!=='保留');
  writePage(volumePath(n),k0[0]+' · 天國的比喻',k0[1]+' · Parables of the Kingdom',lang=>{
   const k=+(lang==='en'),route=volumePath(n),nav=volumes.map((v,i)=>'<a'+(i+1===n?' aria-current="page"':'')+' style="--volume-accent:'+colors[i]+'" href="'+volLink(lang,i+1)+'">'+pad(i+1)+' · '+e(v[k])+'</a>').join('');
   return style+extraCss+'<section class="parable-vol parable-catalogue" data-hs-no-translate style="--vol-color:'+colors[n-1]+'"><header class="catalogue-hero"><div class="catalogue-cover"><a href="'+link(lang,n)+'">'+renderImage(n,k)+'</a>'+directMark(id(n))+'</div><div><a href="'+langPath(lang,base)+'" class="catalogue-link">'+(k?'Parables of the Kingdom':'天國的比喻')+'</a><p class="parable-kicker">'+pad(n)+' / XII</p><h1>'+e(k0[k])+'</h1><p>'+e(intro[index][k])+'</p><p class="catalogue-index-note">'+(k?'The cover bookmark is available. The other illustrations are not yet published; the scriptures and reflections can be read now.':'本冊卷首書籤已出版；其餘書籤尚未製作完成，先展讀相關經文與默想。')+'</p><a class="catalogue-link" href="#catalogue-start">'+(k?'Read the leaves':'逐葉展讀')+' · '+primary.length+'</a></div></header><nav class="catalogue-nav" aria-label="'+(k?'Twelve volumes':'十二冊')+'">'+nav+'</nav><h2 id="catalogue-start" class="catalogue-section-title">'+(k?'Read the leaves':'逐葉展讀')+'</h2><div class="catalogue-entries">'+primary.map(r=>entry(r,lang,k)).join('')+'</div>'+(secondary.length?'<section class="catalogue-related"><h2 class="catalogue-section-title">'+(k?'Further reading':'延伸研讀')+'</h2><div class="catalogue-entries">'+secondary.map(r=>entry(r,lang,k)).join('')+'</div></section>':'')+'<nav class="parable-nav catalogue-volume-nav"><a href="'+volLink(lang,n-1)+'">'+(k?'Previous volume':'上一冊')+'</a><a href="'+langPath(lang,base)+'#twelve-covers">'+(k?'All twelve volumes':'十二冊總覽')+'</a>'+(n<12?'<a href="'+volLink(lang,n+1)+'">'+(k?'Next volume':'下一冊')+'</a>':'')+'</nav></section>';
  });
 });
 return {volumePath,volLink,paths:catalog.map((_,i)=>volumePath(i+2)),count:152};
};
