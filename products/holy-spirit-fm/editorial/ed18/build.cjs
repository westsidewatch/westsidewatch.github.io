'use strict';
module.exports=({fs,path,root,src,out,read,langPath,e,pad,writePage,directData,directMark,appendShareAssets})=>{
 const items=require('./content.cjs'),base='/editorial/awakening-to-grace/',names=['狸奴寤恩','Awakening to Grace'];
 const id=i=>'cat-'+pad(i+1),url=i=>base+id(i)+'/',pic=i=>'/images/ed18/'+id(i)+'.webp',both=a=>({zh:a[0],en:a[1]});
 for(const f of ['mist','garden',...items.map((_,i)=>id(i))])out('images/ed18/'+f+'.webp',fs.readFileSync(path.join(src,'ed18',f+'.webp')));
 out('images/ed18/garden-hd.svg',fs.readFileSync(path.join(src,'ed18','garden-hd.svg')));
 const paper='background:#bfbeb4 url(/images/ed18/mist.webp) repeat;background-size:410px auto;color:#212c2d;';
 const lead=['寤於四時，見恩於萬物。','Awake to the seasons, alive to grace.'];
 const scroll=k=>'<img alt="'+(k?'Seventeen cats in a lakeside garden, with seal-script coat names':'十七狸奴臨水遊園，無框篆書題毛色')+'" src="/images/ed18/garden-hd.svg?v=red2" width="2100" height="700" style="display:block;width:100%;max-width:1120px;height:auto;margin:1.35rem auto">';
 const title=(k,h)=>'<span style="letter-spacing:.13em">'+(k?'狸奴寤恩':'AWAKENING TO GRACE')+'</span><'+h+' style="font-size:clamp(2.15rem,5vw,3.8rem);line-height:1.2;font-weight:400;margin:.32em 0">'+names[k]+'</'+h+'><p style="text-align:center;margin:.55rem auto">'+lead[k]+'</p>';
 const style='<style>body:has(.linu),body:has(.linu) main{'+paper+'}body:has(.linu) main{max-width:none;padding:0}.linu{max-width:1280px;margin:auto;padding:clamp(2rem,5vw,5rem) 5%;text-align:center;line-height:1.75;color:#212c2d}.linu a{color:#642b1c;text-underline-offset:.24em}.linu p,.linu blockquote{max-width:35em;text-align:left;margin:1.25em auto;font-size:1.15rem}.linu blockquote{padding-left:1em;border-left:2px solid #7f3521}.linu small{display:block;color:inherit;font-size:.87em}.linu nav{display:flex;gap:1rem;flex-wrap:wrap;justify-content:center}.linu .cat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3rem 4%;margin:3rem auto}.linu .cat-grid a{text-decoration:none;font-size:1.2rem}.linu .cat-cover{width:100%;max-width:212px;height:auto;display:block;margin:0 auto 1.2rem;box-shadow:0 6px 16px #16222445}.linu .cat-grid small,.linu .coat{color:#6a2819;font-size:.95rem}.linu.cat-page{display:grid;grid-template-columns:minmax(200px,30%) 1fr;gap:7%;align-items:center;max-width:1020px}.linu.cat-page h1{font-weight:400;line-height:1.3;font-size:clamp(1.8rem,4vw,3rem)}.linu.cat-page .cat-cover{max-width:320px}@media(max-width:720px){.linu .cat-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.6rem 6%}.linu.cat-page{display:block}.linu.cat-page .cat-cover{width:70%;max-width:245px}.linu .cat-grid a{font-size:1rem}.linu .cat-grid small{font-size:.8rem}}.linu .cat-set{border-top:1px solid #602b1e55;margin:3rem auto;padding:2.4rem 0 0;scroll-margin-top:6rem}.linu .cat-set>small{color:#602b1e;letter-spacing:.12em}.linu .cat-set h2{font-size:clamp(1.5rem,3vw,2.15rem);font-weight:400;margin:.25em auto}.linu .cat-set p{margin:.6em auto 1.8em;text-align:center;text-wrap:balance}.linu .cat-grid{margin:1.6rem auto}@media(max-width:720px){.cat-jumps{align-items:center;flex-direction:column}.linu .cat-set p{text-align:left;font-size:1rem}}</style>';
 const sets=[
  ['第一套','In God’s Care','在祂看顧中','花下翻身，蕉下依偎，循著溪石走到梅窗。從看見創造的美好，到一日將盡，安心躺臥。','From a tumble beneath the flowers to sleep by a snowy window, the day unfolds in God’s care.'],
  ['第二套','Walking Together','彼此同行','從錦榻上相伴的兩隻貓，到庭中同聚的三隻。同行的路上，學習忍耐，溫柔回答，一同承受應許。','Two cats share a couch and three gather in a courtyard. Along the way we learn patience, a gentle answer and the promise we share.'],
  ['第三套','A Listening Heart','靜心聆聽','從霧中的小舟聽到銀杏枝上的鳥聲，再回到夜瓦與書案。獨處時，如何等候、讚美、守心、知足？','A still boat, birdsong in a ginkgo, a rooftop at night and a quiet desk invite us to wait, praise, guard our hearts and find contentment.']
 ];
 if(items.length!==sets.length*4)throw Error('Four leaves per cat set required');
 const label=(s,k)=>(k?'Set '+(s+1):sets[s][0])+' · '+sets[s][k?1:2];
 const range=s=>pad(4*s+1)+'–'+pad(4*s+4);
 const jump=(k,to)=>'<div class="cat-jumps" style="display:flex;justify-content:center;flex-wrap:wrap;gap:.65rem 2.2rem;margin:1.6rem auto">'+sets.map((_,s)=>'<a style="color:#602b1e;line-height:1.7;text-decoration:none;border-bottom:1px solid #602b1e70" href="'+to+'#set-'+(s+1)+'">'+label(s,k)+' · '+range(s)+'</a>').join('')+'</div>';
 const group=(s,k,lang)=>'<section class="cat-set" id="set-'+(s+1)+'" aria-labelledby="set-title-'+s+'"><small>'+range(s)+(k?'　/　4 bookmarks':'　／　四張')+'</small><h2 id="set-title-'+s+'">'+label(s,k)+'</h2><p>'+sets[s][k?4:3]+'</p><div class="cat-grid">'+items.slice(s*4,s*4+4).map((it,j)=>{
  const i=s*4+j;
  return '<div><a href="'+langPath(lang,url(i))+'">'+art(i,k)+e(it.name[k])+'<small>'+it.coat+'</small></a>'+directMark(id(i))+'</div>';
 }).join('')+'</div></section>';
 const art=(i,k)=>'<img class="cat-cover" width="420" height="1260" loading="lazy" src="'+pic(i)+'" alt="'+e(items[i].name[k])+'">';
 items.forEach((it,i)=>{
  directData[id(i)]={title:both(it.name),edition:both(names),route:url(i),src:pic(i),art:pic(i),ref:both(it.ref),reading:both([0,1].map(k=>[it.reading[k],it.verse[k]+' — '+it.ref[k],names[k]+' · Holy Spirit FM'].join('\n\n')))};
  writePage(url(i),...names.map((n,k)=>it.name[k]+' · '+n),lang=>{
   const k=+(lang==='en'),link=j=>'<a href="'+langPath(lang,url(j))+'">'+e(items[j].name[k])+'</a>';
   return style+'<section class="linu cat-page" data-hs-no-translate>'+art(i,k)+'<div><a href="'+langPath(lang,base)+'#set-'+(1+Math.floor(i/4))+'">'+names[k]+' · '+label(Math.floor(i/4),k)+'</a><small>'+pad(i+1)+' / 12</small><h1>'+e(it.name[k])+'</h1><div class="coat">'+it.coat+'</div><blockquote>'+e(it.verse[k])+'<small>'+e(it.ref[k])+'</small></blockquote><p>'+e(it.reading[k])+'</p>'+directMark(id(i))+'<nav>'+link((i+11)%12)+' '+link((i+1)%12)+'</nav></div></section>';
  });
 });
 const intro=[['陸游《贈貓》寫道：「裹鹽迎得小狸奴，盡護山房萬卷書。」這一冊裡，狸奴守在梅窗、書案和小舟上。牠們有時沉睡，有時因一聲鳥鳴而抬頭。','《詩經·關雎》以「寤寐求之」寫醒時與睡時的思念。「寤」是從睡夢中醒來。以弗所書五章十四節說：「你這睡著的人當醒過來，從死裡復活！基督就要光照你了。」我們借狸奴的寤寐，默想基督的光如何喚醒人心。','十二幅書籤，十七個毛色名。長卷以篆書題名，書籤以仿宋標讀。試從「烏雲蓋雪」找起，看看窗前那一身墨色，在哪裡露出了雪白。'],['The Song poet Lu You welcomed a little cat to guard the books in his study. Here seventeen cats keep watch by a plum window, on a desk and aboard a skiff. Some sleep. Others lift their heads at a single birdcall.','In the Book of Songs, waking and sleeping are paired in a line about longing. The character 寤 means to wake. Ephesians 5:14 carries that image into the life of faith. “Awake thou that sleepest, and arise from the dead, and Christ shall give thee light.”','Seventeen coat names appear in seal script on the scroll and in a more familiar script on the twelve bookmarks. Look for 烏雲蓋雪, dark clouds over snow. Where does the white show through on the sleeping cat by the window?']];
 writePage(base,...names,lang=>{
  const k=+(lang==='en');
  return style+'<section class="linu" data-hs-no-translate>'+title(k,'h1')+'<a href="/images/ed18/garden-hd.svg?v=red2">'+scroll(k)+'</a>'+intro[k].map(t=>'<p>'+e(t)+'</p>').join('')+'<div id="leaves">'+jump(k,'')+sets.map((_,s)=>group(s,k,lang)).join('')+'</div></section>';
 });
 for(const lang of ['zh','en']){const f=langPath(lang,base).slice(1)+'index.html';out(f,appendShareAssets(read(path.join(root,f))))}
 return ()=>{for(const lang of ['zh','en']){
  const k=+(lang==='en'),to=langPath(lang,base),prefix=k?'en/':'';
  const tile='<section id="edition-cats" data-hs-no-translate style="'+paper+'text-align:center;padding:3rem 5%">'+title(k,'h2')+'<a style="display:block;color:#612819;text-underline-offset:.25em" href="'+to+'">'+scroll(k)+(k?'Three sets of four bookmarks · Seventeen coat names':'三套十二張書籤，每套四張，識十七種貓色')+'</a>'+jump(k,to)+'</section>';
  for(const suffix of ['','editorial/']){
   const f=prefix+suffix+'index.html',html=read(path.join(root,f)),anchor=suffix?'</main>':'<p class="feature-directory">';
   if(!html.includes(anchor))throw Error('Missing editorial anchor '+f);
   out(f,html.replace(anchor,tile+anchor).replace('Five editorial collections','Six editorial collections').replace('五個專題出版單元','六個專題出版單元'));
  }
 }};
};
