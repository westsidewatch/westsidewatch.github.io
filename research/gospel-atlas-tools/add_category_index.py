"""Attach a browsable three-domain, nine-category index without modifying catalogue entries."""
from pathlib import Path
import sys,json
p=Path(sys.argv[1])
s=p.read_text(encoding="utf-8")
marker="const data="
start=s.index(marker)+len(marker)
data,_=json.JSONDecoder().raw_decode(s[start:])
groups=[
 {"name":"媒材與製作技法","en":"MEDIA & MAKING","categories":[["手繪媒介","水彩・炭筆・素描・水粉"],["版畫與印刷","木刻・銅版・石印・絲網"],["手工與立體","剪紙・羊毛氈・刺繡・雕塑"]]},
 {"name":"藝術史與文化傳統","en":"HISTORY & TRADITION","categories":[["古典繪畫","文藝復興・巴洛克・印象派"],["地域與歷史","工筆・浮世繪・敦煌・細密畫"],["基督教藝術與工藝","聖像・手抄本・彩窗・祭壇"]]},
 {"name":"現代視覺與敘事","en":"MODERN & NARRATIVE","categories":[["現代藝術與編輯","立體主義・波普・觀念插圖"],["動畫與漫畫","清線・網點・圖像小說・定格"],["程序與數位","流場・幾何・分形・矢量"]]}
]
categories=[c[0] for g in groups for c in g["categories"]]
assert len(categories)==len(set(categories))==9
assert len(data["styles"])==318 and {x["category"] for x in data["styles"]}==set(categories)
assert len({x["id"] for x in data["styles"]})==318
css="""<style>
#atlasCategoryIndex{margin:18px 0 20px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:14px 0 16px}
#atlasCategoryIndex .aci-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap}
#atlasCategoryIndex h3{font-size:18px;margin:0;line-height:1.3;color:var(--ink)}
#atlasCategoryIndex .aci-kicker{font-size:10px;letter-spacing:.14em;color:var(--muted);margin-bottom:3px}
#atlasCategoryIndex .aci-groups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
#atlasCategoryIndex .aci-group{min-width:0;padding:10px 0 0;border-top:2px solid var(--green)}
#atlasCategoryIndex .aci-group-title{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:8px}
#atlasCategoryIndex .aci-group-title strong{font-size:13px;line-height:1.4;word-break:keep-all}
#atlasCategoryIndex .aci-group-title span{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
#atlasCategoryIndex .aci-cat{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 7px;align-items:center;text-align:left;width:100%;border:1px solid var(--line);border-radius:3px;background:var(--white);color:var(--ink);padding:9px 10px;margin-bottom:5px;min-height:61px}
#atlasCategoryIndex .aci-cat strong{font-size:14px;font-weight:650;line-height:1.35}
#atlasCategoryIndex .aci-cat .aci-examples{grid-column:1/-1;font-size:11px;line-height:1.5;color:var(--muted);font-weight:400}
#atlasCategoryIndex .aci-cat .aci-number{font-size:18px;font-variant-numeric:tabular-nums;line-height:1.2}
#atlasCategoryIndex .aci-cat[aria-pressed=true]{background:var(--green);border-color:var(--green);color:var(--white)}
#atlasCategoryIndex .aci-cat[aria-pressed=true] .aci-examples{color:var(--white);opacity:.8}
#atlasCategoryIndex button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#atlasCategoryIndex .aci-all{font-size:13px;padding:7px 10px;white-space:nowrap}
#atlasCategoryIndex .aci-all[aria-pressed=true]{background:var(--green);color:var(--white)}
#atlasCategoryIndex .aci-caption{font-size:12px;color:var(--muted);margin:5px 0 0}
@media(max-width:1150px){#atlasCategoryIndex .aci-groups{grid-template-columns:1fr}#atlasCategoryIndex .aci-group{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}#atlasCategoryIndex .aci-group-title{grid-column:1/-1;margin:0 0 3px}#atlasCategoryIndex .aci-cat{margin:0}}
@media(max-width:500px){#atlasCategoryIndex .aci-group{grid-template-columns:1fr}#atlasCategoryIndex .aci-cat{min-height:48px;padding:7px 9px;grid-template-columns:minmax(0,1fr) auto}#atlasCategoryIndex .aci-cat .aci-examples{font-size:11px}}
</style>"""
js="""<script>
(() => {
 const groups=GROUP_DATA;
 const counts=new Map();
 for(const s of data.styles)counts.set(s.category,(counts.get(s.category)||0)+1);
 const panel=document.createElement('section');panel.id='atlasCategoryIndex';panel.setAttribute('aria-label','藝術風格分類索引');
 function el(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x;}
 const head=el('div','aci-head');const heading=el('div');
 heading.append(el('div','aci-kicker','STYLE INDEX'),el('h3','','藝術風格索引'));head.append(heading);
 const buttons=new Map();
 function choose(cat){
   $('search').value='';$('category').value=cat;$('visual').value='';mood='';page=1;render();
 }
 const all=el('button','aci-all','全部 '+data.styles.length+' 種');all.type='button';all.dataset.indexCategory='';all.onclick=()=>choose('');head.append(all);buttons.set('',all);panel.append(head);
 const grid=el('div','aci-groups');
 for(const group of groups){
   const block=el('section','aci-group');
   const title=el('div','aci-group-title');
   const total=group.categories.reduce((n,c)=>n+(counts.get(c[0])||0),0);
   title.append(el('strong','',group.name),el('span','',total+' 種'));block.append(title);
   for(const [cat,examples] of group.categories){
     const b=el('button','aci-cat');b.type='button';b.dataset.indexCategory=cat;
     b.append(el('strong','',cat),el('span','aci-number',String(counts.get(cat)||0)),el('span','aci-examples',examples));
     b.setAttribute('aria-label',cat+'，'+counts.get(cat)+' 種風格');
     b.onclick=()=>choose(cat);buttons.set(cat,b);block.append(b);
   }
   grid.append(block);
 }
 panel.append(grid,el('p','aci-caption','點選分類瀏覽全部對應風格；也可使用下方關鍵詞及視覺篩選。'));
 const toolbar=document.querySelector('.catalog .toolbar');
 if(!toolbar)throw Error('Catalogue toolbar missing');
 toolbar.insertAdjacentElement('beforebegin',panel);
 const oldRender=render;
 function sync(){for(const [cat,b] of buttons)b.setAttribute('aria-pressed',String($('category').value===cat));}
 render=function(){oldRender();sync();};sync();
})();
</script>""".replace("GROUP_DATA",json.dumps(groups,ensure_ascii=False))
assert s.count("</body>")==1 and 'id="atlasCategoryIndex"' not in s
p.write_text(s.replace("</body>",css+js+"</body>"),encoding="utf-8")
print("Category index: 318 entries, 9 categories, 3 domains")
