from pathlib import Path
import json,hashlib,re,shutil
from PIL import Image
root=Path('dist'); out=Path('imprint-preview')
audit=json.loads((out/'audit.json').read_text())
assert len(audit)==10 and all(x['status']=='proof' for x in audit)
directory=root/'images/festive/imprint-r02';directory.mkdir(exist_ok=True)
for entry in audit:
    id=entry['id']; stem=f'bp-1-{id}-front'
    folder=root/'images/festive'
    if id in ('04','05','06','10'): folder=folder/'tosa-r10'
    source=next(folder.glob(stem+'.*'))
    assert hashlib.sha256(source.read_bytes()).hexdigest()==entry['source_sha256']
    image=out/(stem+'.png');assert list(Image.open(image).size)==entry['size']
    # Keep archived canonical source files intact; change only live references.
    dest=directory/(stem+'.png');shutil.copyfile(image,dest)
    shutil.copyfile(out/f'bp-1-{id}-title.svg',directory/f'bp-1-{id}-title.svg')
    entry['published_path']=str(dest.relative_to(root));entry['published_sha256']=hashlib.sha256(dest.read_bytes()).hexdigest()
    old=source.name; new='imprint-r02/'+dest.name
    for p in root.rglob('*'):
        if p.suffix not in ('.html','.js','.css') or not p.is_file():continue
        text=p.read_text()
        # Exact filename; preserve unrelated old artwork and all reverse references.
        revised=re.sub(r'(?<!imprint-r02/)'+re.escape(old),new,text)
        if revised!=text:p.write_text(revised)
    assert new in (root/'index.html').read_text()
    assert new in (root/f'festive/bp-1-{id}/index.html').read_text()
    assert new in (root/f'en/festive/bp-1-{id}/index.html').read_text()
    assert new in (root/f'festive/bp-1-{id}/share-card.html').read_text()
    assert new in (root/f'en/festive/bp-1-{id}/share-card.html').read_text()
(directory/'manifest.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
print('EN Imprint R02: 10 front proofs linked in both languages, standalone pages and social cards')

# Route the four unlettered images and panorama to the same edition as the imprints.
for page in root.rglob('*'):
    if page.suffix not in ('.html','.js','.css') or not page.is_file(): continue
    text=page.read_text()
    revised=re.sub(r'(?<!tosa-r10/)\b((?:gc-r07-four-panel|bp-1-(?:04|05|06|10))-art\.webp)',r'tosa-r10/\1',text)
    if revised!=text: page.write_text(revised)
