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
  const loc=page.locator(selector+' .gc-r07-art-title');assert.equal(await loc.count(),1);assert.equal(await loc.textContent(),'不可少的只有一件');await loc.evaluate(async e=>{const faces=await document.fonts.load('400 24px "Zhuque Fangsong"',e.textContent);if(!faces.length||faces.some(f=>f.status!=='loaded'))throw Error('Zhuque title font unavailable');});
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
        assert.equal(await page.locator('#festive .festive-leaf').count(),20);
        const exhibitionOrder=["bp-1-01","bp-1-08","bp-1-02","bp-1-03","bp-1-09","bp-1-07","bp-1-06","bp-1-04","bp-1-05","bp-1-10"];
        const firstGrid=page.locator('#festive .festive-volume .festive-grid').first();
        assert.deepEqual(await firstGrid.locator(':scope > article').evaluateAll(a=>a.map(e=>e.id)),exhibitionOrder);
        assert.deepEqual(await page.evaluate(()=>window.HSFestive.items.filter(x=>x.v===1).map(x=>x.id)),exhibitionOrder);
        if(width>650){
          const placement=await firstGrid.locator(':scope > article').evaluateAll(a=>a.map(e=>({y:e.getBoundingClientRect().top,x:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right})));
          assert(placement.slice(0,5).every(x=>Math.abs(x.y-placement[0].y)<1));
          assert(placement.slice(5).every(x=>Math.abs(x.y-placement[5].y)<1));
          assert(placement[5].y>placement[0].y);
          const gap=placement[1].x-placement[0].right;
          for(let i=6;i<9;i++)assert(Math.abs(placement[i+1].x-placement[i].right-gap)<1);
        }
        await firstGrid.screenshot({path:'festive-volume-one-order-'+width+'.png',timeout:15000});
        await page.locator('#hs-order-quantity').fill('20');
        assert.equal(await page.locator('#hs-order-total').innerText(),'200 枚 · 已選 20 套');
        await page.locator('#hs-order-quantity').fill('5');
        assert.equal(await page.locator('#hs-order-total').innerText(),'50 枚 · 已選 5 套');
        await page.locator('#hs-order-quantity').fill('1');
        assert.equal(await page.locator('#hs-order-total').innerText(),'10 枚 · 已選 1 套');
          assert(!/CAD\s*\$|\$\s*\d/.test(await page.locator('#festive-order').innerText()),'Order section must not display prices');
          assert(!/CAD\s*\$|\$\s*\d|書籤金額/.test(await page.locator('#hs-order-message').inputValue()),'Inquiry must not include prices');
        assert((await page.locator('#hs-order-message').inputValue()).includes('https://holy-spirit-fm.pages.dev/#festive-order'));
        assert.equal(await page.locator('.hs-christmas-hero img').count(),1);
        assert((await page.locator('.hs-christmas-hero img').getAttribute('src')).includes('bp-1-01-front'));
        assert((await page.locator('.hs-christmas-hero').innerText()).includes('12 月 19 日截止'));
        assert.equal(await page.locator('#festive-order time').getAttribute('datetime'),'2026-12-19T23:59:00-05:00');
        assert((await page.locator('#festive-order').innerText()).includes('本次首發作品為《以馬內利》'));
        assert(!(await page.locator('.hs-christmas-hero,.hs-christmas-teaser').allTextContents()).some(s=>/CAD\s*\$|\$\s*\d/.test(s)),'Public Christmas banners must not display prices');
        assert.equal(await page.locator('.hs-christmas-cta .hs-promo-seed').count(),1);
        assert(!(await page.locator('.hs-christmas-cta,.hs-christmas-teaser a').allTextContents()).some(t=>/[←↑→↓↖↗↘↙↩↪➜➝➞➔➤❯›»⌄⌃]/u.test(t)));
        assert(await page.locator('.hs-christmas-hero').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await page.locator('.hs-christmas-hero').screenshot({path:'festive-christmas-banner-'+width+'.png',timeout:15000});
        await page.locator('#festive-order').screenshot({path:'festive-christmas-order-'+width+'.png',timeout:15000});
        assert.equal(await page.locator('.scroll-index .index-leaf').nth(1).getAttribute('href'),'#festive');
        assert(await page.evaluate(()=>document.querySelector('#festive').compareDocumentPosition(document.querySelector('#volumes')) & Node.DOCUMENT_POSITION_FOLLOWING));
        assert.equal(await page.locator('#festive').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(144, 61, 50)');
        assert.equal(await page.locator('.festive-recommendation .festive-corner-art span').count(),4);
        assert((await page.locator('.festive-recommendation .festive-corner-art span').first().evaluate(el=>getComputedStyle(el).backgroundImage)).includes('five-flower-corners.webp'));
        assert.equal(await page.locator('#festive .festive-scripture blockquote p').count(),5);
        assert((await page.locator('#festive .festive-scripture').innerText()).includes('是不能奪去的'));
        assert.equal(await page.locator('#festive .festive-pearl-rule').count(),4);
        assert.equal(await page.locator('#volumes > .festive-boundary-rule').count(),1);
        assert.equal(await page.locator('#volumes > .exhibit-thread').count(),1);
        assert(await page.evaluate(()=>{
          const a=document.querySelector('#festive'),b=document.querySelector('#volumes'),r=b.querySelector('.festive-boundary-rule'),svg=r.querySelector('svg');
          const seam=b.getBoundingClientRect().top,box=svg.getBoundingClientRect();
          return a.lastElementChild.matches('.festive-colophon')&&Math.abs(a.getBoundingClientRect().bottom-seam)<2&&Math.abs((box.top+box.bottom)/2-seam)<2&&box.top<seam&&box.bottom>seam&&r.querySelector('circle').getAttribute('fill')==='url(#pearl-festive-boundary)';
        }));
        await page.locator('#festive .festive-colophon').scrollIntoViewIfNeeded();
        await page.evaluate(()=>{const b=document.querySelector('#volumes').getBoundingClientRect();scrollBy(0,b.top-innerHeight/2)});
        await page.screenshot({path:'festive-boundary-'+width+'.png',timeout:15000});
        assert((await page.locator('#festive .festive-essay').innerText()).includes('馬大！馬大！'));
        assert.equal(await page.locator('#festive img').count(),10);assert.equal(await page.locator('#festive img[src$="-front.jpg"],#festive img[src$="-front.png"],#festive img[src$="-front.webp"]').count(),10);assert(!(await page.locator('#festive .festive-essay').innerText()).includes('—— 路加福音 10:38–42'));
        assert.equal(await page.locator('#festive .festive-type').count(),10);
        for (const img of await page.locator('#festive img').all()) await decodeImage(img);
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
        await page.locator('#festive .cross-share-button').first().click();
        assert(await page.locator('.festive-share-reading').isVisible());
        assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes('道成肉身'));
        assert(await page.locator('.festive-share-reading').evaluate(e=>e.querySelector('.festive-work-description').compareDocumentPosition(e.querySelector('.festive-scripture')) & Node.DOCUMENT_POSITION_FOLLOWING));
        assert(await page.evaluate(()=>{const items=window.HSFestive.items;return items.length===20&&new Set(items.map(x=>x.description)).size===20&&new Set(items.map(x=>x.message)).size===20&&new Set(items.map(x=>x.id)).size===20&&items.every(x=>x.title&&x.subject&&x.message)&&new Set(items.map(x=>x.conclusion)).size===20&&items.every(x=>x.verse&&x.description&&/^不可少的只有一件，是.+耶穌基督。$/.test(x.conclusion)&&!/王蒙|章法|裁鈿|碎鈿|細鈿|平脫|描金|立骨|分染/.test(x.description))}));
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
        await page.locator('.festive-recommendation').screenshot({path:'festive-recommendation-'+width+'.png',timeout:20000});
        await page.locator('#festive').screenshot({path:'festive-'+width+'.png',timeout:20000});
        for (const id of ['bp-1-01','bp-1-02','bp-1-03','bp-1-08','bp-1-09','bp-1-07','bp-1-06','bp-1-04','bp-1-05','bp-1-10']) {
          console.log('festive detail', width, id);
          await page.goto('http://127.0.0.1:4173/festive/'+id+'/', {waitUntil:'domcontentloaded'});
          assert.equal(await page.locator('.hs-christmas-notice a').getAttribute('href'),'https://holy-spirit-fm.pages.dev/#festive-order');
          assert(!/CAD\s*\$|\$\s*\d/.test(await page.locator('.hs-christmas-notice').innerText()),'Detail-page banner must not display prices');
          if(require('node:fs').existsSync('dist/images/festive/imprint-r02/manifest.json'))assert((await page.locator('.festive-bookmark-front').getAttribute('src')).includes('imprint-r02/'));await decodeImage(page.locator('.festive-bookmark-front'));await decodeImage(page.locator('.festive-bookmark-back'));assert.equal(await page.locator('.festive-original').count(),0);assert(!(await page.locator('.festive-essay').innerText()).includes('—— 路加福音 10:38–42'));
          assert.equal(await page.locator('.festive-share-hero .festive-corner-art span').count(),4);
          assert((await page.locator('.festive-share-hero .festive-corner-art span').first().evaluate(el=>getComputedStyle(el).backgroundImage)).includes('five-flower-corners.webp'));
          assert.equal(await page.locator('main .festive-scripture blockquote p').count(),5);
          await page.locator('.festive-share-hero').screenshot({path:'festive-share-'+id+'-'+width+'.png',timeout:15000});
          assert((await page.locator('.festive-essay').innerText()).includes('馬大！馬大！'));
          const expected=({"bp-1-06":"等候","bp-1-04":"捨己","bp-1-05":"恆久忍耐","bp-1-10":"救恩","bp-1-01":"道成肉身","bp-1-02":"五旬節","bp-1-03":"利河伯","bp-1-08":"尼哥底母","bp-1-07":"復活的基督","bp-1-09":"福杯滿溢"})[id];
          const four=["bp-1-06","bp-1-04","bp-1-05","bp-1-10"].includes(id);if(four){await verifyScreenTitle(page,'.festive-full-art');const full=page.locator('.festive-full-art img');assert.equal(await full.count(),1);await decodeImage(full);assert.equal(await full.evaluate(i=>i.naturalWidth),2896);assert.equal(await full.evaluate(i=>i.naturalHeight),2172);assert(await page.evaluate(()=>document.querySelector('.festive-full-art').compareDocumentPosition(document.querySelector('.festive-bookmark-display')) & Node.DOCUMENT_POSITION_FOLLOWING));assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalWidth),724);assert.equal(await page.locator('.festive-bookmark-front').evaluate(i=>i.naturalHeight),2172);}else assert.equal(await page.locator('.festive-full-art').count(),0);
          assert((await page.locator('main .festive-work-poem').innerText()).includes(expected));
          assert((await page.locator('main .festive-work-conclusion').innerText()).endsWith('耶穌基督。'));
          await page.locator('.cross-share-button').click();
          assert((await page.locator('.festive-share-reading .festive-work-poem').innerText()).includes(expected));
          assert(await page.locator('.festive-share-reading').isVisible());
          if(four){await verifyScreenTitle(page,'#hs-platform-share .hs-festive-full-art');const full=page.locator('#hs-platform-share .hs-festive-full-art img');assert.equal(await full.count(),1);await decodeImage(full);assert(await page.evaluate(()=>document.querySelector('.hs-festive-full-art').compareDocumentPosition(document.querySelector('.hs-festive-works')) & Node.DOCUMENT_POSITION_FOLLOWING));assert((await page.locator('[data-platform="whatsapp"]').getAttribute('href')).includes(encodeURIComponent(id)));assert.equal(await page.locator('#hs-platform-share .hs-festive-spread img').count(),2);await page.locator('#hs-platform-share').screenshot({path:'festive-four-panel-'+id+'-'+width+'.png',timeout:15000});}else assert.equal(await page.locator('.hs-festive-full-art').count(),0);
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
