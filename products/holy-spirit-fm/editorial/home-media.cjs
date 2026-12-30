// Canonical homepage media and author links, localized during the independent site build.
'use strict';
const YOUTUBE='https://www.youtube.com/@HolySpiritFM3927';
const EPISODE='https://youtu.be/QkJh0PTcHkY';
const INSTAGRAM='https://www.instagram.com/holyspiritfm3927/';
const FACEBOOK='https://www.facebook.com/profile.php?id=61589348082399';
const ASSET='/images/youtube/kingdom-01.webp';
const CSS='/editorial/home-media.css';
const link=(url,label,kind)=>'<a class="hsfm-media-link" data-media="'+kind+'" href="'+url+'" target="_blank" rel="noopener">'+label+'</a>';
module.exports=function({fs,path,root,src,out,read,assert}){
  assert(fs.existsSync(path.join(root,ASSET.slice(1))),'Missing approved published film cover');
  assert(fs.existsSync(path.join(root,CSS.slice(1))),'Missing media styles');
  for(const lang of ['zh','en']){
    const file=(lang==='en'?'en/':'')+'index.html',html=read(path.join(root,file)),en=lang==='en';
    assert(!html.includes('id="hsfm-media"'),file+' media duplicated');
    const anchor=html.match(/<aside id="group-order-notice"[\s\S]*?<\/aside>/)?.[0];
    assert(anchor,file+' group-order mount missing');
    const title=en?'Scripture in Motion':'福音影像';
    const intro=en?'Read Scripture through the values of the Kingdom, with the visual language of Chinese classical painting.':'從天國的價值觀一起讀經，在中國古典畫卷中聽見聖言。';
    const film=en?'Why a Mustard Seed, Not a Towering Tree?':'為什麼天國不從一棵參天大樹開始？';
    const byline=en?'A joint production by Living Water Assembly West and Holy Spirit FM.':'活水堂西區教會與聖靈FM共同製作';
    const markup='<section id="hsfm-media" data-hs-no-translate aria-labelledby="hsfm-media-title"><div class="hsfm-media-spread"><div class="hsfm-media-copy"><p class="hsfm-media-kicker" lang="en">HOLY SPIRIT FM · YouTube</p><h2 id="hsfm-media-title">'+title+'</h2><p>'+intro+'</p><p class="hsfm-media-credit">'+byline+'</p><a class="hsfm-media-cta" href="'+YOUTUBE+'" target="_blank" rel="noopener" data-media="youtube">'+(en?'Watch &amp; subscribe on YouTube':'觀看及訂閱 YouTube')+'<span aria-hidden="true" class="hsfm-media-seal">●</span></a></div><a class="hsfm-media-film" href="'+EPISODE+'" target="_blank" rel="noopener" data-media="film"><img src="'+ASSET+'" width="768" height="432" alt="" loading="lazy"><div class="hsfm-media-caption"><span class="hsfm-media-kicker">'+(en?'THE VALUES OF THE KINGDOM · 01':'天國價值觀 · 01')+'</span><strong>'+film+'</strong><span class="hsfm-media-watch">'+(en?'Watch the film':'觀看正片')+' <span aria-hidden="true">▸</span></span></div></a></div><nav class="hsfm-media-channels" aria-label="'+(en?'Holy Spirit FM social channels':'聖靈FM社交平台')+'"><span class="hsfm-media-follow">'+(en?'Follow us':'關注我們')+'</span>'+link(YOUTUBE,'YouTube','youtube')+link(INSTAGRAM,'Instagram','instagram')+link(FACEBOOK,en?'Author’s Facebook':'作者 Facebook','facebook')+'</nav></section>';
    // Insert after the existing announcement; the canonical scroll, its navigation and publication units remain intact.
    const updated=html.replace(anchor,()=>anchor+markup).replace('</head>','<link rel="stylesheet" href="'+CSS+'?v=R01"></head>');
    assert.equal((updated.match(/id="hsfm-media"/g)||[]).length,1,file);
    assert.equal(updated.replace(markup,'').replace('<link rel="stylesheet" href="'+CSS+'?v=R01">',''),html,file+' unrelated homepage change');
    for(const url of [YOUTUBE,EPISODE,INSTAGRAM,FACEBOOK])assert(markup.includes('href="'+url+'"'),file+' missing channel link');
    out(file,updated);
  }
  console.log('Holy Spirit FM official channel, author Facebook and Instagram (zh+en), unchanged scroll/navigation');
};
