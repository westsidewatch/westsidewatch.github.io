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
    source=folder/"emmanuel.png" if id=="01" else next(folder.glob(stem+'.*'))
    assert hashlib.sha256(source.read_bytes()).hexdigest()==entry['source_sha256']
    image=out/(stem+'.png');assert list(Image.open(image).size)==entry['size']
    # Keep archived canonical source files intact; change only live references.
    dest=directory/(stem+'.png');shutil.copyfile(image,dest)
    shutil.copyfile(out/f'bp-1-{id}-title.svg',directory/f'bp-1-{id}-title.svg')
    entry['published_path']=str(dest.relative_to(root));entry['published_sha256']=hashlib.sha256(dest.read_bytes()).hexdigest()
    old="bp-1-01-front.jpg" if id=="01" else source.name; new='imprint-r02/'+dest.name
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

# Preserve the author-approved E19 art while restoring the previously approved
# English footer. The already-composed R02 proof supplies ONLY changed pixels.
# Never modify the archived E19 originals or copy a complete older front.
import numpy as np
approved = root/'images/festive/e19'
approved_ids = ('06','04','05','10')
approved_titles = {'06':'The Promise Nears','04':'Joined by God','05':'Covenant Love','10':'Wonderful Counsellor'}
e19_manifest = []
for entry in audit:
    item = entry['id']
    if item not in approved_ids: continue
    assert entry['title'] == approved_titles[item], entry
    name = f'bp-1-{item}-front.png'
    source = approved/name
    prior = root/'images/festive/tosa-r10'/f'bp-1-{item}-front.webp'
    proof = out/name
    destination = directory/name
    assert hashlib.sha256(prior.read_bytes()).hexdigest() == entry['source_sha256']
    e19 = np.asarray(Image.open(source).convert('RGB'))
    before = np.asarray(Image.open(prior).convert('RGB'))
    after = np.asarray(Image.open(proof).convert('RGB'))
    assert e19.shape == before.shape == after.shape == (2172,724,3)
    mask = np.any(before != after,axis=2)
    ys,xs = np.where(mask)
    assert len(xs)>50 and ys.min()>=round(2172*.945) and ys.max()<round(2172*.995), (item,'footer boundary')
    assert xs.min()>=round(724*.045) and xs.max()<round(724*.955), (item,'trim boundary')
    # Validate that E19 still contains the same underlying footer. Small
    # differences from WebP compression are allowed; a different layout blocks release.
    diff = np.abs(e19[mask].astype(np.int16)-before[mask].astype(np.int16))
    assert np.median(diff)<=12 and np.percentile(diff,95)<=40, (item,'E19 footer registration mismatch',float(np.median(diff)),float(np.percentile(diff,95)))
    result = e19.copy()
    result[mask] = after[mask]
    assert np.array_equal(result[~mask],e19[~mask])
    assert np.array_equal(result[mask],after[mask])
    im = Image.fromarray(result)
    im.save(destination)
    assert np.array_equal(np.asarray(Image.open(destination).convert('RGB')),result)
    box = [int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)]
    source_hash = hashlib.sha256(source.read_bytes()).hexdigest()
    published_hash = hashlib.sha256(destination.read_bytes()).hexdigest()
    entry.update(edition='GC-R07-E19-footer-R01',published_sha256=published_hash,footer_box=box,unchanged_outside_footer_glyphs=True,e19_source_sha256=source_hash)
    # Legacy public fronts match the current approved composition losslessly.
    legacy = root/'images/festive'/f'bp-1-{item}-front.webp'
    im.save(legacy,format='WEBP',lossless=True,method=6)
    assert Image.open(legacy).convert('RGB').tobytes() == im.tobytes()
    # Review strip showing the E19 footer before and after, at native scale.
    y0=round(2172*.93)
    strip=Image.new('RGB',(1448,2172-y0))
    strip.paste(Image.fromarray(e19[y0:]),(0,0))
    strip.paste(im.crop((0,y0,724,2172)),(724,0))
    strip.save(out/f'e19-{item}-footer-compare.png')
    e19_manifest.append({'id':item,'title':entry['title'],'size':[724,2172],'source_sha256':source_hash,'published_sha256':published_hash,'published_path':str(destination.relative_to(root)),'legacy_path':str(legacy.relative_to(root)),'footer_box':box,'changed_pixels':int(np.count_nonzero(np.any(result!=e19,axis=2))),'unchanged_outside_footer_glyphs':True})
    print('E19 footer restored:',item,entry['title'],box,flush=True)
assert len(e19_manifest)==4
(directory/'manifest.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
(approved/'manifest.json').write_text(json.dumps({'edition':'GC-R07-E19-footer-R01','source':'author approved E19 fronts with approved R02 English footer pixels restored','items':e19_manifest},ensure_ascii=False,indent=2))
print('E19: four English footers restored; archived E19 fronts and all pixels outside footer changes preserved')
