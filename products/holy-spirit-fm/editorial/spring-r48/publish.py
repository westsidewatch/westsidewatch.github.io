"""Publish the exact approved ten front proofs, without rerendering artwork or type."""
import hashlib, json, zlib, sys, shutil, re, html
from pathlib import Path
import numpy as np
from zhuque_idioms import Zhuque
from PIL import Image

source = Path(__file__).resolve().parent
root = Path(sys.argv[1]).resolve()
items = json.loads((source / 'manifest.json').read_text())
assert [x['id'] for x in items] == [f'S{i:02}' for i in range(1,11)]
sha = lambda b: hashlib.sha256(b).hexdigest()
dest = root/'images/spring/r48'
dest.mkdir(parents=True,exist_ok=True)
idiom_font = Zhuque(root)
for a in items:
    i = a['id'].lower()
    original = source/(i+'-original.webp')
    patch = source/(i+'.zlib')
    assert sha(original.read_bytes()) == a['original_sha256'], i
    assert sha(patch.read_bytes()) == a['patch_sha256'], i
    im = Image.open(original).convert('RGB')
    assert im.size == (a['width'],a['height']), i
    arr = np.array(im).reshape(-1,3)
    n = len(arr); offset = (n+7)//8
    data = zlib.decompress(patch.read_bytes())
    mask = np.unpackbits(np.frombuffer(data[:offset],dtype=np.uint8))[:n].astype(bool)
    rgb = np.frombuffer(data[offset:],dtype=np.uint8).reshape(-1,3)
    assert mask.sum() == len(rgb),i
    arr[mask] = rgb
    assert sha(arr.tobytes()) == a['rgb_sha256'], i
    out = dest/(i+'-front.png')
    approved = Image.fromarray(arr.reshape(a['height'],a['width'],3))
    revised, font_proof = idiom_font.replace(int(i[1:]), approved, im)
    revised.save(out)
    assert sha(Image.open(out).convert('RGB').tobytes()) == font_proof['rgb_sha256'], i
    a['idiom_font_verification'] = font_proof
    shutil.copyfile(original,dest/(i+'-original.webp'))
    a['published_sha256'] = sha(out.read_bytes())
(dest/'manifest.json').write_text(json.dumps(items,ensure_ascii=False,indent=2))
# Genuine painted details from the approved unlettered spring originals.
ornaments = dest/'share-ornaments'
ornaments.mkdir(exist_ok=True)
for filename, leaf, bounds in [
    ('left.webp','s01',(0,0,510,690)),
    ('right.webp','s09',(0,0,682,780)),
    ('foot.webp','s05',(65,1190,682,2048)),
]:
    detail = Image.open(source/(leaf+'-original.webp')).convert('RGB').crop(bounds)
    detail.thumbnail((540,540),Image.Resampling.LANCZOS)
    detail.save(ornaments/filename,'WEBP',quality=94)
    assert (ornaments/filename).stat().st_size>1000


