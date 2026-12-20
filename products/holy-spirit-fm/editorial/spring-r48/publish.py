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

# S02 author-supplied calligraphy, 2026-12-16. Direct pixel extraction
# from the supplied photograph, not redrawn or generated. Paper and
# interface/watermark are excluded. The 150x668 mask is supersampled
# relative to its original placement in the production front.
def replace_s02_author_calligraphy(front, original):
    import base64
    data = zlib.decompress(base64.b64decode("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"))
    assert sha(data) == '4ca044f9b218438c1f402ad7a04f3023a767c94cf0edb4bac488990217b46401'
    mask = np.unpackbits(np.frombuffer(data,dtype=np.uint8))[:150*668].reshape(668,150)
    glyph = Image.fromarray(mask*255)
    before = np.asarray(front).copy()
    bare = np.asarray(original)
    # Verified against the existing R45 pixel patch; adjacent English
    # lettering starts at x339, and idiom columns start at y1655.
    l,t,r,b = 220,1230,335,1630
    old = np.any(before[t:b,l:r] != bare[t:b,l:r],axis=2)
    yy,xx = np.where(old)
    assert len(xx) > 1500 and xx.min()>0 and xx.max()<r-l-1 and yy.min()>0 and yy.max()<b-t-1
    oldbox = (l+int(xx.min()),t+int(yy.min()),l+int(xx.max())+1,t+int(yy.max())+1)
    x0,y0,x1,y1 = oldbox
    assert 55 < x1-x0 < 115 and 300 < y1-y0 < 400, oldbox
    restored = before.copy()
    restored[t:b,l:r][old] = bare[t:b,l:r][old]
    scale = min((x1-x0)/glyph.width,(y1-y0)/glyph.height)
    nw,nh = round(glyph.width*scale),round(glyph.height*scale)
    glyph = glyph.resize((nw,nh),Image.Resampling.LANCZOS)
    x,y = x0+(x1-x0-nw)//2,y0+(y1-y0-nh)//2
    out = Image.fromarray(restored)
    out.paste((0,0,0),(x,y,x+nw,y+nh),glyph)
    changed = np.any(np.asarray(out)!=before,axis=2)
    allowed = np.zeros(changed.shape,dtype=bool)
    allowed[t:b,l:r] = True
    assert changed.sum()>1500 and not np.any(changed & ~allowed)
    return out, {'source_photo_sha256':'0ad3a7bb1491fc6a48e134fc2dd6f39e19fa9c24af4e3d7085598f058a9fed8c',
                 'mask_sha256':sha(data),'method':'direct photo ink extraction, original art restoration, no generation',
                 'old_title_box':list(oldbox),'new_title_box':[x,y,x+nw,y+nh],
                 'unchanged_outside_title':True,'changed_pixels':int(changed.sum()),
                 'rgb_sha256':sha(out.tobytes())}

display_hashes = {
    "s01": "b535e48909410f7800c4dafc86f3583259dff3a968107f2e45d2e4e8ecf9eb29",
    "s02": "27129241648226461e8a8505fb48fedb7eab814248d306da212f75ef76f90ab2",
    "s03": "3da88bb526e3c733ec1a94827c7e3ce236c23c3292cfe3614a51f0d13b9e3443",
    "s04": "037e7ceeae62d6aec10b2d9c567741c30c869266c9cbb3d468bbaed7a0648b2b",
    "s05": "23fc0ae9691111f7f69655957e192c3fae2ef3048f9b9f3c6e77ab0989973c84",
    "s06": "1e126ea1cff598752681201dc5225fbbb182c5397805166290fc3ac99b6452c8",
    "s07": "980f4fee6f265caed859328f4f919999f280cc9117879df303ef60064260aeb1",
    "s08": "982154fc7ebdd59d59213cc9d20303fdaea7fa4f82a18c7ef86db3d7f938d782",
    "s09": "677d020d4274b686d58091def25b5636d9cdcbae1f4cb2bda8f3203a8340247c",
    "s10": "df0f5b63a98f0dec8c00d15441d3405c2237b1b0de4f48ab073998fbe96b68f1"
}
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
    assert sha(revised.tobytes()) == font_proof['rgb_sha256'], i
    a['idiom_font_verification'] = font_proof
    if i == 's02':
        revised, title_proof = replace_s02_author_calligraphy(revised, im)
        a['author_calligraphy_verification'] = title_proof
    # R2 approved fronts, trim only. Keep existing artwork and public routes.
    display = source/'r2'/(i+'.webp')
    assert sha(display.read_bytes()) == display_hashes[i], i
    with Image.open(display) as proof:
        assert proof.format == 'WEBP' and proof.size == (360,1080), i
        revised = proof.convert('RGB')
    a = {'id':a['id'], 'title':a['title'], 'revision':'Spring-R2',
         'width':360, 'height':1080, 'display_sha256':display_hashes[i]}
    items[int(i[1:])-1] = a
    print('Spring R2 display verified:', i, display_hashes[i])
    revised.save(out)
    assert sha(Image.open(out).convert('RGB').tobytes()) == sha(revised.tobytes()), i
    shutil.copyfile(original,dest/(i+'-original.webp'))
    a['published_sha256'] = sha(out.read_bytes())
(dest/'manifest.json').write_text(json.dumps(items,ensure_ascii=False,indent=2))
# Genuine painted details from the approved unlettered spring originals.
ornaments = dest/'share-ornaments'
ornaments.mkdir(exist_ok=True)
ornament_source = source/'share-ornaments'
ornament_manifest = json.loads((ornament_source/'manifest.json').read_text())
assert [r['file'] for r in ornament_manifest] == ['left.webp','right.webp','foot.webp']
for r in ornament_manifest:
    f=ornament_source/r['file']
    assert sha((source/r['source']).read_bytes()) == r['source_sha256'], r['source']
    assert sha(f.read_bytes()) == r['sha256'],r['file']
    with Image.open(f) as im:
        assert im.mode == 'RGBA' and im.size==(r['width'],r['height']) and max(im.size)<=420
        alpha=im.getchannel('A')
        assert alpha.getextrema()==(0,255) and alpha.histogram()[0]>.12*im.width*im.height
    shutil.copyfile(f,ornaments/r['file'])
    assert sha((ornaments/r['file']).read_bytes())==r['sha256']
print('Transparent painted share ornaments: original source hashes and alpha verified')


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
        img=f'<img loading="lazy" width="360" height="1080" src="{front}" alt="{e(z)} · {e(en)}" style="display:block;width:100%;height:auto;object-fit:contain">'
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
