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


# Five-leaf footer master: use Emmanuel native type geometry; BP-1-09 is untouched.
from tempfile import TemporaryDirectory
from PIL import ImageFilter
master_h=2172;master_w=724;master_font=46;master_y=2034;master_pitch=54
master_brand_bottom_mm=5.625
items={
 '01':('https://523e633b.holy-spirit-fm.pages.dev/bp-1-01-front.png','0e2bbdfcfe66663e31513b99e400f7914fd4284e4899934e1fd6dd4541d482d3',None,None,None,None),
 '02':(None,sha(target),'five-blessings.webp','他們就都被聖靈充滿',(250,238,215,255),[200,2190,605,2320]),
 '03':('https://holy-spirit-fm.pages.dev/images/festive/imprint-r02/bp-1-03-front.png','4de84e4d22e4bc534b03347de3c5b8d5e37c7c52de01a5acc6f1e6e79b46174f','rehoboth.webp','我們必在這地昌盛',(245,232,203,255),[125,2200,690,2345]),
 '07':('https://b040eb53.holy-spirit-fm.pages.dev/bp-1-07-front.png','8c7e760fb6dfe9f9abe4a9cf2c904dd7b8d9edc0b2ecd30bbe98c016aa45f23d','ascension.webp','藉著我們的主耶穌基督得勝',(255,255,255,255),[105,1870,575,1985]),
 '08':('https://523e633b.holy-spirit-fm.pages.dev/bp-1-08-front.png','06a23fe7fd495958a3a5e5618c987f321c80e90612e1153419164ec858db0acd','born-of-the-spirit.webp','人若不重生，就不能見神的國',(80,59,43,255),[100,2038,625,2140]),
 '09':('https://de742c74.holy-spirit-fm.pages.dev/bp-1-09-front.png','faf561833de1bee05ef39ad543d04124703d9d175903874b90b5b98fc140a4ae',None,None,None,None)
}
needed5=set(''.join(v[3] or '' for v in items.values()))-set(glyph)
for fontpath in sorted(Path(sys.argv[1]).glob('*.woff2')):
    if not needed5:break
    with TTFont(fontpath,lazy=True) as ft:
        found={c for c in needed5 if ord(c) in (ft.getBestCmap() or {})}
        if found:
            assert 'zhuque' in ' '.join(ft['name'].getDebugName(k) or '' for k in (1,4,6,16)).lower() or '朱雀' in ' '.join(ft['name'].getDebugName(k) or '' for k in (1,4,6,16))
            ft.flavor=None;buf=io.BytesIO();ft.save(buf)
            for c in found:glyph[c]=buf.getvalue()
            needed5-=found
