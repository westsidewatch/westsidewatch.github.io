from pathlib import Path
import json,html,shutil,re
from PIL import Image
p=Path('print-proof')
records=[json.loads((p/f'bp-1-{i:02}-audit.json').read_text()) for i in range(1,11)]
assert len(records)==10
assert all(r['chinese_pt']>=9 and r['english_pt']>=8.22 and r['outside_edit_support_identical'] for r in records)
shutil.copyfile('dist/images/festive/shared-reverse-qr-c.svg',p/'shared-reverse.svg')
(p/'manifest.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
names=['以馬內利','五福臨門','繁榮昌盛','佳偶天成','百年好合','好事將近','凱旋而歸','重生得救','福杯滿溢','奇妙']
cards=[]
for r,name in zip(records,names):
    id=r['id']
    status='英文題名已放大；位置待校對' if r['side_title_box'] else '英文題名尚待原字層定位'
    cards.append(f'<article><h2>{id}｜{name}</h2><a href="bp-1-{id}-front.png"><img src="bp-1-{id}-front.png" alt="{name}"></a><p>成語 {r["chinese_pt"]:.2f}pt · 經文 {r["english_pt"]:.2f}pt</p><p>{status}</p><a href="bp-1-{id}-detail.png">文字區放大</a> · <a href="bp-1-{id}-audit.json">驗收數據</a></article>')
page='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>斒斕｜統一印刷校樣</title><style>body{margin:0;padding:28px;background:#f1efe7;color:#35463e;font:16px system-ui}h1{font-size:26px;font-weight:500}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:25px}article{min-width:0}h2{font-size:17px;font-weight:500}img{width:100%;height:auto;display:block}a{color:#903d32}p{line-height:1.5;font-size:14px}.reverse{max-width:220px}</style><h1>斒斕｜統一印刷校樣</h1><p>50 × 150 mm。成語至少9pt，英文經文至少8.22pt。所有新版閱讀區均在5mm安全界線內；未驗證的既有書法、題名及落款不得視為已通過印刷安全驗收。</p><main>'+''.join(cards)+'</main><h2>共用背面（原母版，不重做）</h2><a href="shared-reverse.svg"><img class="reverse" src="shared-reverse.svg"></a><p><a href="manifest.json">全部校樣數據</a></p></html>'
(p/'index.html').write_text(page)

# Emmanuel R03 double-sided press proof: preserve exact trim pixels, use
# extended edge pixels only in the provisional 3mm bleed, never rescale the trim.
import io, hashlib, zlib, math, subprocess, sys
import numpy as np
import cairosvg
front_path=p/'bp-1-01-front.png'
front=Image.open(front_path).convert('RGB')
assert front.size==(724,2172)
assert records[0]['reading_layout']=='vertical Chinese phrases above horizontal English verse'
assert records[0]['reading_ink_bottom_px']==records[0]['closing_calligraphy_bottom_px']
assert records[0]['front_sha256']==hashlib.sha256(front_path.read_bytes()).hexdigest()
reverse=(p/'shared-reverse.svg').read_text()
assert 'id="reverse-logo-s05-3-01"' in reverse and 'clip-path="url(#logo)"' not in reverse
# CairoSVG implements alpha masks, not SVG luminance masks. Replace this one
# known black/white knockout mask by the equivalent nonoverlapping clip regions.
reverse_render=reverse.replace('<mask id="reverse-s05-shaft-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="133"><rect width="100" height="133" fill="white" /><path d="M50 50V130" stroke="black" stroke-width="4.5" /></mask>', '<clipPath id="reverse-s05-shaft-gap" clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width="100" height="50"/><rect x="0" y="50" width="47.75" height="80"/><rect x="52.25" y="50" width="47.75" height="80"/><rect x="0" y="130" width="100" height="3"/></clipPath>').replace('mask="url(#reverse-s05-shaft-gap)"','clip-path="url(#reverse-s05-shaft-gap)"')
assert '<clipPath id="reverse-s05-shaft-gap"' in reverse_render
back=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=reverse_render.encode(),output_width=1600,output_height=4800))).convert('L')
assert back.size==(1600,4800)
# Lossless original pixel grid for front; only outside trim gets extended pixels.
f=np.asarray(front); fx=math.ceil(724*3/50);fy=math.ceil(2172*3/150)
fpad=np.pad(f,((fy,fy),(fx,fx),(0,0)),mode='edge')
assert np.array_equal(fpad[fy:fy+2172,fx:fx+724],f)
# K-only reverse. White paper bleed is supplied by the unpainted page.
b=np.asarray(back); k=255-b
bcmyk=np.zeros((*b.shape,4),dtype=np.uint8);bcmyk[:,:,3]=k
mm=72/25.4
W,H=56*mm,156*mm
trim=[3*mm,3*mm,53*mm,153*mm]
def nums(values):return ' '.join(f'{x:.8f}' for x in values)
objs=[]
def add(x):
    objs.append(x.encode('ascii') if isinstance(x,str) else x)
    return len(objs)
