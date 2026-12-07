(()=>{'use strict';const volumes=[{"id":"01","title":"天地有頌","leaves":14,"verse":"詩篇148:13","style":"院體工筆設色","cover":"/images/holy-spirit-fm/cover-01.webp","bookmarks":[]},{"id":"02","title":"晨光初照","leaves":7,"verse":"約翰福音3:16","style":"沒骨淡彩","cover":"/images/holy-spirit-fm/cover-02.webp","bookmarks":[]},{"id":"03","title":"清心仰望","leaves":13,"verse":"詩篇27:8","style":"雙鉤白描","cover":"/images/holy-spirit-fm/cover-03.webp","bookmarks":[]},{"id":"04","title":"恩澤滿庭","leaves":12,"verse":"詩篇65:11","style":"工筆重彩","cover":"/images/holy-spirit-fm/cover-04.webp","bookmarks":[]},{"id":"05","title":"向光而行","leaves":18,"verse":"雅各書1:22","style":"青綠工筆山水","cover":"/images/holy-spirit-fm/cover-05.webp","bookmarks":[]},{"id":"06","title":"松竹有節","leaves":24,"verse":"箴言4:23","style":"墨竹筆法入山水","cover":"/images/holy-spirit-fm/cover-06.webp","bookmarks":[]},{"id":"07","title":"同心成蔭","leaves":17,"verse":"約翰福音13:34","style":"工筆雙鉤填色","cover":"/images/holy-spirit-fm/cover-07.webp","bookmarks":[]},{"id":"08","title":"四時清和","leaves":12,"verse":"傳道書3:11","style":"南宋禪畫水墨、工筆草蟲","cover":"/images/holy-spirit-fm/cover-08.webp","bookmarks":[]},{"id":"09","title":"古道新聲","leaves":6,"verse":"詩篇119:105","style":"南宋院體絹本","cover":null,"bookmarks":[]},{"id":"10","title":"聖靈九果","leaves":9,"verse":"加拉太書5:22–23","style":"工筆兼沒骨設色","cover":null,"bookmarks":[]}],N=10,el=id=>document.getElementById(id),area=el('scroll'),canvas=el('art'),ctx=canvas.getContext('2d'),hits=el('hits'),labels=el('labels'),master=el('master'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let mode='curl',hot=-1,pinned=-1,lastX=null,lastT=0,direction=1,raf=0,previous=0,W=0,H=0,dpr=1,rect=null,touchPreview=-1;const states=Array.from({length:N},()=>({x:0,v:0,hold:0,start:0,dir:1,bend:0,bv:0})),covers=Array(N).fill(null),loaded=Array(N).fill(false);let ready=false;for(let i=0;i<N;i++){const v=volumes[i];if(v.cover){const im=new Image();covers[i]=im;im.onload=()=>{loaded[i]=true;schedule()};im.src=v.cover}const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',v.id+' '+v.title);b.setAttribute('aria-controls','detail');b.setAttribute('aria-expanded','false');b.addEventListener('focus',()=>{if(!area.matches(':hover'))activate(i,performance.now(),1)});b.addEventListener('blur',()=>{if(!area.matches(':hover')){hot=-1;schedule()}});b.addEventListener('click',e=>{if(e.detail&&matchMedia('(hover: none)').matches&&touchPreview!==i){touchPreview=i;activate(i,performance.now(),1);return}touchPreview=-1;select(i)});hits.append(b);const l=document.createElement('span');l.textContent=v.title;labels.append(l)}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));function activate(i,now,dir,hold=150,delay=0){if(i<0||i>=N)return;const s=states[i];if(!delay)hot=i;if(s.x<.015&&s.hold<=now){s.dir=dir;s.start=now+delay}else if(!delay){s.start=now}if(!delay)s.start=now;s.hold=Math.max(s.hold,now+delay+hold);schedule()}
function sample(x,t){if(!rect||!rect.width)return;let u=(x-rect.left)/rect.width*N;if(u<0||u>=N){hot=-1;lastX=null;return}let i=Math.floor(u);if(lastX!==null){let d=u-lastX;if(Math.abs(d)>.001)direction=Math.sign(d);let prev=clamp(Math.floor(lastX),0,N-1);let speed=Math.abs(d)/Math.max(1,t-lastT);let h=clamp(155+speed*190,155,240);if(prev!==i){direction=Math.sign(i-prev);let order=0;for(let j=prev+direction;j!==i;j+=direction)activate(j,t,direction,h,12+18*order++)}}activate(i,t,direction,150);lastX=u;lastT=t}
area.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;rect=area.getBoundingClientRect();lastX=null;sample(e.clientX,performance.now())});area.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;rect=area.getBoundingClientRect();const now=performance.now();const list=e.getCoalescedEvents?.()||[];for(const q of list)sample(q.clientX,now);sample(e.clientX,now)});area.addEventListener('pointerleave',()=>{hot=-1;lastX=null;schedule()});area.addEventListener('pointercancel',()=>{hot=-1;lastX=null;schedule()});
// Exact critically damped spring, no frame-rate-dependent Euler integration.
function step(s,target,omega,dt){const y=s.x-target,b=s.v+omega*y,e=Math.exp(-omega*dt);s.x=target+(y+b*dt)*e;s.v=(s.v-omega*b*dt)*e;if(s.x<0||s.x>1){s.x=clamp(s.x);if((s.x===0&&s.v<0)||(s.x===1&&s.v>0))s.v=0}if(Math.abs(s.x-target)<.0008&&Math.abs(s.v)<.008){s.x=target;s.v=0}}
// A single hinged sheet of the continuous master lifts to reveal its finished cover.
 // All geometry stays within the original slot, so neighboring artwork never shifts.
 function draw(){if(!W||!H||!master.complete||!master.naturalWidth)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const sw=W/N,mw=master.naturalWidth/N,mh=master.naturalHeight;
 for(let i=0;i<N;i++){const s=states[i],p=clamp(s.x);if(p<=.0001||!loaded[i])continue;
 const x=i*sw;ctx.save();ctx.beginPath();ctx.rect(x,0,sw,H);ctx.clip();
 ctx.drawImage(covers[i],x,0,sw,H);
 if(!reduced.matches&&p<.9999){
 const dir=s.dir, hinge=dir>0?x+sw:x, sign=dir>0?-1:1;
 const span=1-p, curl=Math.min(.30,Math.abs(s.bend)+.18*Math.sin(Math.PI*p));
 const project=u=>span*(u-curl*u*u);
 const strips=48;
 // Texture is sampled from the master itself, never a synthetic blank leaf.
 for(let k=0;k<strips;k++){
 const u=k/strips,v=(k+1)/strips;
 const a=hinge+sign*sw*project(u),b=hinge+sign*sw*project(v);
 const sx=(i+(dir>0?1-v:u))*mw;
 const dx=Math.min(a,b),dw=Math.abs(b-a);
 const lift=Math.sin(Math.PI*p)*u*u*H*.021;
 ctx.drawImage(master,sx,0,mw/strips,mh,dx, lift, dw+.45, H-2*lift);
 }
 const edge=hinge+sign*sw*project(1);
 const shadeWidth=Math.min(sw*.16,sw*p*.34);
 if(shadeWidth>.2){
 const far=edge+sign*shadeWidth;
 const shadow=ctx.createLinearGradient(edge,0,far,0);
 shadow.addColorStop(0,'rgba(45,38,28,'+(.17*Math.sin(Math.PI*p))+')');
 shadow.addColorStop(1,'rgba(45,38,28,0)');
 ctx.fillStyle=shadow;ctx.fillRect(Math.min(edge,far),0,shadeWidth,H);
 }
 const rim=Math.min(sw*span*.13,sw*.045);
 if(rim>.15){
 const inside=edge-sign*rim;
 const light=ctx.createLinearGradient(edge,0,inside,0);
 light.addColorStop(0,'rgba(255,251,237,'+(.30*Math.sin(Math.PI*p))+')');
 light.addColorStop(1,'rgba(255,251,237,0)');
 ctx.fillStyle=light;ctx.fillRect(Math.min(edge,inside),0,rim,H);
 }
 }
 ctx.restore();}
 states.forEach((s,i)=>labels.children[i].classList.toggle('active',i===hot||i===pinned))}
 function frame(now){raf=0;const dt=previous?Math.min(.05,(now-previous)/1000):1/60;previous=now;let busy=false;for(let i=0;i<N;i++){const s=states[i],target=loaded[i]&&(i===hot||i===pinned||(now>=s.start&&now<s.hold))?1:0;if(reduced.matches){s.x=loaded[i]&&(i===hot||i===pinned)?1:0;s.v=0;s.hold=0}else step(s,target,target?16:8,dt);const goal=reduced.matches?0:s.dir*Math.sin(Math.PI*s.x)*.14;const y=s.bend-goal,o=16,b=s.bv+o*y,e=Math.exp(-o*dt);s.bend=goal+(y+b*dt)*e;s.bv=(s.bv-o*b*dt)*e;if(Math.abs(s.bend-goal)<.0001&&Math.abs(s.bv)<.001){s.bend=goal;s.bv=0}if(s.x!==target||s.v||s.bv||s.bend!==goal||((i!==hot&&i!==pinned)&&now<s.hold))busy=true}draw();if(busy)raf=requestAnimationFrame(frame);else previous=0}