assert not needed5,needed5
ww,hh=400,1200;strip=240;gutter=14;margin=30
sheet=Image.new('RGB',(6*ww+5*gutter+2*margin,hh+100),(245,242,235))
detail=Image.new('RGB',(6*ww+5*gutter+2*margin,strip+100),(245,242,235))
ds=ImageDraw.Draw(sheet);ddraw=ImageDraw.Draw(detail);labfont=ImageFont.truetype(str(cinzel),18)
records=[]
with TemporaryDirectory() as tmp:
    for i,(id,(url,expected,artname,versezh,color,box)) in enumerate(items.items()):
        fp=target if url is None else Path(tmp)/f'{id}.png'
        if url:subprocess.run(['curl','-fL','--retry','3','--max-time','40',url,'-o',str(fp)],check=True)
        assert sha(fp)==expected,(id,'pinned source hash')
        img=Image.open(fp).convert('RGB');W,H=img.size
        source=np.array(img);new=source.copy()
        if artname:
            clean=np.array(Image.open(root/'images/festive'/artname).convert('RGB').resize((W,H),Image.Resampling.LANCZOS))
            L,T,R,B=box
            diff=np.max(np.abs(source[T:B,L:R].astype(np.int16)-clean[T:B,L:R].astype(np.int16)),axis=2)
            assert np.median(diff)<12,(id,'registered footer source',float(np.median(diff)))
            # Restore actual old text support from registered clean artwork; no new texture or inpainting.
            if id in ('02','07'):
                support=diff>0
            else:
                count,labels,stats,_=cv2.connectedComponentsWithStats((diff>13).astype(np.uint8),8)
                keep=np.zeros(count,bool);keep[1:]=stats[1:,cv2.CC_STAT_AREA]>=4
                support=cv2.dilate(keep[labels].astype(np.uint8),np.ones((7,7),np.uint8))>0
            assert support.sum()>300,(id,'old lettering support empty')
            new[T:B,L:R][support]=clean[T:B,L:R][support]
            allowed=np.zeros((H,W),bool);allowed[T:B,L:R]=support
            # Identical physical type size and native mm anchor to Emmanuel. Fit long lines by letter spacing only.
            fs=round(master_font*W/master_w);cy=round(master_y*H/master_h)
            fontmap=[ImageFont.truetype(io.BytesIO(glyph[c]),fs) for c in versezh]
            max_pitch=(W*.8-fs-4)/max(1,len(versezh)-1)
            pitch5=min(master_pitch*W/master_w,max_pitch)
            overlay=Image.new('RGBA',(W,H));od=ImageDraw.Draw(overlay)
            for j,(ch,face) in enumerate(zip(versezh,fontmap)):
                od.text((W/2+(j-(len(versezh)-1)/2)*pitch5,cy),ch,font=face,fill=color,anchor='mm')
            cb=overlay.getbbox()
            # Center the actual visible ink (not merely character cells).
            shift=round(W/2-(cb[0]+cb[2])/2)
            if shift:
                centered=Image.new('RGBA',(W,H));centered.alpha_composite(overlay,(shift,0));overlay=centered;cb=overlay.getbbox()
            brand5=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=round(275*W/master_w)))).convert('RGBA').getchannel('A')
            brand5=brand5.crop(brand5.getbbox())
            # Use common physical mark dimensions and bottom edge.
            brand5.thumbnail((round(275*W/master_w),round(18*H/master_h)),Image.Resampling.LANCZOS)
            bx5=(W-brand5.width)//2;by5=H-round(H*master_brand_bottom_mm/150)-brand5.height
            mark=Image.new('RGBA',(W,H));mark.paste(color,(bx5,by5,bx5+brand5.width,by5+brand5.height),brand5)
            mb=mark.getbbox()
            assert cb[0]>=math.ceil(W*.1) and cb[2]<=W-math.ceil(W*.1) and cb[3]<mb[1],(id,'text clearance',cb,mb)
            assert mb[3]<=H-math.ceil(H/30)
            overlay.alpha_composite(mark)
            allowed|=np.asarray(overlay)[:,:,3]>0
            new=np.array(Image.alpha_composite(Image.fromarray(new).convert('RGBA'),overlay).convert('RGB'))
            assert not np.any(np.any(new!=source,axis=2)&~allowed),(id,'outside footer support')
            if id=='08':
                # Locate full original reference, including any part now overlapping
                # the aligned Chinese line. Translate registered original lettering.
                L8,T8,R8,B8=round(W*.20),round(H*.887),round(W*.80),round(H*.941)
                dark=np.maximum(clean[T8:B8,L8:R8,1].astype(np.float32)-source[T8:B8,L8:R8,1].astype(np.float32),0)
                best=(-1,None,None)
                for sz in range(28,43):
                    test=Image.new('L',(500,100));td=ImageDraw.Draw(test)
                    td.text((5,5),'JOHN 3:3',font=ImageFont.truetype(str(cinzel),sz),fill=255,anchor='lt')
                    test=test.crop(test.getbbox());ta=np.asarray(test,dtype=np.float32)
                    result=cv2.matchTemplate(dark,ta,cv2.TM_CCOEFF_NORMED)
                    _,score,_,loc=cv2.minMaxLoc(result)
                    if score>best[0]:best=(score,loc,test)
                score,loc,mask8=best
                ox=L8+loc[0];oy=T8+loc[1];ow,oh=mask8.size
                oldbbox=(ox,oy,ox+ow,oy+oh)
                print('BORN AGAIN citation candidate',score,oldbbox,'Chinese',cb,flush=True)
                assert score>.55,(id,'citation registration',score,oldbbox)
                shift_y=-max(8,round(H*.006)- (cb[1]-oldbbox[3]))
                assert -55<=shift_y<=-8,(id,'citation shift',shift_y)
                # Source is exactly registered in this band; retain the original
                # colored glyph pixels as residuals, and restore only old support.
                full=Image.new('L',(W,H));full.paste(mask8,(ox,oy))
                maskold=np.asarray(full.filter(ImageFilter.MaxFilter(5)))>0
                delta8=(source.astype(np.int16)-clean.astype(np.int16))*maskold[...,None]
                # Reapply the aligned footer overlay only on restored old support.
                plain=np.array(Image.alpha_composite(Image.fromarray(clean).convert('RGBA'),overlay).convert('RGB'))
                new[maskold]=plain[maskold]
                movedmask=np.zeros_like(maskold);movedmask[:shift_y]=maskold[-shift_y:]
                movedres=np.zeros_like(delta8);movedres[:shift_y]=delta8[-shift_y:]
                assert not np.any(movedmask & (np.asarray(overlay)[:,:,3]>0)),(id,'reference overlaps footer')
                new[movedmask]=np.clip(new[movedmask].astype(np.int16)+movedres[movedmask],0,255).astype(np.uint8)
                movedbox=(ox,oy+shift_y,ox+ow,oy+shift_y+oh)
                assert movedbox[3]<cb[1]-6,(id,'citation clearance',movedbox,cb)
                allowed|=maskold|movedmask
                assert not np.any(np.any(new!=source,axis=2)&~allowed)
                print('BORN AGAIN citation adjustment',json.dumps(dict(old_box=oldbbox,new_box=movedbox,shift_px=shift_y,gap_px=cb[1]-movedbox[3],match_score=score)),flush=True)
            out=p/f'bp-1-{id}-footer-master.png'
            Image.fromarray(new).save(out,dpi=(W*25.4/50,H*25.4/150))
            Image.fromarray(new).crop((0,round(H*.84),W,H)).save(p/f'bp-1-{id}-footer-master-detail.png')
            rec=dict(id=id,revision='Emmanuel-footer-master-R02' if id=='08' else 'Emmanuel-footer-master-R01',source_sha256=expected,output_sha256=sha(out),chinese_text=versezh,font='Zhuque Fangsong',font_px=fs,font_pt=fs*50*72/(W*25.4),anchor_y_mm=cy*150/H,scripture_box=cb,brand_box=mb,brand_bottom_mm=(H-mb[3])*150/H,letter_pitch_px=pitch5,changed_only_footer=True,source_restored=True)
        elif id=='09':
            # Move the existing Chinese line and canonical mark together.
            # Reuse actual pixels/coverage from R02; the red ornament is not edited.
            clean=np.array(Image.open(root/'images/festive/psalm23.webp').convert('RGB').resize((W,H),Image.Resampling.LANCZOS))
            L9,T9,R9,B9=160,1908,560,2014
            a=source[T9:B9,L9:R9].astype(np.float32);b=clean[T9:B9,L9:R9].astype(np.float32)
            dark=b[:,:,1]-a[:,:,1]
            core=(a[:,:,0]-a[:,:,1]>40)&(dark>12)
            n,labels,stats,_=cv2.connectedComponentsWithStats(core.astype(np.uint8),8)
            keep=np.zeros(n,bool);keep[1:]=stats[1:,cv2.CC_STAT_AREA]>=3
            support=(cv2.dilate(keep[labels].astype(np.uint8),np.ones((5,5),np.uint8))>0)&(dark>2)
            yy,xx=np.where(support)
            assert 800<len(xx)<20000,(id,'footer glyph support',len(xx))
            oldbox=(L9+int(xx.min()),T9+int(yy.min()),L9+int(xx.max())+1,T9+int(yy.max())+1)
            # Preserve existing anti-aliased strokes by translating their registered colour residual.
            delta9=(a-b)*support[...,None]
            # Conservative downward shift; require an untouched clearance from the strong red artwork.
            shift9=12
            # Check clearance at the horizontal extent of the lower wordmark.
            bx0,bx1=220,500
            ornament=(clean[:,:,0].astype(np.int16)-clean[:,:,1].astype(np.int16)>65)&(clean[:,:,1]<145)
            wordrows=np.where(support[:,max(0,bx0-L9):min(R9-L9,bx1-L9)].any(axis=1))[0]
            brandbottom=T9+int(wordrows[-1])+1
            below=np.flatnonzero(ornament[brandbottom:,bx0:bx1].any(axis=1))
            firstorn=brandbottom+int(below[0]) if len(below) else H
            shift9=min(shift9,firstorn-brandbottom-8)
            assert shift9>=4,(id,'ornament clearance',firstorn,brandbottom)
            new[T9:B9,L9:R9][support]=clean[T9:B9,L9:R9][support]
            dest=new[T9+shift9:B9+shift9,L9:R9]
            updated=np.clip(np.rint(dest.astype(np.float32)+delta9),0,255).astype(np.uint8)
            dest[support]=updated[support]
            allowed9=np.zeros((H,W),bool);allowed9[T9:B9,L9:R9]|=support;allowed9[T9+shift9:B9+shift9,L9:R9]|=support
            assert not np.any(np.any(new!=source,axis=2)&~allowed9)
            # No text is placed on the decorative border.
            assert not np.any(ornament[T9+shift9:B9+shift9,L9:R9]&support)
            out=p/f'bp-1-{id}-footer-master.png'
            Image.fromarray(new).save(out,dpi=(W*25.4/50,H*25.4/150))
            Image.fromarray(new).crop((0,round(H*.84),W,H)).save(p/f'bp-1-{id}-footer-master-detail.png')
            rec=dict(id=id,revision='Overflowing-Cup-footer-R03',source_sha256=expected,output_sha256=sha(out),old_box=oldbox,new_box=[oldbox[0],oldbox[1]+shift9,oldbox[2],oldbox[3]+shift9],shift_px=shift9,ornament_clearance_px=firstorn-brandbottom-shift9,changed_only_footer=True)
            print('OVERFLOWING CUP footer adjustment',json.dumps(rec),flush=True)
        else:
            out=p/f'bp-1-{id}-footer-master.png'
            out.write_bytes(fp.read_bytes())
            assert sha(out)==expected
            rec=dict(id=id,revision='unchanged',source_sha256=expected,output_sha256=sha(out),reason='Emmanuel reference' if id=='01' else 'explicitly exempt Overflowing Cup')
        records.append(rec)
        sm=Image.fromarray(new).resize((ww,hh),Image.Resampling.LANCZOS)
        x=margin+i*(ww+gutter);y=46
        sheet.paste(sm,(x,y));detail.paste(sm.crop((0,hh-strip,ww,hh)),(x,y))
        for dr in (ds,ddraw):
            dr.text((x+ww/2,18),f'BP-1-{id}'+('  MASTER' if id=='01' else '  R03' if id=='09' else ''),font=labfont,fill=(48,42,35),anchor='mt')
        if id!='09':
            for dr,off in ((ds,0),(ddraw,hh-strip)):
                for yy in (y+round(hh*master_y/master_h)-off,y+hh-round(hh*master_brand_bottom_mm/150)-off):
                    dr.line((x-7,yy,x,yy),fill=(155,52,38),width=2);dr.line((x+ww,yy,x+ww+7,yy),fill=(155,52,38),width=2)
sheet.save(p/'five-aligned-six-fronts.png');detail.save(p/'five-aligned-footer-detail.png')
(p/'five-aligned-footer-audit.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
print('EMMANUEL FOOTER MASTER',json.dumps(records,ensure_ascii=False),flush=True)
