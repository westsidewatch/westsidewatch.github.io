'use strict';
(()=>{
 const data={id:'bm008',title:'大地迎春',verse:'雅歌 2:13 · 和合本',scripture:"無花果樹的果子漸漸成熟；葡萄樹開花放香。我的佳偶，我的美人，起來，與我同去！"};
 const dims={'1:1':[1080,1080],'4:5':[1080,1350],'9:16':[1080,1920]};const wallDims={'9:16':[1080,1920],'9:19.5':[1080,2340],'9:20':[1080,2400]};let purpose=new URLSearchParams(location.search).get('view')==='wallpaper'?'wallpaper':'gift';
 const mount=document.getElementById('gift-mount');if(!mount)return;
 const original=document.querySelector('.leaf-original');
 mount.innerHTML='<div class="gift-controls"><fieldset data-gift-controls><legend>贈葉內容</legend><div class="gift-choice"><label><input type="radio" name="gift-mode" value="art">藝術</label><label><input type="radio" name="gift-mode" value="word" checked>聖言</label><label><input type="radio" name="gift-mode" value="blessing">祝福</label></div></fieldset><fieldset data-gift-controls><legend>贈葉比例</legend><div class="gift-choice"><label><input type="radio" name="gift-ratio" value="1:1" checked>方形</label><label><input type="radio" name="gift-ratio" value="4:5">直幅</label><label><input type="radio" name="gift-ratio" value="9:16">長幅贈葉</label></div></fieldset><fieldset data-wall-controls hidden><legend>手機屏幕比例</legend><div class="gift-choice"><label><input type="radio" name="wall-ratio" value="9:16">9:16</label><label><input type="radio" name="wall-ratio" value="9:19.5" checked>9:19.5</label><label><input type="radio" name="wall-ratio" value="9:20">9:20</label></div><p class="wall-note">完整書籤，清雅留白。保存後可在手機系統設定為壁紙。</p></fieldset><label class="gift-message" hidden>你的祝福（最多60字）<textarea maxlength="60" rows="2">願主的恩典與平安常與你同在。</textarea></label></div><canvas class="gift-canvas" role="img" aria-label="十架贈葉預覽"></canvas><div class="gift-actions"><a download aria-disabled="true">保存贈葉</a><button type="button" data-gift-share disabled>分享圖片</button><button type="button" data-gift-copy disabled>複製圖片</button><a data-gift-open target="_blank" rel="noopener" aria-disabled="true">開啟圖片</a><button type="button" data-gift-link>複製連結</button></div><p class="gift-status" role="status" aria-live="polite"></p><p class="gift-privacy">祝福只在本機組版，不上傳、不保存個人資料。</p>';
 const canvas=mount.querySelector('canvas'),ctx=canvas.getContext('2d'),save=mount.querySelector('a[download]'),share=mount.querySelector('[data-gift-share]'),status=mount.querySelector('[role=status]'),message=mount.querySelector('.gift-message'),textarea=message.querySelector('textarea');const copy=mount.querySelector('[data-gift-copy]'),open=mount.querySelector('[data-gift-open]');let currentFile=null,objectURL=null,revision=0,ready=false;
 const value=name=>mount.querySelector('input[name="'+name+'"]:checked').value;
 const zh=getComputedStyle(document.documentElement).getPropertyValue('--zh').trim()||'"Noto Serif CJK TC",serif';
 function text(t,x,y,size,color='#35463e',align='center',family=zh){ctx.fillStyle=color;ctx.font=size+'px '+family;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y)}
 function wrap(t,size,max){ctx.font=size+'px '+zh;const lines=[];for(const part of t.split('\n')){let row='';for(const ch of Array.from(part)){if(row&&ctx.measureText(row+ch).width>max){lines.push(row);row=ch}else row+=ch}lines.push(row)}return lines}
 function rule(x,y,w){ctx.strokeStyle='#903d32';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.stroke()}
 function cross(x,y){ctx.strokeStyle='#903d32';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y-30);ctx.lineTo(x,y+30);ctx.moveTo(x-19,y-12);ctx.lineTo(x+19,y-12);ctx.stroke()}
 function contain(x,y,w,h){const k=Math.min(w/original.naturalWidth,h/original.naturalHeight),aw=original.naturalWidth*k,ah=original.naturalHeight*k;ctx.drawImage(original,x+(w-aw)/2,y+(h-ah)/2,aw,ah)}
 function draw(){
  if(!ready)return;const rev=++revision,wall=purpose==='wallpaper',mode=wall?'wallpaper':value('gift-mode'),ratio=value(wall?'wall-ratio':'gift-ratio'),[w,h]=(wall?wallDims:dims)[ratio];message.hidden=wall||mode!=='blessing';currentFile=null;share.disabled=copy.disabled=true;save.setAttribute('aria-disabled','true');open.setAttribute('aria-disabled','true');save.removeAttribute('href');open.removeAttribute('href');if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
  canvas.width=w;canvas.height=h;ctx.fillStyle='#f2eee5';ctx.fillRect(0,0,w,h);if(wall){/* Wallpaper is art only: preserve all of the published bookmark; no added lettering, border or marks. */contain(w*.06,h*.22,w*.88,h*.70)}else{ctx.strokeStyle='#c6bba5';ctx.lineWidth=2;ctx.strokeRect(34,34,w-68,h-68);
  text('HOLY SPIRIT FM',w/2,79,25,'#903d32','center','Georgia, serif');text('聖靈FM · 靈溪山澗',w/2,119,26);
  const top=180,bottom=h-195,areaH=bottom-top;
  if(mode==='art'){contain(110,top,w-220,areaH-65);text(data.title,w/2,bottom-25,44);text(data.verse,w/2,bottom+20,24)}
  else{
   const artW=366,cx=738,contentW=500;contain(76,top,artW,areaH);
   const scriptureLines=wrap(data.scripture,36,contentW-25),blessing=mode==='blessing'?wrap(textarea.value.trim(),30,contentW-30):[];
   const groupH=65+52+scriptureLines.length*53+45+(blessing.length?65+blessing.length*43:0);
   let y=top+Math.max(40,(areaH-groupH)/2);text(data.title,cx,y,52);y+=66;
   rule(cx-42,y,84);y+=54;
   for(const line of scriptureLines){text(line,cx,y,36);y+=53}text(data.verse,cx,y+8,24,'#776a59');y+=55;
   if(blessing.length){rule(cx-32,y,64);y+=32;text('給你的祝福',cx,y,23,'#903d32');y+=38;for(const line of blessing){text(line,cx,y,30);y+=43}}
  }
  cross(w/2,h-118);text('抓住救恩的紅線 · 分享十字架的榮耀',w/2,h-61,24,'#903d32')}canvas.setAttribute('aria-label',data.title+' '+ratio+(wall?' 手機壁紙預覽':' '+mode+' 贈葉預覽'));
  canvas.toBlob(blob=>{if(rev!==revision)return;if(!blob){status.textContent='圖片輸出失敗，請重新選擇版式。';return}const name='holy-spirit-fm-'+data.id+'-'+mode+'-'+ratio.replace(':','x').replace('.','_')+'.png';currentFile=new File([blob],name,{type:'image/png'});objectURL=URL.createObjectURL(blob);save.href=objectURL;save.download=name;save.textContent=wall?'保存手機壁紙':'保存贈葉';open.href=objectURL;open.setAttribute('aria-disabled','false');save.setAttribute('aria-disabled','false');share.disabled=copy.disabled=false;status.textContent=w+' × '+h+' · '+(wall?'手機壁紙':'PNG 贈葉')+'已準備好。'},'image/png')
 }
 function setPurpose(next){purpose=next;document.querySelectorAll('[data-purpose]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.purpose===next)));mount.querySelectorAll('[data-gift-controls]').forEach(el=>el.hidden=next==='wallpaper');mount.querySelector('[data-wall-controls]').hidden=next!=='wallpaper';message.hidden=next==='wallpaper'||value('gift-mode')!=='blessing';document.getElementById('gift-heading').textContent=next==='wallpaper'?'手機壁紙生成':'十架贈葉';document.querySelector('.gift-intro').textContent=next==='wallpaper'?'完整書籤 · 清雅留白':'一葉聖言，一份心意。';draw()}
 document.querySelectorAll('[data-purpose]').forEach(b=>b.addEventListener('click',()=>setPurpose(b.dataset.purpose)));setPurpose(purpose);
 mount.addEventListener('change',draw);textarea.addEventListener('input',draw);
 copy.addEventListener('click',async()=>{const file=currentFile;if(!file)return;try{if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')throw new Error('unsupported');await navigator.clipboard.write([new ClipboardItem({'image/png':file})]);status.textContent='圖片已複製，可貼到支援圖片的訊息或郵件。'}catch(e){status.textContent='此瀏覽器未允許直接複製圖片。請使用「開啟圖片」後長按或右鍵複製，或保存圖片。'}});
 share.addEventListener('click',()=>{if(currentFile)HSShare.open({title:data.title+' · 十架贈葉',link:new URL(location.pathname,location.origin).href,file:currentFile,png:currentFile,text:'抓住救恩的紅線，分享十字架的榮耀。'})});
 mount.querySelector('[data-gift-link]').addEventListener('click',async()=>{const link=new URL(location.pathname,location.origin).href;try{await navigator.clipboard.writeText(link);status.textContent='書籤連結已複製。'}catch(e){const field=document.createElement('input');field.readOnly=true;field.value=link;field.setAttribute('aria-label','書籤專屬連結');status.replaceChildren(field);field.style.width='100%';field.focus();field.select()}});
 Promise.all([original.decode(),document.fonts.load('36px '+zh,data.title+data.scripture).catch(()=>[])]).then(()=>{ready=true;draw()}).catch(()=>{status.textContent='原畫載入失敗，未生成贈葉。'});
})();
