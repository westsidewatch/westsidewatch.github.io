#!/usr/bin/env python3
from PIL import Image
from pathlib import Path
src=Path('design-assets/fm-web-source')
dst=Path('static/images/holy-spirit-fm')
dst.mkdir(parents=True,exist_ok=True)
for name in ('scroll','cover-01','cover-02','cover-03','cover-04','cover-05','cover-06','cover-07'):
    p=src/(name+'.png')
    q=dst/(name+'.webp')
    expected=(1600,480) if name=='scroll' else (400,1200)
    if p.exists():
        with Image.open(p) as im:
            assert im.size==expected,(name,im.size)
            im.convert('RGB').save(q,'WEBP',quality=92,method=6)
    with Image.open(q) as im:
        assert im.size==expected,(name,im.size)
        im.verify()
with Image.open(dst/'cover-08.webp') as im:
    assert im.size==(400,1200)
    im.verify()
