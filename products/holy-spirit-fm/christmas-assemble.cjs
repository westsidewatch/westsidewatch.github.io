'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'dist');
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,e.name);if(e.isDirectory()){if(!['design-book','wallpaper'].includes(e.name))walk(file);continue}if(e.name!=='index.html')continue;let html=fs.readFileSync(file,'utf8');if(html.includes('christmas-promo.css'))continue;const prefix=path.relative(path.dirname(file),root).split(path.sep).join('/');const base=prefix?prefix+'/':'';if(!/<\/head>/i.test(html)||!/<body\b[^>]*>/i.test(html))throw Error('Missing HTML shell: '+file);html=html.replace(/<\/head>/i,'<link rel="stylesheet" href="'+base+'christmas-promo.css"><script defer src="'+base+'christmas-promo.js"></script></head>');fs.writeFileSync(file,html)}}
walk(root);
