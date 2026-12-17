'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

async function decodeImage(locator) {
  const src = await locator.getAttribute('src');
  console.log('decode start', src);
  await locator.evaluate(async img => {
    img.loading = 'eager';
    let timer;
    try {
      await Promise.race([
        img.decode(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Image decode timeout: ' + img.src)), 8000);
        })
      ]);
      if (!img.naturalWidth) throw new Error('Empty image: ' + img.src);
    } finally { clearTimeout(timer); }
  });
  console.log('decode passed', src);
}

async function verifyScreenTitle(page,selector){
  const loc=page.locator(selector+' .gc-r07-art-title');assert.equal(await loc.count(),1);assert.equal(await loc.textContent(),'慈愛與信實');await loc.evaluate(async e=>{const faces=await document.fonts.load('400 24px "Zhuque Fangsong"',e.textContent);if(!faces.length||faces.some(f=>f.status!=='loaded'))throw Error('Zhuque title font unavailable');});
  const session=await page.context().newCDPSession(page);try{await session.send('DOM.enable');await session.send('CSS.enable');const {root}=await session.send('DOM.getDocument');const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:selector+' .gc-r07-art-title'});const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId});assert(fonts.length&&fonts.every(f=>f.isCustomFont&&/zhuque|朱雀/i.test(f.familyName+' '+f.postScriptName)),JSON.stringify(fonts));}finally{await session.detach()}
  assert(await loc.evaluate(e=>{const a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();return a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom}));
}

