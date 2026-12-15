from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import cv2, numpy as np, cairosvg, io, json, hashlib, html
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.varLib.instancer import instantiateVariableFont
src=Path('products/holy-spirit-fm/images/festive')
out=Path('imprint-preview');out.mkdir(exist_ok=True)
root=Path('products/holy-spirit-fm/editorial/en-imprints')
fontfile=Path('/tmp/Cinzel.ttf')
font=instantiateVariableFont(TTFont(fontfile),{'wght':400},inplace=False)
font.save('/tmp/Cinzel-Regular.ttf')
glyphs=font.getGlyphSet(); cmap=font.getBestCmap(); upem=font['head'].unitsPerEm
items=[
 ('01','以馬內利','God With Us','jpg',None),
 ('08','重生得救','Born of the Spirit','jpg','born-of-the-spirit.webp'),
 ('02','五福臨門','Grace Abounds','jpg','five-blessings.webp'),
 ('03','繁榮昌盛','Flourishing Grace','jpg','rehoboth.webp'),
 ('09','福杯滿溢','Overflowing Cup','jpg','psalm23.webp'),
 ('07','凱旋而歸','Risen in Victory','png','ascension.webp'),
 ('06','好事將近','The Promise Nears','webp','bp-1-06-art.webp'),
 ('04','佳偶天成','Joined by God','webp','bp-1-04-art.webp'),
 ('05','百年好合','Covenant Love','webp','bp-1-05-art.webp'),
 ('10','奇妙','Wonderful Counsellor','webp','bp-1-10-art.webp')]
def vector(text, color, tracking=.075):
    x=0; paths=[]
    for c in text.upper():
        name=cmap[ord(c)];pen=SVGPathPen(glyphs);glyphs[name].draw(pen)
        d=pen.getCommands()
        if d:paths.append(f'<path d="{d}" transform="translate({x} 0)"/>')
        x+=font['hmtx'][name][0]+upem*tracking
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x} {upem*1.25}"><g fill="{color}" transform="translate(0 {upem*.95}) scale(1 -1)">{"".join(paths)}</g></svg>'
def alpha(svg,width):
    im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=width))).convert('RGBA')
    a=im.getchannel('A');return np.asarray(a.crop(a.getbbox()),dtype=np.uint8)
def highpass(a):
    a=a.astype(np.float32);return a-cv2.GaussianBlur(a,(0,0),2.2)
def locate(a):
    h,w=a.shape
    y0=round(h*.935); y1=round(h*.992)
    roi=a[y0:y1,round(w*.12):round(w*.88)]
    hp=highpass(roi)
    best=None
    for style,svg in [('archived-vector',(root/'brand.svg').read_text()),('cinzel',vector('Holy Spirit FM','#ffffff',.12)),('cinzel-tight',vector('Holy Spirit FM','#ffffff',.06))]:
        for frac in np.arange(.25,.66,.008):
            m=alpha(svg,round(w*frac)); th,tw=m.shape
            if th>hp.shape[0] or tw>hp.shape[1]:continue
            t=highpass(m)
            res=cv2.matchTemplate(hp,t,cv2.TM_CCOEFF_NORMED)
            # Both pale gold and dark brown versions; allow centered registration only.
            xs=np.arange(res.shape[1])+round(w*.12)+tw/2
            res[:,abs(xs-w/2)>w*.065]=0
            mn,mx,pn,px=cv2.minMaxLoc(res)
            score,pt,sign=(mx,px,1) if mx>=-mn else (-mn,pn,-1)
            if best is None or score>best[0]:best=(score,pt[0]+round(w*.12),pt[1]+y0,m,sign,style)
    return best
# Exact old imprint bounds read from R01's original-resolution before/after strips.
# Coordinates refer to the pinned current production assets, not a resized proof.
manual={
 '08':{'sha':'7f9c1dfedc475f0c67427ed982a536b1a7c8fe6e730b0aefc6c4362aa7d36aee','box':(280,2113,440,2128),'color':(80,60,42)},
 '09':{'sha':'0e33c0c30d3b8b3e0876b53153df821c7286ca9e273ba282e3faf01f88137065','box':(229,1983,491,2003),'color':(171,44,34)}}
