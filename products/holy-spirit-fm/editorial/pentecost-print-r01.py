"""BP-1-02 only: native typography over registered canonical artwork."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
import numpy as np,cv2,io,math,json,hashlib,sys,cairosvg,subprocess
from print_uniform import side_mask
root=Path('products/holy-spirit-fm');src=root/'images/festive/bp-1-02-front.jpg';art=root/'images/festive/five-blessings.webp'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert subprocess.check_output(['git','hash-object',str(src)],text=True).strip()=='412e00fc4a906595c86ffc7c020700238fb8dbd6'
assert sha(art)=='6265227f693636ff99b9e2cfb12db2e9f4a2346ef999d81bbe26ce6fc36b9319'
old=np.array(Image.open(src).convert('RGB'));h,w=old.shape[:2]
original=np.array(Image.open(art).convert('RGB').resize((w,h),Image.Resampling.LANCZOS))
delta=np.max(np.abs(old.astype(np.int16)-original.astype(np.int16)),axis=2)
assert np.median(delta)<=10,('registration',float(np.median(delta)))
safe=math.ceil(w*.1); safe_y=math.ceil(h/30)
# Extract artist's existing inlaid calligraphy, not a newly drawn typeface.
l,t,r,b=[round(v) for v in (.72*w,.13*h,.93*w,.375*h)]
patch=old[t:b,l:r];paper=original[t:b,l:r];dd=delta[t:b,l:r]
cand=(dd>32).astype(np.uint8)
n,lab,stats,_=cv2.connectedComponentsWithStats(cand,8)
valid=np.zeros(n,bool);valid[1:]=stats[1:,cv2.CC_STAT_AREA]>=18
core=valid[lab];support=cv2.dilate(core.astype(np.uint8),np.ones((3,3),np.uint8))>0
# Preserve original multicolour stroke pixels; soften only the existing edge.
alpha=np.clip((dd.astype(float)-10)/40,0,1)*support
yy,xx=np.where(alpha>.03);assert len(xx)>3000
ll,tt,rr,bb=xx.min(),yy.min(),xx.max()+1,yy.max()+1
script=Image.fromarray(patch[tt:bb,ll:rr]).convert('RGBA')
script.putalpha(Image.fromarray(np.rint(alpha[tt:bb,ll:rr]*255).astype(np.uint8)))
sx=min(l+int(ll),w-safe-5-script.width);sy=t+int(tt)
layer=Image.new('RGBA',(w,h));layer.alpha_composite(script,(sx,sy))
script_box=layer.getbbox();assert script_box[0]>=safe and script_box[2]<=w-safe
phrases=['同心同德','聖靈澆灌','聖靈充滿','聖靈果子']
zh='他們就都被聖靈充滿';zhref='使徒行傳 2:4'
verse='AND THEY WERE ALL FILLED WITH THE HOLY GHOST.';ref='ACTS 2:4'
needed=set(''.join(phrases)+zh+zhref);glyph={};sources={}
for p in sorted(Path(sys.argv[1]).glob('*.woff2')):
    with TTFont(p,lazy=True) as f:
        found={c for c in needed if ord(c) in (f.getBestCmap() or {})}
        if found:
            name=' '.join(f['name'].getDebugName(k) or '' for k in (1,4,6,16))
            assert 'zhuque' in name.lower() or '朱雀' in name
            f.flavor=None;buf=io.BytesIO();f.save(buf)
            for c in found:glyph[c]=buf.getvalue();sources[c]=sha(p)
            needed-=found
    if not needed:break
assert not needed,needed
cinzel=Path(sys.argv[2]);assert 'cinzel' in TTFont(cinzel)['name'].getDebugName(1).lower()
def px(pt):return math.ceil(w*25.4*pt/(50*72))
z=px(9);e=px(8.22);rs=px(6.5);ef=ImageFont.truetype(str(cinzel),e);rf=ImageFont.truetype(str(cinzel),rs)
ink=(250,238,215,255);red=(151,63,49,255)
heading=side_mask('PENTECOST',cinzel,round(w*.035))
tx=script_box[0]-heading.width-15;ty=script_box[1]+round(h*.035)
title=Image.new('RGBA',(w,h));title.paste(ink,(tx,ty,tx+heading.width,ty+heading.height),heading)
title_box=title.getbbox();assert title_box[2]<script_box[0]
layer.alpha_composite(title)
# Same visible-ink top alignment as the approved Triumphal R03.
# R02: central star-ray axis; symmetric visible-ink gaps and vertical centering.
reading=Image.new('RGBA',(w,h));d=ImageDraw.Draw(reading)
pitch=math.ceil(z*1.13);sep=w//2;gap=22;ew=min(sep-safe,w-safe-sep)-gap-5
def wrap(s,f):
    rows=[];line=''
    for word in s.split():
        q=(line+' '+word).strip()
        if line and d.textlength(q,font=f)>ew:rows.append(line);line=word
        else:line=q
    if line:rows.append(line)
    if len(rows)>1 and len(rows[-1].split())==1:
        words=rows[-2].split()
        if len(words)>2 and d.textlength(words[-1]+' '+rows[-1],font=f)<=ew:
            rows[-2]=' '.join(words[:-1]);rows[-1]=words[-1]+' '+rows[-1]
    assert all(d.textlength(row,font=f)<=ew for row in rows),(rows,ew)
    return rows
cn=Image.new('RGBA',(w,h))
for j,p in enumerate(phrases):
    col=Image.new('RGBA',(w,h));cd=ImageDraw.Draw(col)
    for k,c in enumerate(p):
        f=ImageFont.truetype(io.BytesIO(glyph[c]),z)
        cd.text((80+(3-j+.5)*pitch,80+(k+.5)*pitch),c,font=f,fill=ink,anchor='mm')
    bb=col.getbbox();cn.alpha_composite(col.crop(bb),(bb[0],80))
cn=cn.crop(cn.getbbox())
rows=wrap(verse,ef);refs=wrap(ref,rf);lh=math.ceil(e*1.13);rh=math.ceil(rs*1.12)
en=Image.new('RGBA',(w,h));ed=ImageDraw.Draw(en);yy=80
for row in rows:ed.text((w//2,yy),row,font=ef,fill=ink,anchor='mt');yy+=lh
yy+=8
for row in refs:ed.text((w//2,yy),row,font=rf,fill=ink,anchor='mt');yy+=rh
en=en.crop(en.getbbox())
height=max(cn.height,en.height);top=round(h*.898)-height;mid=top+height//2
cx=sep-gap-cn.width;cy=top+(height-cn.height)//2
ex=sep+gap;ey=top+(height-en.height)//2
assert cx>=safe and ex+en.width<=w-safe,(cx,ex,en.width,safe)
reading.alpha_composite(cn,(cx,cy));reading.alpha_composite(en,(ex,ey))
d.line((sep,top,sep,top+height-1),fill=red,width=4)
d.polygon([(sep-7,mid),(sep,mid-7),(sep+7,mid),(sep,mid+7)],fill=red)
reading_box=reading.getbbox();layer.alpha_composite(reading)
alignment=dict(axis_x=sep,axis_basis='canvas centre; star-ray registration requires visual review',left_gap_px=sep-(cx+cn.width),right_gap_px=ex-sep,chinese_center_y=cy+cn.height/2,english_center_y=ey+en.height/2)
assert alignment['left_gap_px']==alignment['right_gap_px'] and abs(alignment['chinese_center_y']-alignment['english_center_y'])<=1
def chinese_line(value,size,y):
    fs=[ImageFont.truetype(io.BytesIO(glyph[c]),size) for c in value];widths=[f.getlength(c) for f,c in zip(fs,value)]
    x=(w-sum(widths))/2;a=Image.new('RGBA',(w,h));dr=ImageDraw.Draw(a)
    for c,f,step in zip(value,fs,widths):
        dr.text((x+step/2,y),c,font=f,fill=ink,anchor='mm');x+=step
    layer.alpha_composite(a);return a.getbbox()
zh_box=chinese_line(zh,px(7.2),round(h*.917)+21)
ref_box=None # Omit only bottom Chinese scripture citation
svg=(root/'editorial/en-imprints/brand.svg').read_text()
brand=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=round(w*.38)))).convert('RGBA').getchannel('A')
brand=brand.crop(brand.getbbox())
if brand.height>round(w*.027):brand=brand.resize((round(brand.width*round(w*.027)/brand.height),round(w*.027)),Image.Resampling.LANCZOS)
bx=(w-brand.width)//2;by=h-round(h*5.3/150)-brand.height
bl=Image.new('RGBA',(w,h));bl.paste(ink,(bx,by,bx+brand.width,by+brand.height),brand)
brand_box=bl.getbbox();layer.alpha_composite(bl)
assert reading_box[3]+7<zh_box[1] and zh_box[3]<brand_box[1],(reading_box,zh_box,brand_box)
footer_gap_mm=(brand_box[1]-zh_box[3])*150/h
footer_bottom_mm=(h-brand_box[3])*150/h
assert abs(footer_gap_mm-3.22)<.13 and abs(footer_bottom_mm-5.3)<.07,(footer_gap_mm,footer_bottom_mm)
for name,bb in [('script',script_box),('title',title_box),('reading',reading_box),('zh',zh_box),('brand',brand_box)]:
    assert bb[0]>=safe and bb[2]<=w-safe and bb[1]>=safe_y and bb[3]<=h-safe_y,(name,bb,safe,safe_y)
final=np.array(Image.alpha_composite(Image.fromarray(original).convert('RGBA'),layer).convert('RGB'))
assert not np.any(np.any(final!=original,axis=2)&(np.asarray(layer)[:,:,3]==0))
p=Path('pentecost-proof');p.mkdir(exist_ok=True)
target=p/'bp-1-02-front.png';Image.fromarray(final).save(target,dpi=(w*25.4/50,h*25.4/150))
Image.fromarray(final).crop((0,round(h*.76),w,h)).save(p/'bp-1-02-detail.png')
Image.fromarray(final).crop((max(0,title_box[0]-30),script_box[1]-30,w,script_box[3]+30)).save(p/'bp-1-02-heading.png')
audit=dict(id='02',revision='Pentecost-print-R04',canvas=[w,h],trim_mm=[50,150],safe_px=[safe,safe_y],chinese_pt=round(z*50*72/(w*25.4),2),english_pt=round(e*50*72/(w*25.4),2),source_sha256=sha(src),art_sha256=sha(art),front_sha256=sha(target),script_box=script_box,title_box=title_box,reading_box=reading_box,chinese_scripture_box=zh_box,reference_box=ref_box,brand_box=brand_box,footer_gap_mm=footer_gap_mm,footer_bottom_mm=footer_bottom_mm,footer_reference='Triumphal R04 approved-layout geometry',all_text_bounds_inside_5mm=True,original_art_unchanged_outside_lettering=True,original_calligraphy_extraction='registered source pixel mask; visual review required',reading_center_alignment=True,axis_alignment=alignment,phrases=phrases,verse=verse,reference=ref,lines=rows,font_sources=sources,cinzel_sha256=sha(cinzel),visual_approval='pending')
(p/'bp-1-02-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
(p/'index.html').write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>五福臨門｜R04</title><style>body{margin:24px;background:#eee9df;color:#302a23;font:16px system-ui}img{width:min(100%,682px);height:auto}a{color:#903d32}</style><h1>五福臨門 · PENTECOST</h1><p>50 × 150 mm · 5 mm安全線 · R04獨立校樣</p><p><a href="bp-1-02-heading.png">題名放大</a> · <a href="bp-1-02-detail.png">文字區放大</a> · <a href="bp-1-02-audit.json">驗收</a></p><a href="bp-1-02-front.png"><img src="bp-1-02-front.png"></a></html>')
print(json.dumps(audit,ensure_ascii=False),flush=True)

# Six-leaf footer comparison at identical physical scale; never alter other approved fronts.
# Use exact pinned approved proof images; BP-1-03 is the current production edition, not yet print-revised.
sources6={
 '01':('https://523e633b.holy-spirit-fm.pages.dev/bp-1-01-front.png','0e2bbdfcfe66663e31513b99e400f7914fd4284e4899934e1fd6dd4541d482d3'),
 '02':(None,sha(target)),
 '03':('https://holy-spirit-fm.pages.dev/images/festive/imprint-r02/bp-1-03-front.png',None),
 '07':('https://b040eb53.holy-spirit-fm.pages.dev/bp-1-07-front.png','8c7e760fb6dfe9f9abe4a9cf2c904dd7b8d9edc0b2ecd30bbe98c016aa45f23d'),
 '08':('https://523e633b.holy-spirit-fm.pages.dev/bp-1-08-front.png','06a23fe7fd495958a3a5e5618c987f321c80e90612e1153419164ec858db0acd'),
 '09':('https://de742c74.holy-spirit-fm.pages.dev/bp-1-09-front.png','faf561833de1bee05ef39ad543d04124703d9d175903874b90b5b98fc140a4ae')
}
try:
    from tempfile import TemporaryDirectory
    with TemporaryDirectory() as tmp:
        ww,hh=400,1200; strip=240; gutter=14; margin=30
        sheet=Image.new('RGB',(6*ww+5*gutter+2*margin,hh+110),(245,242,235))
        detail=Image.new('RGB',(6*ww+5*gutter+2*margin,strip+110),(245,242,235))
        ds=ImageDraw.Draw(sheet);dd=ImageDraw.Draw(detail)
        font=ImageFont.truetype(str(cinzel),18);small=ImageFont.truetype(str(cinzel),14)
        comparison=[]
        for i,(id,(url,expected)) in enumerate(sources6.items()):
            fp=target if url is None else Path(tmp)/f'{id}.png'
            if url:subprocess.run(['curl','-fL','--retry','2','--max-time','30',url,'-o',str(fp)],check=True)
            if expected:assert sha(fp)==expected,(id,'source checksum')
            im=Image.open(fp).convert('RGB');native_w,native_h=im.size
            normalized=im.resize((800,2400),Image.Resampling.LANCZOS)
            gray=np.asarray(normalized.convert('L'),dtype=np.float32)[2150:2400,100:700]
            high=gray-cv2.GaussianBlur(gray,(0,0),2)
            base=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=500))).convert('RGBA').getchannel('A');base=base.crop(base.getbbox())
            best=(-1,None)
            for tw in range(200,337,4):
                for th in range(11,28):
                    a=np.asarray(base.resize((tw,th),Image.Resampling.LANCZOS),dtype=np.float32)
                    a=a-cv2.GaussianBlur(a,(0,0),2)
                    result=cv2.matchTemplate(high,a,cv2.TM_CCOEFF_NORMED)
                    mn,mx,ml,xl=cv2.minMaxLoc(result)
                    score,loc=(mx,xl) if mx>=-mn else (-mn,ml)
                    # Prefer centered candidates; the canonical mark is horizontally centered.
                    if abs(loc[0]+100+tw/2-400)>18:continue
                    if score>best[0]:best=(score,(loc[0]+100,loc[1]+2150,tw,th))
            score,box=best
            known=None
            if id=='02':known=(h-brand_box[3])*150/h
            if id=='07':known=(2048-1976)*150/2048
            measurement=known if known is not None else ((2400-box[1]-box[3])*150/2400 if box and score>=.50 else None)
            x=margin+i*(ww+gutter);y=46
            sm=normalized.resize((ww,hh),Image.Resampling.LANCZOS)
            sheet.paste(sm,(x,y));detail.paste(sm.crop((0,hh-strip,ww,hh)),(x,y))
            label=f'BP-1-{id}'+('  R04' if id in ('02','07') else '')
            for dr in (ds,dd):dr.text((x+ww/2,18),label,font=font,fill=(48,42,35),anchor='mt')
            # Put ruler marks in gutters, not over the artwork.
            for dr,yy in ((ds,y+hh-round(hh*5.3/150)),(dd,y+strip-round(hh*5.3/150))):
                dr.line((x-7,yy,x,yy),fill=(155,52,38),width=2)
                dr.line((x+ww,yy,x+ww+7,yy),fill=(155,52,38),width=2)
            caption=('bottom %.2f mm'%measurement) if measurement is not None else 'manual verification'
            ds.text((x+ww/2,y+hh+13),caption,font=small,fill=(48,42,35),anchor='mt')
            dd.text((x+ww/2,y+strip+13),caption,font=small,fill=(48,42,35),anchor='mt')
            comparison.append(dict(id=id,source=url or 'R04 local proof',source_sha256=sha(fp),native_size=[native_w,native_h],bottom_mm=measurement,match_score=round(score,4),template_box=box,measurement_basis='native layer bounds' if known is not None else 'template estimate; verify visually',changed=(id=='02')))
        sheet.save(p/'six-fronts-footer-alignment.png')
        detail.save(p/'six-footer-alignment-detail.png')
        (p/'six-footer-alignment.json').write_text(json.dumps(comparison,ensure_ascii=False,indent=2))
        print('SIX FOOTER COMPARISON',json.dumps(comparison,ensure_ascii=False),flush=True)
        html=(p/'index.html').read_text()
        (p/'index.html').write_text(html.replace('</html>','<p><a href="six-fronts-footer-alignment.png">六張全幅並列</a> · <a href="six-footer-alignment-detail.png">六張落款比較</a> · <a href="six-footer-alignment.json">落款測量</a></p></html>'))
except Exception as exc:
    print('SIX FOOTER COMPARISON INCOMPLETE',repr(exc),flush=True)
    (p/'six-footer-alignment-error.txt').write_text(str(exc))
