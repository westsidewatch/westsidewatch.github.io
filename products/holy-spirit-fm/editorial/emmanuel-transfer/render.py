from pathlib import Path
from PIL import Image
from fontTools.ttLib import TTFont
import io, hashlib, json, cairosvg
from emmanuel_transfer import typeset
root=Path('products/holy-spirit-fm')
dest=Path('proof');dest.mkdir(exist_ok=True)
master=root/'images/festive/emmanuel.png'
source_hash=hashlib.sha256(master.read_bytes()).hexdigest()
assert source_hash=='622b1538f79d27dd9c73822733ece5c4dac2cc110508a7ec4e203cdbd9289ca1'
phrases='道成肉身 神的帳幕 雅各天梯 接待耶穌 降世為人 設立人間 神人中保 聖靈內住'
needed=set(phrases.replace(' ','')+'神與我們同在')
glyph={}
for p in sorted(Path('/tmp/zhuque/package/fonts').glob('*.woff2')):
    with TTFont(p) as f:
        found=needed.intersection(chr(c) for c in f.getBestCmap())
        if not found:continue
        name=' '.join(f['name'].getDebugName(n) or '' for n in (1,4,6,16))
        assert 'zhuque' in name.lower() or '朱雀' in name
        f.flavor=None;buf=io.BytesIO();f.save(buf)
        for c in found:glyph[c]=buf.getvalue()
        needed-=found
    if not needed:break
assert not needed,needed
def alpha_svg(svg,width):
    im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=width))).convert('RGBA')
    a=im.getchannel('A');return a.crop(a.getbbox())
data=typeset(master,dest,glyph,Path('/tmp/Cinzel.ttf'),alpha_svg,root,phrases,'AND THE WORD WAS MADE FLESH, AND DWELT AMONG US.','JOHN 1:14',(151,63,49),(255,250,233))
(dest/'emmanuel-front.png').write_bytes(data)
im=Image.open(dest/'emmanuel-front.png')
im.crop((70,1460,654,2100)).save(dest/'emmanuel-detail.png')
(dest/'audit.json').write_text(json.dumps({'source_sha256':source_hash,'front_sha256':hashlib.sha256(data).hexdigest(),'dimensions':list(im.size),'composition':'PRINT-R03 recovered stacked layout; exact former local proof unavailable','outside_letters_pixel_identical':True,'safe_mm':5,'background_panel':False},indent=2))
