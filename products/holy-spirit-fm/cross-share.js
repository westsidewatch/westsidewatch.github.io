'use strict';
window.HSShare=(()=>{
 const icon='<svg viewBox="0 0 24 38" aria-hidden="true" focusable="false"><path d="M12 0V38" stroke="currentColor" stroke-width=".5" opacity=".45"/><path d="M12 5V33 M3 14H21" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
 function button(onClick,subject='這枚書籤'){const b=document.createElement('button');b.type='button';b.className='cross-share-button';b.innerHTML=icon;b.setAttribute('aria-label','點擊十字架，分享'+subject);b.title='分享'+subject;b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',onClick);return b}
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

 .cross-share-button{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;gap:0!important;margin:.15rem auto!important}
 .cross-share-button svg{width:16px!important;height:26px!important;flex-basis:16px!important;transition:opacity .18s ease}
 .cross-share-button:hover svg{opacity:.6}
 .share-hint{font-size:.78rem;letter-spacing:.06em;text-align:center;margin:1.2rem auto .3rem;opacity:.82}
 #hs-platform-share .hs-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:.4rem}
 #hs-platform-share .hs-grid a,#hs-platform-share .hs-grid button{border:0;background:transparent!important;color:#903d32!important;min-height:68px;font-size:.73rem;gap:.25rem}
 #hs-platform-share .hs-grid a:hover,#hs-platform-share .hs-grid button:hover{background:#903d320a!important}
 #hs-platform-share .hs-seed-icon{width:40px;height:42px;flex:none;color:#903d32}
 #hs-platform-share .hs-editions{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;margin:.45rem 0 .8rem}
 #hs-platform-share .hs-editions a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #b9aa91;padding:.35rem .6rem;font-size:.82rem;text-decoration:none;color:#903d32;margin:0}
 #hs-platform-share .hs-editions a[hidden]{display:none}
 #hs-platform-share .hs-motto{font-size:.78rem;color:#903d32;text-align:center;margin:.65rem 0 0;line-height:1.7}
 #hs-platform-share .hs-motto small{font-size:.68rem;color:#5e5145}
 @media(max-width:600px){#hs-platform-share{width:100%;max-width:100%;max-height:88dvh;inset:auto 0 0;margin:0;border-radius:14px 14px 0 0;padding:1rem 1rem max(1rem,env(safe-area-inset-bottom));} }
 `;document.head.append(style);
 const platformMarks={"native":"<path d=\"M50 70V28m-13 14 13-14 13 14M33 53H25v24h50V53h-8\"/>","wechat":"<path d=\"M56 47c0-11-10-19-22-19S12 36 12 47c0 6 3 10 8 14l-2 8 10-4 7 1M84 58c0-10-9-17-20-17s-20 7-20 17 9 17 20 17l5-1 10 4-2-8c4-3 7-7 7-12Z\"/><circle cx=\"27\" cy=\"44\" r=\"2\" fill=\"currentColor\"/><circle cx=\"41\" cy=\"44\" r=\"2\" fill=\"currentColor\"/><circle cx=\"58\" cy=\"56\" r=\"2\" fill=\"currentColor\"/><circle cx=\"70\" cy=\"56\" r=\"2\" fill=\"currentColor\"/>","copy":"<path d=\"M39 29h32v41H39zM30 39H24v40h33v-5M45 58l8-9 9 10 4-5 5 6\"/><circle cx=\"47\" cy=\"40\" r=\"3\"/>","save":"<path d=\"M50 26v36m-13-13 13 13 13-13M27 62v15h46V62\"/>","whatsapp":"<path d=\"M50 26a24 24 0 0 0-21 36l-4 13 14-4a24 24 0 1 0 11-45Z\"/><path d=\"M39 39c-5 3-3 12 5 19s15 9 18 4l3-5-10-5-3 4c-5-2-8-5-10-10l4-3-5-9Z\"/>","facebook":"<path d=\"M55 79V54h10l2-10H55v-7c0-5 3-7 8-7h5V20h-9c-11 0-16 7-16 17v7H33v10h10v25Z\" fill=\"currentColor\" stroke=\"none\"/>","telegram":"<path d=\"M21 46 80 25 67 78 49 63 39 72 38 55 21 46Z M38 55 68 37 49 63\"/>","x":"<path d=\"M29 25h12l30 50H59L29 25ZM69 25 52 47M45 56 28 75\"/>","email":"<path d=\"M24 33h52v34H24zM24 34l26 20 26-20M24 67l18-17m34 17L58 50\"/>","link":"<path d=\"M43 57 57 43M38 64l-7 7c-6 6-15-3-9-9l14-14c5-5 11-3 14 0M62 36l7-7c6-6 15 3 9 9L64 52c-5 5-11 3-14 0\"/>"};
 const seedWindow='M50 3 C45 13 39 17 30 18 C20 21 15 28 15 38 L2 52 L15 66 C15 76 20 83 30 86 C39 87 45 91 50 101 C55 91 61 87 70 86 C80 83 85 76 85 66 L98 52 L85 38 C85 28 80 21 70 18 C61 17 55 13 50 3 Z';
 function seedIcon(key){return '<svg class="hs-seed-icon" viewBox="0 0 100 104" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+seedWindow+'" stroke-width="1.6"/><path d="M50 0V15 M50 89V104" stroke-width="1.2"/>'+platformMarks[key]+'</svg>'}
 function platformDialog(){
  if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.id='hs-platform-share';dialog.setAttribute('aria-labelledby','hs-share-title');
  dialog.innerHTML='<button type="button" class="hs-close" aria-label="關閉分享">×</button><div class="hs-heading">'+icon+'<h2 id="hs-share-title">十架分享</h2></div><p class="hs-name"></p><div class="hs-editions"><a class="hs-gift" hidden>製作十架贈葉</a><a class="hs-wall" hidden>手機壁紙生成</a><a class="hs-art" hidden>欣賞完整畫作</a></div><section class="hs-section"><p class="hs-label">圖片分享 · 完整作品</p><div class="hs-grid"><button class="hs-primary" data-hs-native disabled>'+seedIcon('native')+'系統分享圖片</button><button class="hs-wechat" data-hs-wechat disabled>'+seedIcon('wechat')+'微信／朋友圈</button><button data-hs-copy disabled>'+seedIcon('copy')+'複製圖片</button><a data-hs-save aria-disabled="true" download>'+seedIcon('save')+'保存圖片</a></div></section><section class="hs-section"><p class="hs-label">平台連結分享 · 網址及文字</p><div class="hs-grid"><a class="hs-whatsapp" data-platform="whatsapp" target="_blank" rel="noopener noreferrer">'+seedIcon('whatsapp')+'WhatsApp</a><a class="hs-facebook" data-platform="facebook" target="_blank" rel="noopener noreferrer">'+seedIcon('facebook')+'Facebook</a><a class="hs-telegram" data-platform="telegram" target="_blank" rel="noopener noreferrer">'+seedIcon('telegram')+'Telegram</a><a class="hs-x" data-platform="x" target="_blank" rel="noopener noreferrer">'+seedIcon('x')+'X</a><a data-platform="email">'+seedIcon('email')+'電子郵件</a><button data-hs-link>'+seedIcon('link')+'複製連結</button></div></section><p class="hs-motto">抓住救恩的紅線 · 分享十字架的榮耀<br><small>但我斷不以別的誇口，只誇我們主耶穌基督的十字架。 · 加拉太書 6:14 上</small></p><p class="hs-status" role="status" aria-live="polite"></p><input class="hs-url" readonly aria-label="作品專屬連結" hidden>';
  document.body.append(dialog);dialog.querySelector('.hs-close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{serial++;if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}});
  return dialog
 }
 function open(opts){
  const d=platformDialog(),rev=++serial,q=x=>d.querySelector(x),status=q('.hs-status'),input=q('.hs-url'),gift=q('.hs-gift'),wall=q('.hs-wall'),art=q('.hs-art'),native=q('[data-hs-native]'),wechat=q('[data-hs-wechat]'),copy=q('[data-hs-copy]'),save=q('[data-hs-save]');
  let file=opts.file||null,png=opts.png||null;
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
  const title=String(opts.title||'聖靈FM'),link=String(opts.link||location.href),message=opts.text||title,enc=encodeURIComponent;
  q('.hs-name').textContent=title;gift.hidden=!opts.giftLink;if(opts.giftLink)gift.href=opts.giftLink;wall.hidden=!opts.wallLink;if(opts.wallLink)wall.href=opts.wallLink;art.hidden=!opts.artLink;if(opts.artLink)art.href=opts.artLink;input.value=link;input.hidden=true;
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
 function native(x,link,fallback){const id=new URL(link).pathname.match(/\/share\/(bm\d+)\/?$/)?.[1],giftLink=id==='bm008'?link.split('#')[0]+'#gift':null;const root=new URL('../../',link);open({title:x.title,link,src:x.src||document.querySelector('.leaf-original')?.src,text:x.title+'｜'+(x.verse||'')+' · 抓住救恩的紅線，分享十字架的榮耀。',giftLink,wallLink:id?new URL('wallpaper/?art='+id,root).href:null,artLink:id?new URL('original/'+id+'/',root).href:null})}
 function panel(){const p=document.createElement('div');p.className='cross-share-panel';p.hidden=true;p.innerHTML='<label>書籤專屬連結<input type="url" readonly aria-label="書籤專屬連結"></label><button type="button" class="cross-share-copy-link">複製連結</button><div class="cross-share-status" role="status" aria-live="polite"></div>';const input=p.querySelector('input'),status=p.querySelector('[role=status]');const gift=document.createElement('a');gift.className='cross-gift-entry';gift.textContent='開啟十架贈葉';gift.hidden=true;p.prepend(gift);p.querySelector('button').addEventListener('click',async()=>{try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(input.value);status.textContent='書籤連結已複製。'}catch(e){input.focus();input.select();status.textContent='請複製已選取的書籤連結。'}});return {node:p,show(link){gift.hidden=!new URL(link).pathname.endsWith('/share/bm008/');gift.href=link+'#gift';input.value=link;status.textContent='';p.hidden=false;input.focus()},hide(){p.hidden=true;status.textContent=''}}}
 return {button,leafURL,native,panel,open};
})();
