'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'dist'),src=__dirname,site=path.dirname(src);
const read=(p)=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),out=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s);};
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const e=esc, pad=n=>String(n).padStart(2,'0'), leafNo=n=>String(n).padStart(3,'0');
const app=read(path.join(site,'app.js')),start=app.indexOf('const volumes=')+14,end=app.indexOf('];',start);
const volumes=JSON.parse(app.slice(start,end+1)),dict=json(path.join(site,'i18n/volumes-en.json')),bookmarks=json(path.join(site,'bookmarks.json'));
assert.equal(volumes.length,10);assert.equal(volumes.flatMap(v=>v.leaves).length,132);assert.equal(new Set(volumes.flatMap(v=>v.leaves.map(x=>x.number))).size,132);
const existing=new Map(bookmarks.map(x=>[x.number,x]));assert.equal(existing.size,14);
for(const v of volumes)for(const l of v.leaves){const b=existing.get(l.number);if(b){assert.equal(b.volume,v.number);assert.equal(b.title,l.title);assert.equal(b.verse,l.verse);}}
const asset=v=>'/images/cover-'+pad(v.number)+(v.number===5||v.number===10?'.png':'.webp');
const bi=(z,n)=>'<div class="bi"><p lang="zh-Hant">'+e(z)+'</p><p lang="en">'+e(n)+'</p></div>';
const refs=['Psalm 148:13','John 3:16','Proverbs 4:23','Psalm 65:11','James 1:22','Psalm 27:8','John 13:34','Ecclesiastes 3:11','Psalm 119:105','Galatians 5:22–23'];
const kjv=[
["Let them praise the name of the LORD: for his name alone is excellent; his glory is above the earth and heaven."],
["For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."],
["Keep thy heart with all diligence; for out of it are the issues of life."],
["Thou crownest the year with thy goodness; and thy paths drop fatness."],
["But be ye doers of the word, and not hearers only, deceiving your own selves."],
["When thou saidst, Seek ye my face; my heart said unto thee, Thy face, LORD, will I seek."],
["A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another."],
["He hath made every thing beautiful in his time: also he hath set the world in their heart, so that no man can find out the work that God maketh from the beginning to the end."],
["Thy word is a lamp unto my feet, and a light unto my path."],
["But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith,","Meekness, temperance: against such there is no law."]];
const intros=[
["詩篇148篇從諸天到地上，召喚受造萬物讚美造物主。春花與禽鳥的生意、山林與流水的氣象，在本冊不只是自然之美，更引向獨有神的名被尊崇。將花開、鳥鳴、馨香與山林並讀，讓觀物成為感恩與讚美。","Psalm 148 summons creation, from heaven to earth, to praise its Creator. Flowers, birds, mountains and rivers invite us beyond natural beauty toward the glory of God's name. Read blossom, birdsong and fragrance together as occasions for gratitude and praise."],
["約翰福音3:16把救恩的起點放在神的愛，而非人的功績。本冊將回轉、光、福音與新生相連，從迷失走向恩典，從聽見福音走向信靠基督。","John 3:16 locates salvation in God's love rather than human achievement. Return, light, good news and new life become a connected reading: from wandering to grace, from hearing the gospel to trusting Christ."],
["箴言4:23以心為生命的源頭。松竹的節與根不等同經文中的指定象徵，而成為品格的藝術意象。本冊由生長、忍耐、節制與言行誠實，探索內在生命如何化為日常操守。","Proverbs 4:23 places the heart at the source of life's conduct. Pine and bamboo suggest character through artistic analogy rather than a prescribed biblical symbol. Growth, endurance, self-control and truthful conduct trace the relationship between the heart and daily life."],
["詩篇65篇在神的眷顧中觀看年歲與土地的豐盛。婚姻、感恩、杯盞與收成並非無條件的成功應許，而是邀請我們在所領受的一切中認出神的恩典，也在缺乏時學習知足。","Psalm 65 sees the abundance of land and seasons in God's care. Marriage, thanksgiving, a full cup and harvest are not guarantees of worldly success; together they invite gratitude for grace and contentment even in want."],
["雅各書1:22呼召聽道者成為行道者。道路、腳蹤、守望與得勝等題目共同指向信仰的實踐：聖言不只是欣賞的對象，而是今日所要遵行的方向。","James 1:22 calls hearers to become doers. Paths, footsteps, watchfulness and victory point toward embodied faith: Scripture is not merely admired but followed in everyday life."],
["詩篇27:8以神的呼召與人心的回應為核心。安歇水邊、根深葉茂與翅膀下的庇護，在本冊共同指向尋求神的面。安息不是環境毫無患難，而是在患難中仍轉向祂。","Psalm 27:8 centers on God's invitation and the heart's response. Restful waters, deeply rooted trees and shelter beneath wings invite us to seek God's face. Rest is not the absence of trouble, but a turning toward him within it."],
["約翰福音13:34以基督如何愛人為彼此相愛的根基。本冊將憐憫、恩慈、供應與牧養並置，從個人內心的愛走向群體中的扶持，使同心成為可見的服事。","John 13:34 grounds mutual love in the way Christ loves us. Compassion, kindness, provision and shepherding move from inward affection toward tangible care within a community."],
["傳道書3:11既肯定神使萬物按時成為美好，也承認人不能參透祂始終的作為。本冊以節期、地方、生活與藝術展開對時間的默想，在有限的人生中學習記念、代禱與等候。","Ecclesiastes 3:11 affirms God's ordering of time while acknowledging the limits of human understanding. Festivals, places, daily life and art invite remembrance, prayer and patience within the bounds of our lives."],
["詩篇119:105以燈與光比喻神的話對道路的指引。本冊讓活水、應許、聖約與救恩歷史相互照應：古老的聖言不是停留在過去，而在今日引導信徒。","Psalm 119:105 describes God's word as a lamp for the path. Living water, promise, covenant and salvation history illuminate one another as ancient Scripture guides believers today."],
["加拉太書5:22–23所列九項品格是聖靈所結的果子。本冊以九種生命形象呈現同一根源的多樣恩典；不是靠外在修飾塑造品格，而是順從聖靈，在愛中結出生命的果實。","Galatians 5:22–23 names nine qualities as the fruit of the Spirit. Nine living images express diverse grace from one source: not character manufactured by outward adornment, but fruit borne through life in the Spirit."]
];
const second={
1:["雅歌的無花果與葡萄描寫春日物候；在讚美的冊別中，春天的復甦成為向造物主感恩的起點。","The fig and vine in the Song mark spring's arrival; within this volume of praise, renewal invites thanksgiving to the Creator."],
2:["先知描寫曠野開花的復興盼望；這一葉與其他春花並讀，讓艱難之地的生命也成為讚美的見證。","Isaiah's blossoming wilderness speaks of restoration. Read alongside the other spring flowers, life in a difficult place becomes an occasion for praise."],
3:["香園的番紅花使人留意受造世界的芬芳；本冊將嗅覺之美與花色、鳥聲相連，擴展讚美的感官語言。","Saffron in the fragrant garden draws attention to creation's scent. Alongside colour and birdsong, fragrance broadens the language of praise."],
4:["斑鳩的聲音在雅歌中報告春日；與本冊花木相應，鳥鳴提醒我們留心受造世界的生機。","The turtledove heralds spring in the Song. Alongside the flowers and trees, its voice invites attention to creation's vitality."],
6:["保羅以馨香比喻基督的知識藉信徒傳揚；本冊由自然芳香進一步轉向生命見證。","Paul uses fragrance to describe the knowledge of Christ spreading through believers. This leaf moves from natural fragrance to the witness of a life."],
15:["何西阿書的橄欖樹意象置於以色列回轉與蒙醫治的脈絡；在救恩冊中，它提醒我們回轉與更新出於神的恩典。","Hosea's olive-tree imagery belongs to Israel's return and healing. In this volume of salvation, it points toward the grace of restoration."],
30:["彼得後書將節制與忍耐置於信心成長的進程中；水滴石穿的成語引向持續的生命操練，而非靠毅力取得救恩。","Second Peter places self-control and perseverance within growth in faith. The idiom invites steady spiritual practice, not salvation earned by effort."],
47:["雅歌中的相愛與鹿的意象，在恩澤冊中引向對婚姻之美的感恩；這一葉不把婚姻視作人人必得的物質福分。","The Song's love and deer imagery invite gratitude for the beauty of marriage, without treating marriage as a blessing guaranteed to every person."],
48:["帖撒羅尼迦前書呼召凡事謝恩；本冊的感恩不僅來自收成，也來自對神在各種境遇中眷顧的信靠。","First Thessalonians calls believers to give thanks in all circumstances. Gratitude is not limited to harvest but rests in trust through every season."],
62:["啟示錄5章以猶大支派的獅子宣告基督得勝；與行道的主題相連，得勝首先歸於基督，信徒以忠心回應。","Revelation 5 announces the victory of the Lion of Judah. Read in a volume about obedience, victory belongs first to Christ and calls forth faithful response."],
76:["耶穌以野地的花引導人信靠天父；在尋求神的冊別中，不掛慮是心轉向父的眷顧，而不是否定生活責任。","Jesus points to wildflowers as an invitation to trust the Father. In this volume, freedom from anxiety means turning toward his care, not denying daily responsibilities."],
77:["耶利米書將信靠神的人比作水旁的樹；在清心仰望中，根深的意義是心的依靠，葉茂則是即使乾旱仍持守盼望的圖景。","Jeremiah likens trust in God to a tree beside water. In this volume, roots evoke reliance on him, and foliage recalls hope sustained even in drought."],
80:["詩篇91篇以翅膀下的庇護表達對神的信靠；與水旁樹木和安歇水邊相讀，構成尋求神與安息的共同脈絡。","Psalm 91 pictures trust as shelter under wings. Read with trees beside water and quiet streams, it joins the volume's theme of seeking God and finding rest."],
90:["雅歌的隱基底香花描寫所愛者的珍貴；本冊以此默想彼此珍惜，在基督愛的命令下學習以恩慈相待。","The fragrant blossom of En-gedi evokes the beloved's preciousness in the Song. Within this volume, it invites mutual appreciation and kindness under Christ's command to love."]
};
// Use the same published font families as the original standalone website.
// Bundle the pinned Chinese font and Cinzel locally so visitors do not depend on a CDN.
const os=require('node:os'),cp=require('node:child_process');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hsfm-fonts-'));
const fontRoot=path.join(root,'editorial','fonts');fs.mkdirSync(fontRoot,{recursive:true});
try{
 const tarball=cp.execFileSync('npm',['pack','@free-fonts/zhuque-fangsong@1.0.0','--pack-destination',tmp,'--silent'],{encoding:'utf8',timeout:120000}).trim().split('\n').pop();
 cp.execFileSync('tar',['-xzf',path.join(tmp,tarball),'-C',tmp],{timeout:30000});
 const pkg=path.join(tmp,'package');
 fs.cpSync(path.join(pkg,'fonts'),path.join(fontRoot,'fonts'),{recursive:true});
 fs.copyFileSync(path.join(pkg,'zhuque-fangsong.css'),path.join(fontRoot,'zhuque-fangsong.css'));
 if(fs.existsSync(path.join(pkg,'LICENSE')))fs.copyFileSync(path.join(pkg,'LICENSE'),path.join(fontRoot,'Zhuque-LICENSE'));
 const cinzel='/tmp/Cinzel.ttf';assert(fs.existsSync(cinzel),'Canonical Cinzel source missing');
 fs.copyFileSync(cinzel,path.join(fontRoot,'Cinzel.ttf'));
 const cormorant=path.join(fontRoot,'CormorantGaramond.ttf');
 cp.execFileSync('curl',['-fL','--retry','3','--max-time','90','https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf','-o',cormorant],{timeout:120000});
 for(const family of ['cinzel','cormorantgaramond'])cp.execFileSync('curl',['-fL','--retry','3','--max-time','45','https://raw.githubusercontent.com/google/fonts/main/ofl/'+family+'/OFL.txt','-o',path.join(fontRoot,family+'-OFL.txt')],{timeout:60000});
 assert(fs.statSync(path.join(fontRoot,'Cinzel.ttf')).size>10000);
 assert(fs.statSync(cormorant).size>10000);
 assert(read(path.join(fontRoot,'zhuque-fangsong.css')).includes('Zhuque Fangsong'));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
const typography=`@import url('/editorial/fonts/zhuque-fangsong.css');
@font-face{font-family:Cinzel;src:url('/editorial/fonts/Cinzel.ttf') format('truetype');font-weight:400 900;font-style:normal;font-display:swap}
@font-face{font-family:"Cormorant Garamond";src:url('/editorial/fonts/CormorantGaramond.ttf') format('truetype');font-weight:300 700;font-style:normal;font-display:swap}
:root{--zh:"Zhuque Fangsong","朱雀仿宋","Noto Serif CJK TC",serif;--en:"Cormorant Garamond","Zhuque Fangsong","朱雀仿宋",Georgia,serif;--seal:"Cinzel","Zhuque Fangsong","朱雀仿宋",Georgia,serif}
body{font-family:var(--zh);font-size:clamp(17px,1.4vw,20px);font-weight:400}
[lang="zh-Hant"]{font-family:var(--zh)}
[lang="en"]{font-family:var(--en)}
html[lang=en] body{font-family:var(--en)}
h1,h2,h3,h4,strong,.editorial-scripture figcaption{font-weight:400}
h1,h2,h3,h4,.topic-grid strong,.cover-grid strong{font-family:var(--zh)}
h1 span[lang=en],h2 span[lang=en],h3 span[lang=en],h4 span[lang=en],.topic-grid span[lang=en],.cover-grid span[lang=en],.unit-mast nav a[lang=en],.eyebrow,.ref,.scripture-pair [lang=en] .translation,.number{font-family:var(--seal);font-weight:400}
h1,h2,h3,h4{letter-spacing:.04em}
h1 span[lang=en],h2 span[lang=en],h3 span[lang=en],h4 span[lang=en]{letter-spacing:.035em}
.scripture-pair>div[lang="zh-Hant"] blockquote{font-family:var(--zh)}
.scripture-pair>div[lang="en"] blockquote,.bi>p[lang="en"],p[lang="en"]:not(.eyebrow):not(.ref){font-family:var(--en)}
.scripture-pair blockquote{font-size:1.04em;line-height:1.8}
.unit-mast a,.unit-index a,.chapter a,.work a{overflow-wrap:anywhere}
[lang="he"]{font-family:"Noto Serif Hebrew","Times New Roman",serif}
`;
const css=read(path.join(src,'index.html')).match(/<style>([\s\S]*?)<\/style>/)[1]+
'.unit-mast{max-width:1120px;margin:auto;padding:1.5rem;display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}.unit-mast a{display:inline-block}.unit-cover{width:clamp(100px,20vw,180px);height:auto;object-fit:contain;display:block;margin:1.4rem auto}.unit-nav{max-width:1120px;margin:auto;padding:1rem 1.25rem;display:flex;flex-wrap:wrap;gap:.75rem}.unit-index{max-width:1120px;margin:auto;padding:1.5rem}.unit-index h2{font-size:2rem}.cover-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1rem}.cover-grid a,.topic-grid a{display:block;text-decoration:none;border-top:1px solid currentColor;padding-top:.8rem}.cover-grid img{display:block;width:100%;height:auto;object-fit:contain}.cover-grid span,.topic-grid span{display:block}.topic-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.25rem}.topic-grid a{padding:1.2rem;border:0}.unit-group{margin:2.5rem 0 1.5rem;border-top:1px solid currentColor;padding-top:1rem}.unit-group h3{font-size:1.65rem}.leaf-card img{width:100%;max-width:120px;height:auto;object-fit:contain;display:block}.leaf-card{min-width:0;overflow-wrap:anywhere}.leaf-card .status{font-size:.85rem}.leaf-card h3{font-size:1.25rem}.leaf-card a{display:block;margin:.5rem 0}.panel-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:1.8rem 0}.panel-strip img{width:100%;height:auto;display:block;object-fit:contain}.bi{display:flex;flex-direction:column}.bi p{margin:.45em 0}html[lang=en] .bi p[lang=en]{order:-1}html[lang=en] .scripture-pair>div[lang=en]{order:-1}html[lang=en] h2,html[lang=en] h3{display:flex;flex-direction:column}html[lang=en] h2 span[lang=en],html[lang=en] h3 span[lang=en]{order:-1;font-size:1em}html[lang=en] .english-first{order:-1}.reader-nav a{margin-right:1rem}.volume{background:#f2efe5;color:#38493e}.unit-index a:focus-visible{outline-offset:3px}@media(max-width:680px){.cover-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.topic-grid{grid-template-columns:1fr}.unit-mast{padding:1rem}.unit-index{padding:1rem}}';
const fontFaces=typography.slice(0,typography.indexOf(':root'));
out('editorial/unit.css',fontFaces+css+'\n'+typography.slice(typography.indexOf(':root')));
out('editorial/home-fonts.css',fontFaces+
'#editorial-entry{font-family:"Zhuque Fangsong","朱雀仿宋",serif}#editorial-entry h2,#editorial-entry strong{font-family:"Zhuque Fangsong","朱雀仿宋",serif;font-weight:400}#editorial-entry [lang=en],#editorial-entry .kicker{font-family:Cinzel,"Zhuque Fangsong",serif;font-weight:400}#editorial-entry a{font-family:"Zhuque Fangsong","朱雀仿宋",serif}');
for(const file of ['index.html','en/index.html']){let home=read(path.join(root,file));assert(home.includes('id="editorial-entry"'));home=home.replace('</head>','<link rel="stylesheet" href="/editorial/home-fonts.css?v=R04-fonts"></head>');out(file,home);}
const thematic=read(path.join(src,'index.html')),matches=[...thematic.matchAll(/<section class="collection (red|gold|spring)" id="([^"]+)">([\s\S]*?)<\/section>/g)];assert.equal(matches.length,3);
const topics=[['celebrations','不可少的只有一件','The One Thing Needed','red'],['faithfulness','慈愛與信實','Steadfast Love and Faithfulness','gold'],['spring','春日溪畔——可安息的水邊','Beside Restful Waters','spring']];
const langPath=(lang,p)=>(lang==='en'?'/en':'')+p;
function shell({lang,title,en,route,body}){const here=langPath(lang,route),other=langPath(lang==='en'?'zh':'en',route);return '<!doctype html><html lang="'+(lang==='en'?'en':'zh-Hant')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(lang==='en'?en:title)+' · Holy Spirit FM</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/editorial/unit.css?v=R04-fonts"></head><body><header class="unit-mast"><a href="'+langPath(lang,'/')+'">聖靈FM · Holy Spirit FM</a><nav aria-label="Language"><a href="'+langPath('zh',route)+'"'+(lang==='zh'?' aria-current="page"':'')+'>繁體中文</a><a href="'+langPath('en',route)+'"'+(lang==='en'?' aria-current="page"':'')+' lang="en">English</a></nav><a href="'+langPath(lang,'/editorial/')+'">'+(lang==='en'?'All editorial units':'全部編輯單元')+'</a></header><main data-editorial-template="r03">'+body+'</main><footer><a href="'+langPath(lang,'/editorial/')+'">返回編輯單元 · All editorial units</a> · <a href="'+langPath(lang,'/')+'">Holy Spirit FM</a></footer></body></html>'}
function writePage(route,title,en,body){for(const lang of ['zh','en']){const content=typeof body==='function'?body(lang):body;out(langPath(lang,route).slice(1)+'index.html',shell({lang,title,en,route,body:content}));}}
function langLinks(s,lang){return s.replace(/href="\.\.\/en\//g,'href="/en/').replace(/href="\.\.\/(festive\/[^"]+)"/g,(_,p)=>'href="'+langPath(lang,'/'+p)+'"').replace(/href="\.\.\/#festive"/g,'href="'+langPath(lang,'/')+'#festive"').replace(/src="\.\.\/images\//g,'src="/images/').replace(/\/images\/festive\/bp-1-(\d{2})-front\.(jpg|png|webp)/g,'/images/festive/imprint-r02/bp-1-$1-front.png').replace(/\/images\/festive\/gc-r07-four-panel-art\.webp/g,'/images/festive/tosa-r10/gc-r07-four-panel-art.webp');}
for(const [i,t] of topics.entries()){const [id,title,en,theme]=t;const match=matches.find(m=>m[2]===id);assert(match);let content=match[3];if(id==='faithfulness'){const strip='<div class="panel-strip" aria-label="E19 four-panel exhibition">'+['06','04','05','10'].map(n=>'<a href="../festive/bp-1-'+n+'/"><img loading="lazy" src="/images/festive/imprint-r02/bp-1-'+n+'-front.png" alt="Panel '+n+'"></a>').join('')+'</div>';content=content.replace('<figure class="screen">',strip+'<figure class="screen">');}
writePage('/editorial/'+id+'/',title,en,lang=>'<section class="collection '+theme+'" id="'+id+'">'+langLinks(content,lang)+'</section>');}
function scripture(v){const n=v.number-1,verse=Number(v.verse.match(/:(\d+)/)[1]),zh=v.number===10?['聖靈所結的果子，就是仁愛、喜樂、和平、忍耐、恩慈、良善、信實、','溫柔、節制。這樣的事沒有律法禁止。']:[v.scripture];assert.equal(zh.length,kjv[n].length);const paras=a=>a.map((t,i)=>'<p><sup>'+(verse+i)+'</sup>'+e(t)+'</p>').join('');return '<figure class="editorial-scripture"><figcaption>'+e(v.verse)+' · <span lang="en">'+refs[n]+'</span></figcaption><div class="scripture-pair"><div lang="zh-Hant"><p class="translation">和合本（1919）</p><blockquote>'+paras(zh)+'</blockquote></div><div lang="en"><p class="translation">King James Version (KJV)</p><blockquote>'+paras(kjv[n])+'</blockquote></div></div></figure>';}
const bibleBooks={"歌":"Song of Songs","賽":"Isaiah","伯":"Job","林後":"2 Corinthians","詩":"Psalm","傳":"Ecclesiastes","創":"Genesis","何":"Hosea","路":"Luke","約":"John","徒":"Acts","太":"Matthew","箴":"Proverbs","羅":"Romans","彼後":"2 Peter","林前":"1 Corinthians","弗":"Ephesians","雅":"James","腓":"Philippians","提後":"2 Timothy","西":"Colossians","帖前":"1 Thessalonians","可":"Mark","民":"Numbers","哀":"Lamentations","申":"Deuteronomy","耶":"Jeremiah","啟":"Revelation","彼前":"1 Peter","代上":"1 Chronicles","加":"Galatians","來":"Hebrews","斯":"Esther","出":"Exodus","利":"Leviticus","提前":"1 Timothy"};
const englishRef=x=>x.replace(/([\u3400-\u9fff]+)(?=\d)/g,(m)=>bibleBooks[m]?bibleBooks[m]+' ':m).replace(/、/g,', ').replace(/；/g,'; ').replace(/（導讀）/g,' (further reading)').replace(/（V74原導讀保留）/g,' (earlier reading retained)');
function leaf(v,l,lang){const b=existing.get(l.number),id=b?.src.match(/\/(bm\d+)\.webp$/)?.[1],title=dict[l.title]||l.title,motif=dict[l.motif]||dict[l.motif.split('｜')[0]]||'',vref=englishRef(l.verse);const image=b?'<a href="'+langPath(lang,'/share/'+id+'/')+'"><img loading="lazy" src="/'+e(b.src)+'" alt="'+e(l.title+' / '+title)+'"></a>':'';return '<article class="chapter leaf-card" data-leaf="'+leafNo(l.number)+'" data-artwork="'+(b?'preview':'catalogue')+'">'+image+'<p class="eyebrow">'+leafNo(l.number)+'</p><h3>'+e(l.title)+'<span lang="en">'+e(title)+'</span></h3><p class="ref">'+e(l.verse)+' · '+e(vref)+'</p>'+bi(l.motif.split('｜')[0],motif||'')+(l.secondary?'<p class="ref">'+e(l.secondary.replace(/（V74原導讀保留）/g,'（延伸研讀）'))+' · '+e(englishRef(l.secondary))+'</p>':'')+(second[l.number]?bi(...second[l.number]):'')+(b?'<p class="status">既有預覽作品 · Preview artwork</p><a href="'+langPath(lang,'/share/'+id+'/')+'">欣賞與分享 · View and share</a>':'<p class="status">名錄 · Catalogue entry</p>')+'</article>';}
for(const v of volumes){const route='/editorial/lingxi-'+pad(v.number)+'/',n=v.number-1;writePage(route,v.title,v.en,lang=>'<section class="collection volume" id="lingxi-'+pad(v.number)+'"><div class="inside"><header class="intro"><p class="eyebrow">靈溪山澗 · Lingxi · '+pad(v.number)+'</p><h2>'+e(v.title)+'<span lang="en">'+e(v.en)+'</span></h2><a href="'+langPath(lang,'/original/cover-'+pad(v.number)+'/')+'"><img class="unit-cover" src="'+asset(v)+'" alt="'+e(v.title+' / '+v.en)+'"></a>'+scripture(v)+bi(...intros[n])+'</header><section class="unit-group"><h3>畫境<span lang="en">Artistic Tradition</span></h3>'+bi(v.style,dict[v.style]||v.style)+bi(v.technique,dict[v.technique]||v.technique)+'</section><section class="unit-group"><h3>逐葉再讀<span lang="en">Reading the Leaves Anew</span></h3>'+bi('本冊共'+v.leaves.length+'葉，以下沿用原有名錄與葉序；已核對的既有預覽作品附原有分享入口，其餘作品隨專題出版逐步補入。','This volume contains '+v.leaves.length+' catalogue leaves. Existing preview works link to their established sharing pages; further artwork and readings will be added as thematic editions are completed.')+'<div class="chapters">'+v.leaves.map(l=>leaf(v,l,lang)).join('')+'</div></section><section class="unit-group"><h3>綜合研讀<span lang="en">Further Reading</span></h3><p>'+e(v.verse)+' · '+refs[n]+'</p>'+bi('重讀統領經文，並比較各葉的經文脈絡。','Revisit the guiding passage and compare the scriptural contexts of the individual leaves.')+'<a href="'+langPath(lang,'/editorial/')+'">其他編輯單元 · Other editorial units</a></section></div></section>');}
const indexBody=lang=>'<div class="unit-index"><h1>聖經藝術導讀 <span lang="en">Scripture, Calligraphy &amp; Art</span></h1>'+bi('專題初編，十冊再編。','Thematic editions and the Lingxi anthology: one creation, two editorial readings.')+'<h2>專題出版 <span lang="en">Thematic Editions</span></h2><div class="topic-grid">'+topics.map(([id,z,en,theme])=>'<a id="'+id+'" class="'+theme+'" href="'+langPath(lang,'/editorial/'+id+'/')+'"><strong>'+z+'</strong><span lang="en">'+en+'</span></a>').join('')+'</div><h2>靈溪山澗 <span lang="en">Lingxi Anthology</span></h2><p>十冊 · 一卷 · 一百三十二葉 / Ten volumes · One scroll · 132 leaves</p><div class="cover-grid">'+volumes.map(v=>'<a href="'+langPath(lang,'/editorial/lingxi-'+pad(v.number)+'/')+'"><img loading="lazy" src="'+asset(v)+'" alt="'+e(v.title)+'"><strong>'+pad(v.number)+' · '+e(v.title)+'</strong><span lang="en">'+e(v.en)+'</span></a>').join('')+'</div></div>';
writePage('/editorial/','聖經藝術導讀','Scripture, Calligraphy & Art',indexBody);
const units=[...topics.map(t=>t[0]),...volumes.map(v=>'lingxi-'+pad(v.number))];out('editorial/units.json',JSON.stringify({template:'r03',units,leafCount:132,previewCount:14},null,2));
for(const lang of ['zh','en'])for(const id of units){const f=path.join(root,langPath(lang,'/editorial/'+id+'/').slice(1),'index.html'),html=read(f);assert(html.includes('data-editorial-template="r03"'));assert(html.includes('editorial-scripture'));for(const m of html.matchAll(/src="(\/images\/[^"]+)"/g))assert(fs.existsSync(path.join(root,m[1].slice(1))),'Missing image '+m[1]);}
console.log('Editorial R03: 13 units × 2 languages, 132 catalogue leaves, 14 matched previews');
require('node:child_process').execFileSync(process.execPath,[path.join(src,'migrate-exhibition.cjs'),root],{stdio:'inherit'});
// Apply the original artwork-derived gold foil surface after the exhibition migration.
require('node:child_process').execFileSync('python3',[path.join(src,'gold-material.py'),root],{stdio:'inherit'});
// Publish exact approved spring edition fronts after the existing thematic assembly.
require('node:child_process').execFileSync('python3',[path.join(src,'spring-r48','publish.py'),root],{stdio:'inherit'});
