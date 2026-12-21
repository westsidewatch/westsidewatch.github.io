'use strict';
module.exports=({fs,path,root,src,out,read,langPath,e,pad,writePage,directData,directMark,appendShareAssets})=>{
 const {items,intro}=require('./edition.json'), base='/editorial/a-grain-of-wheat/', names=['一粒麥子','A Grain of Wheat'];
 const chapter=[['生命的開始','The Seed'],['生命的委身','The Growth'],['生命的交託','The Season'],['生命的豐收','The Harvest']];
 const scenes=[['麥粒萌芽','Germination'],['青苗生長','Green shoots'],['麥穗成熟','Ripening ears'],['麥田收割','Harvest']];
 const lead=['從生命的初啼，到永恆的晨光','From the First Breath to the Dawn of Eternity'];
 const id=i=>'grain-'+pad(i+1),url=i=>base+id(i)+'/',pic=i=>'/images/ed03/'+id(i)+'.webp'+([4,9].includes(i)?'?v=ink-r2':'');
 const silk='/editorial/materials/grain-silk.webp';
 const file=f=>fs.readFileSync(path.join(src,'ed03',f));
 out(silk.slice(1),file('silk.webp'));
 const surface='background:#eac18d url('+silk+') repeat;background-size:520px auto;color:#3d291b;';
 const style='<style>body:has(.wheat),body:has(.wheat) main{'+surface+'}body:has(.wheat) main{padding:0;max-width:none}.wheat{max-width:1050px;margin:auto;padding:clamp(2rem,6vw,5rem) 5%;line-height:1.85;text-align:center;color:#392519}.wheat h1,.wheat h2{font-weight:400;line-height:1.3;margin:.4em auto}.wheat h1{font-size:clamp(2.3rem,6vw,4.7rem)}.wheat h2{font-size:clamp(1.65rem,4vw,2.8rem)}.wheat a,.grain-link{color:#70291c;text-underline-offset:.25em}.wheat nav{display:flex;flex-wrap:wrap;gap:.6em 1.5em;justify-content:center}.wheat p,.wheat blockquote,.wheat details{max-width:36em;margin:1.1rem auto;text-align:left;white-space:pre-line}.wheat summary{cursor:pointer;color:#70291c;text-align:center}.wheat blockquote{border:0;border-left:2px solid #903d32;padding:.25em 1em;font-size:1.2rem}.wheat small{display:block;color:#70291c;font-size:.91rem}.grain-chapter{border-top:1px solid #97513277;margin-top:3rem;padding-top:2rem;scroll-margin-top:4rem}.grain-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(1rem,4vw,3rem);margin:2rem auto}.grain-grid a{display:block;text-decoration:none;font-size:1.18rem}.wheat img{display:block;width:100%;max-width:205px;height:auto;margin:0 auto 1.3em;box-shadow:0 9px 18px #4b270f38}.wheat.leaf-read{display:grid;grid-template-columns:minmax(210px,32%) 1fr;align-items:center;gap:7%}.wheat.leaf-read img{max-width:320px}.wheat.leaf-read h1{font-size:clamp(1.9rem,4vw,3.2rem)}.wheat.leaf-read p{font-size:1.12rem}@media(max-width:640px){.wheat.leaf-read{display:flex;flex-direction:column;gap:1em}.wheat.leaf-read img{width:68vw;max-width:245px}.grain-grid{gap:12px}.grain-grid a{font-size:1rem;line-height:1.45;overflow-wrap:anywhere}.grain-grid small{font-size:.83rem}.wheat nav{font-size:.95rem}}</style>';
 const art=(i,k)=>'<img width="420" height="1260" loading="lazy" src="'+pic(i)+'" alt="'+e(items[i].name[k])+'">';
 const verse=(it,k)=>'<blockquote>'+e(it.verse[k])+'<small>'+e(it.ref[k])+'</small></blockquote>';
 const title=k=>'<small>HOLY SPIRIT FM　/　'+(k?'一粒麥子':'A GRAIN OF WHEAT')+'</small><h1>'+names[k]+'</h1>';
 const both=a=>({zh:a[0],en:a[1]});
 items.forEach((it,i)=>{
  out(pic(i).slice(1).split('?')[0],file(id(i)+'.webp'));
  directData[id(i)]={title:both(it.name),edition:both(names),route:url(i),src:pic(i),art:pic(i),ref:both(it.ref),reading:both([0,1].map(k=>[it.reading[k],it.verse[k]+' — '+it.ref[k],k?'Holy Spirit FM · A Grain of Wheat':'聖靈FM｜一粒麥子'].join('\n\n')))};
  writePage(url(i),...names.map((n,k)=>it.name[k]+' · '+n),lang=>{
   const k=+(lang==='en'),link=j=>'<a href="'+langPath(lang,url(j))+'">'+e(items[j].name[k])+'</a>';
   return style+'<section class="wheat leaf-read" data-hs-no-translate>'+art(i,k)+'<div><a href="'+langPath(lang,base)+'#chapter-'+(1+Math.floor(i/3))+'">'+names[k]+' · '+chapter[Math.floor(i/3)][k]+'</a><small>'+pad(i+1)+' / 12　'+it.occasion[k]+'</small><h1>'+e(it.name[k])+'</h1>'+verse(it,k)+'<p>'+e(it.reading[k])+'</p>'+directMark(id(i))+'<nav>'+link((i+11)%12)+' '+link((i+1)%12)+'</nav></div></section>';
  });
 });
 writePage(base,...names,lang=>{
  const k=+(lang==='en');
  return style+'<section class="wheat" data-hs-no-translate>'+title(k)+'<h2>'+lead[k]+'</h2>'+verse(items[9],k)+'<p>'+e(intro[k].slice(0,k?2:3).join('\n'))+'</p><details><summary>'+(k?'Read the introduction':'展開總序')+'</summary>'+intro[k].slice(k?2:3).map(t=>'<p>'+e(t)+'</p>').join('')+'</details><nav>'+chapter.map((n,j)=>'<a href="#chapter-'+(j+1)+'">'+pad(j+1)+' '+n[k]+'</a>').join('')+'</nav>'+chapter.map((n,j)=>'<section class="grain-chapter" id="chapter-'+(j+1)+'"><small>'+pad(j+1)+'　'+scenes[j][k]+'</small><h2>'+n[k]+'</h2><div class="grain-grid">'+[0,1,2].map(v=>{const i=j*3+v,it=items[i];return '<div><a href="'+langPath(lang,url(i))+'">'+art(i,k)+'<small>'+it.occasion[k]+'</small>'+e(it.name[k])+'</a>'+directMark(id(i))+'</div>'}).join('')+'</div></section>').join('')+'</section>';
 });
 for(const lang of ['zh','en']){
  const f=langPath(lang,base).slice(1)+'index.html';
  out(f,appendShareAssets(read(path.join(root,f))));
 }
 return ()=>{
  for(const lang of ['zh','en']){
   const k=+(lang==='en'),to=langPath(lang,base),prefix=k?'en/':'';
   const tile='<section id="edition-grain" data-hs-no-translate style="'+surface+'text-align:center;padding:3rem 5%"><span lang="en">HOLY SPIRIT FM　/　'+(k?'一粒麥子':'A GRAIN OF WHEAT')+'</span><h2 style="font-size:clamp(2rem,5vw,3.7rem);font-weight:400;margin:.35em 0">'+names[k]+'</h2><p>'+lead[k]+'</p><div style="display:flex;justify-content:center;gap:3%;margin:2em 0">'+[1,4,8,11].map(i=>'<img loading="lazy" width="420" height="1260" style="width:21%;max-width:124px;height:auto;box-shadow:0 6px 16px #562e1e40" src="'+pic(i)+'" alt="'+e(items[i].name[k])+'">').join('')+'</div><a class="grain-link" style="color:#70291c" href="'+to+'">'+(k?'Explore the twelve bookmarks':'進入四章十二聯')+'</a></section>';
   for(const suffix of ['','editorial/']){
    const f=prefix+suffix+'index.html',html=read(path.join(root,f)),anchor=suffix?'</main>':'<p class="feature-directory">';
    if(!html.includes(anchor))throw Error('Missing editorial anchor '+f);
    out(f,html.replace(anchor,tile+anchor).replace('Four editorial collections','Five editorial collections').replace('四個專題出版單元','五個專題出版單元'));
   }
  }
 };
};
