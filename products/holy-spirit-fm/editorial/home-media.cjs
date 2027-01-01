// Canonical homepage media and author links, sourced from the official public-video feed.
'use strict';
const YOUTUBE='https://www.youtube.com/@HolySpiritFM3927';
const INSTAGRAM='https://www.instagram.com/holyspiritfm3927/';
const FACEBOOK='https://www.facebook.com/profile.php?id=61589348082399';
const CSS='/editorial/home-media.css';
const MANIFEST='editorial/youtube-public/videos.json';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const videoURL=v=>'https://www.youtube.com/watch?v='+v.id;
const thumb=v=>'/editorial/youtube-public/'+v.id+'.jpg';
const titleFor=(v,en)=>{const parts=v.title.split(/\s*[｜|/]\s*/);return esc(en?(parts.find(x=>/^[A-Za-z]/.test(x)&&!/^Weekly Scripture Song/i.test(x))||v.title):(parts.find(x=>/[\u3400-\u9fff]/.test(x))||v.title));};
const link=(url,label,kind)=>'<a class="hsfm-media-link" data-media="'+kind+'" href="'+url+'" target="_blank" rel="noopener">'+label+'</a>';
module.exports=function({fs,path,root,src,out,read,assert}){
  assert(fs.existsSync(path.join(root,CSS.slice(1))),'Missing media styles');
  const snapshot=JSON.parse(read(path.join(root,MANIFEST)));
  assert.equal(snapshot.channel,'UCkpWfRYA3kpkXz2Sa1R8a7w');
  const videos=snapshot.videos;
  for(const v of videos){assert(/^[A-Za-z0-9_-]{11}$/.test(v.id)&&Date.parse(v.published)<=Date.now());assert(fs.existsSync(path.join(root,thumb(v).slice(1))),'Missing public thumbnail '+v.id);}
  const main=videos.find(v=>v.kind==='film');
  assert(main,'No verified public main episode');
  for(const lang of ['zh','en']){
    const file=(lang==='en'?'en/':'')+'index.html',html=read(path.join(root,file)),en=lang==='en';
    assert(!html.includes('id="hsfm-media"'),file+' media duplicated');
    const anchor=html.match(/<aside id="group-order-notice"[\s\S]*?<\/aside>/)?.[0];
    assert(anchor,file+' group-order mount missing');
    const title=en?'Scripture in Motion':'福音影像';
    const intro=en?'Read Scripture through the values of the Kingdom, with the visual language of Chinese classical painting.':'從天國的價值觀一起讀經，在中國古典畫卷中聽見聖言。';
    const episode=(main.title.match(/聖靈FM\s*(\d+)\s*$/)||[])[1]||'';
    const byline=en?'A joint production by Living Water Assembly West and Holy Spirit FM.':'活水堂西區教會與聖靈FM共同製作';
    const card=(v,label,primary=false)=>'<a class="hsfm-media-film'+(primary?'':' hsfm-media-small')+'" data-media="'+v.kind+'" href="'+videoURL(v)+'" target="_blank" rel="noopener"><img src="'+thumb(v)+'" width="320" height="180" alt="" loading="lazy"><div class="hsfm-media-caption"><span class="hsfm-media-kicker">'+label+'</span><strong>'+titleFor(v,en)+'</strong><span class="hsfm-media-watch">'+(primary?(en?'Watch the film':'觀看正片'):(en?'Watch':'觀看'))+' <span aria-hidden="true">▸</span></span></div></a>';
    const sections=[{kind:'song',label:en?'Weekly Scripture Song':'一週一頌',limit:1},{kind:'short',label:en?'Shorts &amp; recent clips':'Shorts · 最新短片',limit:3}];
    const recent='<div class="hsfm-media-recent">'+sections.map(section=>videos.filter(v=>v.kind===section.kind).slice(0,section.limit).map(v=>card(v,section.label)).join('')).join('')+'</div>';
    const markup='<section id="hsfm-media" data-hs-no-translate aria-labelledby="hsfm-media-title"><div class="hsfm-media-spread"><div class="hsfm-media-copy"><p class="hsfm-media-kicker" lang="en">HOLY SPIRIT FM · YouTube</p><h2 id="hsfm-media-title">'+title+'</h2><p>'+intro+'</p><p class="hsfm-media-credit">'+byline+'</p><a class="hsfm-media-cta" href="'+YOUTUBE+'" target="_blank" rel="noopener" data-media="youtube">'+(en?'Watch &amp; subscribe on YouTube':'觀看及訂閱 YouTube')+'<span aria-hidden="true" class="hsfm-media-seal">●</span></a></div>'+card(main,(en?'THE VALUES OF THE KINGDOM':'天國價值觀')+' · '+episode,true)+'</div>'+recent+'<nav class="hsfm-media-channels" aria-label="'+(en?'Holy Spirit FM social channels':'聖靈FM社交平台')+'"><span class="hsfm-media-follow">'+(en?'Follow us':'關注我們')+'</span>'+link(YOUTUBE,'YouTube','youtube')+link(INSTAGRAM,'Instagram','instagram')+link(FACEBOOK,en?'Author’s Facebook':'作者 Facebook','facebook')+'</nav></section>';
    const updated=html.replace(anchor,()=>anchor+markup).replace('</head>','<link rel="stylesheet" href="'+CSS+'?v=R02"></head>');
    assert.equal((updated.match(/id="hsfm-media"/g)||[]).length,1,file);
    assert.equal(updated.replace(markup,'').replace('<link rel="stylesheet" href="'+CSS+'?v=R02">',''),html,file+' unrelated homepage change');
    for(const url of [YOUTUBE,videoURL(main),INSTAGRAM,FACEBOOK])assert(markup.includes('href="'+url+'"'),file+' missing channel link');
    out(file,updated);
  }
  console.log('Holy Spirit FM official public-video feed, author Facebook and Instagram (zh+en), unchanged scroll/navigation');
};

