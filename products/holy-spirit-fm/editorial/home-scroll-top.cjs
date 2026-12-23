// Canonical homepage scroll + rolling editorial banner. Run last in assemble-units.cjs.
module.exports=function({fs,path,root,src,out,read,assert}){
  const snippet=read(path.join(src,'home-scroll-top.html'));
  const christ=snippet.match(/<section id="christmas-scroll"[\s\S]*?<\/section>/)?.[0];
  const css=snippet.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  const script=snippet.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert(christ&&css&&script,'Missing canonical homepage scroll source');
  const cssPath='editorial/home-scroll-top.css',scriptPath='editorial/home-scroll-top.js';
  out(cssPath,css);out(scriptPath,script);
  // The approved scroll banner owns edition rotation; leave the archived verse broadcast intact.
  const broadcastPath='editorial/broadcast.js';
  let broadcast=read(path.join(root,broadcastPath));
  const flag="!el.closest('[data-home-scroll-top]')";
  if(!broadcast.includes(flag)){
    const rollover='if(syncDate()){verse();edition()}';
    const timer="if(!ePause&&!q('.hsfm-publication').matches";
    assert(broadcast.includes(rollover)&&broadcast.includes(timer),'Unexpected broadcast revision: preserve original rotation');
    broadcast=broadcast.replace(rollover,"if(syncDate()){verse();if("+flag+")edition()}").replace(timer,"if("+flag+"&&!ePause&&!q('.hsfm-publication').matches");
    out(broadcastPath,broadcast);
  }
  for(const file of ['index.html','en/index.html']){
    let html=read(path.join(root,file));
    if(html.includes('id="christmas-scroll"')){
      assert(html.includes('data-home-scroll-top'),file+' contains a noncanonical scroll');
      continue;
    }
    const before=html;
    const original=html.match(/<section class="hsfm-air"[^>]*>[\s\S]*?<\/section><\/section>/)?.[0];
    assert(original&&original.includes('class="hsfm-signal"')&&original.includes('class="hsfm-publication"'),file+' missing broadcast mount');
    const air=original.replace(/<section class="hsfm-air"([^>]*)>/,'<section class="hsfm-air"$1 style="flex:1 1 0;min-width:0;display:block;width:100%;margin:0;position:relative">')
      .replace(/<section class="hsfm-signal"([^>]*)>/,'<section class="hsfm-signal"$1 hidden style="display:none">')
      .replace(/<section class="hsfm-publication"([^>]*)>/,'<section class="hsfm-publication"$1 style="position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;box-sizing:border-box">');
    html=html.replace(original,'<div class="hsfm-home-scroll-top" data-home-scroll-top>'+christ+air+'</div>');
    assert(html.includes('</head>'),file+' missing head');
    html=html.replace('</head>','<link rel="stylesheet" href="/'+cssPath+'"><script defer src="/'+scriptPath+'"></script></head>');
    assert.equal((html.match(/id="christmas-scroll"/g)||[]).length,1,file+' scroll injection failed');
    for(const pattern of [/<header class="mast scroll-mast"[\s\S]*?<\/header>/,/<section id="gospel-offering"[\s\S]*?<\/section>/]){
      const protectedMarkup=before.match(pattern)?.[0];
      assert(protectedMarkup&&protectedMarkup===html.match(pattern)?.[0],file+' protected markup changed');
    }
    out(file,html);
  }
  console.log('Canonical homepage scroll + banner assembled (zh+en)');
};
