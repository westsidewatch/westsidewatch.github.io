'use strict';
module.exports=({fs,path,root,src,out,read,langPath,e,pad,writePage,directData,directMark,appendShareAssets})=>{
const v=require('./verses.json'),base='/editorial/beatitudes/',names=['八福','The Beatitudes'],cup='/images/festive/imprint-r02/bp-1-09-front.png';
const rows=[
['虛心','The Poor in Spirit','無所有','風浪高過船頭，人連下一刻也握不住。神使我們認識自己的有限。兩手空空來到耶穌面前，祂卻把天國賜給我們。','The waves tower over the boat. God shows us how little we control. We come to Jesus empty-handed, and he gives us the kingdom of heaven.'],
['哀慟','Those Who Mourn','歸心黎明','雨歇了，燕子循著屋簷歸來。天邊的虹像一枚婚戒，記著神所立的約。祂引領我們在眼淚中悔改回轉，也親自安慰我們。','After the rain the swallows return to the eaves. Like a wedding ring, the rainbow recalls God’s covenant. He leads us home in repentance and comforts us in our tears.'],
['溫柔','The Meek','應許之地','人在山路上只佔一小點，眼前的山河卻那麼寬廣。神使我們能將主權交還給祂，安心領受天父所賜的產業。','A small figure walks through a vast landscape. God enables us to yield control to him and receive the inheritance our Father gives.'],
['飢渴慕義','Those Who Hunger and Thirst for Righteousness','神的義','水中的魚怎能離開水呢？神把新生命賜給我們，叫我們渴慕祂的義，像餓了想吃、渴了想喝一樣自然。','Can a fish live apart from water? God gives us new life. Longing for his righteousness becomes as natural as asking for food when hungry or water when thirsty.'],
['憐恤','The Merciful','周濟','看那雙捧著茶盞的手。神先赦免了我們，使我們也能赦免人。這份憐恤，有時就從給人遞上一杯茶開始。','Look at the hands offering tea. God forgives us first and makes it possible for us to forgive others. Mercy may begin with a cup offered to a neighbour.'],
['清心','The Pure in Heart','愛主','白孔雀與白蓮讓人想起義人所穿的潔白細麻衣。神潔淨我們，使我們成聖，能夠一心愛主。耶穌應許我們必得見神。','The white peacock and lotus recall the fine linen of the righteous. God cleanses us and makes us holy, free to love him with an undivided heart. Jesus promises that we shall see God.'],
['使人和睦','The Peacemakers','和好','群鶴飛向不同的方向，卻同在一片天光中。神在基督裡使我們與祂和好，也帶領我們向彼此走近。','The cranes fly in different directions under one sky. In Christ, God reconciles us to himself and leads us towards one another.'],
['為義受逼迫','Those Persecuted for Righteousness’ Sake','義人的路','雪還在枝上，紅梅已開。為義受逼迫的時候，主耶穌使我們從天國看眼前的世界。祂已勝過世界，誰能奪去祂賜給我們的天國呢？','Snow still rests on the branches, yet the plum has blossomed. In persecution Jesus opens our eyes to the world from the perspective of his kingdom. He has overcome the world. Who can take his kingdom from us?']];
const id=i=>'beatitude-'+pad(i+1),url=i=>base+id(i)+'/',pic=i=>'/images/ed02/ED02-'+pad(i+1)+'.webp',both=(zh,en)=>({zh,en});
for(const f of ['fu.png',...rows.map((r,i)=>path.basename(pic(i)))])out('images/ed02/'+f,fs.readFileSync(path.join(src,'ed02',f)));
const red='background:#903d32 url(/editorial/materials/lacquer-r06.webp) center/cover no-repeat;color:#fff1d7;',gold='background:#e3c582 url(/editorial/materials/gold-r06.webp) center/cover no-repeat;color:#402019;';
const css='<style>body:has(.beat),body:has(.beat) main{'+red+'}body:has(.beat) main{padding:0;max-width:none}.beat{margin:auto;max-width:1120px;text-align:center;padding:clamp(20px,4vw,58px);color:#fff1d7}.beat :is(h1,h2,a,p,blockquote,small){color:inherit}.beat h1{font-size:clamp(2rem,5vw,3.6rem);margin:.4em 0}.beat p,.beat blockquote{font-size:clamp(1.1rem,1.7vw,1.35rem);line-height:1.85;max-width:34em;margin:1em auto;text-align:start}.beat img{display:block;height:auto;margin:auto;max-width:100%}.beat .pair{display:grid;grid-template-columns:1fr 2.4fr;gap:6%;align-items:center;padding:5%;margin:2rem auto;'+gold+'}.beat .garden{display:grid;grid-template-columns:repeat(4,1fr);gap:36px 4%;margin:3rem auto}.beat .garden img{width:84%;margin-bottom:1rem}.beat .garden a{font-size:1.15rem;text-decoration:none}.beat small{display:block;margin:.5em auto}.beat nav{display:flex;justify-content:space-between;gap:1em;margin:2rem auto}.beat a:hover{text-decoration:underline}@media(max-width:660px){.beat .garden{grid-template-columns:repeat(2,1fr)}.beat .pair{display:block;padding:1.2rem}.beat .pair img{width:55%}}</style>';
const seal='<img alt="福" width="164" height="164" style="display:block;width:clamp(100px,15vw,164px);height:auto;margin:auto" src="/images/ed02/fu.png">';
const lead=['每一個福，都是從神來。','Every blessing comes from God.'];
const heading=(k,h)=>'<div style="'+gold+'padding:2rem 5%;text-align:center">'+seal+'<'+h+' style="color:inherit;margin:.45em 0">'+names[k]+'</'+h+'><div>馬太福音 · Matthew 5:3–10</div></div>';
rows.forEach((r,i)=>{
 const ref=both('馬太福音 5:'+(3+i),'Matthew 5:'+(3+i)),verse=[v[2*i],v[2*i+1].split(' (Matthew')[0]];
 directData[id(i)]={title:both(...r),edition:both(...names),route:url(i),src:pic(i),art:pic(i),ref,reading:both(...[0,1].map(k=>[r[k+3],verse[k]+' — '+ref[k?'en':'zh'],names[k]+' · Holy Spirit FM'].join('\n\n')))};
 writePage(url(i),r[0]+' · 八福',r[1]+' · The Beatitudes',lang=>{
 const k=+(lang==='en'),link=j=>'<a href="'+langPath(lang,url(j))+'">'+rows[j][k]+'</a>';
 return css+'<section class="beat" data-hs-no-translate><div class="pair"><a href="'+pic(i)+'"><img width="420" height="1260" src="'+pic(i)+'" alt="'+r[2]+'"></a><div><a href="'+langPath(lang,base)+'#eight">'+names[k]+' · '+pad(i+1)+' / 08</a><h1>'+r[k]+'</h1><small>'+r[2]+'</small><blockquote>'+e(verse[k])+'<small>'+ref[lang]+'</small></blockquote><p>'+r[k+3]+'</p>'+directMark(id(i))+'</div></div><nav>'+link((i+7)%8)+link((i+1)%8)+'</nav></section>';
 });
});
writePage(base,...names,lang=>{
 const k=+(lang==='en'),gift=langPath(lang,'/festive/bp-1-09/');
 return css+'<section class="beat" data-hs-no-translate>'+heading(k,'h1')+'<h2>'+lead[k]+'</h2><p>'+(k?'At the New Year we place 福 on the door. What blessing do we hope will come inside? On a hillside Jesus called the poor in spirit and those who mourn blessed. He began and ended with the same gift. The kingdom of heaven is theirs.':'過年時，我們把「福」貼在門上。開門迎福，盼望迎來的是甚麼？山上的耶穌，開口就說虛心的人有福了，哀慟的人有福了。從第一福到第八福，首尾呼應的是同一句應許，「天國是他們的」。')+'</p><div class="pair"><a href="'+gift+'"><img src="'+cup+'" width="250" height="750" alt="福杯滿溢"></a><div><h2><a href="'+gift+'">'+(k?'The Overflowing Cup':'福杯滿溢')+'</a></h2><p>'+(k?'The large 福 in this festive work appears again inside the mustard-seed window on all eight bookmarks. In Psalm 23 the shepherd sets a table in the presence of enemies. Even there the cup overflows.':'八枚書籤右下角的芥菜籽窗裡，都藏著《福杯滿溢》那個隸書「福」。詩篇二十三篇中，敵人還在，主已經為大衛擺設筵席。就在那裡，他說：「我的福杯滿溢。」')+'</p><p>'+(k?'Read Matthew 5:48 alongside 19:26. What is impossible for us is possible with God. In the call to be perfect as our Father is perfect, we hear a promise of grace. Our Father gives his children a life that resembles his own.':'馬太福音五章末，耶穌說要完全，像天父一樣完全。讀到十九章二十六節，我們聽見祂說：「在人這是不能的，在神凡事都能。」這樣重讀八福，便聽見天父溫柔的應許。祂把像祂的生命，賜給自己的兒女。')+'</p></div></div><div class="garden" id="eight">'+rows.map((r,i)=>'<a href="'+langPath(lang,url(i))+'"><img loading="lazy" width="420" height="1260" src="'+pic(i)+'" alt="'+r[2]+'">'+r[k]+'<small>'+r[2]+'</small></a>').join('')+'</div></section>';
});
return ()=>{for(const lang of ['zh','en']){
 const k=+(lang==='en'),to=langPath(lang,base),prefix=k?'en/':'',f=to.slice(1)+'index.html';out(f,appendShareAssets(read(path.join(root,f))));
 const tile='<section id="edition-beatitudes" data-hs-no-translate style="'+red+'text-align:center;padding:3rem 5%"><a style="display:block;color:inherit;max-width:1040px;margin:auto;text-decoration:none" href="'+to+'">'+heading(k,'h2')+'<p style="font-size:1.35rem;color:inherit;text-align:center">'+lead[k]+'</p><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">'+rows.map((r,i)=>'<img loading="lazy" src="'+pic(i)+'" alt="'+r[k]+'" width="420" height="1260" style="width:100%;height:auto">').join('')+'</div><p style="color:inherit;text-align:center">'+(k?'Read the eight blessings':'展讀八福')+'</p></a></section>';
 for(const suffix of ['','editorial/']){
 const file=prefix+suffix+'index.html',html=read(path.join(root,file)),anchor=suffix?'</main>':'<p class="feature-directory">';
 if(!html.includes(anchor))throw Error('Missing beatitudes anchor '+file);
 out(file,html.replace(anchor,tile+anchor).replace('Six editorial collections','Seven editorial collections').replace('六個專題出版單元','七個專題出版單元'));
 }
}};
};
