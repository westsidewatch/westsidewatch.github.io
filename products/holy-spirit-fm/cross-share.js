'use strict';
window.HSShare=(()=>{
 const icon='<svg viewBox="0 0 24 38" aria-hidden="true" focusable="false"><path d="M12 0V38" stroke="currentColor" stroke-width=".5" opacity=".45"/><path d="M12 5V33 M3 14H21" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
 function button(onClick){const b=document.createElement('button');b.type='button';b.className='cross-share-button';b.innerHTML=icon+'<span>分享這枚書籤</span>';b.setAttribute('aria-label','點擊十字架，分享這枚書籤');b.title='點擊十字架，分享這枚書籤';b.addEventListener('click',onClick);return b}
 function leafURL(x){const m=x.src.match(/\/(bm\d+)\.webp$/i);if(!m)throw new Error('Unregistered leaf');return new URL('share/'+m[1].toLowerCase()+'/',document.baseURI).href}
 function data(x,link){return {title:x.title+' · 聖靈FM',text:x.title+'｜'+x.verse+'\n抓住救恩的紅線，分享十字架的榮耀。',url:link}}
 async function native(x,link,fallback){if(typeof navigator.share==='function'){try{await navigator.share(data(x,link));return}catch(e){if(e&&e.name==='AbortError')return}}fallback()}
 function panel(){const p=document.createElement('div');p.className='cross-share-panel';p.hidden=true;p.innerHTML='<label>書籤專屬連結<input type="url" readonly aria-label="書籤專屬連結"></label><button type="button" class="cross-share-copy-link">複製連結</button><div class="cross-share-status" role="status" aria-live="polite"></div>';const input=p.querySelector('input'),status=p.querySelector('[role=status]');p.querySelector('button').addEventListener('click',async()=>{try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(input.value);status.textContent='書籤連結已複製。'}catch(e){input.focus();input.select();status.textContent='請複製已選取的書籤連結。'}});return {node:p,show(link){input.value=link;status.textContent='';p.hidden=false;input.focus()},hide(){p.hidden=true;status.textContent=''}}}
 return {button,leafURL,native,panel};
})();
