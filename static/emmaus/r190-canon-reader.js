/* Same-document canon reader. Uses ONE canon and chapter study data; selected text is never an external navigation. */
(()=>{
"use strict";
const pin="9586bd8228a747962df1ee8692730422fb7eb2ec",codes=["Gen","Exod","Lev","Num","Deut","Josh","Judg","Ruth","1Sam","2Sam","1Kgs","2Kgs","1Chr","2Chr","Ezra","Neh","Esth","Job","Ps","Prov","Eccl","Song","Isa","Jer","Lam","Ezek","Dan","Hos","Joel","Amos","Obad","Jonah","Mic","Nah","Hab","Zeph","Hag","Zech","Mal","Matt","Mark","Luke","John","Acts","Rom","1Cor","2Cor","Gal","Eph","Phil","Col","1Thess","2Thess","1Tim","2Tim","Titus","Phlm","Heb","Jas","1Pet","2Pet","1John","2John","3John","Jude","Rev"],studyScripts=["genesis-core.js","genesis-5-8.js","genesis-9-12.js","genesis-13-16.js","genesis-17-20.js","genesis-21-24.js","genesis-25-28.js","genesis-29-32.js","genesis-33-36.js","genesis-37-40.js","genesis-41-44.js","genesis-45-48.js","genesis-49-50.js","genesis-registry.js","genesis-postfix.js","one-chronology.js","matthew-complete.js","thessalonians-complete.js","samuel-core.js","samuel-chapters-01-06.js","samuel-chapters-07-12.js","samuel-chapters-13-18.js","samuel-chapters-19-24.js","samuel-chapters-25-31.js","samuel-registry.js","samuel2-core.js","samuel2-chapters-01-06.js","samuel2-chapters-07-12.js","samuel2-chapters-13-18.js","samuel2-chapters-19-24.js","samuel2-registry.js","mark-core.js","mark-5-8.js","mark-9-12.js","mark-13-16.js","luke-core.js","luke-5-8.js","luke-9-12.js","luke-13-16.js","luke-17-20.js","luke-21-24.js","luke-registry.js","john-core.js","john-5-8.js","john-9-12.js","john-13-16.js","john-17-20.js","john-21.js","john-registry.js","john-timeline.js","psalms-core.js","psalms-5-12.js","psalms-13-18.js","psalms-19-25.js","psalms-26-50.js","psalms-51-75.js","psalms-76-100.js","psalms-101-125.js","psalms-126-150.js","psalms-registry.js","one-map-catalog.js","isaiah-complete.js","isaiah-context.js","isaiah-maps.js","isaiah-connections-extra.js","isaiah-registry.js","revelation-complete.js","pentateuch-remaining-complete.js","minor-prophets-complete.js","remaining-nt-epistles-complete.js","hebrews-complete.js","joshua-judges-ruth-complete.js","ot-history-remainder-complete.js","ot-wisdom-remainder-complete.js","ot-major-prophets-remainder-complete.js"],canon=window.ONE_DATA.books,original=document.getElementById("composition"),workspace=document.querySelector(".workspace");
const cache=new Map(),esc=x=>String(x??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
let selected=[42,24],sequence=0,contextPromise,view,resize;
const mk=(tag,cls,html="")=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const title=(en,zh)=>'<h3 lang="en">'+esc(en)+'<small lang="zh-Hant">'+esc(zh)+'</small></h3>';
const section=(role,html)=>{const e=mk("section","unit "+role,html);e.dataset.role=role;return e};
const band=(name,...nodes)=>{const e=mk("section","reading-band "+name);e.dataset.band=name;e.append(...nodes);return e};
const list=(rows,cls,fn)=>'<ul class="'+cls+'">'+(rows||[]).map(x=>'<li>'+fn(x)+'</li>').join("")+'</ul>';
const control=mk("div","canon-controls",'<a class="emmaus-home-link" href="/" aria-label="返回西區守望主頁 · Westside Watch" title="返回西區守望主頁"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M670.06640625 -20 199.4853515625 1494.6669921875H21.0283203125V1500H1420.98046875V1494.6669921875H922.3994140625L1298.904296875 278.15234375L1740.7236328125 1494.6669921875H1521.98046875V1500H1920.67578125V1494.6669921875H1748.1708984375L1198.4658203125 -20H1192.98046875L723.361328125 1494.6669921875H399.4853515625L779.9140625 278.15234375L979.1806640625 805.1708984375L982.8662109375 793.923828125L675.5517578125 -20ZM1082.67578125 949.8095703125 1077.533203125 956.76171875 1259.0380859375 1497.466796875 1267.37109375 1497.0478515625Z" transform="matrix(0.02475000 0 0 -0.02475000 8.57141176 50.71500000)" fill="#FAF9F5" fill-rule="evenodd"/></svg></a><div class="canon-selection"><label>書卷 <select id="canon-book" aria-label="書卷">'+canon.map(b=>'<option value="'+b[0]+'">'+esc(b[1])+' · '+esc(b[2])+'</option>').join("")+'</select></label><label>章 <select id="canon-chapter" aria-label="章次"></select></label></div><span class="canon-status" role="status" aria-live="polite"></span>');
workspace.prepend(control);
const bookSelect=control.querySelector("#canon-book"),chapterSelect=control.querySelector("#canon-chapter"),status=control.querySelector(".canon-status");
function sync(b,c){bookSelect.value=String(b);chapterSelect.innerHTML=Array.from({length:canon[b-1][3]},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join("");chapterSelect.value=String(c)}
sync(...selected);
function nav(){const n=mk("nav","booklist");n.setAttribute("aria-label","六十六卷聖經");n.innerHTML=canon.map(b=>'<button type="button" data-book="'+b[0]+'" '+(b[0]===selected[0]?'aria-current="true"':'')+'>'+String(b[0]).padStart(2,"0")+'　'+esc(b[1])+'</button>').join("");return n}
function installNav(host){const old=host.querySelector(".booklist");if(old)old.replaceWith(nav())}
installNav(original);
function rowsFrom(z,e){const m=new Map(z.map(v=>[v.number,v.text])),n=new Map(e.map(v=>[v.number,v.text]));if(m.size!==z.length||n.size!==e.length)throw Error("duplicate source verse");return [...new Set([...m.keys(),...n.keys()])].sort((a,b)=>a-b).map(k=>({n:k,zh:m.get(k)??null,en:n.get(k)??null}))}
async function json(url){const r=await fetch(url);if(!r.ok)throw Error("HTTP "+r.status);return r.json()}
async function readBook(b){if(cache.has(b))return cache.get(b);const task=(async()=>{const data=await json("/one/scripture-text/"+b+".json");if(data.book!==b||data.source!==pin||data.chapters.length!==canon[b-1][3]||data.chapters.some((c,i)=>c.chapter!==i+1||!c.verses.length||c.verses.some((v,j)=>!Number.isInteger(v.n)||(j&&v.n<=c.verses[j-1].n)||v.zh==null&&v.en==null)))throw Error("invalid Scripture source");return data})();cache.set(b,task);try{return await task}catch(e){cache.delete(b);throw e}}
async function context(){if(!contextPromise)contextPromise=(async()=>{for(const file of studyScripts){await new Promise((resolve,reject)=>{const el=document.createElement("script");el.src="/one/"+file;el.onload=resolve;el.onerror=()=>reject(Error(file));document.head.append(el)})}return window.ONE_DATA})();try{return await contextPromise}catch(e){contextPromise=null;throw e}}
let coversPromise;
async function covers(){
 if(window.ONE_COVER_POLICY?.getCover)return window.ONE_COVER_POLICY;
 if(!coversPromise)coversPromise=(async()=>{
  await context().catch(()=>null);
  for(const file of ["one-dore-round3-maps.js","revelation-dore-mapping.js","pentateuch-dore-originals-audit.js","one-studio-assets.js","one-cover-policy.js"]){
   await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="/one/"+file;if(file==="one-cover-policy.js")script.dataset.coverResolverOnly="true";script.onload=resolve;script.onerror=()=>reject(Error(file));document.head.append(script)});
  }
  if(!window.ONE_COVER_POLICY?.getCover)throw Error("ONE cover resolver unavailable");
  return window.ONE_COVER_POLICY;
 })();
 try{return await coversPromise}catch(e){coversPromise=null;throw e}
}
function findStudy(data,b,c){const key=({1:"genesis",19:"psalms",40:"matthew",41:"mark",42:"luke",43:"john",66:"revelation"})[b];return data?.studyBooks?.[String(b)]?.chapterStudies?.[String(c)]||(key&&data?.[key]?.chapterStudies?.[String(c)])||null}
const missing='<span class="verse-gap">此譯本來源未單列此節</span>';
function verse(v){return '<div class="chapter-verse" data-verse="'+v.n+'"><p class="verse"><b>'+v.n+'</b>'+(v.zh==null?missing:esc(v.zh))+'</p><p class="english" lang="en">'+(v.en==null?missing:esc(v.en))+'</p></div>'}
function generic(b,c,rows,s){
 const meta=canon[b-1],label=meta[1]+" "+c,reference=meta[2]+" "+c,core=original.querySelector(".core").cloneNode(true),prelude=original.querySelector(".chapter-prelude").cloneNode(true);
 core.querySelectorAll("[id]").forEach(e=>{const id=e.id;e.id="canon-"+id;core.querySelectorAll('[clip-path="url(#'+id+')"]').forEach(x=>x.setAttribute("clip-path","url(#canon-"+id+")"))});
 core.querySelector(".chapter-label").textContent=reference;core.querySelector(".title h2:not(.name)").textContent=s?.title||label;core.querySelector(".title .lead").textContent=s?.movement||"";
 core.querySelector(".scripture").innerHTML=window.EMMAUS_EDITORIAL.structure(s,label,rows);
 prelude.querySelector(".reading-bridge").innerHTML=window.EMMAUS_EDITORIAL.questions(s);
 core.querySelector(".outer-coordinate").innerHTML='<span class="eyebrow">'+esc(meta[2])+'</span><span class="chapter-index">'+c+'</span>';
 core.querySelector(".note-content").replaceChildren();core.querySelector(".note-content").dataset.noteState="empty";core.querySelector(".note-caption").innerHTML='<span class="crest" aria-hidden="true"></span>'+esc(reference)+" · 多寫";
 prelude.querySelector(".study-intro").innerHTML=title("Study","本章研讀")+'<p>'+esc(s?.position||"")+'</p>';
 const ill=core.querySelector(".illustration");ill.replaceChildren();
 const art=window.ONE_COVER_POLICY?.getCover(b,c);
 core.dataset.coverState=art?.src?"assigned":window.ONE_COVER_POLICY?.getCover?"unassigned":"resolver-unavailable";
 if(art?.src){
  const f=mk("figure","",'<img src="'+esc(art.src)+'" alt="'+esc(art.alt||art.title||"")+'"><figcaption>'+esc(art.title||"")+(art.artist?' · '+esc(art.artist):"")+(art.source?' · <a href="'+esc(art.source)+'" target="_blank" rel="noopener">圖版來源</a>':"")+'</figcaption>');
  if(art.doreId)f.dataset.doreId=art.doreId;if(art.studioAssetId)f.dataset.studioAssetId=art.studioAssetId;ill.append(f);
 }
 const print=core.querySelector(".prints iframe");if(print)print.title="以馬忤斯版塊主題經文 · 路加福音24:27（固定雙印）";
 const rd=section("reading-cont",title("Scripture",label)+'<div class="scripture-continuation"><span class="eyebrow">'+esc(reference)+'</span><p class="edition">和合本（繁體，上帝版） · King James Version</p>'+rows.map(verse).join("")+'</div>');rd.id="canon-chapter-reading";rd.tabIndex=-1;
 const study=section("study",title("Study","本章研讀")+(s?'<div class="study-story"><p>'+esc(s.story||"")+'</p></div><div class="study-reflection"><p>'+esc(s.position||"")+'</p>'+'</div>':'<div class="study-story"><p>本章研讀資料暫未載入。</p></div>'));
 const ex=band("exposition",rd,study),svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class","reading-extension");svg.setAttribute("aria-hidden","true");svg.setAttribute("preserveAspectRatio","none");ex.prepend(svg);
 const units=[core,prelude,ex];
 if(s?.route?.length){const timeline=section("timeline",title("Chronology","本章時間軸")+'<ul class="route-list">'+s.route.map((x,i)=>'<li data-event="'+(i+1)+'"><span class="event-number">'+String(i+1).padStart(2,"0")+'</span><span class="coord">'+esc(x[0])+'</span><strong>'+esc(x[1])+'</strong></li>').join("")+'</ul>');units.push(band("places",timeline))}
 if(s?.background?.length||s?.map){const geo=section("geographic",title("People & Places","人物、地點與背景")+list(s.background,"background-list",x=>'<strong>'+esc(x[0])+'</strong><p>'+esc(x[1])+'</p><p>'+esc(x[2])+'</p>'));const mapEl=section("map",window.EMMAUS_EDITORIAL.geography(s.map));units.push(band("geography",geo,mapEl))}
 if(s?.connections?.length||s?.harmony?.length){const bg=section("background",title("Gospel Harmony","四福音合參")+list(s.harmony,"harmony-list",x=>esc(Array.isArray(x)?x.filter(v=>v!=="—").join(" · "):x)));const con=section("connections",title("Cross References","串珠")+list(s.connections,"refs",x=>'<span class="coord">'+esc(x[0])+'</span><strong>'+esc(x[1])+'</strong><p class="reference-text">'+esc(x[2]||"")+'</p>'));units.push(band("relationships",bg,con))}
 const lib=section("books",title("Scripture","六十六卷聖經"));lib.append(nav());units.push(band("library",lib));
 const result=mk("div","composition canon-composition guided");result.dataset.book=b;result.dataset.chapter=c;result.append(...units);window.EMMAUS_MOTHER.mount(core);const ink=core.querySelector(".field-ink"),ext=core.querySelector(".texture-extension");if(document.getElementById("texture").value==="candidate"){ink.innerHTML=window.EMMAUS_MOTHER.inkPaths();ext.innerHTML=document.getElementById("extension").checked?window.EMMAUS_MOTHER.accentPaths():""}else ext.replaceChildren();
 // R205: switched chapters receive the same editorial sequence as Luke.
 const whole=document.createElementNS("http://www.w3.org/2000/svg","svg");
 whole.setAttribute("class","whole-reading-spine");whole.setAttribute("aria-hidden","true");
 whole.setAttribute("preserveAspectRatio","none");result.prepend(whole);
 function drawWhole(){
  const enabled=document.getElementById("extension").checked&&document.getElementById("texture").value==="candidate";
  result.classList.toggle("guided",enabled);
  const base=result.getBoundingClientRect(),q=base.width/3;
  if(!enabled||!q||!base.height){whole.replaceChildren();return}
  whole.setAttribute("viewBox","0 0 3 "+base.height/q);
  const bands=[...result.querySelectorAll(".reading-band")],mobile=base.width<=850;
  const y=e=>(e.getBoundingClientRect().top-base.top)/q;
  const bottom=e=>(e.getBoundingClientRect().bottom-base.top)/q;
  const axis=(band,i)=>mobile?(3+i*.8)/q:(band.matches(".relationships")?1:band.matches(".exposition")?2:0)+.009+i*.0046;
  const paths=[];
  for(let i=0;i<6;i++){
   const rail=window.EMMAUS_MOTHER.rail(i);let x=mobile?axis(ex,i):rail.x;
   let from=mobile?y(ex):bottom(study)-.03-i*.018;
   let d="M"+x+" "+from;
   for(const band of bands.slice(1)){
    const next=axis(band,i),turn=y(band)+.025+i*.006;
    d+="V"+turn+"H"+next;x=next;
   }
   d+="V"+(bottom(bands.at(-1))-.02-i*.009);
   paths.push('<path data-guide-role="'+(mobile?"mobile-reading":"chapter-continuation")+'" d="'+d+'" fill="none" stroke="'+(i===0?"var(--emmaus-guide)":"currentColor")+'" stroke-width="'+(mobile?(i===0?1:.45)/q:rail.w)+'" opacity="'+rail.o+'"/>');
  }
  whole.innerHTML=paths.join("");
 }
 const draw=()=>{window.EMMAUS_MOTHER.studyRails(ex,study,svg);drawWhole()};
 return {result,draw,ex};
}
let drawActive=null;
async function choose(b,c,fromIndex=false){if(!canon[b-1]||c<1||c>canon[b-1][3])return;const seq=++sequence;sync(b,c);status.textContent="正在載入 "+canon[b-1][1]+" "+c+"章";
 if(b===42&&c===24){resize?.disconnect();view?.remove();view=null;drawActive=null;original.hidden=false;selected=[b,c];installNav(original);status.textContent="";window.dispatchEvent(new Event("emmaus:chapter"));if(fromIndex)original.querySelector(".reading-cont").scrollIntoView({block:"start",behavior:"auto"});return}
 try{const [data,ctx]=await Promise.all([readBook(b),context().catch(()=>null),covers().catch(e=>{console.warn(e);return null})]);if(seq!==sequence)return;const rows=data.chapters[c-1].verses,s=findStudy(ctx,b,c);const next=generic(b,c,rows,s);selected=[b,c];next.result.querySelectorAll(".booklist button").forEach(x=>{if(+x.dataset.book===b)x.setAttribute("aria-current","true");else x.removeAttribute("aria-current")});resize?.disconnect();view?.remove();original.hidden=true;view=next.result;workspace.append(view);drawActive=next.draw;resize=new ResizeObserver(next.draw);resize.observe(next.ex);resize.observe(next.result);for(const band of next.result.querySelectorAll(".reading-band"))resize.observe(band);next.draw();status.textContent=canon[b-1][1]+" "+c+"章 · "+rows.length+"個經節位置";window.dispatchEvent(new Event("emmaus:chapter"));if(fromIndex)view.querySelector(".reading-cont").scrollIntoView({block:"start",behavior:"auto"});}
 catch(e){if(seq!==sequence)return;sync(...selected);status.textContent="此章經文暫未載入，請再試一次。已保留目前閱讀內容。";console.warn(e)}
}
bookSelect.addEventListener("change",()=>choose(+bookSelect.value,1));chapterSelect.addEventListener("change",()=>choose(+bookSelect.value,+chapterSelect.value));
workspace.addEventListener("click",e=>{const b=e.target.closest(".booklist button[data-book]");if(b)choose(+b.dataset.book,1,true)});
for(const id of ["extension","texture"])document.getElementById(id).addEventListener("change",()=>{if(view){const source=original.querySelector(".field-ink"),dest=view.querySelector(".field-ink");if(source&&dest)dest.innerHTML=source.innerHTML;view.querySelector(".texture-extension").innerHTML=original.querySelector(".texture-extension").innerHTML;drawActive?.()}});
window.EMMAUS_CANON_READER={readBook,choose,get selected(){return [...selected]}};
})();