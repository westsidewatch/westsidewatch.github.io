"""GC-MATERIAL-R04: remove false material backgrounds.
Keep original, unprocessed material samples for review; do not stretch,
repeat, synthesize or publish them as the exhibition background.
"""
from pathlib import Path
from PIL import Image
import hashlib,json,sys,re
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
dest=root/'editorial/materials'
dest.mkdir(parents=True,exist_ok=True)

def archive_sample(name,relative,box):
    source=root/relative
    original=source.read_bytes()
    patch=Image.open(source).convert('RGB').crop(box)
    output=dest/(name+'.webp')
    patch.save(output,format='WEBP',lossless=True,method=6)
    assert Image.open(output).convert('RGB').tobytes()==patch.tobytes()
    assert source.read_bytes()==original
    (dest/(name+'.json')).write_text(json.dumps({'source':relative,'source_sha256':hashlib.sha256(original).hexdigest(),'crop_box':list(box),'sample_size':list(patch.size),'method':'original pixels only; archived reference, not applied as background','sample_sha256':hashlib.sha256(output.read_bytes()).hexdigest()},ensure_ascii=False,indent=2))

archive_sample('gold-cloud-foil','images/festive/tosa-r10/gc-r07-four-panel-art.webp',(2636,1912,2892,2168))
archive_sample('banlan-red-paper','images/festive/psalm23.webp',(320,4,384,68))
archive_sample('spring-paper','images/leaves/bm010.webp',(32,28,128,124))

# A quiet, honest temporary mounting surface is preferable to false texture.
# No gradient, simulated grain, background photograph or repeated patch.
themes={'gold':('e5d6b5','47361d'),'red':('903d32','fff1d7'),'spring':('f2efe4','394832')}
for file,selectors in [('exhibition.css',lambda t:'#editorial-entry .feature-'+t),('unit.css',lambda t:'.collection.'+t+',.topic-grid a.'+t)]:
    with (root/'editorial'/file).open('a',encoding='utf-8') as f:
        f.write('\n/* GC-MATERIAL-R04 — quiet mounting colors; authentic material pending suitable full-field source */\n')
        for theme,(color,ink) in themes.items():
            f.write(selectors(theme)+'{background:#'+color+';background-image:none;background-repeat:no-repeat;color:#'+ink+';}\n')
# R05: inherit the established Lingxi plain silk surface verbatim.
# This is the existing digital web texture, not a photograph or a new simulated material.
style=(root/'style.css').read_text(encoding='utf-8')
silk=re.search(r'--texture-plain-silk:(url\("[^"]+"\));',style)
assert silk, 'Canonical Lingxi plain silk texture missing'
for file,selector in [('exhibition.css','#editorial-entry .feature-spring'),('unit.css','.collection.spring,.topic-grid a.spring')]:
    with (root/'editorial'/file).open('a',encoding='utf-8') as f:
        f.write('\n/* GC-MATERIAL-R05 — exact inherited Lingxi plain silk */\n')
        f.write(selector+'{background-color:#f2efe4;background-image:'+silk.group(1)+';background-size:640px 640px;background-repeat:repeat;color:#394832;}\n')
# R06 approved by author: exact RGB material fields; no recompression.
# Short exhibits use the approved proof sizing; long collections use a viewport
# field so material is neither tiled nor stretched to the length of the page.
for name,sha in [('gold-r06','2efdb3c27b1aae8c98aa9f51259ba4dec04bf6547d52b469d9f55380990ab161'),('lacquer-r06','7844d42cac9dff0f481899266a6a75db4c4d4d5ea6d63a359f505c26676bc0bb')]:
    asset=dest/(name+'.webp')
    assert hashlib.sha256(asset.read_bytes()).hexdigest()==sha, name
    with Image.open(asset) as im:
        assert im.size==(1920,1280)
        im.verify()
for file,selectors in [('exhibition.css',lambda t:'#editorial-entry .feature-'+t),('unit.css',lambda t:'.collection.'+t+',.topic-grid a.'+t)]:
    with (root/'editorial'/file).open('a',encoding='utf-8') as f:
        f.write('\n/* GC-MATERIAL-R06.1 — approved exact source fields; proportional full-area coverage */\n')
        for theme,name,color in [('gold','gold-r06','d2ad65'),('red','lacquer-r06','903d32')]:
            f.write(selectors(theme)+'{background-color:#'+color+';background-image:url("/editorial/materials/'+name+'.webp");background-repeat:no-repeat;background-size:cover;background-position:center;}\n')
            if file=='unit.css':
                f.write('.collection.'+theme+'{background-attachment:fixed;background-size:cover;}\n')
for p in [root/'index.html',root/'en/index.html',*list((root/'editorial').rglob('index.html')),*list((root/'en/editorial').rglob('index.html'))]:
    html=p.read_text()
    for version in ['R05.1','R04-fonts','GC-MATERIAL-R01','GC-MATERIAL-R02','GC-MATERIAL-R03','GC-MATERIAL-R04','GC-MATERIAL-R05','GC-MATERIAL-R06']:
        for css in ['exhibition.css','unit.css']:
            html=html.replace('/editorial/'+css+'?v='+version,'/editorial/'+css+'?v=GC-MATERIAL-R06.1')
    p.write_text(html)
print('GC-MATERIAL-R06.1: approved gold and lacquer fields cover all exhibition surfaces without seams; original samples archived')