def stream(data,attrs=''):
    return ('<< '+attrs+' /Length '+str(len(data))+' >>\nstream\n').encode()+data+b'\nendstream'
def img(a,space):
    h,w=a.shape[:2]
    return add(stream(zlib.compress(a.tobytes(),9),f'/Type /XObject /Subtype /Image /Width {w} /Height {h} /ColorSpace /{space} /BitsPerComponent 8 /Filter /FlateDecode'))
add('<< /Type /Catalog /Pages 2 0 R >>')
add('<< /Type /Pages /Kids [5 0 R 8 0 R] /Count 2 >>')
fi=img(fpad,'DeviceRGB')
fw,fh=fpad.shape[1]*50*mm/724,fpad.shape[0]*150*mm/2172
fc=add(stream(('q '+nums([fw,0,0,fh,(W-fw)/2,(H-fh)/2])+' cm /Im0 Do Q\n').encode()))
def page(im,co):
    return f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {nums([W,H])}] /BleedBox [0 0 {nums([W,H])}] /TrimBox [{nums(trim)}] /Resources << /XObject << /Im0 {im} 0 R >> >> /Contents {co} 0 R >>'
assert add(page(fi,fc))==5
bi=img(bcmyk,'DeviceCMYK')
bc=add(stream(('q '+nums([50*mm,0,0,150*mm,3*mm,3*mm])+' cm /Im0 Do Q\n').encode()))
assert add(page(bi,bc))==8
pdf=bytearray(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); offsets=[0]
for i,obj in enumerate(objs,1):
    offsets.append(len(pdf));pdf.extend(f'{i} 0 obj\n'.encode()+obj+b'\nendobj\n')
