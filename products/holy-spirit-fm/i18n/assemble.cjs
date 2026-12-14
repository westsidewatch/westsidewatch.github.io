'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||'dist'),dir=path.join(root,'i18n');
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'-en.json'),'utf8'));
const home=read('home'),design=read('design-book'),volumes=read('volumes'),ui=read('ui'),items=read('festive').items;
const raw=fs.readFileSync(path.join(root,'festive-data.js'),'utf8');
const sandbox={window:{}};vm.runInNewContext(raw,sandbox,{timeout:1000});const f=sandbox.window.HSFestive;
const dict={...volumes,...design,...home,...ui};
for(const x of f.items){const e=items[x.id];if(!e)throw Error('Missing English reading '+x.id);
 for(const k of ['title','subject','verse','message','description','conclusion']){if(!e[k])throw Error('Missing English field '+x.id+' '+k);dict[x[k]]=e[k];}
 dict[x.title+' · '+x.subject]=e.title+' · '+e.subject;
 dict[x.message+' '+x.conclusion]=e.message+' '+e.conclusion;
 const zh=x.conclusion.replace(/^不可少的只有一件，/,'');dict[zh]=e.conclusion.replace(/^Only one thing is needed: /,'');
}
dict['不可少的只有一件，']='Only one thing is needed:';
dict[f.scriptureRef]='Luke 10:38–42 (English rendering of the Chinese Union Version)';
const translate=require(path.join(dir,'translator.cjs'))(dict);
const mapParas=s=>s.split(/\n\s*\n/).map(p=>p.split('\n').map(x=>translate(x)).join('\n')).join('\n\n');
const body=mapParas(f.body),notes=mapParas(f.notes),scripture=f.scripture.map(x=>translate(x)),scriptureRef=translate(f.scriptureRef);
if([body,notes,...scripture,scriptureRef].some(x=>/[\u3400-\u9fff]/.test(x)))throw Error('Untranslated shared Gospel body or notes');
const bundle={dictionary:dict,items,body,notes,scripture,scriptureRef};
const code='window.__HS_EN='+JSON.stringify(bundle)+';\n'+fs.readFileSync(path.join(dir,'translator.cjs'),'utf8')+'\n'+fs.readFileSync(path.join(dir,'runtime.js'),'utf8');
fs.writeFileSync(path.join(dir,'bilingual.js'),code);
const pages=[];function walk(folder){for(const e of fs.readdirSync(folder,{withFileTypes:true})){const p=path.join(folder,e.name);if(e.isDirectory()){if(!['en','images','i18n'].includes(e.name))walk(p);}else if(e.name==='index.html'||e.name==='share-card.html')pages.push(p)}}walk(root);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function baseURL(file){let rel=path.relative(root,path.dirname(file)).split(path.sep).join('/');return '/'+(rel?rel+'/':'')}
for(const file of pages){
 let html=fs.readFileSync(file,'utf8'),base=baseURL(file);
 if(html.includes('i18n/bilingual.js'))throw Error('Repeated bilingual assembly');
 const cssVersion=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dir,'bilingual.css'))).digest('hex').slice(0,12);
 const add='<link rel="stylesheet" href="/i18n/bilingual.css?v='+cssVersion+'"><script src="/i18n/bilingual.js"></script>';
 html=html.replace(/<\/head>/i,add+'</head>');fs.writeFileSync(file,html);
 let en=html.replace(/<html\b([^>]*?)lang="[^"]+"([^>]*?)>/i,'<html$1lang="en"$2>').replace(/<head\b[^>]*>/i,m=>m+'<base href="'+base+'">');
 // The original artwork and inline vector paths are immutable; text is translated independently.
 en=en.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>|>([^<>]*[\u3400-\u9fff][^<>]*)</gi,(all,tag,txt)=>tag||translate(txt)===txt?all:'>'+esc(translate(txt))+'<');
 en=en.replace(/(<meta\b[^>]*(?:name="description"|property="og:(?:title|description)")\s+content=")([^"]*)(")/gi,(all,a,b,c)=>a+esc(translate(b))+c);
 en=en.replace(/(<meta\b[^>]*property="og:image"\s+content="[^"]*\/share-bp-[12]-\d{2})\.png(")/gi,'$1-en.png$2');
 if(base==='/design-book/'&&path.basename(file)==='index.html'){
   const title=/<h1 id="cover-title">[^<]*<\/h1>/;
   if(!title.test(en))throw Error('English design book cover title missing');
   en=en.replace(title,'<h1 id="cover-title" aria-label="Wind through Nine Windows"><span class="en-cover-word">Wind</span> <span class="en-cover-word">through</span> <span class="en-cover-word">Nine</span> <span class="en-cover-word">Windows</span></h1>');
 }
 const dest=path.join(root,'en',path.relative(root,file));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,en);
}
console.log('Bilingual assembly:',pages.length,'Chinese pages and',pages.length,'English pages; '+Object.keys(items).length+' individual readings');
