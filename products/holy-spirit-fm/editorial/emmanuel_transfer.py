"""Native Emmanuel: two C5 author masks and type on transparent planes."""
import io, math, colorsys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageFilter, ImageOps

def typeset(master, directory, glyph, cinzel, alpha_svg, root, phrases, verse, ref, red, ink):
    base = Image.open(master).convert('RGBA')
    assert base.size == (724,2172)
    plane = lambda: Image.new('RGBA',base.size)
    script, text = plane(), plane()
    assets = root/'editorial/emmanuel'
    # C12 material recipe. Only apply texture inside the author's strokes.
    for name in ('title','closing'):
        a = Image.open(assets/(name+'.png')).getchannel('A')
        if name=='title':
            a.paste(0,(0,0,a.width,round(a.height*.04)))
        w,h = 118,round(118*a.height/a.width)
        a = a.resize((w,h),Image.Resampling.LANCZOS)
        x,y = (521,217) if name=='title' else (85,1950-h)
        patches=[ImageOps.fit(base.crop(box).convert('RGB'),a.size,Image.Resampling.LANCZOS)
                 for box in [(58,1781,304,1998),(50,185,123,253)]]
        tex=Image.blend(*patches,.37)
        grey=ImageOps.autocontrast(tex.convert('L'),cutoff=2)
        for j in range(h):
            for i in range(w):
                if not a.getpixel((i,j)): continue
                u,q=i/(w-1),j/(h-1)
                hue,sat,_=colorsys.rgb_to_hsv(*(v/255 for v in tex.getpixel((i,j))))
                shift=.48+.18*math.sin(8*q+4*u)+.13*math.sin(17*q-5*u)
                rgb=colorsys.hsv_to_rgb((hue*.48+shift*.52)%1,max(.17,min(.49,.16+sat*.43+.07*math.sin(14*q+3*u))),.49+.46*(grey.getpixel((i,j))/255)**.72)
                tex.putpixel((i,j),tuple(round(v*255) for v in rgb))
        rim=ImageChops.subtract(a,a.filter(ImageFilter.MinFilter(3)))
        tex=Image.composite(Image.new('RGB',a.size,(222,181,103)),tex,rim)
        tex.putalpha(a)
        script.alpha_composite(tex,(x,y))
    d=ImageDraw.Draw(text)
    def chinese(ch,size):
        return ImageFont.truetype(io.BytesIO(glyph[ch]),size)
    # PRINT-R03 recovered composition: eight vertical columns above a short
    # horizontal mustard-seed rule; two horizontal scripture lines below.
    # Exact former flattened R03 is unavailable; retain its recorded structure.
    z,e,pitch=28,26,43
    words=phrases.split()
    assert len(words)==8 and all(len(word)==4 for word in words)
    cx=422
    y=1710
    rowpitch=34
    for j,word in enumerate(words):
        for k,ch in enumerate(word):
            d.text((cx+(3.5-j)*pitch,y+k*rowpitch),ch,font=chinese(ch,z),fill=ink,anchor='mm')
    cy=1845
    half=4*pitch-8
    d.line((cx-half,cy,cx+half,cy),fill=red,width=2)
    d.polygon([(cx,cy-5),(cx+5,cy),(cx,cy+5),(cx-5,cy)],fill=red)
    rows=['AND THE WORD WAS MADE','FLESH, AND DWELT AMONG US.']
    assert ' '.join(rows)==verse
    ef=ImageFont.truetype(str(cinzel),e)
    assert max(d.textlength(line,font=ef) for line in rows)<=440
    for i,line in enumerate(rows):
        d.text((cx,1863+35*i),line,font=ef,fill=ink,anchor='mt')
    d.text((cx,1940),ref,font=ImageFont.truetype(str(cinzel),22),fill=ink,anchor='mt')
    for i,ch in enumerate('神與我們同在'):
        d.text((362+(i-2.5)*54,2034),ch,font=chinese(ch,46),fill=ink,anchor='mm')
    brand=alpha_svg((root/'editorial/en-imprints/brand.svg').read_text(),275)
    brand.thumbnail((275,18),Image.Resampling.LANCZOS)
    text.paste((245,232,203,255),((724-brand.width)//2,2072,(724+brand.width)//2,2072+brand.height),brand)
    size=29
    while True:
        f=ImageFont.truetype(str(cinzel),size)
        bb=f.getbbox('EMMANUEL')
        if bb[3]-bb[1]>=29:break
        size+=1
    side=Image.new('L',(800,100));pen=ImageDraw.Draw(side)
    pos=4
    for ch in 'EMMANUEL':
        pen.text((pos,4),ch,font=f,anchor='lt',fill=255)
        pos+=f.getlength(ch)+size*.12
    side=side.crop(side.getbbox()).transpose(Image.Transpose.ROTATE_270)
    text.paste((226,196,143,255),(509-side.width,282,509,282+side.height),side)
    letters=plane()
    for name,layer,radius in [('script',script,4),('text',text,1.7)]:
        layer.save(directory/('emmanuel-'+name+'.png'))
        shade=plane()
        shade.paste((19,10,6,255),(0,0,*base.size),layer.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(radius)).point(lambda a:round(.78*a)))
        letters.alpha_composite(shade)
        letters.alpha_composite(layer)
    safe=math.ceil(base.width*.10)
    bounds=letters.getbbox()
    assert bounds[0]>=safe and bounds[1]>=safe and bounds[2]<=base.width-safe and bounds[3]<=base.height-safe,('5mm safety',bounds,safe)
    letters.save(directory/'emmanuel-letters.png')
    front=Image.alpha_composite(base,letters).convert('RGB')
    untouched=np.asarray(letters)[:,:,3]==0
    assert np.array_equal(np.asarray(front)[untouched],np.asarray(base.convert('RGB'))[untouched])
    buf=io.BytesIO()
    front.save(buf,format='PNG')
    return buf.getvalue()
