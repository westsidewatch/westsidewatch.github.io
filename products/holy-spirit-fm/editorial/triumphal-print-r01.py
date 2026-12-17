"""BP-1-07 only: registered artwork and native typesetting, print R03."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
import numpy as np,cv2,io,math,json,hashlib,sys,cairosvg,subprocess
root=Path('products/holy-spirit-fm')
src=root/'images/festive/bp-1-07-front.png'
art=root/'images/festive/ascension.webp'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert subprocess.check_output(['git','hash-object',str(src)],text=True).strip()=='bb0af32345f684181935d8869dbdd277da106959'
assert sha(art)=='73a5b77d7e4e2cb0f73437626e82f559f4105aa9f4a888be0798a05e254db602'
old=np.array(Image.open(src).convert('RGB'));h,w=old.shape[:2]
assert (w,h)==(682,2048)
original=np.array(Image.open(art).convert('RGB').resize((w,h),Image.Resampling.LANCZOS))
delta=np.max(np.abs(old.astype(np.int16)-original.astype(np.int16)),axis=2)
assert np.median(delta)<=8,('registration',np.median(delta))
exact=np.mean(delta==0)>.8
out=old.copy();allow=np.zeros((h,w),bool)
def support(box):
    l,t,r,b=box; dd=delta[t:b,l:r]
    if exact:
        m=dd>0
    else:
        candidate=(dd>18).astype(np.uint8)
        n,labels,stats,_=cv2.connectedComponentsWithStats(candidate,8)
        keep=np.zeros(n,bool);keep[1:]=stats[1:,cv2.CC_STAT_AREA]>=4
        m=cv2.dilate(keep[labels].astype(np.uint8),np.ones((5,5),np.uint8))>0
    assert 100<m.sum()<m.size*.7,(box,int(m.sum()))
    return m
def erase(box,m):
    l,t,r,b=box;out[t:b,l:r][m]=original[t:b,l:r][m];allow[t:b,l:r]|=m
safe=math.ceil(w*.1)
# Preserve actual artist's strokes, translating them intact rather than recreating them.
box=(25,755,166,1230);l,t,r,b=box
m=support(box);before=old[t:b,l:r].astype(np.float32);paper=original[t:b,l:r].astype(np.float32)
# Project the recorded foreground onto the white-ink direction to recover antialias opacity.
direction=255-paper
a=np.clip(np.sum((before-paper)*direction,axis=2)/np.maximum(np.sum(direction**2,axis=2),1),0,1)
a*=m
# Exclude minor registration noise and retain genuine calligraphic components.
core=(a>.14).astype(np.uint8)
n,labels,stats,_=cv2.connectedComponentsWithStats(core,8)
valid=np.zeros(n,bool);valid[1:]=stats[1:,cv2.CC_STAT_AREA]>=7
core=valid[labels]
s=(cv2.dilate(core.astype(np.uint8),np.ones((3,3),np.uint8))>0)&m
a*=s
yy,xx=np.where(a>.025);assert len(xx)>2500,('calligraphy',len(xx))
ll,tt,rr,bb=int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)
orig_box=(l+ll,t+tt,l+rr,t+bb)
erase(box,s)
alpha=Image.fromarray(np.uint8(np.rint(a[tt:bb,ll:rr]*255)))
script=Image.new('RGBA',alpha.size,(255,255,255,0));script.putalpha(alpha)
dx=max(0,safe+5-orig_box[0]);dy=18
sx,sy=orig_box[0]+dx,orig_box[1]+dy
layer=Image.new('RGBA',(w,h));layer.alpha_composite(script,(sx,sy))
script_box=layer.getbbox()
assert script_box[0]>=safe
# Remove only registered previous reading, Chinese verse and footer glyph supports.
for roi in [(25,1645,657,1857),(65,1890,618,1960),(190,1970,500,2035)]:
    erase(roi,support(roi))
phrases=['基督耶穌','捨生取義','凱旋而歸','旗開得勝']
zh='藉著我們的主耶穌基督得勝'
zhref='哥林多前書 15:57'
needed=set(''.join(phrases)+zh+zhref);glyph={};font_hashes={}
for p in sorted(Path(sys.argv[1]).glob('*.woff2')):
    with TTFont(p,lazy=True) as f:
        found={c for c in needed if ord(c) in (f.getBestCmap() or {})}
        if found:
            name=' '.join(f['name'].getDebugName(k) or '' for k in (1,4,6,16))
            assert 'zhuque' in name.lower() or '朱雀' in name
            f.flavor=None;buf=io.BytesIO();f.save(buf)
            for c in found:glyph[c]=buf.getvalue();font_hashes[c]=sha(p)
            needed-=found
    if not needed:break
assert not needed,needed
cinzel=Path(sys.argv[2]);assert 'cinzel' in TTFont(cinzel)['name'].getDebugName(1).lower()
def px(pt):return math.ceil(w*25.4*pt/(50*72))
z=px(9);e=px(8.22);rs=px(6.5)
ef=ImageFont.truetype(str(cinzel),e);rf=ImageFont.truetype(str(cinzel),rs)
white=(255,255,255,255);red=(151,63,49,255)
from print_uniform import side_mask
heading=side_mask('TRIUMPHAL',cinzel,26)
tx=script_box[2]+10;ty=script_box[1]+76
title=Image.new('RGBA',(w,h));title.paste(white,(tx,ty,tx+heading.width,ty+heading.height),heading)
title_box=title.getbbox();assert title_box[0]>script_box[2]
layer.alpha_composite(title)
# Choose a jointly readable title position using actual restored artwork pixels.
# Search translations only; the original brushstroke alpha is never rescaled.
def contrast_place(img, shifts, name):
    bounds=img.getbbox()
    l,t,r,b=bounds
    rgba=np.asarray(img.crop(bounds))
    weight=rgba[:,:,3].astype(np.float32)/255
    # Evaluate white-ink support, excluding the red ornament.
    weight*=np.min(rgba[:,:,:3],axis=2)>235
    weight*=weight>.12
    assert weight.sum()>0,name
    weights=weight[weight>0]
    def metric(dx,dy):
        x,y=l+dx,t+dy
        bg=out[y:y+b-t,x:x+r-l].astype(np.float32)/255
        linear=np.where(bg<=.04045,bg/12.92,((bg+.055)/1.055)**2.4)
        lum=linear@np.array([.2126,.7152,.0722],np.float32)
        cr=1.05/(lum[weight>0]+.05)
        poor=float(np.average(cr<3,weights=weights))
        good=float(np.average(cr>=4.5,weights=weights))
        score=float(np.average(np.log(cr),weights=weights))+good*.55-poor*.9
        return score,poor,good
    candidates=[]
    for dx,dy in shifts:
        if l+dx<safe or t+dy<safe or r+dx>w-safe or b+dy>h-safe:continue
        score,poor,good=metric(dx,dy)
        candidates.append((score-.00065*(abs(dx)+abs(dy)),dx,dy,poor,good))
    assert candidates,name
    _,dx,dy,poor,good=max(candidates)
    moved=Image.new('RGBA',(w,h));moved.alpha_composite(img.crop(bounds),(l+dx,t+dy))
    return moved,(dx,dy),dict(low_contrast_fraction=round(poor,4),high_contrast_fraction=round(good,4),baseline_low_contrast_fraction=round(metric(0,0)[1],4))
layer,heading_shift,heading_contrast=contrast_place(layer,[(0,0)],'heading')
def shifted(bounds,shift):
    x,y=shift;return (bounds[0]+x,bounds[1]+y,bounds[2]+x,bounds[3]+y)
script_box=shifted(script_box,heading_shift);title_box=shifted(title_box,heading_shift)
dx+=heading_shift[0];dy+=heading_shift[1]
reading=Image.new('RGBA',(w,h));d=ImageDraw.Draw(reading)
pitch=math.ceil(z*1.13);left=safe+9;sep=left+4*pitch+9;right=w-safe-6
ex=sep+12;ew=right-ex;axis=(ex+right)/2
def wrap(value,font):
    rows=[];line=''
    for word in value.split():
        q=(line+' '+word).strip()
        if line and d.textlength(q,font=font)>ew:rows.append(line);line=word
        else:line=q
    if line:rows.append(line)
    assert all(d.textlength(row,font=font)<=ew for row in rows),(rows,ew)
    return rows
rows=wrap('VICTORY THROUGH OUR LORD JESUS CHRIST.',ef)
refs=wrap('1 CORINTHIANS 15:57',rf)
lh=math.ceil(e*1.14);rh=math.ceil(rs*1.12);eh=len(rows)*lh+8+len(refs)*rh
height=max(4*pitch,eh);top=1865-height
assert top>=1560,(top,height,rows,refs)
cy=top+height/2
ink_top=top+3
for j,p in enumerate(phrases):
    col=Image.new('RGBA',(w,h));cd=ImageDraw.Draw(col)
    for k,c in enumerate(p):
        f=ImageFont.truetype(io.BytesIO(glyph[c]),z)
        cd.text((left+(3-j+.5)*pitch,top+(k+.5)*pitch),c,font=f,fill=white,anchor='mm')
    bb=col.getbbox()
    reading.alpha_composite(col.crop(bb),(bb[0],ink_top))
d.line((sep,top+3,sep,top+height-3),fill=red,width=4)
d.polygon([(sep-8,cy),(sep,cy-8),(sep+8,cy),(sep,cy+8)],fill=red)
en=Image.new('RGBA',(w,h));ed=ImageDraw.Draw(en)
yy=top
for row in rows:
    ed.text((axis,yy),row,font=ef,fill=white,anchor='mt');yy+=lh
yy+=8
for row in refs:
    ed.text((axis,yy),row,font=rf,fill=white,anchor='mt');yy+=rh
bb=en.getbbox()
reading.alpha_composite(en.crop(bb),(bb[0],ink_top))
reading,reading_shift,reading_contrast=contrast_place(reading,[(0,-8)],'reading')
reading_box=reading.getbbox()
assert reading_box[3]<1875,(reading_box,rows,refs)
layer.alpha_composite(reading)
# Chinese scripture and its immediately adjacent reference, both centered.
def chinese_line(value,size,y):
    fs=[ImageFont.truetype(io.BytesIO(glyph[c]),size) for c in value]
    widths=[f.getlength(c) for f,c in zip(fs,value)]
    total=sum(widths);assert total<=w-2*safe-8,(value,total)
    x=(w-total)/2
    a=Image.new('RGBA',(w,h));dr=ImageDraw.Draw(a)
    for c,f,step in zip(value,fs,widths):
        dr.text((x+step/2,y),c,font=f,fill=white,anchor='mm');x+=step
    layer.alpha_composite(a);return a.getbbox()
zh_box=chinese_line(zh,px(7.2),1897)
ref_box=chinese_line(zhref,px(6.5),1930)
assert zh_box[1]>reading_box[3]+5 and ref_box[1]>zh_box[3],(reading_box,zh_box,ref_box)
# Canonical English vector wordmark only, centered inside trim safety.
svg=(root/'editorial/en-imprints/brand.svg').read_text()
brand=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=round(w*.38)))).convert('RGBA').getchannel('A')
brand=brand.crop(brand.getbbox())
if brand.height>20:brand=brand.resize((round(brand.width*20/brand.height),20),Image.Resampling.LANCZOS)
bx=(w-brand.width)//2;by=h-safe-brand.height-3
brand_layer=Image.new('RGBA',(w,h));brand_layer.paste(white,(bx,by,bx+brand.width,by+brand.height),brand)
brand_box=brand_layer.getbbox();assert brand_box[1]>ref_box[3]+2,(brand_box,ref_box)
layer.alpha_composite(brand_layer)
for name,bounds in [('script',script_box),('title',title_box),('reading',reading_box),('scripture',zh_box),('reference',ref_box),('brand',brand_box)]:
    assert bounds[0]>=safe and bounds[1]>=safe and bounds[2]<=w-safe and bounds[3]<=h-safe,(name,bounds,safe)
allow|=np.asarray(layer)[:,:,3]>0
final=np.array(Image.alpha_composite(Image.fromarray(out).convert('RGBA'),layer).convert('RGB'))
assert not np.any(np.any(final!=old,axis=2)&~allow)
p=Path('triumphal-proof');p.mkdir(exist_ok=True)
target=p/'bp-1-07-front.png';Image.fromarray(final).save(target,dpi=(w*25.4/50,h*25.4/150))
Image.fromarray(final).crop((0,1400,w,h)).save(p/'bp-1-07-detail.png')
Image.fromarray(final).crop((0,max(0,script_box[1]-35),min(w,title_box[2]+35),min(h,max(script_box[3],title_box[3])+35))).save(p/'bp-1-07-heading.png')
audit=dict(id='07',revision='Triumphal-print-R03',heading_contrast=heading_contrast,reading_contrast=reading_contrast,reading_translation=reading_shift,canvas=[w,h],trim_mm=[50,150],safe_px=safe,chinese_pt=round(z*50*72/(w*25.4),2),english_pt=round(e*50*72/(w*25.4),2),source_sha256=sha(src),art_sha256=sha(art),front_sha256=sha(target),script_box=script_box,script_translation=[dx,dy],title_box=title_box,reading_box=reading_box,chinese_scripture_box=zh_box,chinese_reference_box=ref_box,brand_box=brand_box,all_text_bounds_inside_5mm=True,outside_edit_support_identical=True,white_ink=True,no_backing_panel=True,phrases=phrases,verse='VICTORY THROUGH OUR LORD JESUS CHRIST.',reference='1 CORINTHIANS 15:57',font_sources=font_hashes,cinzel_sha256=sha(cinzel),visual_approval='pending')
(p/'bp-1-07-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
(p/'index.html').write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>凱旋而歸｜R03印刷校樣</title><style>body{margin:24px;background:#eee9df;color:#302a23;font:16px system-ui}img{width:min(100%,682px);height:auto}a{color:#903d32}</style><h1>凱旋而歸 · TRIUMPHAL</h1><p>50 × 150 mm · 5 mm安全線 · R03獨立校樣，非正式發布</p><p><a href="bp-1-07-detail.png">文字區放大</a> · <a href="bp-1-07-heading.png">題名放大</a> · <a href="bp-1-07-audit.json">驗收數據</a></p><a href="bp-1-07-front.png"><img src="bp-1-07-front.png" alt="凱旋而歸完整校樣"></a></html>')
print(json.dumps(audit,ensure_ascii=False),flush=True)