xref=len(pdf)
pdf.extend(('xref\n0 '+str(len(offsets))+'\n0000000000 65535 f \n'+''.join(f'{n:010d} 00000 n \n' for n in offsets[1:])+f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n').encode())
target=p/'Emmanuel-R03-S05-print-proof.pdf';target.write_bytes(pdf)
# Independent PDF renderer/box preflight; fail closed before deployment.
subprocess.run([sys.executable,'-m','pip','install','--break-system-packages','pymupdf'],check=True)
import fitz
doc=fitz.open(target)
assert len(doc)==2
for i,pageobj in enumerate(doc):
    for actual,expected in [(pageobj.mediabox.width, W),(pageobj.mediabox.height,H),(pageobj.trimbox.width,50*mm),(pageobj.trimbox.height,150*mm)]:
        assert abs(actual-expected)<.01
    pix=pageobj.get_pixmap(matrix=fitz.Matrix(2,2),alpha=False)
    pix.save(p/f'Emmanuel-print-page-{i+1}.png')
    assert len(set(pix.samples))>20
audit={'front_sha256':hashlib.sha256(front_path.read_bytes()).hexdigest(),'reverse_sha256':hashlib.sha256((p/'shared-reverse.svg').read_bytes()).hexdigest(),'pdf_sha256':hashlib.sha256(pdf).hexdigest(),'pages':2,'trim_mm':[50,150],'media_mm':[56,156],'bleed_mm':3,'front_color':'DeviceRGB; printer ICC conversion required','back_color':'DeviceCMYK K only','front_bleed':'edge extension outside exact unscaled trim; not native artwork bleed','front_ppi':724*25.4/50,'back_render_ppi':1600*25.4/50,'legacy_text_safety':records[0]['all_other_text_safety'],'rendered_both_pages':True}
(p/'Emmanuel-print-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
print('EMMANUEL PRINT PDF VERIFIED',json.dumps(audit),flush=True)
page=(p/'index.html').read_text().replace('<h2>共用背面（原母版，不重做）</h2>','<h2>共用背面（S05.3–01 新版 Logo）</h2><p><a href="Emmanuel-R03-S05-print-proof.pdf">以馬內利｜雙面印刷 PDF（3mm 出血校樣）</a> · <a href="Emmanuel-print-audit.json">PDF 驗收</a></p>')
(p/'index.html').write_text(page)

# Born-Again R03 double-sided press proof: preserve exact trim pixels, use
# extended edge pixels only in the provisional 3mm bleed, never rescale the trim.
import io, hashlib, zlib, math, subprocess, sys
import numpy as np
import cairosvg
front_path=p/'bp-1-08-front.png'
front=Image.open(front_path).convert('RGB')
assert front.size==(724,2172)
assert records[7]['reading_layout']=='vertical Chinese phrases above horizontal English verse'
assert records[7]['side_title_revision']=='R06'
assert records[7]['front_sha256']=='06a23fe7fd495958a3a5e5618c987f321c80e90612e1153419164ec858db0acd'
assert records[7]['front_sha256']==hashlib.sha256(front_path.read_bytes()).hexdigest()
reverse=(p/'shared-reverse.svg').read_text()
assert 'id="reverse-logo-s05-3-01"' in reverse and 'clip-path="url(#logo)"' not in reverse
# CairoSVG implements alpha masks, not SVG luminance masks. Replace this one
# known black/white knockout mask by the equivalent nonoverlapping clip regions.
reverse_render=reverse.replace('<mask id="reverse-s05-shaft-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="133"><rect width="100" height="133" fill="white" /><path d="M50 50V130" stroke="black" stroke-width="4.5" /></mask>', '<clipPath id="reverse-s05-shaft-gap" clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width="100" height="50"/><rect x="0" y="50" width="47.75" height="80"/><rect x="52.25" y="50" width="47.75" height="80"/><rect x="0" y="130" width="100" height="3"/></clipPath>').replace('mask="url(#reverse-s05-shaft-gap)"','clip-path="url(#reverse-s05-shaft-gap)"')
assert '<clipPath id="reverse-s05-shaft-gap"' in reverse_render
back=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=reverse_render.encode(),output_width=1600,output_height=4800))).convert('L')
assert back.size==(1600,4800)
# Lossless original pixel grid for front; only outside trim gets extended pixels.
f=np.asarray(front); fx=math.ceil(724*3/50);fy=math.ceil(2172*3/150)
fpad=np.pad(f,((fy,fy),(fx,fx),(0,0)),mode='edge')
assert np.array_equal(fpad[fy:fy+2172,fx:fx+724],f)
# K-only reverse. White paper bleed is supplied by the unpainted page.
b=np.asarray(back); k=255-b
bcmyk=np.zeros((*b.shape,4),dtype=np.uint8);bcmyk[:,:,3]=k
mm=72/25.4
W,H=56*mm,156*mm
trim=[3*mm,3*mm,53*mm,153*mm]
def nums(values):return ' '.join(f'{x:.8f}' for x in values)
objs=[]
def add(x):
    objs.append(x.encode('ascii') if isinstance(x,str) else x)
    return len(objs)
def stream(data,attrs=''):
    return ('<< '+attrs+' /Length '+str(len(data))+' >>\nstream\n').encode()+data+b'\nendstream'
