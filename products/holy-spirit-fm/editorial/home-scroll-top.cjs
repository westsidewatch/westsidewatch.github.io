// Canonical homepage scroll + rolling editorial banner. Run last in assemble-units.cjs.
module.exports=function({fs,path,root,src,out,read,assert}){
  const snippet=read(path.join(src,'home-scroll-top.html'));
  const christ=snippet.match(/<section id="christmas-scroll"[\s\S]*?<\/section>/)?.[0];
  const css=snippet.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  const script=snippet.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert(christ&&css&&script,'Missing canonical homepage scroll source');
  const cssPath='editorial/home-scroll-top.css',scriptPath='editorial/home-scroll-top.js';
  out(cssPath,css);out(scriptPath,script);
  out('editorial/home-daily-scroll.js',read(path.join(src,'home-daily-scroll.js')));
  out('editorial/home-daily-scroll.css',read(path.join(src,'home-daily-scroll.css')));
  out('editorial/daily-scroll-s01.webp',fs.readFileSync(path.join(src,'daily-scroll-s01.webp')));
  const centralPath='editorial/daily-calendar-r09';
  const centralManifest=JSON.parse(read(path.join(src,'daily-calendar-r09/manifest.json')));
  assert.equal(centralManifest.count,2557,'Missing original central calendar coverage');
  for(const year of centralManifest.years){
    const relative='daily-calendar-r09/'+year+'.json',raw=read(path.join(src,relative)),days=JSON.parse(raw).days;
    const expected=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
    assert.equal(Object.keys(days).length,expected,'Missing daily calendar days in '+year);
    assert(Object.values(days).every(d=>d.source==='central-r09'&&d.zh&&d.en&&d.reading),'Missing qualified daily reading or translation');
    out('editorial/'+relative,raw);
  }
  out(centralPath+'/manifest.json',JSON.stringify(centralManifest,null,2)+'\n');
  const notice='<p class="home-cross-share-notice" data-hs-no-translate><span lang="zh-Hant">讓福音廣傳，請點十架分享</span><span lang="en">Share the Gospel. Click the Cross to share.</span> <a class="home-calendar-source" href="/editorial/daily-calendar-r09/manifest.json" aria-label="經文資料來源 / Scripture sources">†</a></p>';
  // The approved scroll banner owns edition rotation; leave the archived verse broadcast intact.
  const broadcastPath='editorial/broadcast.js';
  let broadcast=read(path.join(root,broadcastPath));
  const flag="!el.closest('[data-home-scroll-top]')";
  if(!broadcast.includes(flag)){
    const rollover='if(syncDate()){verse();edition()}';
    const timer="if(!ePause&&!q('.hsfm-publication').matches";
    assert(broadcast.includes(rollover)&&broadcast.includes(timer),'Unexpected broadcast revision: preserve original rotation');
    broadcast=broadcast.replace(rollover,"if(syncDate()){verse();if("+flag+")edition()}").replace(timer,"if("+flag+"&&!ePause&&!q('.hsfm-publication').matches");
  }
  if(!broadcast.includes('window.HSFM_DAY=')){
    const hook="let key='',playlist=[]";
    assert(broadcast.includes(hook),'Calendar entry point missing; daily scroll cannot be silently disconnected');
    broadcast=broadcast.replace(hook,"window.HSFM_DAY={today:()=>date().toISOString().slice(0,10),pick:(key,pinned)=>{const t=new Date(key+'T00:00:00Z');if(!Number.isFinite(+t))return null;const all=d.calendar.verses;if(pinned){const v=all.find(x=>x.id===pinned);if(v)return v}const ev=event(t),preferred=all.filter(v=>v.theme===ev.theme);if(t.getUTCMonth()===11&&t.getUTCDate()===25)return all.find(v=>v.id==='lk211');const pool=preferred.length?preferred:all;const week=Math.floor(t/dayMs/7);return pool[((week%pool.length)+pool.length)%pool.length]}};"+hook);
  }
  out(broadcastPath,broadcast);
  for(const file of ['index.html','en/index.html']){
    let html=read(path.join(root,file));
    if(html.includes('id="christmas-scroll"')){
      assert(html.includes('data-home-scroll-top')&&html.includes('home-daily-scroll.js'),file+' contains a disconnected or noncanonical scroll');
      continue;
    }
    const before=html;
    const original=html.match(/<section class="hsfm-air"[^>]*>[\s\S]*?<\/section><\/section>/)?.[0];
    assert(original&&original.includes('class="hsfm-signal"')&&original.includes('class="hsfm-publication"'),file+' missing broadcast mount');
    const air=original.replace(/<section class="hsfm-air"([^>]*)>/,'<section class="hsfm-air"$1 style="flex:1 1 0;min-width:0;display:block;width:100%;margin:0;position:relative">')
      .replace(/<section class="hsfm-signal"([^>]*)>/,'<section class="hsfm-signal"$1 hidden style="display:none">')
      .replace(/<section class="hsfm-publication"([^>]*)>/,'<section class="hsfm-publication"$1 style="position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;box-sizing:border-box">');
    html=html.replace(original,'<div class="hsfm-home-scroll-top" data-home-scroll-top>'+christ+air+notice+'</div>');
    assert(html.includes('</head>'),file+' missing head');
    html=html.replace('</head>','<link rel="stylesheet" href="/'+cssPath+'"><script defer src="/'+scriptPath+'"></script><link rel="stylesheet" href="/editorial/home-daily-scroll.css?v=R01"><script defer src="/editorial/home-daily-scroll.js?v=R01"></script></head>');
    assert.equal((html.match(/id="christmas-scroll"/g)||[]).length,1,file+' scroll injection failed');
    assert(html.includes('home-daily-scroll.js')&&html.includes('讓福音廣傳，請點十架分享'),file+' daily sharing connection missing');
    for(const pattern of [/<header class="mast scroll-mast"[\s\S]*?<\/header>/,/<section id="gospel-offering"[\s\S]*?<\/section>/]){
      const protectedMarkup=before.match(pattern)?.[0];
      assert(protectedMarkup&&protectedMarkup===html.match(pattern)?.[0],file+' protected markup changed');
    }
    out(file,html);
  }
  console.log('Canonical homepage scroll + banner assembled (zh+en)');
};
