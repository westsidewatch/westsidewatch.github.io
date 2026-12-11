'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'dist');
const notice='<aside class="hs-christmas-notice" data-hs-christmas aria-label="聖誕特惠"><a href="https://holy-spirit-fm.pages.dev/#festive-order">《斒斕》十枚一套 · 聖誕特惠 <strong>CAD $20</strong> · 12 月 25 日截止 <span aria-hidden="true">→</span></a></aside>';
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,e.name);if(e.isDirectory()){if(!['design-book','wallpaper'].includes(e.name))walk(file);continue}if(e.name!=='index.html')continue;let html=fs.readFileSync(file,'utf8');if(html.includes('christmas-promo.css'))continue;const prefix=path.relative(path.dirname(file),root).split(path.sep).join('/');const base=prefix?prefix+'/':'';if(!/<\/head>/i.test(html)||!/<body\b[^>]*>/i.test(html))throw Error('Missing HTML shell: '+file);html=html.replace(/<\/head>/i,'<link rel="stylesheet" href="'+base+'christmas-promo.css"><script defer src="'+base+'christmas-promo.js"></script></head>');if(file!==path.join(root,'index.html'))html=html.replace(/<body\b[^>]*>/i,m=>m+notice);fs.writeFileSync(file,html)}}
walk(root);
