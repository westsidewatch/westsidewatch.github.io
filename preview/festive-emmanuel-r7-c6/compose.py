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
# Sample actual iridescent shell coloration from the C5 artwork, not invented lettering.
shell=original.crop((round(w*.08),round(h*.82),round(w*.42),round(h*.92))).convert('RGB')
shell=ImageEnhance.Color(shell).enhance(.68)
shell=Image.blend(shell,Image.new('RGB',shell.size,(239,226,195)),.47)
def compose(name, width, right=None, left=None, top=None, bottom=None):
    a=getmask(name)
    tw=round(w*width); th=round(a.height*tw/a.width)
    a=a.resize((tw,th),Image.Resampling.LANCZOS)
    x=round(w*left) if left is not None else w-round(w*right)-tw
    y=round(h*top) if top is not None else h-round(h*bottom)-th
    # Keep the inlay boundary within the original silhouette.
    tex=ImageOps.fit(shell,(tw,th),Image.Resampling.LANCZOS).convert('RGBA')
    inner=a.filter(ImageFilter.MinFilter(3))
    edge=ImageChops.subtract(a,inner)
    gold=Image.new('RGBA',(tw,th),(196,154,75,255))
    tex=Image.composite(gold,tex,edge)
    tex.putalpha(a)
    art.alpha_composite(tex,(x,y))
compose('title',.215,right=.036,top=.038)
compose('closing',.142,left=.050,bottom=.102)
art.save(out/'integrated.png')
assert art.size==original.size
assert ImageChops.difference(art.convert('RGB'),original.convert('RGB')).getbbox()
print('Integrated two source calligraphy masks; removed top band; preserved canvas dimensions',art.size)
