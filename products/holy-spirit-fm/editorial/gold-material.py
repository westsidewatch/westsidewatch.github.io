"""Use the existing approved four-panel artwork's gold CLOUD surface, not a simulated gradient."""
from pathlib import Path
from PIL import Image, ImageOps
import hashlib, json, sys
import numpy as np

root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
source=root/'images/festive/tosa-r10/gc-r07-four-panel-art.webp'
original=source.read_bytes()
# The lower-right cloud interior was visually inspected in the full panorama.
# Bounds are at native 2896 × 2172, excluding all branch, cloud rim and figures.
box=(2636,1912,2892,2168)
art=Image.open(source).convert('RGB')
assert art.size==(2896,2172), art.size
patch=art.crop(box)
a=np.asarray(patch).astype(np.int16)
r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
gold=(r>135)&(g>80)&(r>g)&(g>b)&((r-b)>45)
assert gold.mean()>.985, ('source crop contains non-gold pixels',float(gold.mean()))
# Only repeat/reflection of source pixels: no recolouring, blur, gradients,
# generative filling or replacement texture. Reflected edges form a repeatable tile.
w,h=patch.size
tile=Image.new('RGB',(2*w,2*h))
tile.paste(patch,(0,0))
tile.paste(ImageOps.mirror(patch),(w,0))
tile.paste(ImageOps.flip(patch),(0,h))
tile.paste(ImageOps.flip(ImageOps.mirror(patch)),(w,h))
dest=root/'editorial/materials';dest.mkdir(parents=True,exist_ok=True)
out=dest/'gold-cloud-foil.webp'
tile.save(out,format='WEBP',lossless=True,method=6)
assert Image.open(out).convert('RGB').tobytes()==tile.tobytes()
assert source.read_bytes()==original
manifest={'source':str(source.relative_to(root)),'source_sha256':hashlib.sha256(original).hexdigest(),'source_size':list(art.size),'crop_box':list(box),'tile_size':list(tile.size),'method':'native gold-cloud pixels, reflected seamless repeat; no recolouring','gold_pixel_fraction':float(gold.mean()),'tile_sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
(dest/'gold-cloud-foil.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
background='background-color:#d6ad55;background-image:url("/editorial/materials/gold-cloud-foil.webp");background-repeat:repeat;background-size:512px 512px;'
# Identical material and native pixel scale in the homepage, editorial index and reading page.
for file,selector in [('exhibition.css','#editorial-entry .feature-gold'),('unit.css','.collection.gold,.topic-grid a.gold')]:
    css=root/'editorial'/file
    with css.open('a',encoding='utf-8') as f:
        f.write('\n/* GC-MATERIAL-R01 — original gold-cloud foil texture */\n'+selector+'{'+background+'color:#352517;}\n')
for relative in ['index.html','en/index.html','editorial/index.html','en/editorial/index.html','editorial/faithfulness/index.html','en/editorial/faithfulness/index.html']:
    p=root/relative
    html=p.read_text().replace('/editorial/exhibition.css?v=R05.1','/editorial/exhibition.css?v=GC-MATERIAL-R01').replace('/editorial/unit.css?v=R04-fonts','/editorial/unit.css?v=GC-MATERIAL-R01')
    p.write_text(html)
print('GC-MATERIAL-R01 original cloud gold-foil texture:',json.dumps(manifest))

# GC-MATERIAL-R02 — distinguish the three exhibition surfaces without altering art.
# Gold retains its exact R01 tile; a flat, translucent presentation veil reduces
# its visual dominance. Red and spring use actual blank areas of published art.
def make_surface(name, relative, bounds, expected_size, contrast=1.0):
    p=root/relative
    original=p.read_bytes()
    im=Image.open(p).convert('RGB')
    assert im.size==expected_size,(name,im.size)
    patch=im.crop(bounds)
    pixels=np.asarray(patch).astype(np.float32)
    if name=='banlan-red-paper':
        assert ((pixels[:,:,0]>pixels[:,:,1]+35)&(pixels[:,:,0]>pixels[:,:,2]+35)).mean()>.98,name
    else:
        assert (pixels.min(axis=2)>170).mean()>.98,name
    if contrast!=1:
        # Presentation-only tonal detail enhancement around the source paper's
        # own mean. No generated grain, no change to the source artwork.
        mean=pixels.mean(axis=(0,1),keepdims=True)
        patch=Image.fromarray(np.clip(mean+(pixels-mean)*contrast,0,255).astype(np.uint8))
    w,h=patch.size
    surface=Image.new('RGB',(w*2,h*2))
    for xy,part in [((0,0),patch),((w,0),ImageOps.mirror(patch)),((0,h),ImageOps.flip(patch)),((w,h),ImageOps.flip(ImageOps.mirror(patch)))]:
        surface.paste(part,xy)
    output=dest/(name+'.webp')
    surface.save(output,format='WEBP',lossless=True,method=6)
    assert p.read_bytes()==original
    (dest/(name+'.json')).write_text(json.dumps({'source':relative,'source_sha256':hashlib.sha256(original).hexdigest(),'crop_box':bounds,'tile_size':surface.size,'presentation_contrast':contrast,'tile_sha256':hashlib.sha256(output.read_bytes()).hexdigest()},indent=2))
make_surface('banlan-red-paper','images/festive/psalm23.webp',(320,4,384,68),(720,2160))
make_surface('spring-paper','images/leaves/bm010.webp',(32,28,128,124),(260,724),contrast=3.0)

# A single solid-colour veil, not a gradient or a replacement texture.
def veil(color,opacity):
    return "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'%3E%3Crect width='1' height='1' fill='%23"+color+"' fill-opacity='"+str(opacity)+"'/%3E%3C/svg%3E\")"
def surface_css(name,color,ink,scale,opacity=0):
    asset='url("/editorial/materials/'+name+'.webp")'
    if opacity:
        return 'background-color:#'+color+';background-image:'+veil(color,opacity)+','+asset+';background-size:100% 100%,'+str(scale)+'px '+str(scale)+'px;background-repeat:no-repeat,repeat;color:#'+ink+';'
    return 'background-color:#'+color+';background-image:'+asset+';background-size:'+str(scale)+'px '+str(scale)+'px;background-repeat:repeat;color:#'+ink+';'
themes={
    'gold':surface_css('gold-cloud-foil','dfcca0','47361d',320,.70),
    'red':surface_css('banlan-red-paper','903d32','fff1d7',180,.40),
    'spring':surface_css('spring-paper','f2efe4','394832',240),
}
for file,selectors in [('exhibition.css',lambda t:'#editorial-entry .feature-'+t),('unit.css',lambda t:'.collection.'+t+',.topic-grid a.'+t)]:
    with (root/'editorial'/file).open('a',encoding='utf-8') as f:
        f.write('\n/* GC-MATERIAL-R02 — foil, red paper, spring paper */\n')
        for theme,declaration in themes.items():
            f.write(selectors(theme)+'{'+declaration+'}\n')
# Invalidate the style URL consistently for all Chinese and English pages.
for p in [root/'index.html',root/'en/index.html',*list((root/'editorial').rglob('index.html')),*list((root/'en/editorial').rglob('index.html'))]:
    html=p.read_text()
    html=html.replace('/editorial/exhibition.css?v=GC-MATERIAL-R01','/editorial/exhibition.css?v=GC-MATERIAL-R02').replace('/editorial/unit.css?v=GC-MATERIAL-R01','/editorial/unit.css?v=GC-MATERIAL-R02').replace('/editorial/unit.css?v=R04-fonts','/editorial/unit.css?v=GC-MATERIAL-R02')
    p.write_text(html)
print('GC-MATERIAL-R02: three distinct original-art surfaces; gold presentation veil only')
