from PIL import Image, ImageOps, ImageFilter, ImageEnhance, ImageChops
import base64, io, pathlib, sys
root=pathlib.Path(sys.argv[1])
out=pathlib.Path(sys.argv[2])
original=Image.open(out/'art.png').convert('RGBA')
w,h=original.size
assert abs(h/w-3)<0.02, (w,h)
art=original.copy()
# Original author stroke masks, extracted losslessly from C5 HTML.
def getmask(name):
    im=Image.open(io.BytesIO(base64.b64decode((root/(name+'.b64')).read_text()))).convert('RGBA')
    a=im.getchannel('A')
    assert a.getextrema()==(0,255), (name,a.getextrema())
    if name=='title':
        # The stray top band occupies only the first ~2% of the original mask.
        # Clear the empty separation above the first legitimate stroke without translating it.
        cut=round(im.height*0.04)
        assert a.crop((0,0,im.width,cut)).getbbox(), 'top band missing'
        a.paste(0,(0,0,im.width,cut))
        assert a.crop((0,0,im.width,cut)).getbbox() is None
        assert a.crop((0,cut,im.width,im.height)).tobytes()==im.getchannel('A').crop((0,cut,im.width,im.height)).tobytes()
    return a
# C11: undo the row-dependent sky warp. Move the original light field and scene
# by one rigid translation, so every original ray retains its slope and continuity.
# This is a framing proof, not an outpainted production master.
import colorsys, math, json
sx=w/724; sy=h/2172
delta=round(42*sx)
art=Image.new('RGBA',(w,h))
art.paste(original.crop((delta,0,w,h)),(0,0))
# Provisional right-edge continuation: reflection, never pretend this is new art.
art.paste(ImageOps.mirror(original.crop((w-delta,0,w,h))),(w-delta,0))
assert art.crop((0,0,w-delta,h)).tobytes()==original.crop((delta,0,w,h)).tobytes()
art.save(out/'straight-scene.png')
metrics={'star':{'source_center_x_estimate':round(404*sx),'target_center_x':w//2,'rigid_translation_px':delta,'note':'No row-dependent warp; scene translated without rescaling; left edge clipped 42px and right 42px temporarily reflected. Artistic edge continuation and actual head clearance require review.'}}
def lum(c):
    def lin(v):
        v=v/255
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return .2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2])
# Recover the C6 textured material, plus a real roof-shell color sample.
sample_a=original.crop((round(w*.08),round(h*.82),round(w*.42),round(h*.92))).convert('RGB')
sample_b=original.crop((round(50*sx),round(185*sy),round(123*sx),round(253*sy))).convert('RGB')
def compose(name,width,right=None,left=None,top=None,bottom=None):
    a=getmask(name)
    tw=round(w*width); th=round(a.height*tw/a.width)
    a=a.resize((tw,th),Image.Resampling.LANCZOS)
    x=round(w*left) if left is not None else w-round(w*right)-tw
    y=round(h*top) if top is not None else h-round(h*bottom)-th
    assert x>=0 and y>=0 and x+tw<=w and y+th<=h
    if name=='title':
        assert x>=round(575*sx) and y>=round(205*sy) and y+th<=round(680*sy), (x,y,tw,th)
    t1=ImageOps.fit(sample_a,(tw,th),Image.Resampling.LANCZOS)
    t2=ImageOps.fit(sample_b,(tw,th),Image.Resampling.LANCZOS)
    tex=Image.blend(t1,t2,.37)
    # Preserve actual sampled microtexture, remap value into an expressive but legible range.
    gray=ImageOps.autocontrast(tex.convert('L'),cutoff=2)
    p=tex.load(); g=gray.load()
    for j in range(th):
        for i in range(tw):
            r,gg,b=p[i,j]; hue,sat,v=colorsys.rgb_to_hsv(r/255,gg/255,b/255)
            u=i/max(1,tw-1); q=j/max(1,th-1)
            # Iridescent pink, jade, blue and honey reflections; smoothly varying, not flat white.
            shift=.48+.18*math.sin(8*q+4*u)+.13*math.sin(17*q-5*u)
            hue=(hue*.48+shift*.52)%1
            sat=max(.17,min(.49,.16+sat*.43+.07*math.sin(14*q+3*u)))
            value=.49+.46*(g[i,j]/255)**.72
            rr,ggg,bb=colorsys.hsv_to_rgb(hue,sat,value)
            p[i,j]=(round(rr*255),round(ggg*255),round(bb*255))
    rim=ImageChops.subtract(a,a.filter(ImageFilter.MinFilter(3)))
    gold=Image.new('RGB',(tw,th),(222,181,103))
    tex=Image.composite(gold,tex,rim).convert('RGBA'); tex.putalpha(a)
    # Deepen competing background rather than bleaching the nacre.
    full=Image.new('L',(w,h)); full.paste(a,(x,y))
    rad=max(3,round(w*.009))
    soft=full.filter(ImageFilter.MaxFilter(2*rad+1)).filter(ImageFilter.GaussianBlur(max(2,w*.006)))
    bb=soft.getbbox(); src=art.crop(bb).convert('RGB'); ap=soft.crop(bb)
    pix=src.load(); mask=ap.load()
    for j in range(src.height):
        for i in range(src.width):
            c=pix[i,j]; L=lum(c)
            if L>.075 and mask[i,j]>0:
                factor=max(.36,min(1,(.075/L)**.57))
                amount=mask[i,j]/255*.96
                pix[i,j]=tuple(round(v*(1-amount*(1-factor))) for v in c)
    art.paste(src.convert('RGBA'),bb)
    bg=art.crop((x,y,x+tw,y+th)).convert('RGB')
    core=a.filter(ImageFilter.MinFilter(3)); bp=bg.load(); fp=tex.load(); mp=core.load()
    ratios=[]; vals=[]
    for j in range(th):
        for i in range(tw):
            if mp[i,j]>=245:
                ratios.append((lum(fp[i,j])+.05)/(lum(bp[i,j])+.05))
                vals.append(lum(fp[i,j]))
    ratios.sort(); vals.sort(); assert ratios
    metrics[name]={'box_px':[x,y,x+tw,y+th],'width_mm':round(width*50,2),'median_contrast':round(ratios[len(ratios)//2],2),'p10_contrast':round(ratios[len(ratios)//10],2),'material_luminance_p10_p90':[round(vals[len(vals)//10],3),round(vals[len(vals)*9//10],3)]}
    art.alpha_composite(tex,(x,y))
# C10: retain C9 width, height and material; move title 3% of canvas width inward.
compose('title',.145,right=.055,top=.100)
compose('closing',.163,left=.060,bottom=.102)
art.save(out/'integrated.png')
# Mirror extension is outside the trim, a provisional bleed for press-layout review.
bx=math.ceil(w*3/50); by=math.ceil(h*3/150)
bleed=Image.new('RGBA',(w+2*bx,h+2*by))
bleed.paste(art,(bx,by))
bleed.paste(ImageOps.mirror(art.crop((0,0,bx,h))),(0,by))
bleed.paste(ImageOps.mirror(art.crop((w-bx,0,w,h))),(bx+w,by))
bleed.paste(ImageOps.flip(bleed.crop((0,by,w+2*bx,by+by))),(0,0))
bleed.paste(ImageOps.flip(bleed.crop((0,h,w+2*bx,h+by))),(0,by+h))
assert bleed.crop((bx,by,bx+w,by+h)).tobytes()==art.tobytes()
bleed.save(out/'bleed.png')
metrics['print']={'trim_mm':[50,150],'bleed_mm_each_edge':3,'sheet_mm':[56,156],'safety_mm':3,'native_trim_px':[w,h],'bleed_px_each_edge':[bx,by],'sheet_px':list(bleed.size),'effective_ppi':round(w/50*25.4,2),'status':'provisional reflected edge; not press-approved'}

assert art.size==original.size
(out/'contrast.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
print(json.dumps(metrics,ensure_ascii=False,indent=2))
# Small diagnostic, not a replacement for the actual preview.
thumb=art.copy(); thumb.thumbnail((362,1086)); thumb.convert('RGB').save(out/'review.jpg',quality=82)
