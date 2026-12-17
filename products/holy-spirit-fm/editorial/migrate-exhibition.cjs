'use strict';
// R05: one primary exhibition hierarchy. Retire the duplicate legacy two-volume
// gallery without changing the immutable artwork files, commerce endpoints or URLs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'dist');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(root,f),s);
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ids=['01','08','02','03','09','07'],gold=['06','04','05','10'];
const previews=[['bm008','大地迎春','Spring Returns to the Earth'],['bm003','根深葉茂','Deep Roots, Flourishing Leaves'],['bm010','絕處逢生','Life Where Hope Seems Lost'],['bm024','花香滿徑','A Path Filled with Fragrance'],['bm033','馨香之氣','A Pleasing Fragrance'],['bm018','安然無恙','Safe Under His Wings']];
const names={'01':['以馬內利','Emmanuel'],'08':['重生得救','Born Again'],'02':['五福臨門','Pentecost'],'03':['繁榮昌盛','Rehoboth'],'09':['福杯滿溢','Overflowing Cup'],'07':['凱旋而歸','Triumphal'],'06':['好事將近','The Promise Nears'],'04':['佳偶天成','Joined by God'],'05':['百年好合','Covenant Love'],'10':['奇妙','Wonderful Counsellor']};
const css='/* R05 — equal exhibition weight, not subsidiary cards */\n#festive.editorial-exhibition{padding:0;background:#903d32;color:#F1EFE7;position:relative}#editorial-entry{padding:0;text-align:center;max-width:none}#editorial-entry .editorial-feature{padding:clamp(58px,8vw,116px) max(4vw,18px);min-height:min(82vh,860px);display:flex;align-items:center;justify-content:center;border-bottom:1px solid #a98c6955;color:var(--feature-ink);background:var(--feature-paper);box-sizing:border-box}#editorial-entry .feature-red{--feature-paper:#903d32;--feature-ink:#fff1d7}#editorial-entry .feature-gold{--feature-paper:#e2c68c;--feature-ink:#47361d;background:radial-gradient(ellipse at 70% 12%,#f3dfb0,#c6a15e 80%)}#editorial-entry .feature-spring{--feature-paper:#ebe9df;--feature-ink:#364d3d;background:#ebe9df}#editorial-entry .feature-inner{width:100%;max-width:1120px;margin:auto;min-width:0}#editorial-entry .feature-kicker{font-family:Cinzel,"Zhuque Fangsong",serif;font-size:clamp(12px,1.2vw,16px);letter-spacing:.12em;margin-bottom:1rem}#editorial-entry .feature-brand{font-size:clamp(42px,7vw,100px);line-height:1.14;letter-spacing:.12em;margin:0 auto .25em;font-weight:400}#editorial-entry .feature-title{font-size:clamp(26px,4vw,54px);font-weight:400;line-height:1.3;margin:.25em auto}#editorial-entry .feature-en{display:block;font-family:Cinzel,"Zhuque Fangsong",serif;font-size:clamp(14px,2vw,25px);line-height:1.5;letter-spacing:.06em;margin:.4em auto}#editorial-entry .feature-ref{font-size:clamp(15px,1.5vw,20px);margin:1em auto}#editorial-entry .feature-deck{max-width:39em;margin:1.4em auto;font-size:clamp(16px,1.65vw,21px);line-height:1.9}#editorial-entry .feature-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:clamp(4px,1.2vw,16px);max-width:880px;margin:2rem auto 1.4rem;align-items:start}#editorial-entry .feature-grid.four{grid-template-columns:repeat(4,minmax(0,1fr));max-width:680px}#editorial-entry .feature-grid figure{margin:0;min-width:0}#editorial-entry .feature-grid img{display:block;width:100%;height:auto;object-fit:contain;box-shadow:0 3px 10px #30291a24}#editorial-entry .feature-grid figcaption{font-size:clamp(12px,1.3vw,17px);line-height:1.5;margin-top:.5em;overflow-wrap:anywhere}#editorial-entry .feature-panorama{display:block;max-width:740px;width:100%;height:auto;object-fit:contain;margin:2rem auto 1rem}#editorial-entry .feature-status{font-size:.82em;margin:.8em auto;opacity:.85}#editorial-entry .feature-enter{display:inline-flex;justify-content:center;align-items:center;min-height:48px;padding:.65em 1.9em;border:1px solid currentColor;text-decoration:none;margin:1.25em auto 0;font-weight:400;max-width:100%;color:inherit}#editorial-entry .feature-enter:hover{background:#ffffff18}#editorial-entry .feature-enter:focus-visible{outline:2px solid currentColor;outline-offset:5px}#editorial-entry .feature-directory{padding:2rem 1rem;background:#ebe9df;color:#364d3d}#festive .editorial-order{background:#903d32;color:#F1EFE7;padding:2rem max(4vw,18px)}#festive .editorial-order .hs-christmas-order{margin:0 auto}#festive>.festive-pearl-exhibit{position:relative;z-index:2;margin:0 auto;transform:translateY(0)}@media(max-width:650px){#editorial-entry .feature-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 8px;max-width:420px}#editorial-entry .feature-grid.four{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}#editorial-entry .editorial-feature{min-height:0;padding:60px 18px}#editorial-entry .feature-brand{letter-spacing:.06em}#editorial-entry .feature-grid.four figcaption{font-size:11px}}';
write('editorial/exhibition.css',css+
'\n/* R05.1: contain each exhibition at its real available width without cropping art. */\n#festive.editorial-exhibition,#editorial-entry,#editorial-entry .editorial-feature,#festive .editorial-order{width:100%;max-width:100%;min-width:0;box-sizing:border-box}#editorial-entry .feature-inner,#editorial-entry .feature-inner>*{min-width:0;max-width:100%;box-sizing:border-box}#editorial-entry .feature-brand,#editorial-entry .feature-title,#editorial-entry .feature-en,#editorial-entry .feature-kicker,#editorial-entry .feature-ref,#editorial-entry .feature-deck,#editorial-entry .feature-status,#editorial-entry .feature-enter,#editorial-entry figcaption{white-space:normal;overflow-wrap:anywhere;word-break:normal}#editorial-entry .feature-grid{width:100%;max-width:880px;margin-inline:auto}#editorial-entry .feature-grid.four{max-width:680px}#editorial-entry .feature-grid img,#editorial-entry .feature-panorama{min-width:0;max-width:100%;height:auto;object-fit:contain}#editorial-entry .feature-panorama{max-width:740px;width:min(100%,740px)}#editorial-entry .feature-grid figure{width:100%;max-width:100%}#festive>.festive-pearl-exhibit{position:absolute;left:8vw;right:8vw;top:14px;width:auto;max-width:none;margin:0;transform:none}#festive .editorial-order>*{min-width:0;max-width:100%;box-sizing:border-box}#festive .editorial-order .hs-order-table{table-layout:fixed;width:100%;max-width:100%;overflow-wrap:anywhere}#festive .editorial-order input,#festive .editorial-order textarea,#festive .editorial-order button{max-width:100%;box-sizing:border-box}#festive .editorial-order{overflow-wrap:anywhere}#editorial-entry .feature-brand[lang=en],#editorial-entry .feature-title[lang=en]{font-family:Cinzel,"Zhuque Fangsong",serif}#editorial-entry .feature-brand[lang=zh-Hant]{font-family:"Zhuque Fangsong","朱雀仿宋",serif}@media(max-width:650px){#festive>.festive-pearl-exhibit{left:5vw;right:5vw;top:10px}#editorial-entry .feature-grid{max-width:420px}#editorial-entry .feature-grid.four{max-width:420px}#editorial-entry .feature-brand{font-size:clamp(32px,9vw,42px)}#editorial-entry .feature-enter{white-space:normal}}');
function image(file,alt){assert(fs.existsSync(path.join(root,file.slice(1))),'Missing exhibition artwork '+file);return '<img loading="lazy" src="'+e(file)+'" alt="'+e(alt)+'">';}
function grid(items,isGold,lang){return '<div class="feature-grid'+(isGold?' four':'')+'">'+items.map(n=>{const [zh,en]=names[n],id='bp-1-'+n;return '<figure id="'+id+'">'+image('/images/festive/imprint-r02/'+id+'-front.png',lang==='en'?en:zh)+'<figcaption>'+e(lang==='en'?en:zh)+'</figcaption></figure>';}).join('')+'</div>';}
function feature({id,style,brand,title,en,kicker,ref,deck,art,status},lang){const prefix=lang==='en'?'/en':'';
return '<section class="editorial-feature feature-'+style+'" id="edition-'+id+'" data-editorial-unit="'+id+'" aria-labelledby="feature-'+id+'-title" data-hs-no-translate><div class="feature-inner"><p class="feature-kicker" lang="en">'+e(kicker)+'</p><h2 class="feature-brand" id="feature-'+id+'-title" lang="'+(lang==='en'?'en':'zh-Hant')+'">'+e(brand)+'</h2><p class="feature-title" lang="'+(lang==='en'?'en':'zh-Hant')+'">'+e(title)+'</p><p class="feature-en" lang="en">'+e(en)+'</p><p class="feature-ref">'+e(ref)+'</p><p class="feature-deck">'+e(deck)+'</p>'+art+(status?'<p class="feature-status">'+e(status)+'</p>':'')+'<a class="feature-enter" href="'+prefix+'/editorial/'+id+'/">'+(lang==='en'?'Read the complete edition':'展讀完整專題')+'</a></div></section>';}
function legacyEssay(old,lang){const essay=old.match(/<div class="festive-essay">[\s\S]*?<\/div>/),notes=old.match(/<details class="festive-notes">[\s\S]*?<\/details>/);assert(essay&&notes,'Legacy editorial prose unavailable');
let t=essay[0].replace(/<p>《斒斕》以伯利恆之星統領二十件[\s\S]*?<\/p>/,'<p>《斒斕》節日慶典以伯利恆之星統領六件中國聖經藝術作品。珠母映光，金絲引光，珍珠聚光，漆地承光。光不是為了彰顯自身，而是為了引人歸向基督。</p>').replace(/<p>BANLAN brings Chinese calligraphy[\s\S]*?<\/p>/,'<p>BANLAN Sacred Celebrations unites six works of calligraphy and sacred art in the light of Bethlehem. Their luminous materials invite us beyond the artwork toward Jesus Christ.</p>');
return '<article class="essay"><h3>'+ (lang==='en'?'The One Thing Needed — full devotional reading':'不可少的只有一件・完整專題研讀')+'</h3>'+t+notes[0]+'</article>';}
for(const lang of ['zh','en']){
 const prefix=lang==='en'?'en/':'',file=prefix+'index.html';let home=read(file);
 const begin=home.indexOf('<section class="section festive-exhibit" id="festive">'),end=home.indexOf('<section class="section" id="volumes">',begin);
 assert(begin>=0&&end>begin,'Legacy exhibition boundaries missing '+file);
 const old=home.slice(begin,end),pearl=old.match(/<div class="festive-pearl-rule festive-pearl-exhibit"[\s\S]*?<\/div>/),order=old.match(/<section class="hs-christmas-order" id="festive-order"[\s\S]*?<\/section>/),ended=old.match(/<p id="festive-order-ended"[^>]*>[\s\S]*?<\/p>/);
 assert(pearl&&order&&ended,'Legacy ornament or ordering anchor missing');
 const isEn=lang==='en';
 const springArt='<div class="feature-grid">'+previews.map(([id,zh,en])=>'<figure>'+image('/images/leaves/'+id+'.webp',isEn?en:zh)+'<figcaption>'+e(isEn?en:zh)+'</figcaption></figure>').join('')+'</div>';
 const features=[
 {id:'celebrations',style:'red',brand:isEn?'BANLAN':'斒斕',title:isEn?'Sacred Celebrations':'節日慶典｜不可少的只有一件',en:isEn?'The One Thing Needed':'The One Thing Needed',kicker:'HOLY SPIRIT FM · BANLAN',ref:isEn?'Luke 10:38–42':'路加福音 10:38–42',deck:isEn?'Six luminous works of sacred art lead us from celebration to the one thing that is needed: Christ himself.':'六葉節慶星光，從道成肉身到復活得勝，定睛那不可少的一件。',art:grid(ids,false,lang),status:isEn?'Six works · Front publication proofs':'六葉 · 正面出版校樣'},
 {id:'faithfulness',style:'gold',brand:isEn?'Golden Cloud Screen':'金雲四聯',title:isEn?'Steadfast Love and Faithfulness':'慈愛與信實',en:isEn?'A Biblical Love Story':'Steadfast Love and Faithfulness',kicker:'HOLY SPIRIT FM · GOLDEN CLOUD SCREEN',ref:isEn?'Genesis 24:27':'創世記 24:27',deck:isEn?'A well, a prayer, a journey, a meeting: four connected paintings trace the story of Isaac and Rebekah and the faithful guidance of God.':'一口古井，一次禱告，一段遠行，一場相逢。四聯金地屏風述說神的慈愛與信實。',art:image('/images/festive/tosa-r10/gc-r07-four-panel-art.webp',isEn?'Four-panel original artwork':'金雲四聯原畫').replace('<img ','<img class="feature-panorama" ')+grid(gold,true,lang),status:isEn?'Four works · One continuous narrative':'四葉 · 一幅完整畫境'},
 {id:'spring',style:'spring',brand:isEn?'Spring Edition':'春日溪畔',title:isEn?'Beside Restful Waters':'可安息的水邊',en:isEn?'Southern Song Flower-and-Bird Art':'Beside Restful Waters',kicker:isEn?'HOLY SPIRIT FM · SPRING EDITION':'聖靈FM · 春日特典',ref:isEn?'Psalm 23:1–3':'詩篇 23:1–3',deck:isEn?'The LORD is my shepherd; he leads me beside restful waters. Ten leaves of Southern Song-inspired flower-and-bird art contemplate creation under his care.':'耶和華是我的牧者，祂領我到可安息的水邊。南宋工筆花鳥十聯，以春水相連，見證牧者的眷顧與心靈的安息。',art:springArt,status:isEn?'Related existing preview works · Final ten-leaf edition in preparation':'相關既有預覽作品 · 十聯定稿陸續收入'}
 ];
 const replacement='<section class="section editorial-exhibition" id="festive" aria-label="'+(isEn?'Thematic editions':'專題出版')+'">'+pearl[0]+'<div id="editorial-entry" aria-label="'+(isEn?'Three thematic editions':'三個專題出版單元')+'">'+features.map(x=>feature(x,lang)).join('')+'<p class="feature-directory"><a class="feature-enter" href="/'+prefix+'editorial/">'+(isEn?'All thirteen editorial units':'展讀全部編輯單元')+'</a></p></div><div class="editorial-order">'+order[0].replace(/《斒斕》第一冊・喜慶節日｜十枚一套/g,'節日作品組合｜十枚一套').replace(/Radiance · Volume I: Festive Celebrations \| Ten bookmarks per set/g,'Festive bookmark assortment | Ten bookmarks per set').replace(/第一冊十枚套裝/g,'十枚作品組合')+ended[0]+'</div></section>';
 home=home.slice(0,begin)+replacement+home.slice(end);
 const earlier=/<aside class="section" id="editorial-entry"[\s\S]*?<\/aside>/;assert(earlier.test(home),'Duplicate editorial entrance missing');home=home.replace(earlier,'');
 home=home.replace('<span class="index-zh">斒斕</span>','<span class="index-zh">專題</span>').replace('<span class="index-en" lang="en">Radiance</span>','<span class="index-en" lang="en">Editions</span>');
 home=home.replace('</head>','<link rel="stylesheet" href="/editorial/exhibition.css?v=R05.1"></head>');
 assert((home.match(/id="editorial-entry"/g)||[]).length===1);assert(!home.includes('一套二十葉 · 雙十葉冊'));write(file,home);
 const red=prefix+'editorial/celebrations/index.html';let page=read(red);const pos=page.lastIndexOf('</div></section>');assert(pos>0);page=page.slice(0,pos)+legacyEssay(old,lang)+page.slice(pos);write(red,page);
 const faith=prefix+'editorial/faithfulness/index.html';page=read(faith).replace('斒斕 BANLAN · 金雲四聯 A Biblical Love Story','聖靈FM · 金雲四聯 A Biblical Love Story');write(faith,page);
 for(const id of [...ids,...gold]){
   const detail=prefix+'festive/bp-1-'+id+'/index.html';let html=read(detail),unit=ids.includes(id)?'celebrations':'faithfulness',label=ids.includes(id)?(isEn?'Read BANLAN · Sacred Celebrations':'展讀斒斕・節日慶典'):(isEn?'Read the Golden Cloud Screen':'展讀慈愛與信實・金雲四聯');
   html=html.replace(/<a href="\.\.\/\.\.\/#festive">[\s\S]*?<\/a>/g,'<a href="/'+prefix+'editorial/'+unit+'/">'+e(label)+'</a>');
   html=html.replace(/<p>《斒斕》以伯利恆之星統領二十件[\s\S]*?<\/p>/,'<p>《斒斕》節日慶典以伯利恆之星統領六件中國聖經藝術作品。光不是為了彰顯自身，而是為了引人歸向基督。</p>').replace(/<p>BANLAN brings Chinese calligraphy[\s\S]*?<\/p>/,'<p>BANLAN Sacred Celebrations brings together six works in the light of Bethlehem.</p>');
   write(detail,html);
 }
}
console.log('R05: three full-width peer exhibitions, legacy duplicate gallery removed, original six-leaf study retained, ten detail links reassigned');

