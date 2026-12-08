'use strict';
(()=>{
const img=document.querySelector('.art-original');if(!img)return;
const share=document.querySelector('[data-art-share]'),copy=document.querySelector('[data-art-copy]'),status=document.querySelector('.art-status'),title=document.querySelector('h1').textContent;
let file=null,png=null;
const say=t=>status.textContent=t;
Promise.all([img.decode(),fetch(img.src).then(r=>{if(!r.ok)throw Error('image');return r.blob()})]).then(async ([,blob])=>{const ext=img.src.endsWith('.png')?'png':'webp',mime=ext==='png'?'image/png':'image/webp';file=new File([blob],img.src.split('/').pop(),{type:mime});share.disabled=false;const info=document.querySelector('.art-size');info.textContent=img.naturalWidth+' × '+img.naturalHeight+' · '+ext.toUpperCase();if(ext==='png'){png=file}else{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);png=await new Promise(resolve=>c.toBlob(resolve,'image/png'))}copy.disabled=!png;say('完整畫幅已準備好。')}).catch(()=>say('圖片準備失敗；仍可使用開啟或保存原圖。'));
share.onclick=async()=>{if(!file)return;try{if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:title+' · 聖靈FM'});say('已完成系統分享操作。')}else if(png&&navigator.share&&navigator.canShare?.({files:[new File([png],file.name.replace(/\\.webp$/i,'.png'),{type:'image/png'})]})){await navigator.share({files:[new File([png],file.name.replace(/\\.webp$/i,'.png'),{type:'image/png'})],title:title+' · 聖靈FM'});say('已完成系統分享操作。')}else{say('此裝置不支援原生圖片分享。請複製圖片或保存原圖。');copy.focus()}}catch(e){if(e.name!=='AbortError')say('無法開啟分享，請使用複製或保存。')}};
copy.onclick=async()=>{if(!png)return;try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);say('完整圖片已複製。')}catch(e){say('瀏覽器未允許複製圖片，請開啟原圖後長按或右鍵操作。')}};
document.querySelector('[data-art-link]').onclick=async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]);say('連結已複製。')}catch(e){const input=document.createElement('input');input.value=location.href;input.readOnly=true;input.setAttribute('aria-label','作品連結');status.replaceChildren(input);input.focus();input.select()}};
})();
