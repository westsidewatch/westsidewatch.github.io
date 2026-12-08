'use strict';
(()=>{
 const data={id:'bm008',title:'大地迎春',verse:'雅歌 2:13 · 和合本',scripture:"無花果樹的果子漸漸成熟；葡萄樹開花放香。我的佳偶，我的美人，起來，與我同去！"};
 const dims={'1:1':[1080,1080],'4:5':[1080,1350],'9:16':[1080,1920]};
 const mount=document.getElementById('gift-mount');if(!mount)return;
 const original=document.querySelector('.leaf-original');
 mount.innerHTML='<div class="gift-controls"><fieldset><legend>贈葉內容</legend><div class="gift-choice"><label><input type="radio" name="gift-mode" value="art">藝術</label><label><input type="radio" name="gift-mode" value="word" checked>聖言</label><label><input type="radio" name="gift-mode" value="blessing">祝福</label></div></fieldset><fieldset><legend>贈葉比例</legend><div class="gift-choice"><label><input type="radio" name="gift-ratio" value="1:1" checked>方形</label><label><input type="radio" name="gift-ratio" value="4:5">直幅</label><label><input type="radio" name="gift-ratio" value="9:16">全屏</label></div></fieldset><label class="gift-message" hidden>你的祝福（最多60字）<textarea maxlength="60" rows="2">願主的恩典與平安常與你同在。</textarea></label></div><canvas class="gift-canvas" role="img" aria-label="十架贈葉預覽"></canvas><div class="gift-actions"><a download aria-disabled="true">保存贈葉</a><button type="button" data-gift-share disabled>分享圖片</button><button type="button" data-gift-link>複製連結</button></div><p class="gift-status" role="status" aria-live="polite"></p><p class="gift-privacy">祝福只在本機組版，不上傳、不保存個人資料。</p>';
 const canvas=mount.querySelector('canvas'),ctx=canvas.getContext('2d'),save=mount.querySelector('a[download]'),share=mount.querySelector('[data-gift-share]'),status=mount.querySelector('[role=status]'),message=mount.querySelector('.gift-message'),textarea=message.querySelector('textarea');let currentFile=null,objectURL=null,revision=0,ready=false;
 const value=name=>mount.querySelector('input[name="'+name+'"]:checked').value;
 const zh=getComputedStyle(document.documentElement).getPropertyValue('--zh').trim()||'"Noto Serif CJK TC",serif';
 function text(t,x,y,size,color='#35463e',align='center',family=zh){ctx.fillStyle=color;ctx.font=size+'px '+family;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y)}
 function wrap(t,size,max){ctx.font=size+'px '+zh;const lines=[];for(const part of t.split('\n')){let row='';for(const ch of Array.from(part)){if(row&&ctx.measureText(row+ch).width>max){lines.push(row);row=ch}else row+=ch}lines.push(row)}return lines}
 function rule(x,y,w){ctx.strokeStyle='#903d32';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.stroke()}
 function cross(x,y){ctx.strokeStyle='#903d32';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y-30);ctx.lineTo(x,y+30);ctx.moveTo(x-19,y-12);ctx.lineTo(x+19,y-12);ctx.stroke()}
 function contain(x,y,w,h){const k=Math.min(w/original.naturalWidth,h/original.naturalHeight),aw=original.naturalWidth*k,ah=original.naturalHeight*k;ctx.drawImage(original,x+(w-aw)/2,y+(h-ah)/2,aw,ah)}
 function draw(){
  if(!ready)return;const rev=++revision,mode=value('gift-mode'),ratio=value('gift-ratio'),[w,h]=dims[ratio];message.hidden=mode!=='blessing';currentFile=null;share.disabled=true;save.setAttribute('aria-disabled','true');save.removeAttribute('href');if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
  canvas.width=w;canvas.height=h;ctx.fillStyle='#f2eee5';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#c6bba5';ctx.lineWidth=2;ctx.strokeRect(34,34,w-68,h-68);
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
  cross(w/2,h-118);text('抓住救恩的紅線 · 分享十字架的榮耀',w/2,h-61,24,'#903d32');canvas.setAttribute('aria-label',data.title+' '+ratio+' '+mode+' 贈葉預覽');
  canvas.toBlob(blob=>{if(rev!==revision)return;if(!blob){status.textContent='圖片輸出失敗，請重新選擇版式。';return}const name='holy-spirit-fm-'+data.id+'-'+mode+'-'+ratio.replace(':','x')+'.png';currentFile=new File([blob],name,{type:'image/png'});objectURL=URL.createObjectURL(blob);save.href=objectURL;save.download=name;save.setAttribute('aria-disabled','false');share.disabled=false;status.textContent=w+' × '+h+' · PNG 贈葉已準備好。'},'image/png')
 }
 mount.addEventListener('change',draw);textarea.addEventListener('input',draw);
 share.addEventListener('click',async()=>{const file=currentFile;if(!file)return;try{if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:data.title+' · 聖靈FM',text:'抓住救恩的紅線，分享十字架的榮耀。'});status.textContent='已完成系統分享操作。'}else{save.click();status.textContent='此裝置不支援直接分享圖片，已啟動保存。'}}catch(e){if(e.name!=='AbortError')status.textContent='無法開啟分享，請先保存贈葉再傳送。'}});
 mount.querySelector('[data-gift-link]').addEventListener('click',async()=>{const link=new URL(location.pathname,location.origin).href;try{await navigator.clipboard.writeText(link);status.textContent='書籤連結已複製。'}catch(e){const field=document.createElement('input');field.readOnly=true;field.value=link;field.setAttribute('aria-label','書籤專屬連結');status.replaceChildren(field);field.style.width='100%';field.focus();field.select()}});
 Promise.all([original.decode(),document.fonts.load('36px '+zh,data.title+data.scripture).catch(()=>[])]).then(()=>{ready=true;draw()}).catch(()=>{status.textContent='原畫載入失敗，未生成贈葉。'});
})();