// Distinguish the gold-screen collection from BANLAN on the preserved individual routes.
const context={
 zh:{theme:'慈愛與信實',edition:'金雲四聯',scriptureRef:'創世記 24:27（和合本）',scripture:['說：「耶和華我主人亞伯拉罕的神是應當稱頌的，因他不斷地以慈愛信實待我主人。至於我，耶和華在路上引領我，直走到我主人的兄弟家裡。」'],body:'一口古井，一次禱告，一段遠行，一場相逢。創世記二十四章記述以撒與利百加的婚姻，見證神的慈愛與信實。四聯以金雲分合畫境，願我們在盼望、相愛與等候中信靠主。',notes:'杏花的聖經意象參見耶利米書1:11–12、民數記17:8–10、出埃及記25:31–40。完整經文與藝術導讀見金雲四聯專題。'},
 en:{theme:'Steadfast Love and Faithfulness',edition:'Golden Cloud Screen',scriptureRef:'Genesis 24:27 (KJV)',scripture:['And he said, Blessed be the LORD God of my master Abraham, who hath not left destitute my master of his mercy and his truth: I being in the way, the LORD led me to the house of my master’s brethren.'],body:'A well, a prayer, a journey, a meeting. Genesis 24 tells of Isaac and Rebekah’s marriage and bears witness to God’s steadfast love and faithfulness. Golden clouds connect the four scenes. May we trust the Lord in hope, love and waiting.',notes:'The almond imagery draws on Jeremiah 1:11–12, Numbers 17:8–10 and Exodus 25:31–40. Read the complete Golden Cloud Screen edition for the full passages and artistic studies.'}
};
const conclusions={
 '06':{zh:'願我們的盼望始終繫於信實的耶穌基督。',en:'May our hope always rest in the faithful Jesus Christ.'},
 '04':{zh:'願我們學習彼此相愛，效法為我們捨己的耶穌基督。',en:'May we love one another after the example of Jesus Christ, who gave himself for us.'},
 '05':{zh:'願我們以信實相守，常在那以永恆之愛愛我們的耶穌基督。',en:'May our faithfulness to one another abide in the everlasting love of Jesus Christ.'},
 '10':{zh:'願我們在神的引領中認識奇妙策士、救主耶穌基督。',en:'May we know our Wonderful Counsellor and Saviour, Jesus Christ, through God’s guidance.'}
};
const raw=read('festive-data.js'),data=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));
const enRaw=read('i18n/bilingual.js'),enEnd=enRaw.indexOf(';\n'),enStart=enRaw.indexOf('=')+1;
assert(enEnd>enStart,'Bilingual bundle missing');
const english=JSON.parse(enRaw.slice(enStart,enEnd));
for(const x of data.items){
 const id=x.id.slice(-2);
 x.editorialUnit=x.id.startsWith('bp-2-')?'spring':gold.includes(id)?'faithfulness':'celebrations';
 if(x.editorialUnit==='faithfulness'){
  const before=x.conclusion;
  x.conclusion=conclusions[id].zh;
  english.dictionary[x.conclusion]=conclusions[id].en;
  english.dictionary[before]=conclusions[id].en;
  english.items[x.id].conclusion=conclusions[id].en;
 }
}
data.body=data.body.replace(/《斒斕》以伯利恆之星統領二十件[^\n]+/,'《斒斕》節日慶典以伯利恆之星統領六件中國聖經藝術作品。珠母映光，金絲引光，珍珠聚光，漆地承光。光不是為了彰顯自身，而是為了引人歸向基督。');
english.body=english.body.replace(/BANLAN brings Chinese calligraphy[^\n]+/,'BANLAN Sacred Celebrations unites six works of calligraphy and sacred art in the light of Bethlehem. Their luminous materials invite us beyond the artwork toward Jesus Christ.');
data.editorialPolicy={version:'R05',format:'各編輯單元具有獨立的統領經文及專題詮釋。斒斕節日慶典六葉、金雲四聯四葉、春日特典獨立。',shareGate:'作品保留永久分享入口。缺正面、原畫或分享頁不得標為已發布。'};
write('festive-data.js','window.HSFestive='+JSON.stringify(data)+';\n');
write('i18n/bilingual.js',enRaw.slice(0,enStart)+JSON.stringify(english)+enRaw.slice(enEnd));
write('editorial/share-context.js','window.HSEditorialShare='+JSON.stringify({context,conclusions})+';\n');
for(const lang of ['zh','en']){
 const prefix=lang==='en'?'en/':'',ctx=context[lang],isEn=lang==='en';
 for(const id of gold){
  const file=prefix+'festive/bp-1-'+id+'/index.html';let html=read(file),conclusion=conclusions[id][lang];
  const heading=names[id][isEn?1:0]+' · '+ctx.edition+' · Holy Spirit FM';
  html=html.replace('</head>','<script src="/editorial/share-context.js"></script></head>');
  html=html.replace(/(<title>)[\s\S]*?(<\/title>)/,'$1'+e(heading)+'$2').replace(/(<meta property="og:title" content=")[^"]*(")/,'$1'+e(heading)+'$2');
  html=html.replace(/(<p class="kicker">)[\s\S]*?(<\/p>)/,'$1'+e('Holy Spirit FM · '+ctx.edition)+'$2');
  html=html.replace(/(<header class="festive-share-hero">[\s\S]*?<\/h1><p>)[\s\S]*?(<\/p><\/header>)/,'$1'+e(ctx.theme)+'$2');
  html=html.replace(/(<span class="gc-r07-art-title">)[\s\S]*?(<\/span>)/,'$1'+e(ctx.theme)+'$2').replace(/(<p class="festive-work-conclusion">)[\s\S]*?(<\/p>)/,'$1'+e(conclusion)+'$2');
  const passage='<h2>'+e(ctx.theme)+'</h2><figure class="festive-scripture"><figcaption>'+e(ctx.scriptureRef)+'</figcaption><blockquote><p><sup>27</sup>'+e(ctx.scripture[0])+'</p></blockquote></figure><div class="festive-essay"><p>'+e(ctx.body)+'</p></div><details class="festive-notes"><summary>'+e(isEn?'Scripture and art':'聖經與藝術')+'</summary><p>'+e(ctx.notes)+'</p></details>';
  html=html.replace(/<h2>[^<]+<\/h2><figure class="festive-scripture">[\s\S]*?<\/details>/,passage);
  assert(html.includes(ctx.scriptureRef),'Gold passage missing: '+file);
  for(const attr of ['name="description"','property="og:description"'])html=html.replace(new RegExp('(<meta '+attr+' content=")[^"]*(")'),'$1'+e(ctx.theme+' · '+conclusion)+'$2');
  write(file,html);
  const card=prefix+'festive/bp-1-'+id+'/share-card.html';let social=read(card);
  social=social.replace(/(<p class="kicker">)[\s\S]*?(<\/p>)/,'$1'+e('Holy Spirit FM · '+ctx.edition)+'$2').replace(/(<p class="card-theme">)[\s\S]*?(<\/p>)/,'$1'+e(conclusion)+'$2').replace(/(<title>)[\s\S]*?(<\/title>)/,'$1'+e(heading)+'$2');write(card,social);
 }
}
let cross=read('cross-share.js');const hook="opts=window.HSI18N?.share(opts)||opts;";
assert(cross.includes(hook));
cross=cross.replace(hook,hook+"\n  const ctxs=window.HSEditorialShare,code=new URL(opts.link||location.href,document.baseURI).pathname.match(/\\/festive\\/bp-1-(\\d{2})\\//)?.[1],lang=window.HSI18N?.english?'en':'zh';\n  if(opts.festive&&ctxs?.conclusions[code]){const f={...opts.festive,...ctxs.context[lang],conclusion:ctxs.conclusions[code][lang],verseStart:27};const heading=f.title+' · '+f.subject;f.fullText=[heading,f.verse,f.description,f.conclusion,f.theme,f.scriptureRef,...f.scripture,f.body,opts.link].join('\\n\\n');opts={...opts,title:f.title+' · '+f.edition,text:[heading,f.verse,f.message,f.conclusion].join('\\n'),festive:f};}\n");
cross=cross.replace("opts.festive?'斒斕 · 十架分享':'十架分享'","opts.festive?(opts.festive.edition?opts.festive.edition+' · 十架分享':'斒斕 · 十架分享'):'十架分享'").replace("tt[0].textContent='聖靈FM · 節慶星光特別版';","tt[0].textContent=opts.festive.edition?'Holy Spirit FM · '+opts.festive.edition:'聖靈FM · 節慶星光特別版';").replace("heading.textContent='不可少的只有一件';","heading.textContent=opts.festive.theme||'不可少的只有一件';").replace("add('h3','不可少的只有一件');","add('h3',opts.festive.theme||'不可少的只有一件');").replace("n.textContent=38+i;","n.textContent=(opts.festive.verseStart||38)+i;");
write('cross-share.js',cross);
console.log('R05: Genesis 24:27 context replaces the former Luke 10 framing for the four gold-screen routes and share dialogs');
