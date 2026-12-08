'use strict';
window.HSShare=(()=>{
 const icon='<svg viewBox="0 0 24 38" aria-hidden="true" focusable="false"><path d="M12 0V38" stroke="currentColor" stroke-width=".5" opacity=".45"/><path d="M12 5V33 M3 14H21" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
 function button(onClick){const b=document.createElement('button');b.type='button';b.className='cross-share-button';b.innerHTML=icon+'<span>分享這枚書籤</span>';b.setAttribute('aria-label','點擊十字架，分享這枚書籤');b.title='點擊十字架，分享這枚書籤';b.addEventListener('click',onClick);return b}
 function leafURL(x){const m=x.src.match(/\/(bm\d+)\.webp$/i);if(!m)throw new Error('Unregistered leaf');return new URL('share/'+m[1].toLowerCase()+'/',document.baseURI).href}
 function data(x,link){return {title:x.title+' · 聖靈FM',text:x.title+'｜'+x.verse+'\n抓住救恩的紅線，分享十字架的榮耀。',url:link}}
 
 // Shared platform chooser; platform web links carry URLs, not image attachments.
 let serial=0,dialog=null,objectURL=null;
 const style=document.createElement('style');
 style.textContent=`
 #hs-platform-share{width:min(94vw,480px);max-width:94vw;max-height:92dvh;overflow:auto;padding:1.25rem;border:1px solid #c9c3b4;background:#f3f0e7;color:#35463e;box-sizing:border-box;line-height:1.45;margin:auto;position:fixed;inset:0;font-size:16px}
 #hs-platform-share::backdrop{background:#16271eaa}
 #hs-platform-share h2{font-size:1.5rem;text-align:center;margin:.2rem 0;font-weight:400}
 #hs-platform-share .hs-heading{display:flex;align-items:center;justify-content:center;gap:.6rem;color:#903d32}
 #hs-platform-share .hs-heading svg{width:18px;height:30px}
 #hs-platform-share .hs-close{position:absolute;right:.6rem;top:.4rem;width:44px;height:44px;border:0;background:none;font-size:24px}
 #hs-platform-share .hs-name{text-align:center;font-size:.92rem;margin:.4rem 0 .9rem;overflow-wrap:anywhere}
 #hs-platform-share .hs-section{padding:.75rem 0;border-top:1px solid #c9c3b4}
 #hs-platform-share .hs-label{font-size:.84rem;margin:0 0 .5rem;text-align:left;color:#5e5145}
 #hs-platform-share .hs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem}
 #hs-platform-share .hs-grid a,#hs-platform-share .hs-grid button{margin:0;min-height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3rem;border:1px solid #c9c3b4;background:transparent;color:#35463e;font:inherit;font-size:.78rem;padding:.4rem .1rem;text-align:center;text-decoration:none;line-height:1.3;overflow-wrap:anywhere}
 #hs-platform-share .hs-grid button:disabled,#hs-platform-share a[aria-disabled=true]{opacity:.45;pointer-events:none}
 #hs-platform-share .hs-bubble{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#35463e;color:white;font:600 14px system-ui,sans-serif}
 #hs-platform-share .hs-wechat .hs-bubble{background:#07a45d}#hs-platform-share .hs-whatsapp .hs-bubble{background:#128c7e}#hs-platform-share .hs-facebook .hs-bubble{background:#1877f2}#hs-platform-share .hs-telegram .hs-bubble{background:#229ed9}#hs-platform-share .hs-x .hs-bubble{background:#222}
 #hs-platform-share .hs-primary{background:#903d32!important;color:white!important;border-color:#903d32!important}
 #hs-platform-share .hs-primary .hs-bubble{background:white;color:#903d32}
 #hs-platform-share .hs-gift{display:block;border:1px solid #903d32;color:#903d32;text-align:center;padding:.65rem;margin:.5rem 0;text-decoration:none;font-size:.9rem}
 #hs-platform-share .hs-gift[hidden]{display:none}
 #hs-platform-share .hs-status{font-size:.8rem;min-height:1.2em;overflow-wrap:anywhere;text-align:center;margin:.6rem 0 0}
 #hs-platform-share input{width:100%;border:1px solid #c9c3b4;padding:.4rem;font:inherit;font-size:.8rem;box-sizing:border-box}
 @media(max-width:600px){#hs-platform-share{width:100%;max-width:100%;max-height:88dvh;inset:auto 0 0;margin:0;border-radius:14px 14px 0 0;padding:1rem 1rem max(1rem,env(safe-area-inset-bottom));} }
 `;document.head.append(style);
 function platformDialog(){
  if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.id='hs-platform-share';dialog.setAttribute('aria-labelledby','hs-share-title');
  dialog.innerHTML='<button type="button" class="hs-close" aria-label="關閉分享">×</button><div class="hs-heading">'+icon+'<h2 id="hs-share-title">十架分享</h2></div><p class="hs-name"></p><a class="hs-gift" hidden>製作十架贈葉</a><section class="hs-section"><p class="hs-label">圖片分享 · 完整作品</p><div class="hs-grid"><button class="hs-primary" data-hs-native disabled><span class="hs-bubble">↗</span>系統分享圖片</button><button class="hs-wechat" data-hs-wechat disabled><span class="hs-bubble">微</span>微信／朋友圈</button><button data-hs-copy disabled><span class="hs-bubble">▣</span>複製圖片</button><a data-hs-save aria-disabled="true" download><span class="hs-bubble">↓</span>保存圖片</a></div></section><section class="hs-section"><p class="hs-label">平台連結分享 · 網址及文字</p><div class="hs-grid"><a class="hs-whatsapp" data-platform="whatsapp" target="_blank" rel="noopener noreferrer"><span class="hs-bubble">WA</span>WhatsApp</a><a class="hs-facebook" data-platform="facebook" target="_blank" rel="noopener noreferrer"><span class="hs-bubble">f</span>Facebook</a><a class="hs-telegram" data-platform="telegram" target="_blank" rel="noopener noreferrer"><span class="hs-bubble">➤</span>Telegram</a><a class="hs-x" data-platform="x" target="_blank" rel="noopener noreferrer"><span class="hs-bubble">X</span>X</a><a data-platform="email"><span class="hs-bubble">✉</span>電子郵件</a><button data-hs-link><span class="hs-bubble">∞</span>複製連結</button></div></section><p class="hs-status" role="status" aria-live="polite"></p><input class="hs-url" readonly aria-label="作品專屬連結" hidden>';
  document.body.append(dialog);dialog.querySelector('.hs-close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{serial++;if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}});
  return dialog
 }
 function open(opts){
  const d=platformDialog(),rev=++serial,q=x=>d.querySelector(x),status=q('.hs-status'),input=q('.hs-url'),gift=q('.hs-gift'),native=q('[data-hs-native]'),wechat=q('[data-hs-wechat]'),copy=q('[data-hs-copy]'),save=q('[data-hs-save]');
  let file=opts.file||null,png=opts.png||null;
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
  const title=String(opts.title||'聖靈FM'),link=String(opts.link||location.href),message=opts.text||title,enc=encodeURIComponent;
  q('.hs-name').textContent=title;gift.hidden=!opts.giftLink;if(opts.giftLink)gift.href=opts.giftLink;input.value=link;input.hidden=true;
  const links={whatsapp:'https://wa.me/?text='+enc(message+' '+link),facebook:'https://www.facebook.com/sharer/sharer.php?u='+enc(link),telegram:'https://t.me/share/url?url='+enc(link)+'&text='+enc(message),x:'https://twitter.com/intent/tweet?url='+enc(link)+'&text='+enc(message),email:'mailto:?subject='+enc(title)+'&body='+enc(message+'\n'+link)};
  Object.entries(links).forEach(([key,value])=>q('[data-platform="'+key+'"]').href=value);
  native.disabled=wechat.disabled=copy.disabled=true;save.removeAttribute('href');save.setAttribute('aria-disabled','true');
  status.textContent='正在準備圖片…';
  const say=t=>{if(rev===serial)status.textContent=t};
  function sync(){if(rev!==serial)return;native.disabled=wechat.disabled=!file;copy.disabled=!png;if(file){if(objectURL)URL.revokeObjectURL(objectURL);objectURL=URL.createObjectURL(file);save.href=objectURL;save.download=file.name;save.setAttribute('aria-disabled','false');say('圖片與連結已準備好。')}else say('圖片尚未準備好，仍可分享連結。')}
  async function copyImage(){if(!png){say('請保存圖片後傳送。');return}try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);say('圖片已複製，請貼入聊天或郵件。')}catch(e){say('此瀏覽器未允許複製圖片，請保存後傳送。')}}
  async function shareImage(isWechat){if(!file)return;let chosen=file;try{if(!navigator.canShare?.({files:[chosen]})&&png)chosen=new File([png],file.name.replace(/\.[^.]+$/,'.png'),{type:'image/png'});if(navigator.share&&navigator.canShare?.({files:[chosen]})){await navigator.share({files:[chosen]});say('已完成系統分享操作。')}else if(isWechat){await copyImage()}else say('此裝置不支援直接分享圖片，請複製或保存圖片。')}catch(e){if(e.name!=='AbortError')say('未能開啟系統分享，請複製或保存圖片。')}}
  native.onclick=()=>shareImage(false);wechat.onclick=()=>shareImage(true);copy.onclick=copyImage;
  q('[data-hs-link]').onclick=async()=>{try{await navigator.clipboard.writeText(link);say('連結已複製。')}catch(e){input.hidden=false;input.focus();input.select();say('請複製已選取的連結。')}};
  if(!d.open)d.showModal();sync();
  (async()=>{try{if(!file&&opts.src){const u=new URL(opts.src,document.baseURI),r=await fetch(u);if(!r.ok)throw Error('image');const blob=await r.blob();file=new File([blob],u.pathname.split('/').pop(),{type:blob.type||'image/webp'})}if(rev!==serial)return;if(file&&!png){if(file.type==='image/png')png=file;else{const bmp=await createImageBitmap(file),c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0);bmp.close();png=await new Promise(resolve=>c.toBlob(resolve,'image/png'))}}sync()}catch(e){sync();say('圖片準備未完成，仍可使用連結分享或保存可用原圖。')}})();
 }
 function native(x,link,fallback){const giftLink=new URL(link).pathname.endsWith('/share/bm008/')?link.split('#')[0]+'#gift':null;open({title:x.title,link,src:x.src||document.querySelector('.leaf-original')?.src,text:x.title+'｜'+(x.verse||'')+' · 抓住救恩的紅線，分享十字架的榮耀。',giftLink})}
 function panel(){const p=document.createElement('div');p.className='cross-share-panel';p.hidden=true;p.innerHTML='<label>書籤專屬連結<input type="url" readonly aria-label="書籤專屬連結"></label><button type="button" class="cross-share-copy-link">複製連結</button><div class="cross-share-status" role="status" aria-live="polite"></div>';const input=p.querySelector('input'),status=p.querySelector('[role=status]');const gift=document.createElement('a');gift.className='cross-gift-entry';gift.textContent='開啟十架贈葉';gift.hidden=true;p.prepend(gift);p.querySelector('button').addEventListener('click',async()=>{try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(input.value);status.textContent='書籤連結已複製。'}catch(e){input.focus();input.select();status.textContent='請複製已選取的書籤連結。'}});return {node:p,show(link){gift.hidden=!new URL(link).pathname.endsWith('/share/bm008/');gift.href=link+'#gift';input.value=link;status.textContent='';p.hidden=false;input.focus()},hide(){p.hidden=true;status.textContent=''}}}
 return {button,leafURL,native,panel,open};
})();
