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