audit=[];cards=[]
for id,zh,title,ext,artname in items:
    folder=src/'tosa-r10' if id in ('04','05','06','10') else src
    p=folder/f'bp-1-{id}-front.{ext}'; old=Image.open(p).convert('RGB')
    a=np.asarray(old).copy();h,w=a.shape[:2]
    manual_spec=manual.get(id)
    if manual_spec:
        assert hashlib.sha256(p.read_bytes()).hexdigest()==manual_spec['sha'],'source changed: '+id
        x,y,x1,y1=manual_spec['box']
        crop=a[y:y1,x:x1]
        gray=cv2.cvtColor(crop,cv2.COLOR_RGB2GRAY)
        # Black-hat extracts dark letter strokes; the bounded source strip
        # contains no Chinese text or red floral border.
        channel=crop[:,:,1] if id=='09' else gray
        ink=cv2.morphologyEx(channel,cv2.MORPH_BLACKHAT,np.ones((5,5),np.uint8))
        mask=(ink>max(5,int(np.percentile(ink,80)))).astype(np.uint8)*255
        assert np.count_nonzero(mask)>30
        score,sign,style=1.0,-1,'manually verified old imprint'
    else:
        score,x,y,mask,sign,style=locate(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY))
    mh,mw=mask.shape; fullmask=np.zeros((h,w),np.uint8)
    fullmask[y:y+mh,x:x+mw]=mask
    # Only the detected old lettering and its immediate antialias/shadow fringe.
    support=cv2.dilate((fullmask>10).astype(np.uint8)*255,np.ones((3,3),np.uint8))
    support=cv2.dilate(support,np.ones((3,3),np.uint8))
    if manual_spec:
        # Explicitly bound this operation to the verified lettering strip.
        support[:]=0
        support[y-2:y+mh+2,x-2:x+mw+2]=255
    box=(x,y,x+mw,y+mh)
    status='proof'; method='local glyph-mask restoration'
    if score<.25:status='blocked: old imprint match below threshold'
    if status=='proof':
        if manual_spec:
            # Use narrow black-hat stroke support for non-registered originals.
            local=cv2.dilate((fullmask>0).astype(np.uint8)*255,np.ones((5,5),np.uint8))
            restored=cv2.inpaint(a,local,3,cv2.INPAINT_TELEA)
        else:
            restored=cv2.inpaint(a,support,3,cv2.INPAINT_TELEA)
        if artname:
            art=np.asarray(Image.open(folder/artname).convert('RGB').resize((w,h),Image.Resampling.LANCZOS))
            border=cv2.dilate(support,np.ones((9,9),np.uint8))>0
            border &= support==0
            dif=np.abs(a.astype(np.int16)-art.astype(np.int16))
            if border.any() and np.median(dif[border])<6 and np.percentile(dif[border],90)<20:
                restored[support>0]=art[support>0];method='registered original art under glyph mask'
        restored[support==0]=a[support==0]
        # Use the existing imprint ink, sampled at its highest alpha pixels.
        core=fullmask>220
        if not core.any():core=fullmask>100
        pixels=a[core];lum=pixels.mean(axis=1);sel=pixels[lum>=np.percentile(lum,70)] if sign>0 else pixels[lum<=np.percentile(lum,30)]
        rgb=manual_spec['color'] if manual_spec else tuple(int(v) for v in np.median(sel,axis=0))
        color='#%02x%02x%02x'%rgb
        svg=vector(title,color)
        # Same measured cap height; only shrink exceptionally long titles to preserve a 6% trim margin.
        newmask=alpha(svg,round(w*.8))
        scale=min(mh/newmask.shape[0],w*.88/newmask.shape[1])
        newmask=cv2.resize(newmask,(max(1,round(newmask.shape[1]*scale)),max(1,round(newmask.shape[0]*scale))),interpolation=cv2.INTER_AREA)
        nh,nw=newmask.shape;nx=(w-nw)//2;ny=y+(mh-nh)//2
        assert nx>=w*.055 and ny>=round(h*.91)-3 and ny+nh<h
        new=restored.copy(); op=newmask.astype(np.float32)/255
        new[ny:ny+nh,nx:nx+nw]=np.rint(new[ny:ny+nh,nx:nx+nw]*(1-op[...,None])+np.array(rgb)*op[...,None]).astype(np.uint8)
        allowed=support>0;allowed[ny:ny+nh,nx:nx+nw]|=newmask>0
        assert not np.any(np.any(new!=a,axis=2)&~allowed)
        Image.fromarray(new).save(out/f'bp-1-{id}-front.png')
        (out/f'bp-1-{id}-title.svg').write_text(svg)
        final=Image.fromarray(new)
    else:
        final=old
    # Full-size crop of the precise affected strip before/after.
    start=round(h*.91)
    strip=Image.new('RGB',(w*2,h-start))
    strip.paste(old.crop((0,start,w,h)),(0,0));strip.paste(final.crop((0,start,w,h)),(w,0))
    strip.save(out/f'bp-1-{id}-compare.png')
    audit.append(dict(id=id,title=title,status=status,match_score=round(float(score),3),old_box=list(box),template=style,restoration=method,source_sha256=hashlib.sha256(p.read_bytes()).hexdigest(),size=[w,h]))
    print(id,title,status,round(float(score),3),box,style,method,flush=True)
    image=f'bp-1-{id}-front.png' if status=='proof' else f'bp-1-{id}-compare.png'
    cards.append(f'<article><h2>{zh} · {html.escape(title)}</h2><p>{status}</p><a href="{image}"><img src="{image}"></a><a href="bp-1-{id}-compare.png">Before / after · bottom strip</a></article>')