function schedule(){if(!raf)raf=requestAnimationFrame(frame)}function resize(){rect=area.getBoundingClientRect();W=area.clientWidth;H=area.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);draw()}
function make(tag,txt,cls){const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n}function select(i){pinned=pinned===i?-1:i;hits.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-expanded',String(j===pinned)));const detail=el('detail');detail.replaceChildren();if(pinned<0){const intro=make('div',null,'fm-intro'),en=make('span','Ten Volumes · Healing Leaves');en.lang='en';intro.append(en,make('h2','十冊 · 一卷'),make('p','山水連綿，隨手展卷。'));detail.append(intro);schedule();return}const v=volumes[pinned],article=make('article',null,'fm-volume'+(v.cover?'':' no-art')),fig=make('figure'),copy=make('div');if(v.cover){const im=new Image();im.src=v.cover;im.alt=v.title+' 封面';im.width=400;im.height=1200;fig.append(im)}copy.append(make('p','第 '+v.id+' 冊','fm-volume-id'),make('h2',v.title),make('p',v.verse),make('p',v.style+' · '+v.leaves+' 葉'));if(!v.cover)copy.append(make('p','封面將於正式出版圖版確認後展出。','fm-note'));const exhibition=make('div',null,'fm-bookmarks');for(const b of v.bookmarks){const f=make('figure'),im=new Image();im.src=b.src;im.alt=b.title;im.loading='lazy';f.append(im,make('figcaption',b.title));exhibition.append(f)}if(v.bookmarks.length)copy.append(exhibition);else copy.append(make('p','書籤展覽尚未開放。','fm-note'));article.append(fig,copy);detail.append(article);schedule()}reduced.addEventListener('change',schedule);new ResizeObserver(resize).observe(area);master.addEventListener('load',resize);resize();ready=true;window.__windScroll={states,snapshot:()=>({ready:ready&&master.complete&&!!master.naturalWidth,hot,pinned,x:states.map(s=>s.x),v:states.map(s=>s.v),bend:states.map(s=>s.bend),direction:states.map(s=>s.dir),loaded:[...loaded]}),simulate:(u,t=performance.now())=>{rect=area.getBoundingClientRect();sample(rect.left+u*rect.width,t)},leave:()=>{hot=-1;lastX=null;schedule()}};})();