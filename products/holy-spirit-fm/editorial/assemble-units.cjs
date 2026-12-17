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
// Recompose only the six festive reading areas using the same canonical typography.
try {
  require('node:child_process').execFileSync('python3',[path.join(src,'festive-reading-r01.py'),root],{stdio:'inherit'});
} catch (error) {
  // Only a verified original-registration rejection may defer the optional
  // new festive reading edition. Other failures still stop the build.
  // The Python stage writes no new fronts or manifest on this exit code.
  if (error.status !== 42) throw error;
  console.warn('::warning::Festive reading R01 deferred; validated imprint fronts retained. Spring and other independent editorial updates may publish.');
}


// Direct Cross sharing on the published editorial exhibits, with independent bilingual readings.
const directSpring=[
['01','bp-2-01','雅歌 2:13','Song of Solomon 2:13','無花果結果，葡萄開花；願我們在萬物復甦之中聽見主的呼喚，起來與祂同行。','Figs ripen and vines blossom; may creation’s renewal remind us to rise and walk with the Lord.'],
['02','bp-2-03','耶利米書 17:8','Jeremiah 17:8','信靠耶和華的人如水旁的樹，炎熱來到仍不懼怕；願我們在乾旱之年仍然結果。','Those who trust the Lord are like trees beside water, unafraid of the heat; may we bear fruit even in seasons of drought.'],
['03','bp-2-07','以賽亞書 35:1','Isaiah 35:1','曠野因神的拯救而歡喜開花；絕壁上的微小生命提醒我們，在荒涼之處仍可仰望祂的復興。','The wilderness rejoices and blossoms at God’s saving work; a small flower on a cliff reminds us to hope for his restoration amid desolation.'],
['04','bp-2-04','雅歌 4:14','Song of Solomon 4:14','香園中的番紅花，使我們想起所愛之人的珍貴；願我們在基督的愛中使身旁的人得著溫暖。','The saffron of the fragrant garden recalls the preciousness of the beloved; may the love of Christ bring warmth to those around us.'],
['05','bp-2-02','馬太福音 28:20','Matthew 28:20','主吩咐門徒教導人遵守祂的話，並應許常與他們同在。願我們所栽培的生命，在基督的教導與同在中成長。','Christ calls his disciples to teach others to obey his words and promises to be with them always. May those we nurture grow in his teaching and presence.'],
['06','bp-2-06','馬太福音 6:28','Matthew 6:28','細看野地的花，便想起天父的眷顧。願我們不被明日的重擔所困，今日先求神的國和神的義。','Consider the flowers of the field and remember the Father’s care. Instead of being burdened by tomorrow, may we seek his kingdom and righteousness today.'],
['07','bp-2-10','哥林多後書 2:15','2 Corinthians 2:15','幽蘭的清芬提醒我們，在神面前，我們是基督的馨香。願我們的生活使人認識救主，而不是追求自己的聲名。','The quiet fragrance of an orchid recalls that we are the aroma of Christ before God. May our lives make the Saviour known rather than seek our own acclaim.'],
['08','bp-2-05','詩篇 91:4','Psalm 91:4','慈翼之下，幼小生命得以安歇。願我們在風雨中投靠信實的神，以祂的信實為盾牌。','Beneath sheltering wings, fragile lives find rest. In the storms of life, may we take refuge in the faithful God whose truth is our shield.'],
['09','bp-2-08','何西阿書 14:6','Hosea 14:6','何西阿書描寫以色列回轉後蒙神醫治，如橄欖樹重新繁茂。願遠離主的心回轉，在祂的恩典中重新生長。','Hosea pictures restored Israel flourishing like an olive tree after returning to God. May wandering hearts return and grow again in his grace.'],
['10','bp-2-09','詩篇 23:1','Psalm 23:1','清水、青草與安歇的生命，見證牧者的眷顧。耶和華是我的牧者，願我們信靠祂的供應，跟隨好牧人耶穌基督。','Quiet waters, green pastures and resting creatures recall the Shepherd’s care. The Lord is my shepherd; may we trust his provision and follow Jesus Christ, the Good Shepherd.']
];
const directLingxi={
bm008:['冬去春來，無花果成熟、葡萄花放香。願我們聽見主的呼喚，在基督裡迎向新的生命，起來與祂同行。','Winter gives way to spring, figs ripen and vines blossom. May we hear the Lord’s invitation, welcome new life in Christ and rise to walk with him.'],
bm010:['神應許荒漠歡喜開花；即使眼前荒涼，仍可仰望祂的復興。願我們在基督裡持守盼望，不因困境而灰心。','God promises that the wilderness will rejoice and blossom. Even amid desolation, may we hope in his restoration and persevere in Christ.'],
bm024:['香園的花草令人想起所愛之人的珍貴。願我們珍惜神所賜的情誼，以基督的恩慈待人，讓愛如花香留在所經之處。','The fragrant garden recalls the preciousness of the beloved. May we treasure God’s gifts of relationship and leave a trace of Christ’s kindness wherever we go.'],
bm025:['斑鳩報春，花開遍地，受造萬物見證造物主的美善。願我們因神的恩典歡喜，以感謝的心迎接每一天。','Turtledoves herald spring and flowers cover the earth, bearing witness to the Creator’s goodness. May we rejoice in God’s grace and greet each day with gratitude.'],
bm033:['保羅說，我們在神面前是基督的馨香。願我們的言行傳揚救主的恩典，讓人所認識的不是我們自己，而是耶穌基督。','Paul says we are the aroma of Christ before God. May our words and actions spread the grace of the Saviour so that others come to know Jesus rather than ourselves.'],
bm020:['何西阿書以橄欖樹的繁茂描寫回轉後的復興。願我們離開迷失的道路，回到慈愛的神面前，在祂的醫治與恩典中重新扎根。','Hosea pictures restoration after returning to God as a flourishing olive tree. May we leave our wandering paths, return to the loving God and take root again in his healing grace.'],
bm034:['彼得勸勉信徒在節制上加忍耐。願我們在微小而持續的操練中忠心，不以自己的毅力換取救恩，而因主的恩典日漸成熟。','Peter urges believers to add perseverance to self-control. May we remain faithful in small daily disciplines, growing by grace rather than seeking to earn salvation through effort.'],
bm027:['雅歌以鹿奔山野描寫所愛之人前來。願彼此相愛的人珍惜相遇的恩典，學習基督的捨己與忠誠，使愛在日常中長存。','The Song pictures the beloved coming like a gazelle over the hills. May those who love one another treasure their meeting as a gift and learn Christ’s self-giving faithfulness in daily life.'],
bm035:['凡事謝恩，是神在基督耶穌裡向我們所定的旨意。願我們不只在豐盛時感恩，也在艱難中記念神的同在與慈愛。','Giving thanks in every circumstance is God’s will for us in Christ Jesus. May we remember his presence and love in hardship as well as abundance.'],
bm031:['猶大支派的獅子已經得勝。願我們不把得勝歸於自己的能力，而在基督已成就的救恩中，勇敢忠心地走今日的道路。','The Lion of the tribe of Judah has overcome. May we trust Christ’s accomplished salvation rather than our own strength, walking today with courage and faithfulness.'],
bm001:['野地的花不勞苦、不紡線，天父仍為它們披上美麗。願我們將掛慮交託給祂，忠心承擔今日的責任，不先背負明日的憂愁。','The flowers of the field neither toil nor spin, yet the Father clothes them beautifully. May we entrust our worries to him, faithfully carrying today’s responsibilities without borrowing tomorrow’s troubles.'],
bm003:['信靠神的人如水旁的樹，根深於水，乾旱之年仍不停止結果。願我們在主的話語中扎根，無論順境逆境，都持守信心。','Those who trust God are like trees beside water, rooted deeply and bearing fruit even in drought. May we be rooted in his word and remain faithful in every season.'],
bm018:['神以翅膀遮蔽投靠祂的人，祂的信實是盾牌。願我們不以環境無風無浪為平安的根據，而以信實的主為藏身之所。','God shelters those who take refuge under his wings; his faithfulness is their shield. May our peace rest not in calm circumstances but in the faithful Lord.'],
bm023:['雅歌以隱基底的鳳仙花比喻所愛者的珍貴。願我們珍惜身邊的人，在基督的愛中彼此尊重，以恩慈使情誼芬芳。','The Song compares the beloved to a fragrant cluster of henna blossoms at En-gedi. May we cherish those near us, honour one another in Christ’s love and let kindness give fragrance to our relationships.']
};
const directRaw=read(path.join(root,'festive-data.js')),directF=JSON.parse(directRaw.slice(directRaw.indexOf('{'),directRaw.lastIndexOf('}')+1));
const directBundleRaw=read(path.join(root,'i18n/bilingual.js')),directBundle=JSON.parse(directBundleRaw.slice(directBundleRaw.indexOf('=')+1,directBundleRaw.indexOf(';\n')));
const directData={};
// Reader-first English editorial copy; keep previous authored text as archival material.
const readerEnglish={
  "s01": "What does it mean to begin again? In this Song of Songs painting, a fig and a flowering vine frame a quiet stretch of water. Spring is an invitation to rise, not merely a change in weather. Christians see in the risen Christ a deeper promise of renewal: our past need not have the final word.",
  "s02": "A flourishing tree owes its strength to what cannot be seen. Jeremiah 17 compares trust in God to roots that reach water even during drought. This Chinese calligraphic blessing is therefore not a promise of uninterrupted success. It invites us to build a life on a faithful God when circumstances change.",
  "s03": "The tiny flower in the cliff is easy to overlook. Its presence invites us to read Isaiah’s promise of a desert transformed by God, rather than to imagine that every hardship has an easy solution. Christian hope rests in the risen Jesus, whose life is stronger than death.",
  "s04": "In a Chinese garden, flowers often speak where words fall short. The Song of Solomon’s fragrant garden celebrates the delight of love. Let this picture invite a practical response: because Christ first loved us, we can make the ordinary places we inhabit more welcoming to others.",
  "s05": "The Chinese expression on this bookmark pictures a teacher’s pupils as an orchard of peach and plum trees. One flowering branch stands for a legacy that can extend far beyond a single life. In Matthew 28:20 Jesus gives his followers a commission: teach others to live by what he taught. The measure of that legacy is not our reputation, but lives formed by his words and sustained by his presence.",
  "s06": "When worry makes tomorrow feel like a burden we must carry today, Jesus asks us to look at the flowers of the field. Matthew 6 is not an invitation to neglect our responsibilities. It is an invitation to trust the Father who knows our needs and to take the next faithful step.",
  "s07": "An orchid does not announce its fragrance; its presence is simply noticed. Paul uses the image of fragrance in 2 Corinthians to describe the knowledge of Christ spreading through his people. The beauty of this artwork is an invitation to ask what others encounter through our lives: self-promotion, or the grace of Jesus?",
  "s08": "A small bird shelters its young among blossoms. The Chinese blessing expresses a desire for safety, but Psalm 91 offers something deeper than a guarantee against difficulty: a God to whom we can turn for refuge. The shelter of his presence is the ground of Christian peace.",
  "s09": "The olive tree in Hosea is a sign of restored life after estrangement from God. The Chinese title also recalls the returning son in Jesus’ parable. Together they invite anyone who feels far from home to discover that repentance is a response to the Father’s grace, not a payment for acceptance.",
  "s10": "Psalm 23 begins with a relationship, not a landscape: the Lord is my shepherd. The open water and small drinking creature are an artistic invitation to rest in his care. Christians recognize that shepherd in Jesus, who lays down his life for the sheep and leads them even through dark valleys.",
  "bm008": "The calligraphy welcomes spring’s arrival. A reader unfamiliar with the Chinese idiom can begin with the fig tree and vine in the Song of Songs: winter gives way to a season of invitation. For a Christian, new beginnings are an occasion to remember the life offered in Christ.",
  "bm010": "A flower in an unlikely place gives visual form to a familiar human question: can hope survive when every apparent way forward has closed? Isaiah’s wilderness imagery points to God’s restoration, and the Christian hope is anchored in Jesus rather than in favourable circumstances.",
  "bm024": "A fragrant path is a Chinese expression that suggests beauty encountered along the way. Read it alongside the Song’s garden imagery as an invitation to cherish love and relationships as gifts. The love of Christ makes everyday kindness an enduring witness.",
  "bm025": "The turtledove in the Song of Songs heralds the arrival of spring. Its call and the flowering branch are small signs of a world worth noticing. Psalm 148 invites us to see such ordinary beauty as an occasion to praise the Creator.",
  "bm033": "Fragrance offers a way to understand influence without applause. In 2 Corinthians, Paul speaks of Christ’s fragrance spreading through believers. This calligraphy and orchid invite a life whose quiet witness points beyond itself to Jesus.",
  "bm020": "An olive tree can flourish again after seasons of barrenness. Hosea uses that image for Israel restored by God’s mercy. For anyone who has wandered from faith, the artwork offers an invitation to return to the One who heals rather than to earn a way back.",
  "bm034": "The Chinese image of dripping water wearing through stone speaks of perseverance over time. Peter’s call to grow in self-control and endurance gives that image a Christian direction: faithfulness in small things, shaped by grace rather than an attempt to earn salvation.",
  "bm027": "The Song of Songs uses the image of a gazelle to express the joy of the beloved’s approach. Here the calligraphy celebrates a precious relationship. Christian love is measured not simply by the joy of finding one another, but by learning to give ourselves faithfully as Christ did.",
  "bm035": "Gratitude is more than a response to a good harvest. Paul’s invitation to give thanks in every circumstance asks us to notice God’s faithfulness in seasons of scarcity as well as abundance. Let this artwork become a reminder to receive each day with a thankful heart.",
  "bm031": "The Lion of Judah in Revelation is a title of Christ, not an invitation to boast about personal power. The artwork invites courage grounded in his victory. Faithfulness becomes possible because our hope rests in what he has accomplished.",
  "bm001": "The flowers of the field do not secure their own future, yet Jesus points to their beauty as evidence of the Father’s care. A Chinese blessing about freedom from worry becomes a practical invitation to pray, trust God and attend faithfully to today.",
  "bm003": "A tree’s hidden roots make its visible growth possible. Jeremiah’s image of a tree beside water speaks to anyone who longs for steadiness amid uncertainty. Christian flourishing begins with trust in God, not with the appearance of success.",
  "bm018": "The desire for safety expressed in this Chinese blessing is shared across cultures. Psalm 91 locates refuge in God’s faithfulness, not in an assurance that every danger will disappear. The sheltering bird makes that invitation to trust tangible.",
  "bm023": "In the Song of Songs, the fragrant blossoms of En-gedi express the preciousness of the beloved. The calligraphy celebrates a fragrance that reaches others. In a Christian reading, it invites us to cherish people as gifts and to make the love of Christ perceptible through kindness."
};
const springEnglishTitles=["Spring Awakens","Rooted and Flourishing","Life Amid Adversity","A Path of Fragrance","A Legacy in Bloom","Free from Anxiety","A Pleasing Fragrance","Safe Under His Wings","The Prodigal Returns","The Lord Is My Shepherd"];
for(const [n,old,refZh,refEn,zh,en] of directSpring){
 const x=directF.items.find(x=>x.id===old),y=directBundle.items[old];assert(x&&y&&x.description&&y.description&&x.message&&y.message&&x.conclusion&&y.conclusion,old);
 const k='s'+n;
 assert(readerEnglish[k],k);const titleEn=springEnglishTitles[Number(n)-1];
 directData[k]={title:{zh:x.title,en:titleEn},ref:{zh:refZh,en:refEn},archiveEnglish:[y.title,refEn,en,y.description,y.message,y.conclusion,'Further reading: '+y.verse].join('\n\n'),reading:{zh:[x.title,refZh,zh,x.description,x.message,x.conclusion,'延伸經文：'+x.verse].join('\n\n'),en:[titleEn,refEn,readerEnglish[k],y.description,y.conclusion,'Further reading: '+y.verse].join('\n\n')},route:'/editorial/spring/'+k+'/',src:'/images/spring/r48/'+k+'-front.png',art:'/images/spring/r48/'+k+'-original.webp',edition:{zh:'春日溪畔',en:'Beside Restful Waters'}};
}
for(const b of bookmarks){
 const k=b.src.match(/\/(bm\d+)\.webp$/)[1],copy=directLingxi[k];assert(copy,k);
 const en=dict[b.title];assert(en,b.title);
 directData[k]={title:{zh:b.title,en},ref:{zh:b.verse,en:englishRef(b.verse)},archiveEnglish:copy[1],reading:{zh:[b.title,b.verse,copy[0]].join('\n\n'),en:[en,englishRef(b.verse),readerEnglish[k]].join('\n\n')},route:'/share/'+k+'/',src:'/'+b.src,art:'/original/'+k+'/',edition:{zh:'靈溪山澗',en:'Lingxi Anthology'}};
}
assert.equal(Object.keys(directData).length,24);
for(const lang of ['zh','en'])assert.equal(new Set(Object.values(directData).map(x=>x.reading[lang])).size,24);
const festiveBilingual={};
const shareContextRaw=read(path.join(root,'editorial/share-context.js'));
const shareContext=JSON.parse(shareContextRaw.slice(shareContextRaw.indexOf('{'),shareContextRaw.lastIndexOf('}')+1));
for(const x of directF.items.filter(x=>x.id.startsWith('bp-1-'))){
 const y=directBundle.items[x.id],code=x.id.slice(-2),isGold=x.editorialUnit==='faithfulness';assert(y&&x.description&&y.description,x.id);
 const z=isGold?shareContext.context.zh:{theme:'不可少的只有一件',scriptureRef:directF.scriptureRef,scripture:directF.scripture,body:directF.body};
 const n=isGold?shareContext.context.en:{theme:'Only One Thing Is Needed',scriptureRef:directBundle.scriptureRef,scripture:directBundle.scripture,body:directBundle.body};
 festiveBilingual[x.id]={zh:[x.title+' · '+x.subject,x.verse,x.description,x.conclusion,z.theme,z.scriptureRef,...z.scripture,z.body].join('\n\n'),en:[y.title+' · '+y.subject,y.verse,y.description,y.conclusion,n.theme,n.scriptureRef,...n.scripture,n.body].join('\n\n')};
}
assert.equal(Object.keys(festiveBilingual).length,10);
for(const lang of ['zh','en'])assert.equal(new Set(Object.values(festiveBilingual).map(x=>x[lang])).size,10);
out('editorial/direct-share-data.js','window.HSEditorialDirectData='+JSON.stringify(directData)+';\nwindow.HSEditorialFestiveBilingual='+JSON.stringify(festiveBilingual)+';\n');
out('editorial/direct-share.js',String.raw`'use strict';
(()=>{
 const data=window.HSEditorialDirectData;
 if(!data||!window.HSShare)return;
 const lang=document.documentElement.lang==='en'?'en':'zh';
 const prefix=lang==='en'?'/en':'';
 function open(id,extra={}){
  const x=data[id];if(!x)return;
  HSShare.open({title:x.title[lang]+' · '+x.edition[lang],link:new URL(prefix+x.route,location.origin).href,src:x.src,artLink:id.startsWith('bm')?prefix+x.art:x.art,text:x.reading[lang],editorialReading:x.reading,...extra});
 }
 window.HSEditorialDirect={open,has:id=>!!data[id]};
 for(const el of document.querySelectorAll('[data-editorial-direct]')){
  const id=el.dataset.editorialDirect,x=data[id];if(!x)continue;
  const b=HSShare.button(()=>open(id),x.title[lang]);
  if(lang==='en'){b.title='Share '+x.title.en;b.setAttribute('aria-label',b.title)}
  el.append(b);
 }
})();
`);
const directMark=id=>'<div class="editorial-cross-entry" data-editorial-direct="'+id+'"></div>';
const festiveMark=id=>'<div class="editorial-cross-entry" data-festive-share="'+id+'"></div>';
const insertHead=(s,tag)=>s.includes(tag)?s:s.replace('</head>',tag+'</head>');
const appendShareAssets=(s,festive=false)=>{
 for(const tag of ['<link rel="stylesheet" href="/cross-share.css">','<link rel="stylesheet" href="/editorial/direct-share.css">','<script src="/i18n/bilingual.js"></script>','<script defer src="/cross-share.js"></script>','<script defer src="/editorial/direct-share-data.js"></script>','<script defer src="/editorial/direct-share.js"></script>']){
  const url=tag.match(/(?:src|href)="([^"]+)"/)[1];
  if(!s.includes(url)&&!s.includes(url.slice(1)+'"'))s=insertHead(s,tag);
 }
 if(festive){
  for(const tag of ['<link rel="stylesheet" href="/festive.css">','<script src="/editorial/share-context.js"></script>','<script defer src="/festive-data.js"></script>','<script defer src="/festive.js"></script>']){
   const url=tag.match(/(?:src|href)="([^"]+)"/)[1];if(!s.includes(url)&&!s.includes(url.slice(1)+'"'))s=insertHead(s,tag);
  }
  if(!s.includes('data-festive-root='))s=s.replace(/<body(?=[\s>])/,'<body data-festive-root="/"');
 }
 return s;
};
out('editorial/direct-share.css','.editorial-cross-entry{display:flex;align-items:center;justify-content:center;min-height:44px;margin:.2rem auto;line-height:1}.editorial-cross-entry .cross-share-button{color:inherit!important;opacity:1;position:static!important}.feature-red .editorial-cross-entry,.collection.red .editorial-cross-entry{color:#fff1d7}.feature-gold .editorial-cross-entry,.collection.gold .editorial-cross-entry{color:#47361d}.feature-spring .editorial-cross-entry,.collection.spring .editorial-cross-entry,.collection.volume .editorial-cross-entry{color:#903d32}.panel-strip>.editorial-panel{min-width:0}.editorial-panel>a{display:block}.editorial-reading{white-space:pre-line;text-align:left;overflow-wrap:anywhere;line-height:1.7}.editorial-reading details{margin:1rem 0}.editorial-reading button{font:inherit;cursor:pointer;padding:.5rem;border:1px solid currentColor;background:transparent;color:inherit}#hs-platform-share.is-spring-share .hs-botanical,#hs-platform-share.is-spring-share .hs-seed-sprig{display:none}#hs-platform-share.is-spring-share .hs-spring-art{display:block;object-fit:cover;pointer-events:none;user-select:none}#hs-platform-share .hs-spring-art{display:none}#hs-platform-share.is-spring-share .hs-spring-art-left,#hs-platform-share.is-spring-share .hs-spring-art-right{position:absolute;top:8px;width:clamp(64px,20%,125px);height:clamp(78px,24vw,155px);z-index:-1;mix-blend-mode:multiply}#hs-platform-share.is-spring-share .hs-spring-art-left{left:5px;object-position:left top;mask-image:radial-gradient(ellipse at 0 0,#000 25%,#000d 44%,transparent 83%)}#hs-platform-share.is-spring-share .hs-spring-art-right{right:5px;object-position:center top;mask-image:radial-gradient(ellipse at 100% 0,#000 25%,#000d 50%,transparent 85%)}#hs-platform-share.is-spring-share .hs-spring-art-foot{width:112px;height:96px;object-position:bottom right;margin:.35rem auto 0;mix-blend-mode:multiply;mask-image:radial-gradient(ellipse at 50% 65%,#000 25%,#000c 44%,transparent 74%)}#hs-platform-share.is-spring-share .hs-name{position:relative;z-index:1}#hs-platform-share.is-spring-share .hs-close{z-index:2}');
for(const lang of ['zh','en']){
 const prefix=lang==='en'?'en/':'';
 let home=read(path.join(root,prefix+'index.html'));
 home=home.replace(/<figure id="(bp-1-\d{2})">[\s\S]*?<\/figure>/g,(m,id)=>m.replace('</figure>',festiveMark(id)+'</figure>'));
 home=home.replace(/<figure data-spring-id="(s\d{2})">[\s\S]*?<\/figure>/g,(m,id)=>m.replace('</figure>',directMark(id)+'</figure>'));
 assert.equal((home.match(/data-festive-share="bp-1-/g)||[]).length,10);
 assert.equal((home.match(/data-editorial-direct="s\d{2}"/g)||[]).length,10);
 out(prefix+'index.html',appendShareAssets(home,true));
 for(const unit of units){
  const file=prefix+'editorial/'+unit+'/index.html';let s=read(path.join(root,file));
  if(unit==='celebrations')s=s.replace(/<article class="work">[\s\S]*?<\/article>/g,m=>{const id=m.match(/\/festive\/(bp-1-\d{2})\//)?.[1];return id?m.replace('</article>',festiveMark(id)+'</article>'):m});
  if(unit==='faithfulness')s=s.replace(/<div class="panel-strip"[^>]*>[\s\S]*?<\/div>/,m=>m.replace(/<a href="[^"]*\/festive\/(bp-1-\d{2})\/"[^>]*>[\s\S]*?<\/a>/g,(a,id)=>'<div class="editorial-panel">'+a+festiveMark(id)+'</div>'));
  if(unit==='spring')s=s.replace(/<article class="spring-work" data-spring-id="(s\d{2})">[\s\S]*?<\/article>/g,(m,id)=>m.replace('</article>',directMark(id)+'</article>'));
  if(unit.startsWith('lingxi-'))s=s.replace(/<article class="chapter leaf-card"[^>]*data-artwork="preview"[\s\S]*?<\/article>/g,m=>{const id=m.match(/\/share\/(bm\d+)\//)?.[1];assert(id);return m.replace('</article>',directMark(id)+'</article>')});
  const expected=unit==='celebrations'?6:unit==='faithfulness'?4:unit==='spring'?10:volumes[Number(unit.slice(-2))-1].leaves.filter(l=>existing.has(l.number)).length;
  assert.equal((s.match(/class="editorial-cross-entry"/g)||[]).length,expected,unit+' '+lang);
  out(file,appendShareAssets(s,unit==='celebrations'||unit==='faithfulness'));
 }
 for(const id of Object.keys(festiveBilingual)){const file=prefix+'festive/'+id+'/index.html';out(file,appendShareAssets(read(path.join(root,file))));}
 for(const [id,x] of Object.entries(directData)){
  const file=prefix+x.route.slice(1)+'index.html';let s=read(path.join(root,file));
  const desc='<meta property="og:description" content="'+e(x.reading[lang])+'">';
  s=s.replace(/<meta property="og:description"[^>]*>/g,'');s=insertHead(s,desc);
  if(id.startsWith('s'))s=s.replace('</figure><p><a href=', '</figure>'+directMark(id)+'<p><a href=');
  out(file,appendShareAssets(s));
 }
}
let directCross=read(path.join(root,'cross-share.js'));
const patchDirect=(from,to)=>{assert(directCross.includes(from),'Missing direct-share hook '+from);directCross=directCross.replace(from,to)};
patchDirect("q('.hs-name').textContent=title;","q('.hs-name').textContent=title;const springShare=/\\/editorial\\/spring\\/s\\d{2}(?:\\/|$)/.test(new URL(link,location.href).pathname)&&!opts.festive;d.classList.toggle('is-spring-share',springShare);if(springShare&&!d.querySelector('.hs-spring-art')){for(const [pos,slot] of [['left','.hs-botanical-left'],['right','.hs-botanical-right'],['foot','.hs-seed-sprig']]){const im=document.createElement('img');im.className='hs-spring-art hs-spring-art-'+pos;im.alt='';im.setAttribute('aria-hidden','true');im.src='/images/spring/r48/share-ornaments/'+pos+'.webp';q(slot).after(im)}}d.querySelector('.editorial-reading')?.remove();const dualID=new URL(link,location.href).pathname.match(/\\/festive\\/(bp-1-\\d{2})\\//)?.[1],dual=opts.editorialReading||window.HSEditorialFestiveBilingual?.[dualID];if(dual){const r=document.createElement('section');r.className='editorial-reading';r.setAttribute('data-hs-no-translate','');const en=document.documentElement.lang==='en',first=en?'en':'zh',other=en?'zh':'en';const p=document.createElement('p');p.lang=first==='zh'?'zh-Hant':'en';p.textContent=dual[first];const details=document.createElement('details'),summary=document.createElement('summary'),alt=document.createElement('p');summary.textContent=en?'繁體中文':'English';alt.lang=other==='zh'?'zh-Hant':'en';alt.textContent=dual[other];details.append(summary,alt);if(opts.festive){p.hidden=true;}r.append(p,details);const urlFor=lang=>{const u=new URL(link);u.pathname=(lang==='en'?'/en':'')+u.pathname.replace(/^\\/en(?=\\/)/,'');return u.href};for(const lang of [first,other,'both']){const b=document.createElement('button');b.type='button';b.dataset.copyLanguage=lang;b.textContent=lang==='both'?(en?'Copy bilingual message and links':'複製中英文文案及連結'):lang==='en'?'Copy English message and link':'複製中文文案及連結';b.onclick=async()=>{const text=lang==='both'?[dual.zh,urlFor('zh'),dual.en,urlFor('en')].join('\\n\\n'):dual[lang]+'\\n'+urlFor(lang);try{await navigator.clipboard.writeText(text);status.textContent=en?'Message copied.':'文案已複製。'}catch(e){const t=document.createElement('textarea');t.value=text;t.readOnly=true;r.append(t);t.focus();t.select()}};r.append(b)}q('.hs-editions').after(r);}");
patchDirect("native.disabled=wechat.disabled=opts.festive?false:!file","native.disabled=wechat.disabled=(opts.festive||opts.editorialReading)?false:!file");
patchDirect("if(opts.festive)assistSync()","if(opts.festive||opts.editorialReading)assistSync()");
patchDirect("if(!opts.festive){await shareImage(false);return}","if(!opts.festive&&!opts.editorialReading){await shareImage(false);return}");
patchDirect("if(!opts.festive){shareImage(true);return}","if(!opts.festive&&!opts.editorialReading){shareImage(true);return}");
patchDirect("if(opts.festive){reveal('native','可複製圖片或保存圖片","if(opts.festive||opts.editorialReading){reveal('native','可複製圖片或保存圖片");
patchDirect("const root=new URL('../../',link);open({title:x.title","const root=new URL('../../',link);if(window.HSEditorialDirect?.has(id)){window.HSEditorialDirect.open(id,{giftLink,wallLink:id?new URL('wallpaper/?art='+id,root).href:null});return}open({title:x.title");
out('cross-share.js',directCross);
for(const name of ['editorial/direct-share-data.js','editorial/direct-share.js','cross-share.js'])cp.execFileSync(process.execPath,['--check',path.join(root,name)]);
console.log('Editorial direct sharing: 10 existing festive readings, 10 Spring readings with archived copy and current Scripture, 14 Lingxi readings; both languages; existing Cross control.');


// HSFM-BROADCAST-R01 — product-local build only. Calendar data is frontend-neutral.
{
 const verses=[
 ['ps119105','詩篇 119:105','Psalm 119:105','你的話是我腳前的燈，是我路上的光。','Thy word is a lamp unto my feet, and a light unto my path.','word'],
 ['rom1136','羅馬書 11:36','Romans 11:36','因為萬有都是本於他，倚靠他，歸於他。願榮耀歸給他，直到永遠。阿們！','For of him, and through him, and to him, are all things: to whom be glory for ever. Amen.','creation'],
 ['gen11','創世記 1:1','Genesis 1:1','起初，神創造天地。','In the beginning God created the heaven and the earth.','creation'],
 ['ps232','詩篇 23:2','Psalm 23:2','他使我躺臥在青草地上，領我在可安歇的水邊。','He maketh me to lie down in green pastures: he leadeth me beside the still waters.','rest'],
 ['ps231','詩篇 23:1','Psalm 23:1','耶和華是我的牧者，我必不致缺乏。','The LORD is my shepherd; I shall not want.','rest'],
 ['jn316','約翰福音 3:16','John 3:16','神愛世人，甚至將他的獨生子賜給他們，叫一切信他的，不至滅亡，反得永生。','For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.','grace'],
 ['jn114','約翰福音 1:14','John 1:14','道成了肉身，住在我們中間，充充滿滿地有恩典有真理。我們也見過他的榮光，正是父獨生子的榮光。','And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth.','christmas'],
 ['lk211','路加福音 2:11','Luke 2:11','因今天在大衛的城裡，為你們生了救主，就是主基督。','For unto you is born this day in the city of David a Saviour, which is Christ the Lord.','christmas'],
 ['mt123','馬太福音 1:23','Matthew 1:23','必有童女懷孕生子；人要稱他的名為以馬內利。（以馬內利翻出來就是神與我們同在。）','Behold, a virgin shall be with child, and shall bring forth a son, and they shall call his name Emmanuel, which being interpreted is, God with us.','advent'],
 ['isa96','以賽亞書 9:6','Isaiah 9:6','因有一嬰孩為我們而生；有一子賜給我們。政權必擔在他的肩頭上；他名稱為奇妙、策士、全能的神、永在的父、和平的君。','For unto us a child is born, unto us a son is given: and the government shall be upon his shoulder: and his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.','advent'],
 ['jn1930','約翰福音 19:30','John 19:30','耶穌嘗了那醋，就說：「成了！」便低下頭，將靈魂交付神了。','When Jesus therefore had received the vinegar, he said, It is finished: and he bowed his head, and gave up the ghost.','cross'],
 ['mt286','馬太福音 28:6','Matthew 28:6','他不在這裡，照他所說的，已經復活了。你們來看安放主的地方。','He is not here: for he is risen, as he said. Come, see the place where the Lord lay.','easter'],
 ['acts18','使徒行傳 1:8','Acts 1:8','但聖靈降臨在你們身上，你們就必得著能力；並要在耶路撒冷、猶太全地，和撒馬利亞，直到地極，作我的見證。','But ye shall receive power, after that the Holy Ghost is come upon you: and ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth.','pentecost'],
 ['acts111','使徒行傳 1:11','Acts 1:11','加利利人哪，你們為甚麼站著望天呢？這離開你們被接升天的耶穌，你們見他怎樣往天上去，他還要怎樣來。','Which also said, Ye men of Galilee, why stand ye gazing up into heaven? this same Jesus, which is taken up from you into heaven, shall so come in like manner as ye have seen him go into heaven.','ascension'],
 ['1th518','帖撒羅尼迦前書 5:18','1 Thessalonians 5:18','凡事謝恩；因為這是神在基督耶穌裡向你們所定的旨意。','In every thing give thanks: for this is the will of God in Christ Jesus concerning you.','thanks'],
 ['ps6511','詩篇 65:11','Psalm 65:11','你以恩典為年歲的冠冕；你的路徑都滴下脂油。','Thou crownest the year with thy goodness; and thy paths drop fatness.','thanks'],
 ['ps11824','詩篇 118:24','Psalm 118:24','這是耶和華所定的日子，我們在其中要高興歡喜！','This is the day which the LORD hath made; we will rejoice and be glad in it.','praise'],
 ['heb1023','希伯來書 10:23','Hebrews 10:23','也要堅守我們所承認的指望，不至搖動，因為那應許我們的是信實的。','Let us hold fast the profession of our faith without wavering; (for he is faithful that promised;)','hope'],
 ['jam122','雅各書 1:22','James 1:22','只是你們要行道，不要單單聽道，自己欺哄自己。','But be ye doers of the word, and not hearers only, deceiving your own selves.','word'],
 ['lk1042','路加福音 10:42','Luke 10:42','但是不可少的只有一件；馬利亞已經選擇那上好的福分，是不能奪去的。','But one thing is needful: and Mary hath chosen that good part, which shall not be taken away from her.','word'],
 ['jn1334','約翰福音 13:34','John 13:34','我賜給你們一條新命令，乃是叫你們彼此相愛；我怎樣愛你們，你們也要怎樣相愛。','A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another.','love'],
 ['eph62','以弗所書 6:2','Ephesians 6:2','要孝敬父母，使你得福，在世長壽。這是第一條帶應許的誡命。','Honour thy father and mother; (which is the first commandment with promise;)','family-excerpt'],
 ['prov2325','箴言 23:25','Proverbs 23:25','你要使父母歡喜，使生你的快樂。','Thy father and thy mother shall be glad, and she that bare thee shall rejoice.','family'],
 ['ps271','詩篇 27:1','Psalm 27:1','耶和華是我的亮光，是我的拯救，我還怕誰呢？耶和華是我性命的保障，我還懼誰呢？','The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?','hope']
 ].filter(v=>v[0]!=='eph62'); // CUV groups 6:2–3 differently; omit until full paired passage is reviewed.
 const calendar={schemaVersion:1,timezone:'America/Toronto',translations:{zh:'和合本',en:'KJV'},status:'initial-editorial-pool',verses:verses.map(([id,zhRef,enRef,zh,en,theme])=>({id,zhRef,enRef,zh,en,theme})),weekdayThemes:['praise','creation','hope','word','grace','cross','rest'],fixed:[{month:1,day:1,theme:'thanks',zh:'元旦',en:'New Year’s Day'},{month:12,day:24,theme:'christmas',zh:'平安夜',en:'Christmas Eve'},{month:12,day:25,theme:'christmas',zh:'聖誕節',en:'Christmas Day'}],relativeToEaster:[{offset:-2,theme:'cross',zh:'受難日',en:'Good Friday'},{offset:0,theme:'easter',zh:'復活節',en:'Easter'},{offset:39,theme:'ascension',zh:'升天日',en:'Ascension Day'},{offset:49,theme:'pentecost',zh:'五旬節',en:'Pentecost'}],nthWeekday:[{month:5,weekday:0,n:2,theme:'family',zh:'母親節',en:'Mother’s Day'},{month:6,weekday:0,n:3,theme:'family',zh:'父親節',en:'Father’s Day'},{month:10,weekday:1,n:2,theme:'thanks',zh:'加拿大感恩節',en:'Canadian Thanksgiving'}]};
 assert.equal(new Set(calendar.verses.map(v=>v.id)).size,calendar.verses.length);
 out('editorial/scripture-calendar/v1.json',JSON.stringify(calendar,null,2)+'\n');
 const festiveTitles={'01':['以馬內利','Emmanuel'],'08':['五旬節','Pentecost'],'02':['重生得救','Born of the Spirit'],'03':['',''],'09':['福杯滿溢','Overflowing Cup'],'07':['凱旋而歸','Triumphal'],'06':['好事將近','The Promise Nears'],'04':['佳偶天成','Joined by God'],'05':['百年好合','Covenant Love'],'10':['奇妙','Wonderful Counsellor']};
 const festiveWork=n=>({src:'/images/festive/imprint-r02/bp-1-'+n+'-front.png',route:'/festive/bp-1-'+n+'/',title:{zh:festiveTitles[n][0]||'斒斕',en:festiveTitles[n][1]||'Radiance'}});
 const editions=[
 {id:'banlan',zh:'斒斕',en:'BANLAN',theme:'不可少的只有一件',themeEn:'The One Thing Needed',ref:'路加福音 10:42',refEn:'Luke 10:42',route:'/editorial/celebrations/',works:['01','08','02','03','09','07'].map(festiveWork)},
 {id:'gold',zh:'金雲',en:'Gold Clouds',theme:'神奇妙的安排和預備',themeEn:'God’s Wonderful Providence',ref:'創世記 24',refEn:'Genesis 24',route:'/editorial/faithfulness/',works:['06','04','05','10'].map(festiveWork)},
 {id:'spring',zh:'春日溪畔',en:'Spring by the Waters',theme:'可安息的水邊',themeEn:'Beside Restful Waters',ref:'詩篇 23:2',refEn:'Psalm 23:2',route:'/editorial/spring/',works:Object.entries(directData).filter(([id])=>/^s\d{2}$/.test(id)).map(([,x])=>({src:x.src,route:x.route,title:x.title}))},
 {id:'lingxi',zh:'靈溪山澗',en:'Lingxi Anthology',theme:'萬有本於他',themeEn:'Of Him Are All Things',ref:'羅馬書 11:36',refEn:'Romans 11:36',route:'/#volumes',works:Object.entries(directData).filter(([id])=>/^bm\d+$/.test(id)).map(([,x])=>({src:x.src,route:x.route,title:x.title}))}
 ];
 // Use the actual published assets, fail rather than displaying a placeholder.
 for(const ed of editions){assert(ed.works.length>=3,ed.id);for(const w of ed.works)assert(fs.existsSync(path.join(root,w.src.replace(/^\//,''))),w.src);}
 out('editorial/broadcast-data.js','window.HSFM_BROADCAST='+JSON.stringify({calendar,editions})+';\n');
 out('editorial/broadcast.css',".hsfm-air{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:min(94%,1180px);margin:24px auto;font-family:var(--zh);align-items:stretch}.hsfm-air *{box-sizing:border-box}.hsfm-air [lang=zh-Hant]{font-family:var(--zh)}.hsfm-air [lang=en],.hsfm-air .hsfm-en{font-family:Cinzel,var(--zh),serif}.hsfm-air h2,.hsfm-air p,.hsfm-air figure{margin:0}.hsfm-air h2{font-size:clamp(26px,3vw,42px);font-weight:400;line-height:1.15}.hsfm-signal,.hsfm-publication{position:relative;min-width:0;min-height:310px;border:1px solid #bda06b;padding:18px;overflow:hidden;text-align:center}.hsfm-signal{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#4e4031;background:#efe9db url('/editorial/materials/spring-paper.webp') center/cover no-repeat}.hsfm-signal header{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;color:#903d32}.hsfm-radio{display:inline-block;width:42px;height:42px}.hsfm-radio svg{width:100%;height:100%}.hsfm-signal header .hsfm-en{flex-basis:100%;font-size:10px;letter-spacing:.15em}.hsfm-date,.hsfm-air small{font-size:12px;line-height:1.4}.hsfm-thread{height:1px;background:#903d32;width:76%;position:relative;margin:5px 0}.hsfm-thread i{position:absolute;left:50%;top:50%;width:6px;height:6px;transform:translate(-50%,-50%) rotate(45deg);background:#903d32}.hsfm-verse{display:grid;gap:9px;align-content:center;flex:1;width:100%;padding:6px;overflow-wrap:anywhere}.hsfm-verse p:first-child{font-size:clamp(17px,1.9vw,23px);line-height:1.55}.hsfm-verse p[lang=en]{font-size:clamp(12px,1.35vw,16px);line-height:1.5}.hsfm-control,.hsfm-ed-nav,.hsfm-work-nav{display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap}.hsfm-air button{border:0;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;padding:6px 8px;min-height:32px}.hsfm-air button:focus-visible,.hsfm-air a:focus-visible{outline:2px solid currentColor;outline-offset:2px}.hsfm-publication{display:grid;grid-template-columns:minmax(0,1fr) minmax(78px,34%);grid-template-rows:1fr auto;align-items:center;gap:8px;color:#fff1d7;background:#903d32 url('/editorial/materials/lacquer-r06.webp') center/cover no-repeat}.hsfm-publication[data-edition=gold]{color:#46341e;background:#d6b773 url('/editorial/materials/gold-r06.webp') center/cover no-repeat}.hsfm-publication[data-edition=spring],.hsfm-publication[data-edition=lingxi]{color:#493d2d;background:#eee8db url('/editorial/materials/spring-paper.webp') center/cover no-repeat}.hsfm-ed-copy{display:grid;gap:7px;justify-items:center;align-content:center;min-width:0}.hsfm-ed-copy .hsfm-en{font-size:11px;letter-spacing:.12em}.hsfm-theme{font-size:clamp(15px,1.7vw,21px);line-height:1.4}.hsfm-theme-en{font-size:12px;line-height:1.5}.hsfm-air a{color:inherit;text-decoration:none}.hsfm-ed-link,.hsfm-offer{font-size:13px;border-bottom:1px solid currentColor;padding:4px}.hsfm-work{min-width:0;display:grid;justify-items:center;align-content:center;gap:3px}.hsfm-air .hsfm-work>a{display:block;position:relative;width:min(100%,78px);aspect-ratio:1/3;overflow:hidden}.hsfm-air .hsfm-work>a>img{position:absolute;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;aspect-ratio:auto;object-fit:contain;object-position:center;display:block}.hsfm-work figcaption{font-size:12px;line-height:1.2}.hsfm-ed-nav{grid-column:1/-1;border-top:1px solid currentColor;gap:0}.hsfm-ed-nav button[aria-pressed=true]{text-decoration:underline;text-underline-offset:4px}.hsfm-air [hidden]{display:none!important}@media(max-width:740px){.hsfm-air{grid-template-columns:1fr;width:calc(100% - 24px)}.hsfm-signal,.hsfm-publication{min-height:300px;padding:14px}.hsfm-air .hsfm-work>a{width:min(100%,74px)}}"+"\n/* R02 — broadcast: canonical type, compact equal panels, inherited mustard-window identity. */\n.hsfm-air{--zh:\"Zhuque Fangsong\";--en:\"Cinzel\";--seal:\"Cinzel\";font-family:\"Zhuque Fangsong\",serif;font-weight:400;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:min(94%,1180px);margin:20px auto;align-items:stretch}\n.hsfm-air,.hsfm-air h2,.hsfm-air p,.hsfm-air a,.hsfm-air button,.hsfm-air small,.hsfm-air figcaption,.hsfm-air [lang=zh-Hant]{font-family:\"Zhuque Fangsong\",serif!important;font-weight:400!important}\n.hsfm-air [lang=en],.hsfm-air .hsfm-en{font-family:Cinzel,\"Zhuque Fangsong\",serif!important;font-weight:400!important}\n.hsfm-air .hsfm-date,.hsfm-air small,.hsfm-air figcaption,.hsfm-air button{font-family:Cinzel,\"Zhuque Fangsong\",serif!important}\n.hsfm-air .hsfm-signal,.hsfm-air .hsfm-publication{aspect-ratio:2/1;min-height:0;min-width:0;padding:clamp(10px,1.25vw,18px);height:auto;box-sizing:border-box;gap:4px}\n.hsfm-air .hsfm-signal{display:grid;grid-template-rows:auto auto auto minmax(0,1fr) auto;justify-items:center;align-items:center}\n.hsfm-air .hsfm-signal header{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:9px;row-gap:0;align-items:center;justify-items:start}\n.hsfm-air .hsfm-signal h2{font-size:clamp(20px,2.1vw,32px);line-height:1.1;letter-spacing:.04em}\n.hsfm-air .hsfm-signal header .hsfm-en{font-size:9px;line-height:1.1;letter-spacing:.10em;grid-column:2;grid-row:2}\n.hsfm-air .hsfm-window-logo{grid-row:1/3;position:relative;isolation:isolate;display:grid;grid-template-rows:1fr 1fr;align-content:center;justify-items:center;width:46px;height:46px;padding:9px 6px 8px;line-height:1;flex:none;color:#903d32}\n.hsfm-air .hsfm-window-outline{position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:-1}\n.hsfm-air .hsfm-window-characters{font-family:\"Zhuque Fangsong\",serif!important;font-size:12px;align-self:end}\n.hsfm-air .hsfm-window-logo [lang=en]{font-size:10px;align-self:start}\n.hsfm-air .hsfm-window-outline path:first-child{transform-origin:50% 50%;animation:hsfm-window-wave 5s ease-in-out infinite}\n@keyframes hsfm-window-wave{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(1.055)}}\n@media(prefers-reduced-motion:reduce){.hsfm-air .hsfm-window-outline path:first-child{animation:none}}\n.hsfm-air .hsfm-date,.hsfm-air small{font-size:10px;line-height:1.2}\n.hsfm-air .hsfm-thread{margin:2px 0}\n.hsfm-air .hsfm-verse{min-height:0;align-content:center;gap:5px;padding:3px 4px;overflow:auto;width:100%;scrollbar-width:thin}\n.hsfm-air .hsfm-verse p:first-child{font-size:clamp(15px,1.45vw,21px);line-height:1.4}\n.hsfm-air .hsfm-verse p[lang=en]{font-size:clamp(10px,1.05vw,14px);line-height:1.35}\n.hsfm-air .hsfm-control,.hsfm-air .hsfm-work-nav,.hsfm-air .hsfm-ed-nav{gap:0;min-height:0}\n.hsfm-air button{font-size:11px;min-height:24px;padding:3px 7px;line-height:1.25}\n.hsfm-air .hsfm-publication{grid-template-columns:minmax(0,1fr) minmax(70px,32%);grid-template-rows:minmax(0,1fr) auto}\n.hsfm-air .hsfm-ed-copy{gap:4px;min-height:0;align-content:center}\n.hsfm-air .hsfm-ed-copy h2{font-size:clamp(24px,2.6vw,38px);line-height:1.05;letter-spacing:.08em}\n.hsfm-air .hsfm-ed-copy .hsfm-en{font-size:10px}\n.hsfm-air .hsfm-theme{font-size:clamp(14px,1.45vw,20px);line-height:1.25}\n.hsfm-air .hsfm-theme-en{font-size:clamp(9px,.9vw,12px);line-height:1.25}\n.hsfm-air .hsfm-ed-link,.hsfm-air .hsfm-offer{font-size:11px;padding:2px}\n.hsfm-air .hsfm-work{height:100%;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;container-type:size}\n.hsfm-air .hsfm-work>a{flex:none;width:min(100%,78px,calc((100cqh - 44px)/3));aspect-ratio:1/3}\n.hsfm-air .hsfm-work figcaption{font-size:10px;line-height:1.2}\n.hsfm-air .hsfm-ed-nav{padding-top:2px;flex-wrap:nowrap}\n@media(max-width:740px){.hsfm-air{grid-template-columns:minmax(0,1fr);width:calc(100% - 24px);max-width:100%;gap:9px}.hsfm-air .hsfm-signal,.hsfm-air .hsfm-publication{width:100%;max-width:100%;aspect-ratio:auto;height:205px;min-height:0;padding:10px;justify-self:stretch}.hsfm-air .hsfm-signal{grid-template-columns:minmax(0,1fr)}.hsfm-air .hsfm-ed-copy,.hsfm-air .hsfm-verse,.hsfm-air .hsfm-ed-nav{min-width:0;max-width:100%;overflow-wrap:anywhere}.hsfm-air .hsfm-ed-nav{flex-wrap:wrap}.hsfm-air .hsfm-signal header{column-gap:5px}.hsfm-air .hsfm-window-logo{width:36px;height:36px;padding:6px 4px}.hsfm-air .hsfm-window-characters{font-size:10px}.hsfm-air .hsfm-window-logo [lang=en]{font-size:8px}.hsfm-air .hsfm-ed-copy h2{font-size:25px}.hsfm-air .hsfm-ed-nav button{font-size:10px;padding:3px 5px}.hsfm-air .hsfm-verse p:first-child{font-size:16px}}\n");
 const markup=lang=>{
 const en=lang==='en',prefix=en?'/en':'';
 return '<section class="hsfm-air" data-hs-no-translate aria-label="'+(en?'Holy Spirit FM broadcast':'聖靈FM廣播')+'"><section class="hsfm-signal"><header><span class="hsfm-radio hsfm-window-logo" aria-hidden="true"><img src="/design-book/symbol.svg" alt="" width="110" height="140"></span><h2 lang="zh-Hant">聖靈FM</h2><span class="hsfm-en" lang="en">HOLY SPIRIT FM</span></header><p class="hsfm-date"></p><div class="hsfm-thread" aria-hidden="true"><i></i></div><div class="hsfm-verse"><p lang="zh-Hant">你的話是我腳前的燈，是我路上的光。</p><p lang="en">Thy word is a lamp unto my feet, and a light unto my path.</p><small>詩篇 119:105 · Psalm 119:105</small></div><nav class="hsfm-control"><button data-v="-1" aria-label="'+(en?'Previous verse':'上一節經文')+'">'+(en?'Prev':'上')+'</button><button data-pause="verse">'+(en?'Pause':'暫停')+'</button><button data-v="1" aria-label="'+(en?'Next verse':'下一節經文')+'">'+(en?'Next':'下')+'</button></nav></section><section class="hsfm-publication" data-edition="banlan"><div class="hsfm-ed-copy"><h2 lang="zh-Hant">斒斕</h2><p class="hsfm-en" lang="en">BANLAN</p><p class="hsfm-theme" lang="zh-Hant">不可少的只有一件</p><p class="hsfm-theme-en" lang="en">The One Thing Needed</p><small class="hsfm-ed-ref"></small><a class="hsfm-ed-link" href="'+prefix+'/editorial/celebrations/">'+(en?'Explore edition':'展讀專區')+'</a><a class="hsfm-offer" href="#festive-order" hidden>'+ (en?'Christmas pre-order closes December 19':'聖誕預購 · 12 月 19 日截止')+'</a></div><figure class="hsfm-work"><a href="'+prefix+'/festive/bp-1-01/"><img src="/images/festive/imprint-r02/bp-1-01-front.png" width="724" height="2172" alt="以馬內利"></a><figcaption></figcaption><nav class="hsfm-work-nav"><button data-w="-1" aria-label="'+(en?'Previous bookmark':'上一張書籤')+'">'+(en?'Prev':'上')+'</button><button data-w="1" aria-label="'+(en?'Next bookmark':'下一張書籤')+'">'+(en?'Next':'下')+'</button></nav></figure><nav class="hsfm-ed-nav"><button data-e="0">斒斕</button><button data-e="1">金雲</button><button data-e="2">春日溪畔</button><button data-e="3">靈溪山澗</button><button data-pause="edition">'+(en?'Pause':'暫停')+'</button></nav></section></section>';
 };
 for(const lang of ['zh','en']){
  const file=(lang==='en'?'en/':'')+'index.html';let html=read(path.join(root,file));
  const old=/<aside\b[^>]*class="[^"]*\bhs-christmas-hero\b[^"]*"[^>]*>[\s\S]*?<\/aside>/;
  assert(old.test(html),'Missing previous homepage promotion '+lang);
  html=html.replace(old,markup(lang));
  html=insertHead(html,'<link rel="stylesheet" href="/editorial/broadcast.css?v=R03">');
  html=insertHead(html,'<script defer src="/editorial/broadcast-data.js"></script><script defer src="/editorial/broadcast.js"></script>');
  out(file,html);
 }
 out('editorial/broadcast.js',"'use strict';(()=>{const el=document.querySelector('.hsfm-air'),d=window.HSFM_BROADCAST;if(!el||!d)return;const q=s=>el.querySelector(s),en=document.documentElement.lang==='en',prefix=en?'/en':'',dayMs=86400000,fmt=new Intl.DateTimeFormat('en-CA',{timeZone:d.calendar.timezone,year:'numeric',month:'2-digit',day:'2-digit'});function date(){const p=Object.fromEntries(fmt.formatToParts(new Date()).map(x=>[x.type,x.value]));return new Date(Date.UTC(+p.year,+p.month-1,+p.day))}function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(Date.UTC(y,Math.floor(n/31)-1,n%31+1))}function event(t){const m=t.getUTCMonth()+1,day=t.getUTCDate(),w=t.getUTCDay(),y=t.getUTCFullYear(),delta=Math.round((t-easter(y))/dayMs);let x=d.calendar.fixed.find(v=>v.month===m&&v.day===day)||d.calendar.relativeToEaster.find(v=>v.offset===delta)||d.calendar.nthWeekday.find(v=>v.month===m&&v.weekday===w&&Math.ceil(day/7)===v.n);if(x)return x;const c=new Date(Date.UTC(y,11,25)),start=new Date(c-dayMs*(c.getUTCDay()||7)-21*dayMs);if(t>=start&&t<c)return {theme:'advent',zh:'將臨期',en:'Advent'};return {theme:d.calendar.weekdayThemes[w],zh:'',en:''}}let key='',playlist=[],vi=0,ei=0,wi=0,vPause=false,ePause=false,vt=0,et=0,wt=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;vPause=ePause=reduced;function syncDate(){const t=date(),k=t.toISOString().slice(0,10);if(k===key)return false;key=k;const ev=event(t),all=d.calendar.verses,preferred=all.filter(v=>v.theme===ev.theme),related=all.filter(v=>v.theme!==ev.theme);const offset=Math.floor(t/dayMs)%related.length;playlist=[...preferred,...related.slice(offset),...related.slice(0,offset)];vi=0;q('.hsfm-date').textContent=k;return true}function verse(){const v=playlist[vi];q('.hsfm-verse p[lang=zh-Hant]').textContent=v.zh;q('.hsfm-verse p[lang=en]').textContent=v.en;q('.hsfm-verse small').textContent=v.zhRef+' · '+v.enRef;vt=Date.now()}function work(){const ed=d.editions[ei],w=ed.works[wi];q('.hsfm-work img').src=w.src;q('.hsfm-work img').alt=w.title[en?'en':'zh'];q('.hsfm-work a').href=prefix+w.route;q('.hsfm-work figcaption').textContent=w.title[en?'en':'zh'];wt=Date.now()}function edition(){const ed=d.editions[ei];q('.hsfm-publication').dataset.edition=ed.id;q('.hsfm-ed-copy h2').textContent=ed.zh;q('.hsfm-ed-copy .hsfm-en').textContent=ed.en;q('.hsfm-theme').textContent=ed.theme;q('.hsfm-theme-en').textContent=ed.themeEn;q('.hsfm-ed-ref').textContent=ed.ref+' · '+ed.refEn;q('.hsfm-ed-link').href=prefix+ed.route;q('.hsfm-offer').hidden=ed.id!=='banlan'||key<'2026-12-01'||key>'2026-12-19';el.querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.e===ei)));work();et=Date.now()}function pauseLabel(b,p){b.textContent=p?(en?'Play':'繼續'):(en?'Pause':'暫停');b.setAttribute('aria-pressed',String(p))}el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.v){vi=(vi+Number(b.dataset.v)+playlist.length)%playlist.length;verse()}if(b.dataset.e!==undefined){ei=+b.dataset.e;wi=0;edition()}if(b.dataset.w){const n=d.editions[ei].works.length;wi=(wi+Number(b.dataset.w)+n)%n;work();et=Date.now()}if(b.dataset.pause==='verse'){vPause=!vPause;vt=Date.now();pauseLabel(b,vPause)}if(b.dataset.pause==='edition'){ePause=!ePause;et=wt=Date.now();pauseLabel(b,ePause)}});syncDate();verse();edition();pauseLabel(q('[data-pause=verse]'),vPause);pauseLabel(q('[data-pause=edition]'),ePause);setInterval(()=>{if(syncDate()){verse();edition()}if(document.hidden)return;const now=Date.now();if(!vPause&&!q('.hsfm-signal').matches(':focus-within,:hover')&&now-vt>=Math.max(60000,playlist[vi].en.split(/\\s+/).length*850)){vi=(vi+1)%playlist.length;verse()}if(!ePause&&!q('.hsfm-publication').matches(':focus-within,:hover')){if(now-et>=18000){ei=(ei+1)%d.editions.length;wi=(wi+1)%d.editions[ei].works.length;edition()}else if(now-wt>=6000){wi=(wi+1)%d.editions[ei].works.length;work()}}},1000)})();");
 for(const file of ['editorial/broadcast-data.js','editorial/broadcast.js'])cp.execFileSync(process.execPath,['--check',path.join(root,file)]);
 console.log('HSFM-BROADCAST-R01: isolated bilingual homepage; four rotating editions; '+calendar.verses.length+' seed verses; date rules; no main-site changes');
}


// R10: force a new browser cache key for the one revised front, without altering
// legacy archives or unrelated artwork. All current homepage/detail/share consumers.
{
 const version='?v=R10-cn-axis';
 const pattern=/(imprint-r02\/bp-1-08-front\.png)(?![?])/g;
 let count=0;
 function walkR10(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){
  if(item.isDirectory()&&['images','fonts'].includes(item.name))continue;
  const file=path.join(dir,item.name);
  if(item.isDirectory()){walkR10(file);continue}
  if(!/\.(html|js)$/.test(item.name))continue;
  const before=read(file),after=before.replace(pattern,'$1'+version);
  if(before!==after){fs.writeFileSync(file,after);count++}
 }}
 walkR10(root);assert(count>=4,'BP-1-08 revision cache keys missing');
 console.log('BP-1-08 R10 versioned front consumers',count);
}


// HSFM-PUBLISHING-R02 — one publication opening, followed by three peer
// thematic editions and the intact Lingxi anthology. Product-only assembly.
// Do not alter approved art, material assets, edition routes or share controls.
{
 const homeCSS = read(path.join(root,'editorial/home-fonts.css'));
 out('editorial/home-fonts.css',homeCSS + '\n' +
 '.hsfm-frontispiece{--paper:#d9cbb3;--surface:var(--texture-aged-silk);background-color:var(--paper);background-image:var(--surface),radial-gradient(ellipse at 15% 0%,#ffffff12,transparent 70%);background-size:640px 640px,100% 100%;background-repeat:repeat,no-repeat;background-position:0 calc(-1 * var(--index-height,0px)),0 0;padding-bottom:clamp(28px,4vw,64px);display:flow-root}.hsfm-opening{max-width:1480px;width:90%;margin:0 auto;padding:clamp(24px,4vw,64px) 0 clamp(16px,2vw,32px);text-align:center;color:#903d32;box-sizing:border-box}.hsfm-opening h1{font:400 clamp(42px,5.5vw,86px)/1.12 "Zhuque Fangsong",serif;letter-spacing:.06em;margin:0}.hsfm-opening .opening-en{font:400 clamp(13px,1.35vw,19px)/1.4 Cinzel,serif;letter-spacing:.13em;margin:.65em 0}.hsfm-opening .opening-deck{font:400 clamp(19px,2vw,30px)/1.45 "Zhuque Fangsong",serif;color:#30382f;margin:.65em 0 .25em}.hsfm-opening .opening-deck-en{font:400 clamp(13px,1.1vw,18px)/1.5 Cinzel,serif;color:#30382f;margin:0 auto;max-width:42em}.hsfm-opening .opening-links{display:flex;justify-content:center;flex-wrap:wrap;gap:12px 28px;margin:1.2em 0 0}.hsfm-opening .opening-links a{color:#903d32;text-decoration:none;border-bottom:1px solid currentColor;font:400 16px/1.5 "Zhuque Fangsong",serif;padding:6px 0}.hsfm-opening .opening-links a[lang=en]{font-family:Cinzel,serif}.hsfm-opening a:focus-visible{outline:2px solid currentColor;outline-offset:4px}.hero .hero-title h2{font-family:"Zhuque Fangsong",serif;font-weight:400;font-size:clamp(40px,6.8vw,104px);line-height:1.03;letter-spacing:.12em;margin:0;overflow-wrap:anywhere}.hero .hero-title .en{font-family:Cinzel,"Zhuque Fangsong",serif;font-style:normal;line-height:1.5}.hero{scroll-margin-top:calc(var(--index-height,72px) + 14px)}@media(max-width:740px){.hsfm-opening{width:calc(100% - 32px)}.hsfm-opening h1{font-size:44px}.hero .hero-title h2{font-size:clamp(32px,10vw,56px)}}');
 // Replace the owning broadcast stylesheet with one responsive definition,
 // rather than adding another cascade layer to the historical fixed panels.
 out('editorial/broadcast.css', [
 '.hsfm-air{--zh:"Zhuque Fangsong",serif;--en:Cinzel,"Zhuque Fangsong",serif;display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:clamp(12px,1.5vw,24px);width:90%;max-width:1480px;margin:0 auto;align-items:stretch;color:#4e4031;font-family:var(--zh);font-weight:400}',
 '.hsfm-air *{box-sizing:border-box}.hsfm-air h2,.hsfm-air p,.hsfm-air figure{margin:0;font-weight:400}.hsfm-air [lang=zh-Hant],.hsfm-air h2{font-family:var(--zh)}.hsfm-air [lang=en],.hsfm-air .hsfm-en{font-family:var(--en)}',
 '.hsfm-signal,.hsfm-publication{min-width:0;min-height:clamp(320px,31vw,440px);padding:clamp(16px,2vw,32px);text-align:center;box-sizing:border-box}',
 '.hsfm-signal{display:grid;grid-template-rows:auto auto auto 1fr auto;align-items:center;justify-items:center;gap:10px;background:transparent;border:0}',
 '.hsfm-signal header{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:2px 12px;align-items:center;justify-items:start;color:#903d32}.hsfm-signal h2{font-size:clamp(25px,2.5vw,40px);line-height:1.2}.hsfm-signal header .hsfm-en{grid-column:2;grid-row:2;font-size:12px;letter-spacing:.1em}',
 '.hsfm-window-logo{grid-row:1/3;position:relative;isolation:isolate;display:grid;grid-template-rows:1fr 1fr;align-content:center;justify-items:center;width:48px;height:48px;padding:9px 6px 8px;line-height:1;color:#903d32}.hsfm-window-outline{position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:-1}.hsfm-window-characters{font-family:var(--zh);font-size:12px;align-self:end}.hsfm-window-logo [lang=en]{font-size:10px;align-self:start}.hsfm-window-outline path:first-child{transform-origin:50% 50%;animation:hsfm-window-wave 5s ease-in-out infinite}@keyframes hsfm-window-wave{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(1.055)}}@media(prefers-reduced-motion:reduce){.hsfm-window-outline path:first-child{animation:none}}',
 '.hsfm-date,.hsfm-air small{font:400 12px/1.5 var(--en)}.hsfm-thread{width:82%;height:1px;position:relative;background:#903d32}.hsfm-thread i{position:absolute;left:50%;top:50%;width:6px;height:6px;transform:translate(-50%,-50%) rotate(45deg);background:#903d32}',
 '.hsfm-verse{display:grid;gap:10px;align-content:center;width:100%;max-width:42em;min-width:0;overflow-wrap:anywhere;padding:10px 0}.hsfm-verse p:first-child{font:400 clamp(21px,2vw,30px)/1.55 var(--zh)}.hsfm-verse p[lang=en]{font:400 clamp(14px,1.15vw,18px)/1.5 var(--en)}',
 '.hsfm-control,.hsfm-ed-nav,.hsfm-work-nav{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap}.hsfm-air button{border:0;background:transparent;color:inherit;font:400 13px/1.4 var(--en);cursor:pointer;padding:7px 9px;min-height:36px}.hsfm-air button:focus-visible,.hsfm-air a:focus-visible{outline:2px solid currentColor;outline-offset:3px}',
 '.hsfm-publication{display:grid;grid-template-columns:minmax(0,1fr) minmax(80px,35%);grid-template-rows:1fr auto;align-items:center;gap:12px;color:#fff1d7;background:#903d32 url("/editorial/materials/lacquer-r06.webp") center/cover no-repeat}.hsfm-publication[data-edition=gold]{color:#46341e;background:#d6b773 url("/editorial/materials/gold-r06.webp") center/cover no-repeat}.hsfm-publication[data-edition=spring],.hsfm-publication[data-edition=lingxi]{color:#493d2d;background:#eee8db url("/editorial/materials/spring-paper.webp") center/cover no-repeat}',
 '.hsfm-ed-copy{display:grid;gap:8px;justify-items:center;align-content:center;min-width:0;overflow-wrap:anywhere}.hsfm-ed-copy h2{font-size:clamp(28px,3vw,48px);line-height:1.12}.hsfm-ed-copy .hsfm-en{font-size:12px;letter-spacing:.1em}.hsfm-theme{font:400 clamp(17px,1.5vw,23px)/1.45 var(--zh)}.hsfm-theme-en{font:400 13px/1.4 var(--en)}.hsfm-air a{color:inherit;text-decoration:none}.hsfm-ed-link,.hsfm-offer{font-size:14px;border-bottom:1px solid currentColor;padding:5px}',
 '.hsfm-work{min-width:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px}.hsfm-air .hsfm-work>a{display:block;position:relative;width:min(100%,clamp(78px,7.5vw,122px));aspect-ratio:1/3;overflow:hidden}.hsfm-air .hsfm-work>a>img{position:absolute;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;aspect-ratio:auto;object-fit:contain;object-position:center;display:block}.hsfm-work figcaption{font-size:13px;line-height:1.3;overflow-wrap:anywhere}.hsfm-ed-nav{grid-column:1/-1;border-top:1px solid currentColor;padding-top:6px}.hsfm-ed-nav button[aria-pressed=true]{text-decoration:underline;text-underline-offset:4px}.hsfm-air [hidden]{display:none!important}',
 '@media(max-width:740px){.hsfm-air{grid-template-columns:minmax(0,1fr);width:calc(100% - 32px);gap:12px}.hsfm-signal,.hsfm-publication{min-height:0;padding:18px 12px}.hsfm-signal{gap:8px}.hsfm-verse p:first-child{font-size:21px}.hsfm-verse p[lang=en]{font-size:14px}.hsfm-air button{min-height:44px;padding:5px 7px}.hsfm-air .hsfm-work>a{width:min(100%,84px)}.hsfm-ed-copy h2{font-size:29px}.hsfm-publication{gap:8px}.hsfm-ed-link,.hsfm-offer{font-size:12px}}'
 ,'.hsfm-air .hsfm-window-logo{display:block;width:48px;height:61px;padding:0;line-height:0}.hsfm-air .hsfm-window-logo img{display:block;width:100%;height:100%;object-fit:contain}'
 ].join('\n'));
 for(const lang of ['zh','en']){
  const en=lang==='en',file=(en?'en/':'')+'index.html';let html=read(path.join(root,file));
  const oldHero=html.match(/<section class="hero">[\s\S]*?<\/section>/);
  assert(oldHero,'Lingxi anthology hero missing '+file);
  let anthology=oldHero[0].replace(/<h1([^>]*)>([\s\S]*?)<\/h1>/,'<h2$1>$2</h2>');
  anthology=anthology.replace('One continuous landscape.<br>Ten pictorial languages.',en?'Of him, and through him,<br>and to him, are all things.':'萬有都是本於他，倚靠他，歸於他。<br><span lang="en">Romans 11:36</span>');
  html=html.replace(oldHero[0],'');
  const boundary='<section class="section" id="volumes">';
  assert(html.includes(boundary),'Anthology boundary missing '+file);
  html=html.replace(boundary,anthology+boundary);
  const opening='<section class="hsfm-opening" data-hs-no-translate aria-label="'+(en?'Publisher introduction':'出版者卷首')+'"><h1 lang="'+(en?'en':'zh-Hant')+'">'+(en?'Holy Spirit FM':'聖靈FM')+'</h1><p class="opening-en" lang="'+(en?'zh-Hant':'en')+'">'+(en?'聖靈FM':'HOLY SPIRIT FM')+'</p><p class="opening-deck" lang="zh-Hant">讓聖言進入日常，讓美成為傳遞的語言。</p><p class="opening-deck-en" lang="en">Bringing Scripture into everyday life through art.</p><nav class="opening-links" aria-label="'+(en?'Publication entrances':'出版入口')+'"><a href="#festive" lang="'+(en?'en':'zh-Hant')+'">'+(en?'Thematic editions':'聖經藝術專題')+'</a><a href="#volumes" lang="'+(en?'en':'zh-Hant')+'">'+(en?'Lingxi anthology':'靈溪山澗總集')+'</a></nav></section>';
  assert(html.includes('<section class="hsfm-air"'),'Broadcast not assembled '+file);
  html=html.replace('<section class="hsfm-air"','<div class="hsfm-frontispiece">'+opening+'<section class="hsfm-air"');
  const endOpening=html.indexOf('</section></section>',html.indexOf('<section class="hsfm-publication"'));
  assert(endOpening>=0,'Broadcast ending missing '+file);
  html=html.slice(0,endOpening+20)+'</div>'+html.slice(endOpening+20);
  html=html.replace('<h2 lang="zh-Hant">聖靈FM</h2><span class="hsfm-en" lang="en">HOLY SPIRIT FM</span>','<h2 lang="zh-Hant">卷首聖言</h2><span class="hsfm-en" lang="en">SCRIPTURE</span>');
  html=html.replace(/<title>[^<]*<\/title>/,'<title>'+(en?'Holy Spirit FM · Scripture, Art &amp; Publishing':'聖靈FM · 聖言與藝術出版')+'</title>');
  html=html.replace('aria-label="長卷目錄"','aria-label="聖靈FM出版目錄"');
  html=html.replace(/(<a class="index-leaf" href="#volumes"[^>]*>[\s\S]*?<span class="index-zh">)[^<]+(<\/span><span class="index-en" lang="en">)[^<]+/,'$1靈溪總集$2Lingxi');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,'One publisher H1 '+file);
  assert(html.indexOf('class="hsfm-opening"')<html.indexOf('class="hsfm-air"')&&html.indexOf('id="festive"')<html.indexOf('class="hero"')&&html.indexOf('class="hero"')<html.indexOf('id="volumes"'),'Publication order '+file);
  assert.equal((html.match(/data-editorial-unit="(?:celebrations|faithfulness|spring)"/g)||[]).length,3,'Three peer exhibits '+file);
  html=html.replace(/broadcast\.css\?v=R03/g,'broadcast.css?v=publishing-r01').replace(/home-fonts\.css\?v=R04-fonts/g,'home-fonts.css?v=publishing-r01');
  html=html.replace(/broadcast\.css\?v=publishing-r01/g,'broadcast.css?v=publishing-r02').replace(/home-fonts\.css\?v=publishing-r01/g,'home-fonts.css?v=publishing-r02').replace('src="/editorial/broadcast.js"','src="/editorial/broadcast.js?v=publishing-r02"');
  out(file,html);
 }
 // The anthology enters the third chapter before its original volume selector.
 let nav=read(path.join(root,'scroll-index.js'));
 assert(nav.includes("sections[0]=document.querySelector('.hero');"));
 nav=nav.replace("sections[0]=document.querySelector('.hero');","sections[0]=document.querySelector('.hsfm-opening');\n  sections[2]=document.querySelector('.hero');");
 out('scroll-index.js',nav);
 console.log('HSFM-PUBLISHING-R01: publisher H1, scripture priority, three peer thematic exhibits before Lingxi, existing routes preserved');
}


// R02: preload and decode the next work, then commit its full editorial state.
// Never expose a new caption over an old or partially downloaded bitmap.
{
 const file=path.join(root,'editorial/broadcast.js');
 let js=read(file);
 const old=js.slice(js.indexOf('function work(){'),js.indexOf('function pauseLabel'));
 assert(old.startsWith('function work(){')&&old.includes('function edition(){'));
 const next="let imageRequest=0;function work(){present(false)}function edition(){present(true)}function present(changeEdition){const seq=++imageRequest,ed=d.editions[ei],w=ed.works[wi],index=ei;et=wt=Date.now();const image=new Image();image.decoding='async';image.src=w.src;const apply=()=>{if(seq!==imageRequest)return;const old=q('.hsfm-work img');image.alt=w.title[en?'en':'zh'];image.width=724;image.height=2172;old.replaceWith(image);q('.hsfm-work a').href=prefix+w.route;q('.hsfm-work figcaption').textContent=w.title[en?'en':'zh'];q('.hsfm-publication').dataset.edition=ed.id;q('.hsfm-ed-copy h2').textContent=ed.zh;q('.hsfm-ed-copy .hsfm-en').textContent=ed.en;q('.hsfm-theme').textContent=ed.theme;q('.hsfm-theme-en').textContent=ed.themeEn;q('.hsfm-ed-ref').textContent=ed.ref+' · '+ed.refEn;q('.hsfm-ed-link').href=prefix+ed.route;q('.hsfm-offer').hidden=ed.id!=='banlan'||key<'2026-12-01'||key>'2026-12-19';el.querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.e===index)));et=wt=Date.now()};if(image.complete&&image.naturalWidth){image.decode().then(apply).catch(()=>{});}else image.decode().then(apply).catch(()=>{if(seq===imageRequest){et=wt=Date.now();console.warn('HSFM image unavailable',w.src)}});}";
 js=js.replace(old,next);
 // Give the initial static banner complete metadata before the first decode.
 js=js.replace('syncDate();verse();edition();','syncDate();verse();q(\'.hsfm-ed-ref\').textContent=d.editions[0].ref+\' · \'+d.editions[0].refEn;q(\'.hsfm-work figcaption\').textContent=d.editions[0].works[0].title[en?\'en\':\'zh\'];q(\'.hsfm-offer\').hidden=key<\'2026-12-01\'||key>\'2026-12-19\';edition();');
 out('editorial/broadcast.js',js);
 cp.execFileSync(process.execPath,['--check',file]);
 console.log('HSFM-PUBLISHING-R02: continuous inherited silk, transparent Scripture, atomic decoded artwork rotation');
}


// HSFM-PUBLISHING-B01 — asymmetric editorial spread, canonical VI wordmark.
{
 const file=path.join(root,'editorial/broadcast.css');
 out('editorial/broadcast.css',read(file)+
 '\n/* B01 — publication spread, no independent cards or detached title band. */\n'+
 '.hsfm-frontispiece{padding:0}.hsfm-frontispiece .hsfm-air{width:100%;max-width:none;gap:0;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:stretch}.hsfm-air .hsfm-reading-page{display:flex;flex-direction:column;min-width:0;padding:clamp(28px,4.5vw,72px) clamp(24px,6vw,100px);justify-content:center;gap:clamp(24px,3vw,48px)}.hsfm-reading-page .hsfm-opening{width:100%;padding:0;text-align:left;margin:0;max-width:none}.hsfm-reading-page .hsfm-opening h1{margin:0;line-height:0}.hsfm-reading-page .hsfm-opening h1 img{display:block;width:min(100%,320px);height:auto;object-fit:contain;margin-left:-4%;margin-top:-5%;margin-bottom:-3%}.hsfm-reading-page .opening-deck{font-size:clamp(17px,1.65vw,25px);margin:.3em 0}.hsfm-reading-page .opening-deck-en{margin:0;font-size:clamp(12px,1vw,15px)}.hsfm-reading-page .opening-links{justify-content:flex-start;gap:18px;margin:.85em 0 0}.hsfm-reading-page .hsfm-signal{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;text-align:left;min-height:0;padding:0;gap:10px}.hsfm-reading-page .hsfm-signal header{display:flex;align-items:center;justify-content:flex-start;gap:10px}.hsfm-reading-page .hsfm-signal h2{font-size:clamp(20px,1.8vw,29px)}.hsfm-reading-page .hsfm-window-logo{display:none}.hsfm-reading-page .hsfm-thread{width:100%;margin:3px 0}.hsfm-reading-page .hsfm-thread i{left:0}.hsfm-reading-page .hsfm-verse{padding:0;max-width:34em}.hsfm-reading-page .hsfm-verse p:first-child{font-size:clamp(22px,2.2vw,34px);line-height:1.55}.hsfm-reading-page .hsfm-verse p[lang=en]{font-size:clamp(14px,1.2vw,19px);line-height:1.6}.hsfm-reading-page .hsfm-control{justify-content:flex-start}.hsfm-air .hsfm-publication{padding:clamp(25px,3.4vw,54px);grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr auto;gap:clamp(16px,2vw,28px);min-height:0;align-content:center}.hsfm-air .hsfm-ed-copy{gap:5px}.hsfm-air .hsfm-ed-copy h2{font-size:clamp(32px,3.4vw,56px)}.hsfm-air .hsfm-work{grid-row:2;min-height:0;gap:8px}.hsfm-air .hsfm-work>a{width:min(100%,clamp(112px,12vw,190px));aspect-ratio:1/3}.hsfm-air .hsfm-ed-nav{grid-row:3;grid-column:1}.hsfm-air .hsfm-work figcaption{font-size:15px}.hsfm-air .hsfm-ed-nav button{font-size:12px}@media(max-width:740px){.hsfm-frontispiece .hsfm-air{grid-template-columns:minmax(0,1fr)}.hsfm-air .hsfm-reading-page{padding:28px 24px 36px;gap:24px}.hsfm-reading-page .hsfm-opening h1 img{width:min(100%,260px)}.hsfm-reading-page .hsfm-verse p:first-child{font-size:23px}.hsfm-air .hsfm-publication{padding:30px 20px;gap:18px}.hsfm-air .hsfm-work>a{width:min(100%,138px)}}');
 for(const lang of ['zh','en']){
  const file=(lang==='en'?'en/':'')+'index.html';let html=read(path.join(root,file));
  const opening=html.match(/<section class="hsfm-opening"[\s\S]*?<\/section>/);
  assert(opening,'Opening not found '+file);
  let brand=opening[0].replace(/<h1[^>]*>[\s\S]*?<\/h1><p class="opening-en"[^>]*>[\s\S]*?<\/p>/,'<h1><img src="/design-book/lockup-horizontal.svg" alt="聖靈FM · Holy Spirit FM" width="226" height="130"></h1>');
  assert(brand.includes('lockup-horizontal.svg'));
  html=html.replace(opening[0],'');
  const signal=html.indexOf('<section class="hsfm-signal">');
  assert(signal>=0);
  html=html.slice(0,signal)+'<div class="hsfm-reading-page">'+brand+html.slice(signal);
  const right=html.indexOf('<section class="hsfm-publication"',signal);
  assert(right>=0);
  html=html.slice(0,right)+'</div>'+html.slice(right);
  html=html.replace('broadcast.css?v=publishing-r02','broadcast.css?v=publishing-b01');
  assert.equal((html.match(/class="hsfm-reading-page"/g)||[]).length,1);
  out(file,html);
 }
 console.log('HSFM B01: asymmetric continuous spread with original Design Book horizontal lockup');
}


// B02 — separate the approved vertical VI waveform from its original wordmarks.
// Retain original path geometry and ink; only editorial placement changes.
{
 const master=read(path.join(root,'design-book/lockup-vertical.svg'));
 const cn=master.indexOf('<g fill="#35463E" transform="translate(',master.indexOf('<circle cx="50" cy="50" r="4.3"'));
 assert(cn>0&&master.slice(cn,cn+150).includes('id="wordmark-cn-fm"'),'Canonical S05.3 wordmark group missing');
 const waveStart=master.indexOf('<defs>');
 assert(waveStart>0);
 out('editorial/vi-wave.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 133">'+master.slice(waveStart,cn)+'</svg>');
 out('editorial/vi-wordmark.svg',read(path.join(root,'design-book/wordmark-stacked.svg')));
 for(const file of ['index.html','en/index.html']){
  let html=read(path.join(root,file));
  const old='<h1><img src="/design-book/lockup-horizontal.svg" alt="聖靈FM · Holy Spirit FM" width="226" height="130"></h1>';
  assert(html.includes(old));
  html=html.replace(old,'<h1 class="hsfm-masthead"><img class="hsfm-mast-wave" src="/editorial/vi-wave.svg" alt="" width="100" height="133"><img class="hsfm-mast-wordmark" src="/editorial/vi-wordmark.svg" alt="聖靈FM · Holy Spirit FM" width="80" height="31"></h1>');
  html=html.replace('broadcast.css?v=publishing-b01','broadcast.css?v=publishing-b02');
  out(file,html);
 }
 out('editorial/broadcast.css',read(path.join(root,'editorial/broadcast.css'))+
 '\n/* B02: typography leads; vertical waveform is a distinct editorial signal. */\n'+
 '.hsfm-reading-page .hsfm-opening .hsfm-masthead{display:grid;grid-template-columns:clamp(38px,5vw,76px) minmax(0,1fr);align-items:center;gap:clamp(14px,2vw,30px);max-width:520px;margin:0 0 clamp(14px,2vw,28px)}.hsfm-reading-page .hsfm-opening .hsfm-masthead img{display:block;margin:0;height:auto;object-fit:contain}.hsfm-reading-page .hsfm-opening .hsfm-masthead .hsfm-mast-wave{width:100%;align-self:start}.hsfm-reading-page .hsfm-opening .hsfm-masthead .hsfm-mast-wordmark{width:100%;max-width:390px}.hsfm-reading-page .hsfm-opening .opening-deck,.hsfm-reading-page .hsfm-opening .opening-deck-en,.hsfm-reading-page .hsfm-opening .opening-links{margin-left:0}@media(max-width:740px){.hsfm-reading-page .hsfm-opening .hsfm-masthead{grid-template-columns:38px minmax(0,1fr);gap:12px;max-width:340px}}');
 console.log('B02: original upright broadcast waveform and original bilingual wordmark paths, separate layout roles');
}


// B03 — award-target editorial spread. Use the approved art and VI unchanged.
{
 const fontDir=path.join(src,'reading-font');
 for(const name of ['Regular','Italic']){
  const input=path.join(fontDir,'InstrumentSerif-'+name+'.ttf'),target=path.join(fontRoot,'InstrumentSerif-'+name+'.woff2');
  cp.execFileSync('python3',['-c','from fontTools.ttLib import TTFont; import sys; f=TTFont(sys.argv[1]); f.flavor="woff2"; f.save(sys.argv[2])',input,target]);
  assert(fs.statSync(target).size>1000);
 }
 fs.copyFileSync(path.join(fontDir,'OFL.txt'),path.join(fontRoot,'InstrumentSerif-OFL.txt'));
 const faces='@font-face{font-family:"Instrument Serif";src:url("/editorial/fonts/InstrumentSerif-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}@font-face{font-family:"Instrument Serif";src:url("/editorial/fonts/InstrumentSerif-Italic.woff2") format("woff2");font-weight:400;font-style:italic;font-display:swap}';
 const unit=read(path.join(root,'editorial/unit.css')).replace('--en:"Cormorant Garamond"','--en:"Instrument Serif"');
 out('editorial/unit.css',unit+'\n'+faces+'\n'+'.scripture-pair>div[lang="en"] blockquote,.bi>p[lang="en"],p[lang="en"]:not(.eyebrow):not(.ref){font-family:var(--en);font-size:clamp(20px,1.5vw,24px);line-height:1.72;letter-spacing:.025em;font-weight:400;font-synthesis:none}');
 const home=read(path.join(root,'editorial/home-fonts.css'));
 out('editorial/home-fonts.css',home+'\n'+faces+'\n'+
 'html[lang=en] #editorial-entry .feature-deck,html[lang=en] .essay p,html[lang=en] .festive-scripture blockquote,html[lang=en] .section .description, #editorial-entry p.feature-deck[lang=en]{font:400 clamp(20px,1.55vw,24px)/1.72 "Instrument Serif",serif;letter-spacing:.025em;text-transform:none;font-synthesis:none}'+
 '.scroll-mast .index-zh{font-size:clamp(14px,1.05vw,18px)}.scroll-mast .index-en{font-size:clamp(10px,.8vw,13px)}.scroll-mast .index-leaf:focus-visible{outline:2px solid currentColor;outline-offset:4px}');
 const css=read(path.join(root,'editorial/broadcast.css'));
 out('editorial/broadcast.css',css+'\n'+
 '/* B03: two editorial pages share an optical axis; art leads the right page. */\n'+
 '.hsfm-frontispiece .hsfm-air{grid-template-columns:minmax(0,54fr) minmax(0,46fr);--reading-en:"Instrument Serif",serif;--spread-pad:clamp(24px,3.8vw,72px)}'+
 '.hsfm-air .hsfm-reading-page{padding:var(--spread-pad);gap:clamp(24px,3.2vw,54px);justify-content:center}.hsfm-reading-page .hsfm-opening .hsfm-masthead{max-width:clamp(245px,26vw,430px);grid-template-columns:clamp(32px,4vw,60px) minmax(0,1fr)}'+
 '.hsfm-reading-page .hsfm-opening .opening-deck-en{font:400 clamp(17px,1.4vw,21px)/1.55 var(--reading-en);letter-spacing:.025em;text-transform:none}.hsfm-reading-page .hsfm-verse{max-width:100%;gap:clamp(10px,1.3vw,20px);overflow:visible}.hsfm-reading-page .hsfm-verse p:first-child{font-size:clamp(25px,2.45vw,38px);line-height:1.52}.hsfm-reading-page .hsfm-verse p[lang=en]{font:400 clamp(23px,1.85vw,29px)/1.62 var(--reading-en);letter-spacing:.025em;text-transform:none;max-width:52ch;font-synthesis:none}.hsfm-air .hsfm-date,.hsfm-air small{font-size:13px}.hsfm-air button{min-height:44px;font-size:clamp(13px,1vw,16px);font-family:var(--zh)}'+
 '.hsfm-air .hsfm-publication{grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);grid-template-rows:minmax(0,1fr) auto;gap:clamp(14px,2vw,28px);padding:var(--spread-pad);align-items:center;min-height:clamp(520px,44vw,760px)}.hsfm-air .hsfm-ed-copy{justify-items:start;text-align:left;gap:clamp(8px,1vw,15px)}.hsfm-air .hsfm-ed-copy h2{font-size:clamp(34px,3vw,56px);line-height:1.18}.hsfm-air .hsfm-theme{font-size:clamp(20px,1.9vw,30px);line-height:1.4}.hsfm-air .hsfm-theme-en{font-size:clamp(13px,1vw,17px)}.hsfm-air .hsfm-work{grid-column:2;grid-row:1;gap:8px}.hsfm-air .hsfm-work>a{width:min(100%,clamp(142px,14vw,220px));aspect-ratio:1/3}.hsfm-air .hsfm-ed-nav{grid-row:2;grid-column:1/-1;justify-content:space-between;gap:3px}.hsfm-air .hsfm-ed-link,.hsfm-air .hsfm-offer{font-size:15px;min-height:36px}.hsfm-air .hsfm-work figcaption{font-size:16px}.hsfm-air .hsfm-ed-nav button[aria-pressed=true]{border-bottom:1px solid currentColor;text-decoration:none}'+
 '@media(max-width:1050px) and (min-width:741px){.hsfm-frontispiece .hsfm-air{grid-template-columns:minmax(0,52fr) minmax(0,48fr);--spread-pad:24px}.hsfm-air .hsfm-publication{grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:520px}.hsfm-air .hsfm-work>a{width:100%}}'+
 '@media(max-width:740px){.hsfm-frontispiece .hsfm-air{grid-template-columns:minmax(0,1fr);--spread-pad:24px}.hsfm-air .hsfm-reading-page{padding:30px 24px 36px;gap:28px}.hsfm-reading-page .hsfm-verse p:first-child{font-size:27px}.hsfm-reading-page .hsfm-verse p[lang=en]{font-size:23px;line-height:1.65}.hsfm-air .hsfm-publication{grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:0;padding:28px 20px;gap:12px}.hsfm-air .hsfm-work>a{width:min(100%,148px)}.hsfm-air .hsfm-ed-copy h2{font-size:32px}.hsfm-air .hsfm-theme{font-size:21px}.hsfm-air .hsfm-ed-nav{justify-content:center;flex-wrap:wrap}.hsfm-air .hsfm-ed-nav button{font-size:13px}}'+
 '@media(prefers-reduced-motion:reduce){.hsfm-frontispiece *{animation:none!important;transition:none!important}}');
 // Each exhibit begins with compact editorial notes beside its actual artwork,
 // not a repeated title screen. Preserve the original artwork sequence and share controls.
 out('editorial/exhibition.css',read(path.join(root,'editorial/exhibition.css'))+'\n'+
 '#editorial-entry .editorial-feature{min-height:0;padding:clamp(30px,4vw,70px) max(4vw,18px)}#editorial-entry .feature-inner{max-width:1480px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.3fr);grid-template-rows:auto auto auto auto auto auto auto;column-gap:clamp(24px,4vw,64px);align-items:start;text-align:left}#editorial-entry .feature-kicker,#editorial-entry .feature-brand,#editorial-entry .feature-title,#editorial-entry .feature-en,#editorial-entry .feature-ref,#editorial-entry .feature-deck,#editorial-entry .feature-enter{grid-column:1;margin:0 0 .65em;text-align:left;justify-self:start}#editorial-entry .feature-brand{font-size:clamp(36px,3.8vw,60px)}#editorial-entry .feature-title{font-size:clamp(20px,2vw,32px)}#editorial-entry .feature-en{font-size:clamp(14px,1.25vw,19px)}#editorial-entry .feature-deck{font-size:clamp(17px,1.4vw,23px);line-height:1.7}#editorial-entry .feature-grid,#editorial-entry .feature-grid.four{grid-column:2;grid-row:1/7;max-width:none;width:100%;margin:0;align-self:center}#editorial-entry .feature-status{grid-column:2;grid-row:7;text-align:center;margin:.7em 0 0}#editorial-entry .feature-panorama{grid-column:2;grid-row:8;width:100%;max-width:none;margin:1em 0 0}#editorial-entry .feature-enter{align-self:start;margin-top:.5em}#editorial-entry .feature-grid figure{text-align:center}'+
 '@media(max-width:900px){#editorial-entry .feature-inner{display:flex;flex-direction:column;align-items:stretch;text-align:left}#editorial-entry .feature-grid,#editorial-entry .feature-grid.four{margin:1em 0 .5em;max-width:none}#editorial-entry .feature-enter{align-self:flex-start}#editorial-entry .feature-status{text-align:left}#editorial-entry .feature-panorama{margin:1em 0}}');
 for(const file of ['index.html','en/index.html']){
  let html=read(path.join(root,file));
  assert(html.includes('broadcast.css?v=publishing-b02'));
  html=html.replace('broadcast.css?v=publishing-b02','broadcast.css?v=publishing-b03').replace('home-fonts.css?v=publishing-r02','home-fonts.css?v=publishing-b03').replace(/exhibition\.css(?:\?[^" ]*)?"/,'exhibition.css?v=publishing-b03"');
  html=html.replace('<div class="hsfm-verse">','<div class="hsfm-verse" aria-live="off">');
  html=html.replace('<nav class="hsfm-ed-nav">','<nav class="hsfm-ed-nav" aria-label="'+(file.startsWith('en/')?'Choose exhibition':'選擇展區')+'">');
  out(file,html);
 }
 console.log('B03: local Instrument Serif, scripture/art optical hierarchy, compact exhibition unfolding, accessible responsive controls.');
}


// S05.3-01: install the selected local website typefaces for every live HTML route.
{
 const fontDir=path.join(src,'reading-font');
 for(const name of ['Raleway-Variable','InstrumentSerif-Regular','InstrumentSerif-Italic']){
  const input=path.join(fontDir,name+'.ttf'),target=path.join(fontRoot,name+'.woff2');
  if(!fs.existsSync(target))cp.execFileSync('python3',['-c','from fontTools.ttLib import TTFont; import sys; f=TTFont(sys.argv[1]); f.flavor="woff2"; f.save(sys.argv[2])',input,target]);
  assert(fs.statSync(target).size>1000,name);
 }
 fs.copyFileSync(path.join(fontDir,'Raleway-OFL.txt'),path.join(fontRoot,'Raleway-OFL.txt'));
 fs.copyFileSync(path.join(fontDir,'OFL.txt'),path.join(fontRoot,'InstrumentSerif-OFL.txt'));
 out('editorial/brand-type-s05.css',read(path.join(src,'brand-type-s05.css')));
 const link='<link rel="stylesheet" href="/editorial/brand-type-s05.css?v=S05.3-03">';
 let count=0;
 function apply(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if(entry.isDirectory()&&['images','fonts','reading-font'].includes(entry.name))continue;
  const f=path.join(dir,entry.name);if(entry.isDirectory()){apply(f);continue}
  if(!/\.html$/.test(entry.name))continue;
  let html=read(f);if(!/<\/head>/i.test(html))continue;
  html=html.replace(/<\/head>/i,link+'</head>');
  html=html.replace(/(<header class="unit-mast"><a href="[^"]+">)聖靈FM · Holy Spirit FM(<\/a>)/,'$1<img class="unit-vi" src="/design-book/wordmark-stacked.svg?v=S05.3-01" alt="聖靈FM · Holy Spirit FM" width="79" height="32">$2');
  fs.writeFileSync(f,html);count++;
 }}
 apply(root);assert(count>=26,'Bilingual font coverage');console.log('S05.3-01 brand typography applied',count,'HTML routes');
}

// B04-B01 — composition variation on B03; do not modify canonical home or editorial functions.
{
 out('editorial/b04-b01.css',"/* B04-B01: opt-in composition only, B03 remains authoritative. */\nhtml.hsfm-b04 .hsfm-frontispiece .hsfm-air{position:relative;isolation:isolate;overflow:hidden;grid-template-columns:minmax(0,54fr) minmax(0,46fr);gap:0;align-items:stretch;background:#eee8db url('/editorial/materials/spring-paper.webp') center/cover;--spread-pad:clamp(20px,2.7vw,50px)}\nhtml.hsfm-b04 .hsfm-air::before{content:\"\";position:absolute;inset:0 0 0 35%;z-index:-1;background:var(--b04-ed-material,url('/editorial/materials/lacquer-r06.webp')) center/cover;mask-image:linear-gradient(90deg,transparent,#000 32%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 32%);pointer-events:none}\nhtml.hsfm-b04 .hsfm-air .hsfm-reading-page{background:transparent!important;position:relative;min-width:0;display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.65fr);grid-template-rows:auto 1fr;align-content:center;align-items:center;gap:clamp(15px,2vw,32px);padding:var(--spread-pad)!important}\nhtml.hsfm-b04 .hsfm-air .hsfm-opening{grid-column:1/-1;align-self:start}\nhtml.hsfm-b04 .hsfm-air .hsfm-signal{grid-column:2;grid-row:2;min-height:0;align-self:center;justify-content:center;background:transparent!important;border:0!important;height:auto;aspect-ratio:auto;gap:12px;padding:0!important}\nhtml.hsfm-b04 .hsfm-air .hsfm-verse{max-width:100%;text-align:left;gap:clamp(8px,1vw,16px)}\nhtml.hsfm-b04 .hsfm-air .hsfm-verse p:first-child{font-size:clamp(23px,2.3vw,35px);line-height:1.48}\nhtml.hsfm-b04 .hsfm-air .hsfm-verse p[lang=en]{font-family:\"Instrument Serif\",serif!important;font-size:clamp(21px,1.85vw,29px);line-height:1.38}\nhtml.hsfm-b04 .hsfm-air .hsfm-b04-art{grid-column:1;grid-row:2;position:relative;align-self:center;min-width:0;max-width:100%;display:grid;justify-items:center;gap:7px;z-index:1}\nhtml.hsfm-b04 .hsfm-b04-art .b04-change{width:100%;display:block;padding:0!important;min-height:0!important;max-width:180px}\nhtml.hsfm-b04 .hsfm-b04-art img{width:100%;height:auto;aspect-ratio:1/3;object-fit:contain;display:block}\nhtml.hsfm-b04 .hsfm-b04-art figcaption{font-size:13px;text-align:center;line-height:1.5}\nhtml.hsfm-b04 .hsfm-air .hsfm-b04-seal{display:flex;align-items:center;gap:12px;color:#903d32;align-self:start;max-width:100%;margin-top:2px}\nhtml.hsfm-b04 .hsfm-b04-seal button{flex:none;display:block;width:clamp(56px,5.2vw,82px);height:auto;aspect-ratio:1;min-height:44px;padding:0!important}\nhtml.hsfm-b04 .hsfm-b04-seal svg{display:block;width:100%;height:100%}\nhtml.hsfm-b04 .hsfm-b04-seal span{display:block;font-size:14px;line-height:1.4}\nhtml.hsfm-b04 .hsfm-b04-seal span[lang=en]{font-family:\"Instrument Serif\",serif!important;font-size:17px}\nhtml.hsfm-b04 .hsfm-air .hsfm-publication{background:transparent!important;box-shadow:none!important;border:0!important;position:relative;grid-template-columns:minmax(0,1fr) minmax(0,.95fr);min-height:clamp(520px,44vw,760px);padding:var(--spread-pad)!important}\nhtml.hsfm-b04 .hsfm-air .hsfm-publication[data-edition=banlan]{color:#fff1d7}\nhtml.hsfm-b04 .hsfm-air .hsfm-publication[data-edition=gold],html.hsfm-b04 .hsfm-air .hsfm-publication[data-edition=spring],html.hsfm-b04 .hsfm-air .hsfm-publication[data-edition=lingxi]{color:#493d2d}\nhtml.hsfm-b04 .hsfm-air .hsfm-publication .hsfm-ed-nav{grid-column:1/-1}\nhtml.hsfm-b04 .hsfm-air .hsfm-publication .hsfm-work>a{width:min(100%,clamp(120px,13vw,200px))}\nhtml.hsfm-b04 .hsfm-air .hsfm-b04-flower{position:absolute;z-index:-1;inset:auto auto 0 0;width:24%;height:38%;object-fit:cover;object-position:bottom left;mix-blend-mode:multiply;opacity:.6;mask-image:radial-gradient(ellipse at 0% 100%,#000 0%,#000 12%,#0009 32%,transparent 66%);-webkit-mask-image:radial-gradient(ellipse at 0% 100%,#000 0%,#000 12%,#0009 32%,transparent 66%);pointer-events:none}\n@media(max-width:1050px) and (min-width:741px){html.hsfm-b04 .hsfm-frontispiece .hsfm-air{--spread-pad:20px}html.hsfm-b04 .hsfm-air .hsfm-reading-page{grid-template-columns:minmax(0,.65fr) minmax(0,1.5fr);gap:14px}html.hsfm-b04 .hsfm-air .hsfm-verse p:first-child{font-size:22px}}\n@media(max-width:740px){html.hsfm-b04 .hsfm-frontispiece .hsfm-air{grid-template-columns:minmax(0,1fr);--spread-pad:20px}html.hsfm-b04 .hsfm-air::before{display:none}html.hsfm-b04 .hsfm-air .hsfm-reading-page{grid-template-columns:minmax(0,.66fr) minmax(0,1.5fr);gap:14px;padding:24px 18px!important}html.hsfm-b04 .hsfm-air .hsfm-publication{background:var(--b04-ed-material) center/cover!important;min-height:0;grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:24px 18px!important}html.hsfm-b04 .hsfm-air .hsfm-verse p:first-child{font-size:22px}html.hsfm-b04 .hsfm-air .hsfm-verse p[lang=en]{font-size:20px}html.hsfm-b04 .hsfm-b04-seal{gap:8px}html.hsfm-b04 .hsfm-b04-seal span{font-size:12px}html.hsfm-b04 .hsfm-b04-seal span[lang=en]{font-size:14px}html.hsfm-b04 .hsfm-air .hsfm-b04-flower{display:none}}\n");
 out('editorial/b04-b01.js',"'use strict';(()=>{const params=new URLSearchParams(location.search);if(params.get('layout')!=='b04-b01')return;const air=document.querySelector('.hsfm-air'),reading=air?.querySelector('.hsfm-reading-page'),signal=air?.querySelector('.hsfm-signal'),edition=air?.querySelector('.hsfm-publication');if(!reading||!signal||!edition)return;const en=document.documentElement.lang==='en';\nconst art=[['s04','花香滿徑','A Path of Fragrance'],['s01','大地迎春','Spring Awakens'],['s02','根深葉茂','Rooted and Flourishing'],['s05','桃李滿門','A Legacy in Bloom'],['s10','耶和華是我的牧者','The Lord Is My Shepherd']];let index=Math.max(0,art.findIndex(x=>x[0]===params.get('art')));\nconst figure=document.createElement('figure');figure.className='hsfm-b04-art';figure.innerHTML='<button class=\"b04-change\" type=\"button\"><img alt=\"\" width=\"682\" height=\"2048\"></button><figcaption></figcaption>';const image=figure.querySelector('img'),change=figure.querySelector('button'),caption=figure.querySelector('figcaption');change.setAttribute('aria-label',en?'Change artwork':'換一幅原畫');function draw(){const [id,zh,title]=art[index];image.src='/images/spring/r48/'+id+'-original.webp';image.alt=en?title:zh;caption.textContent=(en?title:zh)+' · '+(en?'Change artwork':'換畫');}change.addEventListener('click',()=>{index=(index+1)%art.length;draw()});draw();reading.append(figure);\nconst flower=document.createElement('img');flower.className='hsfm-b04-flower';flower.alt='';flower.src='/images/spring/r48/share-ornaments/foot.webp';flower.setAttribute('aria-hidden','true');air.prepend(flower);\nconst seal=document.createElement('div');seal.className='hsfm-b04-seal';seal.innerHTML='<button type=\"button\" aria-label=\"'+(en?'Share scripture':'分享聖言')+'\"><svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M50 2 C53 6 55 5.8 61 7 C78 11 89 22 93 39 C94.2 45 94 47 98 50 C94 53 94.2 55 93 61 C89 78 78 89 61 93 C55 94.2 53 94 50 98 C47 94 45 94.2 39 93 C22 89 11 78 7 61 C5.8 55 6 53 2 50 C6 47 5.8 45 7 39 C11 22 22 11 39 7 C45 5.8 47 6 50 2 Z M45.2 25.52H54.8V38.2H71.36V47.8H54.8V77.36H45.2V47.8H28.64V38.2H45.2Z\" fill=\"#903D32\" fill-rule=\"evenodd\"/></svg></button><div><span lang=\"zh-Hant\">點擊十字架，讓聖言廣傳。</span><span lang=\"en\">Touch the Cross. Share the Word.</span></div>';signal.querySelector('.hsfm-verse').after(seal);\nseal.querySelector('button').onclick=()=>{const verse=signal.querySelector('.hsfm-verse'),text=[...verse.querySelectorAll('p,small')].map(x=>x.textContent).join('\\n');if(window.HSShare?.open)window.HSShare.open({title:en?'Holy Spirit FM · Scripture':'聖靈FM · 卷首聖言',link:location.origin+(en?'/en/':'/'),src:image.src,text});else if(navigator.share)navigator.share({title:'Holy Spirit FM',text}).catch(()=>{});};\nconst mat={banlan:'lacquer-r06.webp',gold:'gold-r06.webp',spring:'spring-paper.webp',lingxi:'spring-paper.webp'};function update(){air.style.setProperty('--b04-ed-material','url(\"/editorial/materials/'+(mat[edition.dataset.edition]||mat.banlan)+'\")')}new MutationObserver(update).observe(edition,{attributes:true,attributeFilter:['data-edition']});update();document.documentElement.classList.add('hsfm-b04');})();");
 cp.execFileSync(process.execPath,['--check',path.join(root,'editorial/b04-b01.js')]);
 for(const file of ['index.html','en/index.html']){
  const p=path.join(root,file);const html=read(p);out(file,insertHead(html,'<link rel="stylesheet" href="/editorial/b04-b01.css"><script defer src="/editorial/b04-b01.js"></script>'));
 }
}