(async () => {
  const browser = await chromium.launch();
  try {
    const og=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
    try {
      for(const id of ['bp-1-01','bp-1-02','bp-1-03','bp-1-08','bp-1-09','bp-1-07','bp-1-06','bp-1-04','bp-1-05','bp-1-10']){
        await og.goto('http://127.0.0.1:4173/festive/'+id+'/share-card.html',{waitUntil:'load'});
        await og.evaluate(async()=>{const img=new Image();img.src='/images/festive/five-flower-corners.webp';await img.decode();await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]);});
        await decodeImage(og.locator('.festive-social-composition img'));await og.locator('.festive-social-card').screenshot({path:'dist/images/festive/share-'+id+'.png',timeout:15000});
      }
    } finally {await og.close()}
    for (const width of [1440, 390]) {
      console.log('festive viewport', width);
      const page = await browser.newPage({viewport:{width,height:900}});
      page.setDefaultTimeout(12000);
      await page.clock.setFixedTime(new Date('2026-12-11T21:00:00Z'));
      page.setDefaultNavigationTimeout(15000);
      try {
        await page.goto('http://127.0.0.1:4173/', {waitUntil:'domcontentloaded'});
        // R05: three peer-level exhibitions, never the old twenty-leaf grid.
        const features=page.locator('#editorial-entry > .editorial-feature');
        assert.equal(await features.count(),3);
        assert.deepEqual(await features.evaluateAll(es=>es.map(e=>e.dataset.editorialUnit)),['celebrations','faithfulness','spring']);
        assert.equal(await page.locator('#festive .festive-volume,#festive .festive-leaf,#festive .festive-type').count(),0);
        assert.deepEqual(await page.locator('#edition-celebrations figure').evaluateAll(es=>es.map(e=>e.id)),['bp-1-01','bp-1-08','bp-1-02','bp-1-03','bp-1-09','bp-1-07']);
        assert.deepEqual(await page.locator('#edition-faithfulness figure').evaluateAll(es=>es.map(e=>e.id)),['bp-1-06','bp-1-04','bp-1-05','bp-1-10']);
        assert.equal(await page.locator('#edition-spring figure').count(),10);
        assert.deepEqual(await page.locator('#edition-spring figure').evaluateAll(es=>es.map(e=>e.dataset.springId)),Array.from({length:10},(_,i)=>'s'+String(i+1).padStart(2,'0')));
        assert.equal(await page.locator('#edition-spring .feature-status').innerText(),'十葉 · 正面出版校樣');
        assert(await features.evaluateAll(es=>{const widths=es.map(e=>e.getBoundingClientRect().width),fonts=es.map(e=>getComputedStyle(e.querySelector('.feature-brand')).fontSize);return Math.max(...widths)-Math.min(...widths)<1&&new Set(fonts).size===1}));
        for(const feature of await features.all()){
          for(const im of await feature.locator('img').all())await decodeImage(im);
          assert(await feature.locator('img').evaluateAll(es=>es.every(e=>getComputedStyle(e).objectFit==='contain')));
          await feature.screenshot({path:'editorial-home-'+await feature.getAttribute('id')+'-'+width+'.png'});
        }
        await page.locator('#hs-order-quantity').fill('20');
        assert.equal(await page.locator('#hs-order-total').innerText(),'200 枚 · 已選 20 套');
        await page.locator('#hs-order-quantity').fill('5');
        assert.equal(await page.locator('#hs-order-total').innerText(),'50 枚 · 已選 5 套');
        await page.locator('#hs-order-quantity').fill('1');
        assert.equal(await page.locator('#hs-order-total').innerText(),'10 枚 · 已選 1 套');
          assert(!/CAD\s*\$|\$\s*\d/.test(await page.locator('#festive-order').innerText()),'Order section must not display prices');
          assert(!/CAD\s*\$|\$\s*\d|書籤金額/.test(await page.locator('#hs-order-message').inputValue()),'Inquiry must not include prices');
        assert((await page.locator('#hs-order-message').inputValue()).includes('https://holy-spirit-fm.pages.dev/#festive-order'));
        assert.equal(await page.locator('.hsfm-publication img').count(),1);
        assert((await page.locator('.hsfm-publication img').getAttribute('src')).includes('bp-1-01-front'));
        assert((await page.locator('.hsfm-publication').innerText()).includes('12 月 19 日截止'));
        assert.equal(await page.locator('#festive-order time').getAttribute('datetime'),'2026-12-19T23:59:00-05:00');
        assert((await page.locator('#festive-order').innerText()).includes('本次首發作品為《以馬內利》'));
        assert(!(await page.locator('.hsfm-publication,.hs-christmas-teaser').allTextContents()).some(s=>/CAD\s*\$|\$\s*\d/.test(s)),'Public Christmas banners must not display prices');
        assert.equal(await page.locator('.hsfm-air').count(),1);
        assert.equal(await page.locator('.hsfm-signal').count(),1);
        assert.equal(await page.locator('.hsfm-publication [data-e]').count(),4);
        // B03: verify the 54:46 spread, actual reading fonts and unchanged original VI.
        const geometry=await page.locator('.hsfm-air').evaluate(el=>{const a=el.querySelector('.hsfm-reading-page').getBoundingClientRect(),b=el.querySelector('.hsfm-publication').getBoundingClientRect(),v=el.querySelector('.hsfm-signal').getBoundingClientRect();return {a:[a.width,a.height,a.top,a.right],b:[b.width,b.height,b.top,b.left],v:[v.top,v.bottom]}});
        if(width===1440){assert(Math.abs(geometry.a[0]/(geometry.a[0]+geometry.b[0])-.54)<.005&&Math.abs(geometry.a[1]-geometry.b[1])<1&&Math.abs(geometry.a[2]-geometry.b[2])<1&&Math.abs(geometry.a[3]-geometry.b[3])<1,JSON.stringify(geometry));}
        else {assert(Math.abs(geometry.a[0]-geometry.b[0])<1&&geometry.b[2]>=geometry.a[2]+geometry.a[1]-1,JSON.stringify(geometry));}
        assert(geometry.v[0]>=geometry.a[2]-1&&geometry.v[1]<=geometry.a[2]+geometry.a[1]+1,'Scripture contained in reading page');
        assert.equal(await page.locator('.hsfm-opening h1').count(),1);
        assert.equal(await page.locator('h1').count(),1);
        assert(await page.evaluate(()=>{const a=document.querySelector('.hsfm-opening'),b=document.querySelector('.hsfm-signal'),c=document.querySelector('#festive'),d=document.querySelector('.hero'),e=document.querySelector('#volumes');return [a,b,c,d,e].every(Boolean)&&[a,b,c,d].every((x,i)=>x.compareDocumentPosition([b,c,d,e][i])&Node.DOCUMENT_POSITION_FOLLOWING)}));
        assert(await page.locator('.hsfm-verse').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Scripture must be readable without an internal scrollbar');
        assert.equal(await page.locator('.hsfm-signal h2').innerText(),'卷首聖言');
        assert.equal(await page.locator('.hsfm-mast-wave').getAttribute('src'),'/editorial/vi-wave.svg');
        assert.equal(await page.locator('.hsfm-mast-wordmark').getAttribute('src'),'/editorial/vi-wordmark.svg');
        assert(await page.locator('.hsfm-masthead').evaluate(async el=>{const wave=el.querySelector('.hsfm-mast-wave'),mark=el.querySelector('.hsfm-mast-wordmark');await Promise.all([wave.decode(),mark.decode()]);const a=wave.getBoundingClientRect(),b=mark.getBoundingClientRect();return wave.naturalWidth>0&&mark.naturalWidth>0&&a.right<=b.left+1&&b.width>a.width*2&&a.height>0&&b.height>0;}),'Original upright waveform subordinate to bilingual masthead');
        for(const [selector,family] of [['.hsfm-signal h2','Zhuque Fangsong'],['.hsfm-verse p[lang=zh-Hant]','Zhuque Fangsong'],['.hsfm-verse p[lang=en]','Instrument Serif'],['.hsfm-ed-copy h2','Zhuque Fangsong'],['.hsfm-theme','Zhuque Fangsong'],['.hsfm-theme-en','Raleway']]){
          const loc=page.locator(selector);await loc.evaluate(async(e,f)=>{await document.fonts.load('400 16px "'+f+'"',e.textContent);await document.fonts.ready},family);
          const session=await page.context().newCDPSession(page);
          try{await session.send('DOM.enable');await session.send('CSS.enable');const {root}=await session.send('DOM.getDocument');const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector});const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId});assert(fonts.some(f=>f.isCustomFont&&(family==='Raleway'?/raleway/i:family==='Instrument Serif'?/instrument\s*serif/i:family==='Cinzel'?/cinzel/i:/zhuque|朱雀/i).test(f.familyName+' '+f.postScriptName)),selector+' '+JSON.stringify(fonts));}finally{await session.detach()}
        }
        await page.locator('[data-pause="edition"]').click();
        for(const [i,theme] of ['不可少的只有一件','神奇妙的安排和預備','可安息的水邊','萬有本於他'].entries()){
          await page.locator('[data-e="'+i+'"]').click();
          await page.waitForFunction(({index,theme})=>document.querySelector('[data-e="'+index+'"]').getAttribute('aria-pressed')==='true'&&document.querySelector('.hsfm-theme').textContent===theme&&document.querySelector('.hsfm-work img').complete,{index:i,theme});
          assert.equal(await page.locator('.hsfm-theme').innerText(),theme);
          const proof=await page.locator('.hsfm-work img').evaluate(async im=>{await im.decode();const r=im.getBoundingClientRect(),frame=im.parentElement.getBoundingClientRect(),css=getComputedStyle(im);return {src:im.getAttribute('src'),natural:[im.naturalWidth,im.naturalHeight],render:[r.width,r.height],frame:[frame.width,frame.height],fit:css.objectFit,position:css.objectPosition}});
          console.log('Broadcast bookmark proof',width,i,JSON.stringify(proof));
          assert(proof.natural[0]>0&&proof.natural[1]>0&&proof.frame[0]>0&&Math.abs(proof.frame[1]/proof.frame[0]-3)<0.03&&Math.abs(proof.render[0]-proof.frame[0])<1&&Math.abs(proof.render[1]-proof.frame[1])<1&&proof.fit==='contain',JSON.stringify(proof));
          const first=await page.locator('.hsfm-work img').getAttribute('src');
          await page.locator('[data-w="1"]').click();
          await page.waitForFunction(previous=>{const im=document.querySelector('.hsfm-work img');return im.getAttribute('src')!==previous&&im.complete&&im.naturalWidth>0},first);
          assert.notEqual(await page.locator('.hsfm-work img').getAttribute('src'),first);
          assert.equal(await page.locator('.hsfm-offer').isVisible(),i===0);
        }
        await page.locator('[data-e="0"]').click();
        await page.waitForFunction(()=>document.querySelector('[data-e="0"]').getAttribute('aria-pressed')==='true');
        const ref=await page.locator('.hsfm-verse small').innerText();
        await page.locator('[data-v="1"]').click();
        assert.notEqual(await page.locator('.hsfm-verse small').innerText(),ref);
        assert(await page.locator('.hsfm-air').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        assert(!(await page.locator('.hsfm-offer,.hs-christmas-teaser a').allTextContents()).some(t=>/[←↑→↓↖↗↘↙↩↪➜➝➞➔➤❯›»⌄⌃]/u.test(t)));
        assert(await page.locator('.hsfm-publication').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await page.locator('.hsfm-publication').screenshot({path:'festive-christmas-banner-'+width+'.png',timeout:15000});
        await page.locator('#festive-order').screenshot({path:'festive-christmas-order-'+width+'.png',timeout:15000});
        assert.equal(await page.locator('.scroll-index .index-leaf').nth(1).getAttribute('href'),'#festive');
        assert(await page.evaluate(()=>document.querySelector('#festive').compareDocumentPosition(document.querySelector('#volumes')) & Node.DOCUMENT_POSITION_FOLLOWING));
        assert.equal(await page.locator('#festive > .festive-pearl-exhibit').count(),1);
        assert.equal(await page.locator('#volumes > .festive-boundary-rule').count(),1);
        assert.equal(await page.locator('#volumes > .exhibit-thread').count(),1);
        assert.equal(await page.locator('#festive .festive-prologue,#festive .festive-colophon').count(),0);
        assert.deepEqual(await page.locator('#editorial-entry .editorial-feature .feature-enter').evaluateAll(es=>es.map(a=>new URL(a.href).pathname)),['/editorial/celebrations/','/editorial/faithfulness/','/editorial/spring/']);
        console.log('festive navigation', width);
        await page.locator('#gallery figure').last().waitFor();
        await page.waitForFunction(()=>document.querySelectorAll('#gallery figure').length===14);
        await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]));
        await page.locator('.scroll-index [href="#festive"]').click();
        try {
          await page.waitForFunction(()=>{
            const mast=document.querySelector('.scroll-mast');
            const target=document.querySelector('#festive');
            const y=target.getBoundingClientRect().top;
            return mast.dataset.chapter==='festive' &&
              document.querySelector('.scroll-index [href="#festive"]').getAttribute('aria-current')==='location' &&
              Math.abs(y-(mast.offsetHeight+14))<25;
          });
        } catch(error) {
          console.error('navigation geometry',await page.evaluate(()=>({
            hash:location.hash,chapter:document.querySelector('.scroll-mast').dataset.chapter,
            scrollY,header:document.querySelector('.scroll-mast').offsetHeight,
            festiveTop:document.querySelector('#festive').getBoundingClientRect().top,
            galleryCount:document.querySelectorAll('#gallery figure').length
          })));
          await page.screenshot({path:'festive-navigation-failure-'+width+'.png'}).catch(()=>{});
          throw error;
        }
        console.log('festive sharing', width);
        await page.locator('#edition-celebrations .feature-enter').click();
        await page.waitForURL('**/editorial/celebrations/');
        assert((await page.locator('.essay').allTextContents()).some(t=>t.includes('馬大！馬大！')));
        await page.goto('http://127.0.0.1:4173/festive/bp-1-01/',{waitUntil:'domcontentloaded'});
        await page.locator('.cross-share-button').click();
        assert(await page.locator('.festive-share-reading').isVisible());
        assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes('道成肉身'));
        assert(await page.locator('.festive-share-reading').evaluate(e=>e.querySelector('.festive-work-description').compareDocumentPosition(e.querySelector('.festive-scripture')) & Node.DOCUMENT_POSITION_FOLLOWING));
        assert(await page.evaluate(()=>{const items=window.HSFestive.items;return items.length===20&&new Set(items.map(x=>x.description)).size===20&&new Set(items.map(x=>x.message)).size===20&&new Set(items.map(x=>x.id)).size===20&&items.every(x=>x.title&&x.subject&&x.message)&&new Set(items.map(x=>x.conclusion)).size===20&&items.every(x=>x.verse&&x.description&&(x.editorialUnit==='faithfulness'?(/^願我們.+耶穌基督[。裡]/.test(x.conclusion)): /^不可少的只有一件，是.+耶穌基督。$/.test(x.conclusion))&&!/王蒙|章法|裁鈿|碎鈿|細鈿|平脫|描金|立骨|分染/.test(x.description))}));
        assert.equal(await page.locator('.festive-share-reading .festive-work-description > :last-child').getAttribute('class'),'festive-work-conclusion');
        assert((await page.locator('.festive-share-reading .festive-work-conclusion').innerText()).endsWith('耶穌基督。'));
        const dlg=page.locator('#hs-platform-share');
        assert.equal(await dlg.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(144, 61, 50)');
        assert.equal(await dlg.locator('.hs-card').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(144, 61, 50)');
        assert.equal(await dlg.locator('.hs-floral-icon').count(),10);
        await page.waitForFunction(()=>document.querySelector('#hs-platform-share [data-hs-save]')?.href?.startsWith('blob:'));
        const assist=dlg.locator('.hs-share-assist');
        await page.evaluate(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'canShare',{value:()=>false,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__festiveCopied=t},write:async()=>{throw Error('denied')}},configurable:true})});
        await dlg.locator('[data-hs-native]').click();
        assert(await assist.isVisible());
        assert((await assist.innerText()).includes('不支援直接分享圖片'));
        assert((await assist.locator('a[download]').getAttribute('href')).startsWith('blob:'));
        await dlg.locator('[data-hs-wechat]').click();
        assert((await assist.innerText()).includes('網頁不能直接代為發布朋友圈'));
        await assist.getByRole('button',{name:'複製福音文案與連結'}).click();
        await page.waitForFunction(()=>window.__festiveCopied?.includes('不可少的只有一件')&&window.__festiveCopied?.includes('http'));
        assert((await page.evaluate(()=>window.__festiveCopied)).endsWith('https://holy-spirit-fm.pages.dev/festive/bp-1-01/'));
        await assist.getByRole('button',{name:'複製分享圖片'}).click();
        assert((await assist.innerText()).includes('不允許複製圖片'));
        await page.evaluate(()=>{Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});Object.defineProperty(navigator,'share',{value:async data=>{window.__festiveNative=[data.files[0].size,data.text,data.url]},configurable:true})});
        await dlg.locator('[data-hs-native]').click();
        await page.waitForFunction(()=>window.__festiveNative?.[0]>0&&window.__festiveNative[1].includes('不可少的只有一件'));
        assert((await assist.innerText()).includes('已完成系統分享操作'));
        await page.screenshot({path:'festive-share-assist-'+width+'.png',timeout:15000});
        assert(await dlg.locator('.hs-seed-icon').evaluateAll(icons=>icons.every(svg=>{
          const outer=svg.querySelector('path'),mark=svg.querySelector('path:nth-of-type(3)');
          return mark&&getComputedStyle(outer).transform==='none'&&Math.abs(new DOMMatrix(getComputedStyle(mark).transform).a-.8)<.01;
        })));
        assert.equal(await dlg.locator('.hs-festive-rule').count(),3);
        assert.equal(await dlg.locator('.hs-festive-spread img').count(),2);
        assert(!(await dlg.locator('.festive-share-reading').innerText()).includes('—— 路加福音 10:38–42'));
        for(const im of await dlg.locator('.hs-festive-spread img').all())await decodeImage(im);
        assert(await dlg.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
        await dlg.screenshot({path:'festive-dialog-'+width+'.png',timeout:15000});
        await dlg.evaluate(e=>e.scrollTop=e.querySelector('.hs-festive-actions').offsetTop);
        await dlg.screenshot({path:'festive-dialog-platforms-'+width+'.png',timeout:15000});
        assert.equal(await page.locator('.festive-share-reading .festive-scripture blockquote p').count(),5);
        assert.equal(await page.locator('.festive-share-banner .festive-corner-art span').count(),4);
        assert((await page.locator('.festive-share-reading').innerText()).includes('我們都是主所愛的馬大'));
        assert((await page.locator('.festive-share-reading').innerText()).includes('馬大！馬大！'));
        assert((await page.locator('[data-platform="whatsapp"]').getAttribute('href')).includes(encodeURIComponent('不可少的只有一件')));
        await page.locator('#hs-platform-share [aria-label="關閉分享"]').click();
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        console.log('festive screenshot', width);

        for (const id of ['bp-1-01','bp-1-02','bp-1-03','bp-1-08','bp-1-09','bp-1-07','bp-1-06','bp-1-04','bp-1-05','bp-1-10']) {
          console.log('festive detail', width, id);
          await page.goto('http://127.0.0.1:4173/festive/'+id+'/', {waitUntil:'domcontentloaded'});
          assert.equal(await page.locator('.hs-christmas-notice a').getAttribute('href'),'https://holy-spirit-fm.pages.dev/#festive-order');
          assert(!/CAD\s*\$|\$\s*\d/.test(await page.locator('.hs-christmas-notice').innerText()),'Detail-page banner must not display prices');
          if(require('node:fs').existsSync('dist/images/festive/imprint-r02/manifest.json'))assert((await page.locator('.festive-bookmark-front').getAttribute('src')).includes('imprint-r02/'));await decodeImage(page.locator('.festive-bookmark-front'));await decodeImage(page.locator('.festive-bookmark-back'));assert.equal(await page.locator('.festive-original').count(),0);assert(!(await page.locator('.festive-essay').innerText()).includes('—— 路加福音 10:38–42'));
          assert.equal(await page.locator('.festive-share-hero .festive-corner-art span').count(),4);
          assert((await page.locator('.festive-share-hero .festive-corner-art span').first().evaluate(el=>getComputedStyle(el).backgroundImage)).includes('five-flower-corners.webp'));
          const goldUnit=['bp-1-06','bp-1-04','bp-1-05','bp-1-10'].includes(id);assert.equal(await page.locator('main .festive-scripture blockquote p').count(),goldUnit?1:5);assert((await page.locator('main .festive-scripture figcaption').innerText()).includes(goldUnit?'創世記 24:27':'路加福音 10:38–42'));
          await page.locator('.festive-share-hero').screenshot({path:'festive-share-'+id+'-'+width+'.png',timeout:15000});
          assert((await page.locator('.festive-essay').innerText()).includes(goldUnit?'慈愛與信實':'馬大！馬大！'));
          const expected=({"bp-1-06":"等候","bp-1-04":"捨己","bp-1-05":"恆久忍耐","bp-1-10":"救恩","bp-1-01":"道成肉身","bp-1-02":"五旬節","bp-1-03":"利河伯","bp-1-08":"尼哥底母","bp-1-07":"復活的基督","bp-1-09":"福杯滿溢"})[id];
          const four=["bp-1-06","bp-1-04","bp-1-05","bp-1-10"].includes(id);if(four){await verifyScreenTitle(page,'.festive-full-art');const full=page.locator('.festive-full-art img');assert.equal(await full.count(),1);await decodeImage(full);assert.equal(await full.evaluate(i=>i.naturalWidth),2896);assert.equal(await full.evaluate(i=>i.naturalHeight),2172);assert(await page.evaluate(()=>document.querySelector('.festive-full-art').compareDocumentPosition(document.querySelector('.festive-bookmark-display')) & Node.DOCUMENT_POSITION_FOLLOWING));assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalWidth),724);assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalHeight),2172);}else assert.equal(await page.locator('.festive-full-art').count(),0);
          assert((await page.locator('main .festive-work-poem').innerText()).includes(expected));
          assert((await page.locator('main .festive-work-conclusion').innerText()).includes('耶穌基督'));
          await page.locator('.cross-share-button').click();
          assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes(expected));
          assert(await page.locator('.festive-share-reading').isVisible());
          if(four){assert((await page.locator('.festive-share-reading .festive-scripture figcaption').innerText()).includes('創世記 24:27'));assert.equal(await page.locator('.festive-share-reading .festive-scripture sup').textContent(),'27');assert(!(await page.locator('.festive-share-reading').innerText()).includes('不可少的只有一件'));await verifyScreenTitle(page,'#hs-platform-share .hs-festive-full-art');const full=page.locator('#hs-platform-share .hs-festive-full-art img');assert.equal(await full.count(),1);await decodeImage(full);assert(await page.evaluate(()=>document.querySelector('.hs-festive-full-art').compareDocumentPosition(document.querySelector('.hs-festive-works')) & Node.DOCUMENT_POSITION_FOLLOWING));assert((await page.locator('[data-platform="whatsapp"]').getAttribute('href')).includes(encodeURIComponent(id)));assert.equal(await page.locator('#hs-platform-share .hs-festive-spread img').count(),2);await page.locator('#hs-platform-share').screenshot({path:'festive-four-panel-'+id+'-'+width+'.png',timeout:15000});}else assert.equal(await page.locator('.hs-festive-full-art').count(),0);
          if(id==='bp-1-08'){assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes('尼哥底母'));assert((await page.locator('[data-platform="whatsapp"]').getAttribute('href')).includes(encodeURIComponent('夜訪真光')));assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalWidth),724);assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalHeight),2172);}
          if(id==='bp-1-09'){assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes('好牧人'));assert((await page.locator('[data-platform="whatsapp"]').getAttribute('href')).includes(encodeURIComponent('恩典盈溢')));assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalWidth),720);assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalHeight),2160);}
          if(id==='bp-1-07'){assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes('第三日從死裡復活'));assert((await page.locator('[data-platform="whatsapp"]').getAttribute('href')).includes(encodeURIComponent('復活得勝')));assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalWidth),682);assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalHeight),2048);}
          if(id==='bp-1-03'){assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes('謙讓'));assert((await page.locator('[data-platform="whatsapp"]').getAttribute('href')).includes(encodeURIComponent('利河伯')));}
        }
        console.log('festive viewport passed',width);
      } finally { await page.close(); }
    }
    // Social cards are rendered before the exhibition checks below, using the same live art/CSS.
  } finally { await browser.close(); }
  console.log('Radiance desktop/mobile exhibition and Gospel share checks passed');
})().catch(error=>{console.error(error);process.exit(1)});
