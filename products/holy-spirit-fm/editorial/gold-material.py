"""GC-MATERIAL-R04: remove false material backgrounds.
Keep original, unprocessed material samples for review; do not stretch,
repeat, synthesize or publish them as the exhibition background.
"""
from pathlib import Path
from PIL import Image
import hashlib,json,sys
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
for p in [root/'index.html',root/'en/index.html',*list((root/'editorial').rglob('index.html')),*list((root/'en/editorial').rglob('index.html'))]:
    html=p.read_text()
    for version in ['R05.1','R04-fonts','GC-MATERIAL-R01','GC-MATERIAL-R02','GC-MATERIAL-R03']:
        for css in ['exhibition.css','unit.css']:
            html=html.replace('/editorial/'+css+'?v='+version,'/editorial/'+css+'?v=GC-MATERIAL-R04')
    p.write_text(html)
print('GC-MATERIAL-R04: false material removed; original sample pixels archived; quiet mounting surfaces')
