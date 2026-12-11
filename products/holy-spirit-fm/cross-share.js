'use strict';
window.HSShare=(()=>{
 const icon='<svg viewBox="0 0 24 38" aria-hidden="true" focusable="false"><path d="M12 0V38" stroke="currentColor" stroke-width=".5" opacity=".45"/><path d="M12 5V33 M3 14H21" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
 function button(onClick,subject='這枚書籤'){const b=document.createElement('button');b.type='button';b.className='cross-share-button';b.innerHTML=icon;b.setAttribute('aria-label','點擊十字架，分享'+subject);b.title='分享'+subject;b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',onClick);return b}
 function publicURL(value) {
   const url = new URL(value, document.baseURI);
   return 'https://holy-spirit-fm.pages.dev' + url.pathname + url.search + url.hash;
 }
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

 /* CL-07 — gift-card composition, scalable and entirely live HTML. */
 #hs-platform-share{--card-red:#903d32;--card-green:#35463e;--card-paper:#f4eee1;--card-gold:#b79a60;width:min(92vw,580px);max-width:92vw;max-height:92vh;max-height:92dvh;padding:0;border:1px solid #a68e70;border-radius:22px 22px 18px 18px;background:#f4eee1;background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22240%22%20height%3D%22240%22%3E%3Cfilter%20id%3D%22p%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%22.46%20.68%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22%2F%3E%3CfeColorMatrix%20type%3D%22matrix%22%20values%3D%220%200%200%200%20.45%200%200%200%200%20.32%200%200%200%200%20.19%200%200%200%20.19%200%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23p)%22%20opacity%3D%22.25%22%2F%3E%3C%2Fsvg%3E"),radial-gradient(ellipse at 50% 35%,#faf5e9 5%,#efe6d4 100%);box-shadow:0 16px 64px #101b1755;color:var(--card-green);overscroll-behavior:contain}
 #hs-platform-share::backdrop{background:#142d24b8;backdrop-filter:blur(2px)}
 #hs-platform-share .hs-card{position:relative;isolation:isolate;margin:5px;padding:18px 20px 16px;border:1px solid #903d3299;border-radius:17px 17px 13px 13px;box-sizing:border-box}
 #hs-platform-share .hs-card:before{content:"";position:absolute;inset:3px;border:1px solid #903d3245;border-radius:13px 13px 10px 10px;pointer-events:none;z-index:-1}
 #hs-platform-share .hs-close{z-index:3;top:2px;right:2px;color:var(--card-red);font-size:24px;font-weight:200}
 #hs-platform-share .hs-crown{display:block;width:68px;height:48px;margin:-3px auto 0;color:var(--card-red)}
 #hs-platform-share .hs-heading{position:relative;margin:0;gap:0}
 #hs-platform-share .hs-heading h2{font-family:var(--zh,serif);font-size:clamp(1.55rem,4vw,2.05rem);letter-spacing:.16em;text-indent:.16em;line-height:1.3;margin:0;color:var(--card-red)}
 #hs-platform-share .hs-name{position:relative;margin:.45rem auto .65rem;max-width:65%;font-size:1rem;letter-spacing:.12em;color:var(--card-green)}
 #hs-platform-share .hs-botanical{position:absolute;pointer-events:none;z-index:-1;width:96px;height:120px;top:26px;opacity:.69}
 #hs-platform-share .hs-botanical-left{left:5px}
 #hs-platform-share .hs-botanical-right{right:5px}
 #hs-platform-share .hs-thread-top,#hs-platform-share .hs-thread-knot{display:block;width:100%;height:26px;color:var(--card-red);pointer-events:none}
 #hs-platform-share .hs-thread-top{height:18px;margin:-4px auto 2px}
 #hs-platform-share .hs-editions{gap:.45rem;margin:.25rem 0 .6rem}
 #hs-platform-share .hs-editions a{border:1px solid #903d3277;box-shadow:inset 0 0 0 2px #f4eee1,inset 0 0 0 3px #903d3226;border-radius:7px 2px 7px 2px;min-height:44px;padding:.35rem .65rem;font-size:.85rem;letter-spacing:.04em;background:#faf5e752}
 #hs-platform-share .hs-editions a:hover{background:#903d3209}
 #hs-platform-share .hs-section{border:0;padding:.6rem 0 .3rem}
 #hs-platform-share .hs-label{display:flex;align-items:center;gap:.55rem;justify-content:center;color:var(--card-green);font-size:.83rem;letter-spacing:.035em;text-align:center;white-space:normal;margin:.25rem 0 .6rem}
 #hs-platform-share .hs-label:before,#hs-platform-share .hs-label:after{content:"";height:1px;flex:1;min-width:8px;background:linear-gradient(to right,transparent,#903d3288)}
 #hs-platform-share .hs-label:after{transform:scaleX(-1)}
 #hs-platform-share .hs-grid{grid-template-columns:repeat(8,minmax(0,1fr));gap:.25rem .35rem}
 #hs-platform-share .hs-grid>*{grid-column:span 2}
 #hs-platform-share .hs-section.hs-platforms .hs-grid>:nth-child(5){grid-column:3/span 2}
 #hs-platform-share .hs-grid a,#hs-platform-share .hs-grid button{font-size:.78rem;line-height:1.3;min-height:74px;gap:.2rem;padding:.25rem .05rem;border-radius:8px;color:var(--card-red)!important}
 #hs-platform-share .hs-seed-icon{width:49px;height:51px;color:var(--card-red)}
 #hs-platform-share .hs-seed-icon .hs-mini-landscape{opacity:.6}
 #hs-platform-share .hs-thread-knot{margin:.5rem auto .1rem;height:34px}
 #hs-platform-share .hs-motto{font-size:.93rem;line-height:1.65;letter-spacing:.04em;margin:.2rem auto;color:var(--card-red);max-width:96%}
 #hs-platform-share .hs-motto small{display:block;font-size:.75rem;letter-spacing:0;color:#685a45;margin:.3rem auto 0;line-height:1.65}
 #hs-platform-share .hs-status{font-size:.73rem;margin:.3rem 0 .1rem;color:var(--card-green)}
 #hs-platform-share .hs-status:empty{display:none}
 #hs-platform-share .hs-seed-sprig{display:block;width:35px;height:36px;margin:.1rem auto -4px}
 #hs-platform-share a:focus-visible,#hs-platform-share button:focus-visible{outline:2px solid var(--card-red);outline-offset:2px}
 @media(max-width:600px){
 #hs-platform-share{width:calc(100% - 12px);max-width:calc(100% - 12px);max-height:94dvh;inset:auto 0 0;margin:0 auto 6px;border-radius:17px}
 #hs-platform-share .hs-card{margin:4px;padding:12px 10px max(10px,env(safe-area-inset-bottom));border-radius:12px}
 #hs-platform-share .hs-crown{width:54px;height:37px}
 #hs-platform-share .hs-botanical{width:67px;height:94px;top:25px;opacity:.54}
 #hs-platform-share .hs-heading h2{font-size:1.55rem}
 #hs-platform-share .hs-name{font-size:.92rem;margin:.3rem auto .45rem}
 #hs-platform-share .hs-editions a{font-size:.78rem;padding:.3rem .45rem}
 #hs-platform-share .hs-grid{gap:.2rem}
 #hs-platform-share .hs-grid a,#hs-platform-share .hs-grid button{font-size:.72rem;min-height:68px}
 #hs-platform-share .hs-seed-icon{width:43px;height:45px}
 #hs-platform-share .hs-section{padding:.4rem 0 .1rem}
 #hs-platform-share .hs-motto{font-size:.83rem}
 #hs-platform-share .hs-thread-knot{height:27px;margin:.25rem auto .1rem}
 #hs-platform-share .hs-seed-sprig{width:29px;height:30px}
 }
 @media(max-width:350px){#hs-platform-share .hs-grid a,#hs-platform-share .hs-grid button{font-size:.66rem}#hs-platform-share .hs-seed-icon{width:36px;height:38px}#hs-platform-share .hs-card{padding-inline:7px}}
 @media(prefers-reduced-motion:reduce){#hs-platform-share *{transition:none!important}}
 `;document.head.append(style);
 const platformMarks={"native":"<path d=\"M50 70V28m-13 14 13-14 13 14M33 53H25v24h50V53h-8\"/>","wechat":"<path d=\"M56 47c0-11-10-19-22-19S12 36 12 47c0 6 3 10 8 14l-2 8 10-4 7 1M84 58c0-10-9-17-20-17s-20 7-20 17 9 17 20 17l5-1 10 4-2-8c4-3 7-7 7-12Z\"/><circle cx=\"27\" cy=\"44\" r=\"2\" fill=\"currentColor\"/><circle cx=\"41\" cy=\"44\" r=\"2\" fill=\"currentColor\"/><circle cx=\"58\" cy=\"56\" r=\"2\" fill=\"currentColor\"/><circle cx=\"70\" cy=\"56\" r=\"2\" fill=\"currentColor\"/>","copy":"<path d=\"M39 29h32v41H39zM30 39H24v40h33v-5M45 58l8-9 9 10 4-5 5 6\"/><circle cx=\"47\" cy=\"40\" r=\"3\"/>","save":"<path d=\"M50 26v36m-13-13 13 13 13-13M27 62v15h46V62\"/>","whatsapp":"<path d=\"M50 26a24 24 0 0 0-21 36l-4 13 14-4a24 24 0 1 0 11-45Z\"/><path d=\"M39 39c-5 3-3 12 5 19s15 9 18 4l3-5-10-5-3 4c-5-2-8-5-10-10l4-3-5-9Z\"/>","facebook":"<path d=\"M55 79V54h10l2-10H55v-7c0-5 3-7 8-7h5V20h-9c-11 0-16 7-16 17v7H33v10h10v25Z\" fill=\"currentColor\" stroke=\"none\"/>","telegram":"<path d=\"M21 46 80 25 67 78 49 63 39 72 38 55 21 46Z M38 55 68 37 49 63\"/>","x":"<path d=\"M29 25h12l30 50H59L29 25ZM69 25 52 47M45 56 28 75\"/>","email":"<path d=\"M24 33h52v34H24zM24 34l26 20 26-20M24 67l18-17m34 17L58 50\"/>","link":"<path d=\"M43 57 57 43M38 64l-7 7c-6 6-15-3-9-9l14-14c5-5 11-3 14 0M62 36l7-7c6-6 15 3 9 9L64 52c-5 5-11 3-14 0\"/>"};
 const seedWindow='M50 3 C45 13 39 17 30 18 C20 21 15 28 15 38 L2 52 L15 66 C15 76 20 83 30 86 C39 87 45 91 50 101 C55 91 61 87 70 86 C80 83 85 76 85 66 L98 52 L85 38 C85 28 80 21 70 18 C61 17 55 13 50 3 Z';
 function seedIcon(key){return '<svg class="hs-seed-icon" viewBox="0 0 100 104" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+seedWindow+'" stroke-width="1.6"/><path d="M50 0V15 M50 89V104" stroke-width="1.2"/>'+'<g class="hs-mini-landscape" fill="#b9ac8f" stroke="#a89b80" stroke-width=".65"><path d="M24 81Q32 73 39 79T52 80Q61 74 76 81L70 86Q59 87 50 95Q39 87 30 86Z" fill-opacity=".16"/><path d="M64 22q7-5 12 1m-9-3 5 0" fill="none"/></g>'+platformMarks[key]+'</svg>'}
 function platformDialog(){
  if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.id='hs-platform-share';dialog.setAttribute('aria-labelledby','hs-share-title');
  dialog.innerHTML='<div class="hs-card"><button type="button" class="hs-close" aria-label="關閉分享">×</button><svg class="hs-botanical hs-botanical-left" viewBox="0 0 110 140" aria-hidden="true" fill="none"><g stroke="#66745c" stroke-width=".85" stroke-linecap="round"><path d="M4 133Q30 95 33 56Q37 33 24 8M19 109Q47 74 65 53M29 82Q13 52 6 36M36 60Q58 31 73 27"/><path d="M26 93Q1 83 5 64Q25 72 26 93Z M29 78Q55 60 53 48Q33 51 29 78Z M18 111Q44 105 45 92Q25 94 18 111Z M33 55Q12 45 12 27Q30 34 33 55Z M44 46Q52 21 66 17Q63 36 44 46Z" fill="#849176" fill-opacity=".25"/></g><g stroke="#a89472" stroke-width=".75" fill="#faf4e5"><path d="M65 53Q47 38 51 27Q64 28 70 43Q74 21 87 20Q93 35 77 46Q99 35 106 46Q95 60 76 53Q83 70 72 74Q61 66 65 53Z"/><path d="M24 8Q12 2 7 9Q10 22 24 17Q34 22 40 11Q37 1 24 8Z"/></g><path d="M70 50l4-12m-4 12 15-5m-15 5-7-13" stroke="#b79a60" stroke-width="1.2"/><circle cx="70" cy="50" r="2.5" fill="#c4a465"/></svg><svg class="hs-botanical hs-botanical-right" viewBox="0 0 110 140" aria-hidden="true" fill="none"><path d="M106 123Q81 83 12 75M76 91Q82 65 103 42M51 80Q42 57 27 45" stroke="#7b6b51" stroke-width="1.2" stroke-linecap="round"/><g fill="#86917a" fill-opacity=".35" stroke="#66745c" stroke-width=".7"><path d="M89 72Q91 49 107 45Q104 62 89 72Z M63 85Q65 64 79 61Q79 77 63 85Z M39 76Q22 70 16 55Q35 58 39 76Z"/></g><g fill="#f9f0df" stroke="#ad9475" stroke-width=".7"><path d="M28 45q-10-5-8-11q6-6 10 2q5-9 10-3q5 7-5 12q8 5 3 11q-7 4-10-5q-8 5-11-1q-2-6 11-5Z M101 42q-10-5-7-12q7-4 10 4q5-9 10-2q1 6-7 11q7 5 0 10q-6 1-7-6q-8 6-11-1q0-6 12-4Z"/></g><g stroke="#716e59" stroke-width=".8"><path d="M41 63Q47 44 68 44Q82 47 84 63L101 82 78 73Q61 85 48 69L41 63Z" fill="#b1ad94"/><path d="M45 55Q33 54 30 44Q35 31 48 34Q59 36 57 48" fill="#9b9b82"/><path d="M31 42l-10 3 10 3M68 53Q86 55 78 69Q64 72 58 58Z" fill="#777d66"/><path d="M57 75l-3 8m12-7-1 9" stroke="#816c50"/></g><circle cx="38" cy="41" r="1.8" fill="#35463e"/></svg><svg class="hs-crown" viewBox="0 0 100 70" aria-hidden="true" fill="none"><g stroke="#b79a60" stroke-width=".65" opacity=".72"><path d="M50 34L8 9M50 34L20 1M50 34L36 0M50 34L64 0M50 34L80 1M50 34L92 9M50 34L2 32M50 34L98 32M50 34L16 59M50 34L84 59"/></g><path d="M50 6V66M32 26H68" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="50" cy="66" r="1.5" fill="currentColor"/></svg><div class="hs-heading"><h2 id="hs-share-title">十架分享</h2></div><p class="hs-name"></p><svg class="hs-thread-top" viewBox="0 0 500 24" preserveAspectRatio="none" aria-hidden="true" fill="none"><path d="M0 17Q75-5 155 12T250 13Q330-4 500 17" stroke="currentColor" stroke-width=".75" opacity=".6"/><circle cx="250" cy="13" r="1.5" fill="currentColor"/></svg><div class="hs-editions"><a class="hs-gift" hidden>製作十架贈葉</a><a class="hs-wall" hidden>手機壁紙生成</a><a class="hs-art" hidden>欣賞完整畫作</a></div><section class="hs-section"><p class="hs-label">圖片分享 · 完整作品</p><div class="hs-grid"><button class="hs-primary" data-hs-native disabled>'+seedIcon('native')+'系統分享圖片</button><button class="hs-wechat" data-hs-wechat disabled>'+seedIcon('wechat')+'微信／朋友圈</button><button data-hs-copy disabled>'+seedIcon('copy')+'複製圖片</button><a data-hs-save aria-disabled="true" download>'+seedIcon('save')+'保存圖片</a></div></section><section class="hs-section hs-platforms"><p class="hs-label">平台連結分享 · 網址及文字</p><div class="hs-grid"><a class="hs-whatsapp" data-platform="whatsapp" target="_blank" rel="noopener noreferrer">'+seedIcon('whatsapp')+'WhatsApp</a><a class="hs-facebook" data-platform="facebook" target="_blank" rel="noopener noreferrer">'+seedIcon('facebook')+'Facebook</a><a class="hs-telegram" data-platform="telegram" target="_blank" rel="noopener noreferrer">'+seedIcon('telegram')+'Telegram</a><a class="hs-x" data-platform="x" target="_blank" rel="noopener noreferrer">'+seedIcon('x')+'X</a><a data-platform="email">'+seedIcon('email')+'電子郵件</a><button data-hs-link>'+seedIcon('link')+'複製連結</button></div></section><svg class="hs-thread-knot" viewBox="0 0 500 44" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"><path d="M0 12Q60-5 125 15T250 21Q315 29 375 14T500 12M250 21C228 20 226 4 239 10Q248 13 250 21C270 20 274 4 261 10Q252 14 250 21M250 21q-9 9-12 20M250 21q9 9 12 20"/></svg><p class="hs-motto">抓住救恩的紅線 · 分享十字架的榮耀<br><small>但我斷不以別的誇口，只誇我們主耶穌基督的十字架。 · 加拉太書 6:14 上</small></p><p class="hs-status" role="status" aria-live="polite"></p><input class="hs-url" readonly aria-label="作品專屬連結" hidden><svg class="hs-seed-sprig" viewBox="0 0 50 52" aria-hidden="true"><g fill="none" stroke="#68775f" stroke-width="1"><path d="M25 51Q25 27 24 10M25 39Q10 27 11 17M25 32Q37 23 39 12M25 45Q36 40 45 39"/><path d="M25 43Q8 46 5 33Q20 32 25 43ZM25 47Q42 51 47 38Q34 37 25 47Z" fill="#849176" fill-opacity=".6"/></g><g fill="#c9a55b" stroke="#9b763a" stroke-width=".7"><circle cx="24" cy="9" r="3.5"/><circle cx="18" cy="15" r="3"/><circle cx="30" cy="17" r="3"/><circle cx="11" cy="16" r="3"/><circle cx="39" cy="12" r="3"/><circle cx="34" cy="24" r="2.8"/></g></svg></div>';
  document.body.append(dialog);dialog.querySelector('.hs-close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{serial++;if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}});
  return dialog
 }

 function festiveLayout(d,opts,title,link){
 const q=s=>d.querySelector(s),old=q('.hs-festive-actions');if(old){for(const node of [...old.children])q('.hs-thread-knot').before(node);old.remove()}
 d.querySelectorAll('.hs-festive-rule,.hs-festive-works,.hs-festive-footer').forEach(n=>n.remove());
 q('.hs-heading h2').textContent=opts.festive?'斒斕 · 十架分享':'十架分享';
 for(const [i,svg] of [...d.querySelectorAll('.hs-seed-icon')].entries()){const p=svg.parentElement;if(opts.festive&&!p.classList.contains('hs-floral-icon')){const w=document.createElement('span');w.className='hs-floral-icon';w.dataset.flower=String(i%4);w.setAttribute('aria-hidden','true');p.insertBefore(w,svg);w.append(svg)}else if(!opts.festive&&p.classList.contains('hs-floral-icon')){p.before(svg);p.remove()}}
 if(!opts.festive)return;
 const banner=q('.festive-share-banner'),tt=banner.querySelectorAll('p');tt[0].textContent='聖靈FM · 節慶星光特別版';tt[1].textContent=title.replace(/ · 斒斕$/,'');
 const works=document.createElement('section');works.className='hs-festive-works';const spread=document.createElement('a');spread.className='hs-festive-spread';spread.href=link;spread.setAttribute('aria-label','欣賞完整書籤正背面');
 for(const [url,alt] of [[opts.festive.front,'書籤正面'],[opts.festive.back,'書籤背面']]){if(url){const im=document.createElement('img');im.src=url;im.alt=alt;im.width=800;im.height=2400;spread.append(im)}}
 const summary=document.createElement('div');summary.className='hs-festive-summary';for(const [tag,v] of [['h3',opts.festive.title+' · '+opts.festive.subject],['p',opts.festive.verse],['p',opts.festive.message],['p',opts.festive.conclusion]]){const e=document.createElement(tag);e.textContent=v;summary.append(e)}const more=document.createElement('a');more.href=link;more.textContent='欣賞完整書籤';summary.append(more);works.append(spread,summary);banner.after(works);
 const actions=document.createElement('section');actions.className='hs-festive-actions';for(const s of [...d.querySelectorAll('.hs-section')])actions.append(s);q('.festive-share-reading').before(actions);
 const rule=id=>"<div class=\"festive-pearl-rule \" aria-hidden=\"true\"><svg viewBox=\"0 0 100 104\" focusable=\"false\"><defs><radialGradient id=\"pearl-essay\" cx=\"34%\" cy=\"29%\" r=\"76%\"><stop stop-color=\"#fffdf7\"/><stop offset=\".53\" stop-color=\"#F1EFE7\"/><stop offset=\".82\" stop-color=\"#ded1c5\"/><stop offset=\"1\" stop-color=\"#b8a18b\"/></radialGradient></defs><path d=\"M50 3 C45 13 39 17 30 18 C20 21 15 28 15 38 L2 52 L15 66 C15 76 20 83 30 86 C39 87 45 91 50 101 C55 91 61 87 70 86 C80 83 85 76 85 66 L98 52 L85 38 C85 28 80 21 70 18 C61 17 55 13 50 3 Z\" fill=\"none\" stroke=\"#d7b778\" stroke-width=\"2.7\"/><circle cx=\"50\" cy=\"52\" r=\"12\" fill=\"url(#pearl-essay)\" stroke=\"#d7b778\" stroke-width=\"1.5\"/></svg></div>".replace(/pearl-essay/g,id).replace('festive-pearl-rule ','festive-pearl-rule hs-festive-rule');
 actions.insertAdjacentHTML('beforebegin',rule('hs-pearl-actions'));q('.festive-share-reading').insertAdjacentHTML('beforebegin',rule('hs-pearl-reading'));q('.hs-thread-knot').insertAdjacentHTML('afterend',rule('hs-pearl-footer'));
 const foot=document.createElement('div');foot.className='hs-festive-footer';foot.textContent='聖靈FM · HOLY SPIRIT FM';q('.hs-card').append(foot);
 }
 function open(opts){
  const d=platformDialog(),rev=++serial,q=x=>d.querySelector(x),status=q('.hs-status'),input=q('.hs-url'),gift=q('.hs-gift'),wall=q('.hs-wall'),art=q('.hs-art'),native=q('[data-hs-native]'),wechat=q('[data-hs-wechat]'),copy=q('[data-hs-copy]'),save=q('[data-hs-save]');
  let file=opts.file||null,png=opts.png||null;
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
  const title=String(opts.title||'聖靈FM'),link=publicURL(opts.link||location.href),message=opts.text||title,enc=encodeURIComponent;
  q('.hs-name').textContent=title;d.classList.toggle('is-festive',!!opts.festive);d.querySelector('.festive-share-reading')?.remove();d.querySelector('.festive-share-banner')?.remove();if(opts.festive){const banner=document.createElement('header');banner.className='festive-share-banner';banner.innerHTML="<div class=\"festive-corner-art\" aria-hidden=\"true\"><span></span><span></span><span></span><span></span></div><p>斒斕 · 節慶星光特別版</p><p>不可少的只有一件</p>";q('.hs-name').after(banner);}if(opts.festive){const r=document.createElement('section');r.className='festive-share-reading';const add=(tag,v,parent=r)=>{const el=document.createElement(tag);el.textContent=v;parent.append(el);return el};const work=add('section','');work.className='festive-work-description';add('h3',opts.festive.title+' · '+opts.festive.subject,work);const verse=add('p',opts.festive.verse,work);verse.className='festive-work-verse';const poem=add('p',opts.festive.description,work);poem.className='festive-work-poem';const conclusion=add('p',opts.festive.conclusion,work);conclusion.className='festive-work-conclusion';add('h3','不可少的只有一件');const scripture=add('figure','');scripture.className='festive-scripture';add('figcaption',opts.festive.scriptureRef,scripture);const quote=add('blockquote','',scripture);opts.festive.scripture.forEach((v,i)=>{const p=add('p',v,quote);const n=document.createElement('sup');n.textContent=38+i;p.prepend(n)});opts.festive.body.split(/\n\s*\n/).forEach(p=>add('p',p));const details=add('details','');add('summary','聖經原文與註釋',details);opts.festive.notes.split(/\n\s*\n/).forEach(p=>add('p',p,details));const btn=add('button','複製完整福音文案及連結');btn.type='button';btn.onclick=async()=>{try{await navigator.clipboard.writeText(opts.festive.fullText);status.textContent='福音文案及連結已複製。'}catch(e){const t=add('textarea','');t.value=opts.festive.fullText;t.readOnly=true;t.focus();t.select()}};q('.hs-editions').after(r);}gift.hidden=!opts.giftLink;if(opts.giftLink)gift.href=opts.giftLink;wall.hidden=!opts.wallLink;if(opts.wallLink)wall.href=opts.wallLink;art.hidden=!opts.artLink;if(opts.artLink)art.href=opts.artLink;input.value=link;input.hidden=true;festiveLayout(d,opts,title,link);
  const links={whatsapp:'https://wa.me/?text='+enc(message+' '+link),facebook:'https://www.facebook.com/sharer/sharer.php?u='+enc(link),telegram:'https://t.me/share/url?url='+enc(link)+'&text='+enc(message),x:'https://twitter.com/intent/tweet?url='+enc(link)+'&text='+enc(message),email:'mailto:?subject='+enc(title)+'&body='+enc(message+'\n'+link)};
  Object.entries(links).forEach(([key,value])=>q('[data-platform="'+key+'"]').href=value);
  native.disabled=wechat.disabled=copy.disabled=true;save.removeAttribute('href');save.setAttribute('aria-disabled','true');
  status.textContent='正在準備圖片…';
  const say=t=>{if(rev===serial)status.textContent=t};
  function sync(){if(rev!==serial)return;native.disabled=wechat.disabled=opts.festive?false:!file;copy.disabled=!png;if(file){if(objectURL)URL.revokeObjectURL(objectURL);objectURL=URL.createObjectURL(file);save.href=objectURL;save.download=file.name;save.setAttribute('aria-disabled','false');say('圖片與連結已準備好。')}else say('圖片尚未準備好，仍可分享連結。');if(opts.festive)assistSync()}
  async function copyImage(){if(!png){say('請保存圖片後傳送。');return}try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);say(opts.festive?'圖片已複製；請再複製完整福音文案，與圖片一同傳送。':'圖片已複製，請貼入聊天或郵件。')}catch(e){say('此瀏覽器未允許複製圖片，請保存後傳送。')}}
  async function shareImage(isWechat){if(!file)return;let chosen=file;try{if(!navigator.canShare?.({files:[chosen]})&&png)chosen=new File([png],file.name.replace(/\.[^.]+$/,'.png'),{type:'image/png'});if(navigator.share&&navigator.canShare?.({files:[chosen]})){await navigator.share(opts.festive?{files:[chosen],title,text:message,url:link}:{files:[chosen]});say('已完成系統分享操作。')}else if(isWechat){await copyImage()}else say('此裝置不支援直接分享圖片，請複製或保存圖片。')}catch(e){if(e.name!=='AbortError')say('未能開啟系統分享，請複製或保存圖片。')}}
  d.querySelector('.hs-share-assist')?.remove();
  const assist=document.createElement('section');assist.className='hs-share-assist';assist.hidden=true;assist.setAttribute('aria-label','圖片分享操作');
  const assistTitle=document.createElement('h3'),assistStatus=document.createElement('p'),assistActions=document.createElement('div'),manual=document.createElement('textarea');
  assistStatus.setAttribute('role','status');assistStatus.setAttribute('aria-live','polite');assistActions.className='hs-assist-actions';manual.readOnly=true;manual.hidden=true;manual.setAttribute('aria-label','福音文案與連結');
  const makeButton=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b};
  const download=document.createElement('a');download.textContent='保存分享圖片';download.download='';download.setAttribute('aria-disabled','true');
  const textButton=makeButton(opts.festive?'複製福音文案與連結':'複製文案與連結',async()=>{const t=opts.festive?opts.festive.fullText:message+'\n'+link;try{await navigator.clipboard.writeText(t);if(rev===serial)assistStatus.textContent='文案與連結已複製，可貼入聊天或朋友圈。'}catch(e){if(rev!==serial)return;manual.value=t;manual.hidden=false;manual.focus();manual.select();assistStatus.textContent='請複製下方已選取的文案。'}});
  const imageButton=makeButton('複製分享圖片',async()=>{if(!png){assistStatus.textContent='圖片尚未準備好，請稍後再試或保存圖片。';return}try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);if(rev===serial)assistStatus.textContent='圖片已複製，可貼入聊天。'}catch(e){if(rev===serial)assistStatus.textContent='此瀏覽器不允許複製圖片，請使用保存分享圖片。'}});
  assistActions.append(download,imageButton,textButton);assist.append(assistTitle,assistStatus,assistActions,manual);native.closest('.hs-section').append(assist);
  function assistSync(){if(rev!==serial)return;if(file&&objectURL){download.href=objectURL;download.download=file.name;download.setAttribute('aria-disabled','false')}else{download.removeAttribute('href');download.setAttribute('aria-disabled','true')}imageButton.disabled=!png}
  function reveal(mode,t){if(rev!==serial)return;assistTitle.textContent=mode==='wechat'?'微信／朋友圈分享':'圖片分享';assistStatus.textContent=t;manual.hidden=true;assist.hidden=false;assistSync();assist.scrollIntoView({block:'nearest',behavior:'instant'});}
  native.onclick=async()=>{if(!opts.festive){await shareImage(false);return}let chosen=file;try{if(chosen&&png&&!navigator.canShare?.({files:[chosen]}))chosen=new File([png],file.name.replace(/\.[^.]+$/,'.png'),{type:'image/png'});const data=chosen?{files:[chosen],title,text:message,url:link}:null;if(data&&navigator.share&&navigator.canShare?.(data)){reveal('native','正在開啟裝置分享選單…');await navigator.share(data);if(rev===serial)assistStatus.textContent='已完成系統分享操作。';return}}catch(e){if(rev!==serial)return;reveal('native',e.name==='AbortError'?'已取消系統分享；仍可保存或複製圖片與文案。':'未能開啟裝置分享選單；請使用下方操作。');return}reveal('native',file?'此瀏覽器不支援直接分享圖片。請保存或複製圖片，並複製福音文案後傳送。':'圖片正在準備或未能載入。可先複製文案與連結。')};
  wechat.onclick=()=>{if(!opts.festive){shareImage(true);return}reveal('wechat','先保存圖片（聊天亦可複製圖片），再複製福音文案與連結；在微信聊天或朋友圈選取圖片並貼上文案。網頁不能直接代為發布朋友圈。')};
  copy.onclick=()=>{if(opts.festive){reveal('native','可複製圖片或保存圖片，再將福音文案一同傳送。');imageButton.click()}else copyImage()};
  q('[data-hs-link]').onclick=async()=>{try{await navigator.clipboard.writeText(link);say('連結已複製。')}catch(e){input.hidden=false;input.focus();input.select();say('請複製已選取的連結。')}};
  if(!d.open)d.showModal();if(opts.festive){q('.hs-close').focus({preventScroll:true});d.scrollTop=0}sync();
  (async()=>{try{if(!file&&opts.src){const u=new URL(opts.src,document.baseURI),r=await fetch(u);if(!r.ok)throw Error('image');const blob=await r.blob();file=new File([blob],u.pathname.split('/').pop(),{type:blob.type||'image/webp'})}if(rev!==serial)return;if(file&&!png){if(file.type==='image/png')png=file;else{const bmp=await createImageBitmap(file),c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0);bmp.close();png=await new Promise(resolve=>c.toBlob(resolve,'image/png'))}}sync()}catch(e){sync();say('圖片準備未完成，仍可使用連結分享或保存可用原圖。')}})();
 }
 function native(x,link,fallback){const id=new URL(link).pathname.match(/\/share\/(bm\d+)\/?$/)?.[1],giftLink=id==='bm008'?link.split('#')[0]+'#gift':null;const root=new URL('../../',link);open({title:x.title,link,src:x.src||document.querySelector('.leaf-original')?.src,text:x.title+'｜'+(x.verse||'')+' · 抓住救恩的紅線，分享十字架的榮耀。',giftLink,wallLink:id?new URL('wallpaper/?art='+id,root).href:null,artLink:id?new URL('original/'+id+'/',root).href:null})}
 function panel(){const p=document.createElement('div');p.className='cross-share-panel';p.hidden=true;p.innerHTML='<label>書籤專屬連結<input type="url" readonly aria-label="書籤專屬連結"></label><button type="button" class="cross-share-copy-link">複製連結</button><div class="cross-share-status" role="status" aria-live="polite"></div>';const input=p.querySelector('input'),status=p.querySelector('[role=status]');const gift=document.createElement('a');gift.className='cross-gift-entry';gift.textContent='開啟十架贈葉';gift.hidden=true;p.prepend(gift);p.querySelector('button').addEventListener('click',async()=>{try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(input.value);status.textContent='書籤連結已複製。'}catch(e){input.focus();input.select();status.textContent='請複製已選取的書籤連結。'}});return {node:p,show(link){gift.hidden=!new URL(link).pathname.endsWith('/share/bm008/');gift.href=link+'#gift';input.value=publicURL(link);status.textContent='';p.hidden=false;input.focus()},hide(){p.hidden=true;status.textContent=''}}}
 return {button,publicURL,leafURL,native,panel,open};
})();