def img(a,space):
    h,w=a.shape[:2]
    return add(stream(zlib.compress(a.tobytes(),9),f'/Type /XObject /Subtype /Image /Width {w} /Height {h} /ColorSpace /{space} /BitsPerComponent 8 /Filter /FlateDecode'))
add('<< /Type /Catalog /Pages 2 0 R >>')
add('<< /Type /Pages /Kids [5 0 R 8 0 R] /Count 2 >>')
fi=img(fpad,'DeviceRGB')
fw,fh=fpad.shape[1]*50*mm/724,fpad.shape[0]*150*mm/2172
fc=add(stream(('q '+nums([fw,0,0,fh,(W-fw)/2,(H-fh)/2])+' cm /Im0 Do Q\n').encode()))
def page(im,co):
    return f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {nums([W,H])}] /BleedBox [0 0 {nums([W,H])}] /TrimBox [{nums(trim)}] /Resources << /XObject << /Im0 {im} 0 R >> >> /Contents {co} 0 R >>'
assert add(page(fi,fc))==5
bi=img(bcmyk,'DeviceCMYK')
bc=add(stream(('q '+nums([50*mm,0,0,150*mm,3*mm,3*mm])+' cm /Im0 Do Q\n').encode()))
assert add(page(bi,bc))==8
pdf=bytearray(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); offsets=[0]
for i,obj in enumerate(objs,1):
    offsets.append(len(pdf));pdf.extend(f'{i} 0 obj\n'.encode()+obj+b'\nendobj\n')
xref=len(pdf)
pdf.extend(('xref\n0 '+str(len(offsets))+'\n0000000000 65535 f \n'+''.join(f'{n:010d} 00000 n \n' for n in offsets[1:])+f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n').encode())
target=p/'Born-Again-R06-S05-print-proof.pdf';target.write_bytes(pdf)
# Independent PDF renderer/box preflight; fail closed before deployment.

import fitz
doc=fitz.open(target)
assert len(doc)==2
for i,pageobj in enumerate(doc):
    for actual,expected in [(pageobj.mediabox.width, W),(pageobj.mediabox.height,H),(pageobj.trimbox.width,50*mm),(pageobj.trimbox.height,150*mm)]:
        assert abs(actual-expected)<.01
    pix=pageobj.get_pixmap(matrix=fitz.Matrix(2,2),alpha=False)
    pix.save(p/f'Born-Again-print-page-{i+1}.png')
    assert len(set(pix.samples))>20
audit={'front_sha256':hashlib.sha256(front_path.read_bytes()).hexdigest(),'reverse_sha256':hashlib.sha256((p/'shared-reverse.svg').read_bytes()).hexdigest(),'pdf_sha256':hashlib.sha256(pdf).hexdigest(),'pages':2,'trim_mm':[50,150],'media_mm':[56,156],'bleed_mm':3,'front_color':'DeviceRGB; printer ICC conversion required','back_color':'DeviceCMYK K only','front_bleed':'edge extension outside exact unscaled trim; not native artwork bleed','front_ppi':724*25.4/50,'back_render_ppi':1600*25.4/50,'legacy_text_safety':records[7]['all_other_text_safety'],'side_title_right_margin_mm':records[7]['side_title_right_margin_mm'],'script_right_margin_mm':records[7]['script_right_margin_mm'],'rendered_both_pages':True}
(p/'Born-Again-print-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
print('BORN AGAIN PRINT PDF VERIFIED',json.dumps(audit),flush=True)

page=(p/'index.html').read_text().replace('<h2>共用背面（S05.3–01 新版 Logo）</h2>','<h2>共用背面（S05.3–01 新版 Logo）</h2><p><a href="Born-Again-R06-S05-print-proof.pdf">重生得救｜雙面印刷 PDF（3mm 出血校樣）</a> · <a href="Born-Again-print-audit.json">PDF 驗收</a></p>')
(p/'index.html').write_text(page)
