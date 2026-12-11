'use strict';
(()=>{
const img=document.querySelector('.art-original');if(!img)return;
const share=document.querySelector('[data-art-share]'),copy=document.querySelector('[data-art-copy]'),status=document.querySelector('.art-status'),title=document.querySelector('h1').textContent;
let file=null,png=null;
const say=t=>status.textContent=t;
Promise.all([img.decode(),fetch(img.src).then(r=>{if(!r.ok)throw Error('image');return r.blob()})]).then(async ([,blob])=>{const ext=img.src.endsWith('.png')?'png':'webp',mime=ext==='png'?'image/png':'image/webp';file=new File([blob],img.src.split('/').pop(),{type:mime});share.disabled=false;const info=document.querySelector('.art-size');info.textContent=img.naturalWidth+' × '+img.naturalHeight+' · '+ext.toUpperCase();if(ext==='png'){png=file}else{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);png=await new Promise(resolve=>c.toBlob(resolve,'image/png'))}copy.disabled=!png;say('完整畫幅已準備好。')}).catch(()=>say('圖片準備失敗；仍可使用開啟或保存原圖。'));
const shareReady=import('../../cross-share.js');share.onclick=()=>{if(file)shareReady.then(()=>HSShare.open({title,link:location.href.split('#')[0],file,png})).catch(()=>say('分享面板未載入，請使用複製或保存。'))};
copy.onclick=async()=>{if(!png)return;try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);say('完整圖片已複製。')}catch(e){say('瀏覽器未允許複製圖片，請開啟原圖後長按或右鍵操作。')}};
document.querySelector('[data-art-link]').onclick=async()=>{const link=document.querySelector('link[rel=canonical]').href+location.search;try{await navigator.clipboard.writeText(link);say('連結已複製。')}catch(e){const input=document.createElement('input');input.value=link;input.readOnly=true;input.setAttribute('aria-label','作品連結');status.replaceChildren(input);input.focus();input.select()}};
})();

;(()=>{const id=location.pathname.match(/\/original\/((?:cover-\d{2}|bm\d+))\/?$/)?.[1];if(!id)return;const main=document.querySelector('.original-page main');if(!main)return;let a=[...main.querySelectorAll('a')].find(x=>x.textContent==='手機壁紙生成');if(!a){a=document.createElement('a');a.className='art-back';a.textContent='手機壁紙生成';main.append(a)}a.href='../../wallpaper/?art='+encodeURIComponent(id)})();