// Homepage scroll+banner top — canonical build-source injection.
// Call at the END of assemble-units.cjs (after broadcast markup exists):
//   require('./home-scroll-top.cjs')({fs,path,root,src,out,read,assert});
// Idempotent: skips a homepage that already contains christmas-scroll.
module.exports=function({fs,path,root,src,out,read,assert}){
  const snippet=read(path.join(src,'home-scroll-top.html'));
  const christ=snippet.match(/<section id="christmas-scroll"[\s\S]*?<\/section>/)[0];
  const script=snippet.match(/<style>\.hsfm-publication[\s\S]*?<\/script>/)[0];
  for(const file of ['index.html','en/index.html']){
    let html=read(path.join(root,file));
    if(html.includes('christmas-scroll'))continue;
    assert(/<section class="hsfm-air"/.test(html),file+' missing broadcast mount');
    html=html.replace(/<section class="hsfm-air"[^>]*>/,'<div style="display:flex;flex-wrap:wrap;width:100%;align-items:stretch">'+christ+'<section class="hsfm-air" style="flex:1 1 0;min-width:0;display:block;width:100%;margin:0;position:relative">');
    const idx=html.indexOf('hsfm-publication');
    const end=html.indexOf('</section>',html.indexOf('</section>',idx)+10);
    html=html.slice(0,end+10)+'</div>'+html.slice(end+10);
    html=html.replace(/<section class="hsfm-signal"[^>]*>/,'<section class="hsfm-signal" hidden style="display:none">');
    html=html.replace(/<section class="hsfm-publication"[^>]*>/,'<section class="hsfm-publication" style="position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;box-sizing:border-box">');
    html=html.replace('</body>',script+'</body>');
    assert(html.includes('christmas-scroll'),file+' scroll injection failed');
    out(file,html);
  }
  console.log('Homepage scroll+banner top assembled (zh+en)');
};
