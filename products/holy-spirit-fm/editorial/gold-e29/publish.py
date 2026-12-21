from pathlib import Path
import re,hashlib,shutil,json
from PIL import Image
src=Path(__file__).parent
root=Path('dist')
f=root/'images/festive'
m=f/'imprint-r02/manifest.json'
records=json.loads(m.read_text())
hashes={"04-art.webp":"70e9f5c9ea585243e953d8ec48f5be97ae4b72c3625eb5491e26e6f4644a993f","04.webp":"acf00beec35ca3a158c9f51c941c94683cf5afc6c6a4789628ce49a2d6cfd1f5","05-art.webp":"7a02e97850ad4c07b4cc0e05a2eb17c98910c002dbfabe9d93697c2195cf1c75","05.webp":"2133eb3c37216ca210e5e04979edb6ab4dda9c56b517ddc454e5259f0766372d","06-art.webp":"9b4b9137cba8235b670b32413ff6654cf26acb599ab0053f29d6b4b999716be1","06.webp":"cdfe8820d2e3af0c682c70515c9cfa0c5346b28c202bd1f3d866623926ad437a","10-art.webp":"acfdb0de2f042d60ed59b67e18278417860592ab0c96ec8c3edca193334c5021","10.webp":"e440cdf79fe299732cace36af931476c771459a240faa5214c423073650efc8b","panorama.webp":"73886bbed1f3e6fdab44126e08facfcda4e8e5ff3c2c4b633637898c5ae244ac","screen.webp":"d5993fd7a46cd215983bd5436d7ef5b4c5833e9056b9b46d4ea65aeb94adac1d"}
for name,digest in hashes.items():
    assert hashlib.sha256((src/name).read_bytes()).hexdigest()==digest
    with Image.open(src/name) as im:
        assert im.size==((900,675) if name in ['panorama.webp','screen.webp'] else (300,900) if '-art' in name else (360,1080))
versions={}
for i in ('06','04','05','10'):
    base='bp-1-'+i
    file=base+'-front.png'
    edition=('GC-E30-' if i in ('04','05') else 'GC-E29-')+hashes[i+'.webp'][:12]
    with Image.open(src/(i+'.webp')) as im:
        im.convert('RGB').save(m.parent/file,optimize=True)
    shutil.copyfile(src/(i+'.webp'),f/(base+'-front.webp'))
    for folder in (f,f/'tosa-r10'):
        folder.mkdir(exist_ok=True)
        shutil.copyfile(src/(i+'-art.webp'),folder/(base+'-art.webp'))
    for row in records:
        if row['id']==i: row.update(edition=edition,width=360,height=1080)
    for n in (file,base+'-art.webp',base+'-front.webp','share-'+base+'.png','share-'+base+'-en.png'):
        versions[n]=edition
m.write_text(json.dumps(records,ensure_ascii=False,indent=2))
pan='gc-r07-four-panel-art.webp'
for folder in (f,f/'tosa-r10'): shutil.copyfile(src/'panorama.webp',folder/pan)
versions[pan]='GC-E29-'+hashes['panorama.webp'][:12]
shutil.copyfile(src/'screen.webp',f/'gc-e29-screen.webp')
pattern=re.compile(r'('+'|'.join(map(re.escape,versions))+r')(?:\?v=[\w.-]+)?')
for page in root.rglob('*'):
    if page.suffix not in ('.html','.js','.css') or not page.is_file(): continue
    original=page.read_text()
    updated=pattern.sub(lambda a:a[1]+'?v='+versions[a[1]],original)
    if page.name=='index.html' and page.parent.name in ('bp-1-06','bp-1-04','bp-1-05','bp-1-10'):
        label='View the four panels with lettering' if 'en' in page.parts else '欣賞金雲四聯全幅（含題字）'
        updated=re.sub(r'(<a class="festive-full-art"[^>]+gc-r07-four-panel-art[^>]*>.*?</a>)',lambda a:a[1]+f'<p><a href="/images/festive/gc-e29-screen.webp?v=GC-E30" target="_blank" rel="noopener">{label}</a></p>',updated,count=1,flags=re.S)
    if updated!=original:page.write_text(updated)
shutil.rmtree(root/'editorial/gold-e29',ignore_errors=True)
