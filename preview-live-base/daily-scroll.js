(()=>{
  const root=document.querySelector('.daily-scroll');if(!root)return;
  const localDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const requested=new URL(location.href).searchParams.get('scripture');
  const day=/^\d{4}-\d{2}-\d{2}$/.test(requested||'')?requested:localDay;
  const zh=root.querySelector('.daily-scroll-zh'),en=root.querySelector('.daily-scroll-en'),share=root.querySelector('.daily-scroll-share'),stamp=root.querySelector('.daily-scroll-mark time');
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const applyLayout=meta=>{
    const zhAnchor=clamp(Number(meta?.zhAnchor ?? root.dataset.zhAnchor ?? 58),46,68);
    const enAnchor=clamp(Number(meta?.enAnchor ?? root.dataset.enAnchor ?? 18),5,58);
    root.style.setProperty('--zh-anchor',zhAnchor+'%');
    root.style.setProperty('--en-anchor',enAnchor+'%');
  };
  applyLayout();
  if(stamp)stamp.dateTime=day,stamp.textContent=day;
  const sample={reference:'Psalm 23:1',zh:{text:'耶和華是我的牧者，我必不至缺乏。',translation:'和合本'},en:{text:'The LORD is my shepherd; I shall not want.',translation:'KJV'}};
  let current=sample;
  function render(v,demo){
    current=v;
    for(const [el,lang] of [[zh,'zh'],[en,'en']]){
      el.replaceChildren(document.createTextNode(lang==='zh'?v[lang].text.replace(/\s+/g,''):v[lang].text));
      const cite=document.createElement('cite');
      cite.textContent=(v[lang].resolvedReference||v.reference)+' · '+v[lang].translation+(demo?' · 長卷樣張 / Preview':'');
      el.append(cite);
    }
    root.dataset.preview=demo?'sample':'daily';
    applyLayout(v.layout);
    share.disabled=false;
  }
  render(sample,true);
  fetch('./daily/'+day.slice(0,4)+'.json').then(r=>{if(!r.ok)throw Error('Annual data unavailable');return r.json()}).then(data=>{
    const v=data.days?.[day];if(!v?.zh?.text||!v?.en?.text)throw Error('Date unavailable');
    render(v,false);
  }).catch(()=>{});
  share.onclick=async()=>{
    const url=new URL(location.href);
    if(root.dataset.preview==='daily')url.searchParams.set('scripture',day);
    else url.searchParams.delete('scripture');
    const value=current.zh.text+'\n'+current.en.text+'\n'+current.reference+(root.dataset.preview==='sample'?'\n長卷樣張 / Preview':'');
    try{if(navigator.share)await navigator.share({title:'聖靈FM｜經文宋畫長卷',text:value,url:url.href});else if(navigator.clipboard)await navigator.clipboard.writeText(value+'\n'+url.href);}
    catch(err){if(err.name!=='AbortError')console.warn('Share unavailable',err);}
  };
})();
(()=>{const mast=document.querySelector('.scroll-mast'),gold=document.querySelector('.feature-gold');if(!mast||!gold)return;const io=new IntersectionObserver(es=>{es.forEach(e=>mast.classList.toggle('mast-gold',e.isIntersecting))},{rootMargin:'-90px 0px -55% 0px'});io.observe(gold);})();
(()=>{const mast=document.querySelector('.scroll-mast');if(!mast)return;let raf=0;function sync(){raf=0;const y=mast.offsetHeight+8;const el=document.elementFromPoint(innerWidth/2,y);const sec=el&&el.closest('section, .editorial-feature, .festive-exhibit');if(!sec||sec===mast)return;const cs=getComputedStyle(sec);mast.style.backgroundColor=cs.backgroundColor;mast.style.backgroundImage=cs.backgroundImage;mast.style.backgroundSize=cs.backgroundSize;mast.style.backgroundRepeat=cs.backgroundRepeat;mast.style.color=cs.color;}function schedule(){if(!raf)raf=requestAnimationFrame(sync)}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();})();
(()=>{const scene=document.querySelector('.daily-scroll-scene');if(!scene)return;const base='https://c6730e71.holy-spirit-fm.pages.dev/';const assets=[...Array(10)].map((_,i)=>`images/spring/r48/s${String(i+1).padStart(2,'0')}-front.png`).concat(['bm008','bm010','bm024','bm025','bm033','bm020','bm034','bm027','bm035','bm031','bm001','bm003','bm018','bm023'].map(x=>`images/leaves/${x}.webp`)).concat([...Array(6)].map((_,i)=>`images/festive/imprint-r02/bp-1-${String(i+1).padStart(2,'0')}-front.png`)).concat([...Array(10)].map((_,i)=>`images/cover-${String(i+1).padStart(2,'0')}.${i===9?'png':'webp'}`));const day=Math.floor(Date.now()/86400000);const img=document.createElement('img');img.src=base+assets[day%assets.length];img.alt='';scene.replaceChildren(img);})();
(()=>{const share=document.querySelector('.daily-scroll-share');if(!share)return;share.innerHTML='<svg viewBox="24 0 20 20" width="34" height="34" aria-hidden="true"><path d="M34 3 Q35 5 37 6 Q39 7 39 9 L40 10 L39 11 Q39 13 37 14 Q35 15 34 17 Q33 15 31 14 Q29 13 29 11 L28 10 L29 9 Q29 7 31 6 Q33 5 34 3Z" fill="none" stroke="#903d32" stroke-width=".8"/><path d="M34 6v8M31 9h6" stroke="#903d32" stroke-width=".9" stroke-linecap="square"/></svg>';share.setAttribute('aria-label','分享今日經文');})();
