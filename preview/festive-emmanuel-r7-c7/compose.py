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
# C7: uninterrupted high-value nacre, narrow pale-gold rim, source silhouette unchanged.
# Contrast correction is restricted to the immediate neighborhood of the lettering.
import math, json
def lum(c):
    def lin(v):
        v=v/255
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return .2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2])
metrics={}
def compose(name,width,right=None,left=None,top=None,bottom=None):
    a=getmask(name)
    tw=round(w*width); th=round(a.height*tw/a.width)
    a=a.resize((tw,th),Image.Resampling.LANCZOS)
    x=round(w*left) if left is not None else w-round(w*right)-tw
    y=round(h*top) if top is not None else h-round(h*bottom)-th
    assert x>=0 and y>=0 and x+tw<=w and y+th<=h
    # Very low-amplitude shell color modulation; never texture the stroke with dark scene detail.
    sample=original.crop((round(w*.08),round(h*.82),round(w*.42),round(h*.92))).convert('RGB')
    sample=ImageOps.fit(sample,(tw,th),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(max(2,tw*.035)))
    pearl=Image.blend(Image.new('RGB',(tw,th),(250,245,225)),sample,.055)
    rim=ImageChops.subtract(a,a.filter(ImageFilter.MinFilter(3)))
    pearl=Image.composite(Image.new('RGB',(tw,th),(224,194,134)),pearl,rim).convert('RGBA')
    pearl.putalpha(a)
    # Feathered local lacquer darkening, no rectangular backing or stroke outline.
    full=Image.new('L',(w,h)); full.paste(a,(x,y))
    radius=max(3,round(w*.012))
    dilated=full.filter(ImageFilter.MaxFilter(2*radius+1))
    soft=dilated.filter(ImageFilter.GaussianBlur(max(2,w*.009)))
    bb=soft.getbbox()
    assert bb
    src=art.crop(bb).convert('RGB')
    ap=soft.crop(bb)
    pix=src.load(); mask=ap.load()
    count=0
    for j in range(src.height):
        for i in range(src.width):
            c=pix[i,j]; L=lum(c)
            # Darken only competing bright pixels, preserving already-dark lacquer.
            if L>.135 and mask[i,j]>0:
                factor=max(.48,min(1,(.135/L)**.48))
                amount=(mask[i,j]/255)*.94
                pix[i,j]=tuple(round(v*(1-amount*(1-factor))) for v in c)
                count+=1
    art.paste(src.convert('RGBA'),bb)
    bg=art.crop((x,y,x+tw,y+th)).convert('RGB')
    core=a.filter(ImageFilter.MinFilter(3))
    bpx=bg.load(); fpx=pearl.load(); mpx=core.load()
    ratios=[]
    for j in range(th):
        for i in range(tw):
            if mpx[i,j]>=245:
                ratios.append((lum(fpx[i,j])+.05)/(lum(bpx[i,j])+.05))
    assert ratios
    ratios.sort()
    metrics[name]={'width_px':tw,'height_px':th,'width_mm':round(width*50,2),'median_core_to_backdrop_contrast':round(ratios[len(ratios)//2],2),'p10_core_to_backdrop_contrast':round(ratios[len(ratios)//10],2),'locally_adjusted_pixels':count}
    art.alpha_composite(pearl,(x,y))
compose('title',.23,right=.036,top=.038)
compose('closing',.163,left=.050,bottom=.102)
art.save(out/'integrated.png')
assert art.size==original.size
assert ImageChops.difference(art.convert('RGB'),original.convert('RGB')).getbbox()
(out/'contrast.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
print(json.dumps(metrics,indent=2))