names = ['Spring Awakens','Rooted and Flourishing','Life Amid Adversity','A Path of Fragrance','A Legacy in Bloom','Free from Anxiety','A Pleasing Fragrance','Safe Under His Wings','The Prodigal Returns','The Lord Is My Shepherd']
refs = ['Song of Solomon 2:13','Jeremiah 17:8','Isaiah 35:1','Song of Solomon 4:14','Matthew 28:20','Matthew 6:28','2 Corinthians 2:15','Psalm 91:4','Hosea 14:6','Psalm 23:1']
zhrefs = ['雅歌 2:13','耶利米書 17:8','以賽亞書 35:1','雅歌 4:14','馬太福音 28:20','馬太福音 6:28','哥林多後書 2:15','詩篇 91:4','何西阿書 14:6','詩篇 23:1']
base = '/images/spring/r48/'
e = lambda s: html.escape(str(s),quote=True)
for lang in ['zh','en']:
    prefix = 'en/' if lang == 'en' else ''
    figures=[]; cards=[]
    for j,a in enumerate(items):
        i=a['id'].lower(); z=a['title']; en=names[j]; title=en if lang=='en' else z
        front=base+i+'-front.png'; original=base+i+'-original.webp'
        route='/'+prefix+'editorial/spring/'+i+'/'
        img=f'<img loading="lazy" width="682" height="2048" src="{front}" alt="{e(z)} · {e(en)}" style="display:block;width:100%;height:auto;object-fit:contain">'
        # Keep the homepage navigation contract: artwork itself is displayed, the existing full-edition link opens the detail directory.
        figures.append(f'<figure data-spring-id="{i}">{img}<figcaption>{e(title)}</figcaption></figure>')
        cards.append(f'<article class="spring-work" data-spring-id="{i}"><a href="{route}">{img}</a><h3 data-hs-no-translate><span lang="zh-Hant">{e(z)}</span><span lang="en">{e(en)}</span></h3><p class="ref" data-hs-no-translate>{e(zhrefs[j])} · {e(refs[j])}</p><a href="{route}">{"View artwork" if lang=="en" else "欣賞作品"}</a></article>')
        page=root/prefix/'editorial/spring'/i/'index.html'; page.parent.mkdir(parents=True,exist_ok=True)
        other='/'+('' if lang=='en' else 'en/')+'editorial/spring/'+i+'/'
        canonical='https://holy-spirit-fm.pages.dev'+route
        page.write_text(f'''<!doctype html><html lang="{'en' if lang=='en' else 'zh-Hant'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{e(title)} · Holy Spirit FM</title><meta property="og:title" content="{e(title)} · Holy Spirit FM"><meta property="og:image" content="https://holy-spirit-fm.pages.dev{front}"><meta property="og:url" content="{canonical}"><link rel="canonical" href="{canonical}"><link rel="stylesheet" href="/editorial/unit.css"></head><body><header class="unit-mast"><a href="/{prefix}">Holy Spirit FM</a><a href="{other}">{'繁體中文' if lang=='en' else 'English'}</a><a href="/{prefix}editorial/spring/">{'Spring Edition' if lang=='en' else '春日溪畔'}</a></header><main data-editorial-template="r03"><section class="collection spring"><div class="inside"><header class="intro"><h2 data-hs-no-translate><span lang="zh-Hant">{e(z)}</span><span lang="en">{e(en)}</span></h2><p data-hs-no-translate>{e(zhrefs[j])} · {e(refs[j])}</p></header><figure style="max-width:340px;margin:2rem auto">{img}</figure><p><a href="{front}">{'Full-size front' if lang=='en' else '正面原尺寸'}</a> · <a href="{original}">{'Unlettered original art' if lang=='en' else '無字原畫'}</a></p></div></section></main></body></html>''',encoding='utf-8')
    file=root/prefix/'index.html'; s=file.read_text(); start=s.index('id="edition-spring"'); end=s.index('</section>',start); chunk=s[start:end]; chunk,count=re.subn(r'<div class="feature-grid">[\s\S]*?</div>',lambda _: '<div class="feature-grid spring-ten">'+''.join(figures)+'</div>',chunk,count=1); assert count==1
    chunk,count=re.subn(r'<p class="feature-status">[^<]*</p>',lambda _: '<p class="feature-status">'+('Ten works · Approved front edition' if lang=='en' else '十葉 · 正面出版校樣')+'</p>',chunk,count=1); assert count==1
    file.write_text(s[:start]+chunk+s[end:],encoding='utf-8')
    file=root/prefix/'editorial/spring/index.html'; s=file.read_text(); anchor='<h3>逐葉導讀 · Reading the Leaves</h3>'; assert anchor in s
    s=s.replace(anchor,'<h3>十聯作品 · Ten Leaves</h3><div class="spring-ten-grid">'+''.join(cards)+'</div>'+anchor,1)
    s=s.replace('以下為目前已立題的作品導讀，其他作品隨定稿陸續補入。','以下為部分作品的延伸導讀。').replace('Selected studies for works in development; further leaves will be added as they are finalized.','Further readings for selected works.')
    s=s.replace('<p class="ref">John 15:5,16</p>','<p class="ref">Matthew 28:20</p>').replace('栽培生命的成語寓意可與結果子的教導對讀。','栽培生命的成語寓意與主耶穌教導門徒的使命相應。').replace('the idiom of nurturing others invites reflection on bearing fruit.','the idiom of nurturing others invites reflection on Christ’s commission to teach his disciples.')
    file.write_text(s,encoding='utf-8')
with (root/'editorial/exhibition.css').open('a') as f:
    f.write('\n#editorial-entry .feature-grid.spring-ten{grid-template-columns:repeat(5,minmax(0,1fr));max-width:880px}@media(max-width:650px){#editorial-entry .feature-grid.spring-ten{grid-template-columns:repeat(2,minmax(0,1fr));max-width:420px}}\n')
with (root/'editorial/unit.css').open('a') as f:
    f.write('\n.spring-ten-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.5rem 1rem;margin:2rem 0}.spring-work{min-width:0;overflow-wrap:anywhere}.spring-work img{width:100%;height:auto;object-fit:contain}.spring-work h3{font-size:1.1rem}.spring-work h3 span{display:block}@media(max-width:680px){.spring-ten-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}}\n')
print('Spring R48: ten approved fronts reconstructed and RGB SHA-256 verified; Chinese/English home, edition and individual routes updated')
