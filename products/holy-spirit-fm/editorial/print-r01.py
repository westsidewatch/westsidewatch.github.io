"""Isolated native-resolution print proofs. Preserve published masters.
Render new typography from canonical fonts, not enlarged bitmap text.
"""
from pathlib import Path
import sys,json,io,hashlib,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
root=Path(sys.argv[1]); dest=root/'print-r01';dest.mkdir(exist_ok=True)
fonts=root/'editorial/fonts'; cinzel=fonts/'Cinzel.ttf'
assert 'cinzel' in TTFont(cinzel)['name'].getDebugName(1).lower()
entries=json.loads((root/'images/festive/imprint-r02/manifest.json').read_text())
records=[]
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def wrap(d,text,font,width):
    lines=[];line=''
    for word in text.split():
        test=(line+' '+word).strip()
        if line and d.textlength(test,font=font)>width:lines.append(line);line=word
        else:line=test
    return lines+[line]
def chinese_faces(chars,size):
    missing=set(chars);faces={}
    for p in sorted((fonts/'fonts').rglob('*.woff2')):
        with TTFont(p) as f:
            found=missing.intersection(chr(c) for c in f.getBestCmap())
            if found:
                name=' '.join(f['name'].getDebugName(n) or '' for n in (1,4,6,16))
                assert 'zhuque' in name.lower() or '朱雀' in name
                f.flavor=None;buf=io.BytesIO();f.save(buf)
                face=ImageFont.truetype(io.BytesIO(buf.getvalue()),size)
                for c in found:faces[c]=face
                missing-=found
        if not missing:break
    assert not missing,missing
    return faces
# A separate typesetting plate for each leaf. Do not erase or overwrite
# a master until its artwork registration and old text boundaries are verified.
for entry in entries:
    id=entry['id'];r=entry.get('bilingual_reading') or entry.get('gold_bilingual_reading')
    if not r:continue
    source=root/'images/festive/imprint-r02'/f'bp-1-{id}-front.png'
    im=Image.open(source);w,h=im.size
    safe=math.ceil(w*.1);width=w-2*safe
    old_zh=21 if id in ('04','05','06','10') else (20 if id=='07' else round(w*23/800))
    old_en=21 if id in ('04','05','06','07','10') else round(w*21/800)
    z=math.ceil(old_zh*4/3);e=math.ceil(old_en*4/3)
    phrases=r['phrases']; assert len(phrases)==8
    faces=chinese_faces(''.join(phrases),z)
    ef=ImageFont.truetype(str(cinzel),e);rf=ImageFont.truetype(str(cinzel),math.ceil(e*.85))
    pitch=math.ceil(z*1.18);gap=math.ceil(z*.45)
    sep=4*pitch+gap;ex=sep+gap
    probe=ImageDraw.Draw(Image.new('L',(1,1)))
    rows=wrap(probe,r['verse'],ef,width-ex)
    assert max(probe.textlength(x,font=ef) for x in rows+[r['reference']])<=width-ex,(id,'English width')
    line=math.ceil(e*1.38);height=max(8*pitch+gap,len(rows)*line+line*2)+2*gap
    plate=Image.new('RGBA',(width,height));d=ImageDraw.Draw(plate)
    ink=(53,33,22,255);red=(151,63,49,255)
    for group in range(2):
        for col in range(4):
            for row,c in enumerate(phrases[group*4+col]):
                d.text(((3-col)*pitch+pitch/2,gap+group*(4*pitch+gap)+row*pitch+pitch/2),c,font=faces[c],fill=ink,anchor='mm')
    d.line((sep,gap,sep,height-gap),fill=red,width=3)
    cy=height//2;radius=6
    d.polygon([(sep,cy-radius),(sep+radius,cy),(sep,cy+radius),(sep-radius,cy)],fill=red)
    y=(height-(len(rows)+1)*line)//2
    for row in rows:
        d.text((ex,y),row,font=ef,fill=ink,anchor='lt');y+=line
    d.text((ex,y+gap//2),r['reference'],font=rf,fill=ink,anchor='lt')
    bounds=plate.getbbox();assert bounds and bounds[0]>=0 and bounds[2]<=width
    plate.save(dest/f'bp-1-{id}-reading.png')
    records.append(dict(id=id,source_sha256=digest(source),chinese_px=z,english_px=e,old_chinese_px=old_zh,old_english_px=old_en,safe_margin_px=safe,plate_size=list(plate.size),status='typeset plate only; artwork registration pending'))
assert len(records)==10,len(records)
(dest/'manifest.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
print('PRINT-R01: ten enlarged native-resolution reading plates created; no masters overwritten')