assert len(audit)==10 and all(x['status']=='proof' for x in audit),audit
(out/'audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
(out/'index.html').write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BANLAN English Imprint R01</title><style>body{margin:0;padding:24px;background:#14232e;color:#f1efe7;font:16px Georgia,serif}h1{font-weight:400}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:22px}article{min-width:0}h2{font-size:16px;font-weight:400}img{width:100%;display:block}a{display:block;color:#e5c58d;margin:12px 0}p{font-size:13px}</style><h1>BANLAN · English Imprint R01</h1><p>Editorial proof only · original production remains untouched.</p><main>'+''.join(cards)+'</main><a href="audit.json">Audit</a>')

# BP-1-08 approved R02 side title; exact proof geometry from f6affd0.
# Apply only its glyph pixels to the already-composed bottom imprint.
from pathlib import Path
from PIL import Image, ImageFont, ImageDraw
import numpy as np, hashlib, json, subprocess
src=Path('products/holy-spirit-fm/images/festive')
target=src/'bp-1-08-front.jpg'
reference=src/'bp-1-01-front.jpg'
assert subprocess.check_output(['git','hash-object',str(target)],text=True).strip()=='217cc34b7b406649e7252a724c2c97cee73d4557'
assert subprocess.check_output(['git','hash-object',str(reference)],text=True).strip()=='b47ab8e47f45c38688aa71a9df5e95a59577b3b1'
old=Image.open(target).convert('RGB')
ref=Image.open(reference).convert('RGB')
w,h=old.size
assert w*3==h
rw,rh=ref.size
# Sample the pale gold of the existing EMMANUEL side lettering.
roi=np.asarray(ref.crop((round(rw*.739),round(rh*.130),round(rw*.771),round(rh*.209))))
pix=roi.reshape(-1,3).astype(int)
selected=pix[(pix[:,0]>170)&(pix[:,1]>140)&(pix[:,0]>pix[:,2]+22)&(pix[:,1]>pix[:,2]+12)]
rgb=tuple(int(v) for v in np.median(selected,axis=0)) if len(selected)>20 else (222,191,137)
# Cinzel Regular, matching the narrow serif, uppercase glyphs,
# clockwise rotation and generous tracking of the reference.
s=4
font=ImageFont.truetype('/tmp/Cinzel.ttf',round(w*.033*s))
label='Born again'
display=label.upper()
tracking=w*.003*s
widths=[font.getlength(c) for c in display]
m=Image.new('L',(round(sum(widths)+tracking*(len(display)-1))+40,round(w*.09*s)),0)
d=ImageDraw.Draw(m)
x=12
for c,cw in zip(display,widths):
    d.text((x,10),c,font=font,fill=255)
    x+=cw+tracking
m=m.crop(m.getbbox()).transpose(Image.Transpose.ROTATE_270)
m=m.resize((round(w*.024),round(m.height/m.width*w*.024)),Image.Resampling.LANCZOS)
# Only the narrow side-title column immediately left of calligraphy.
x,y=round(w*.759),round(h*.231)
assert x+m.width<round(w*.79) and y+m.height<round(h*.32)
alpha=Image.new('L',old.size,0)
alpha.paste(m,(x,y))
new=Image.composite(Image.new('RGB',old.size,rgb),old,alpha)
a,b=np.asarray(old),np.asarray(new)
allowed=np.asarray(alpha)>0
assert not np.any(np.any(a!=b,axis=2)&~allowed)
published=Path('imprint-preview/bp-1-08-front.png')
base=Image.open(published).convert('RGB')
assert base.size==old.size
base_pixels=np.asarray(base)
assert np.array_equal(base_pixels[allowed],a[allowed]), 'side title region changed since approved proof'
combined=Image.composite(new,base,alpha.point(lambda v: 255 if v else 0))
assert np.array_equal(np.asarray(combined)[~allowed],base_pixels[~allowed])
combined.save(published)
audit_path=Path('imprint-preview/audit.json')
entries=json.loads(audit_path.read_text())
entry=next(e for e in entries if e['id']=='08')
entry['side_title']={'text':label,'display':display,'edition':'R02','proof_commit':'f6affd0bee392687bb6c47d033925ea06ce13102','box':[x,y,x+m.width,y+m.height],'color':list(rgb),'unchanged_outside_glyphs':True}
audit_path.write_text(json.dumps(entries,ensure_ascii=False,indent=2))
print('BP-1-08 approved Born again R02 side title activated; all other pixels preserved',flush=True)
