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
    # Same eight four-character groups and John 1:14, at the previous relative anchors.
    x,y,pitch=233,1723,24
    for j,word in enumerate(phrases.split()):
        for k,ch in enumerate(word):
            d.text((x+(3-j%4)*pitch+12,y+(j//4)*104+k*pitch+12),ch,font=chinese(ch,21),fill=ink,anchor='mm')
    sep=x+101
    d.line((sep,y,sep,y+200),fill=red,width=2)
    d.polygon([(sep,y+96),(sep+4,y+100),(sep,y+104),(sep-4,y+100)],fill=red)
    rows=['AND THE WORD WAS MADE','FLESH, AND DWELT AMONG US.']
    assert ' '.join(rows)==verse
    for i,line in enumerate(rows+[ref]):
        f=ImageFont.truetype(str(cinzel),19 if i<2 else 16)
        assert d.textlength(line,font=f)<372
        d.text((sep+11,y+64+25*i+(7 if i==2 else 0)),line,font=f,fill=ink,anchor='lt')
    for i,ch in enumerate('神與我們同在'):
        d.text((362+(i-2.5)*54,2034),ch,font=chinese(ch,46),fill=ink,anchor='mm')
    brand=alpha_svg((root/'editorial/en-imprints/brand.svg').read_text(),275)
    brand.thumbnail((275,18),Image.Resampling.LANCZOS)
    text.paste((245,232,203,255),((724-brand.width)//2,2072,(724+brand.width)//2,2072+brand.height),brand)
    from print_uniform import reading,side_mask
    side=Image.new('L',(1100,130))
    pen=ImageDraw.Draw(side)
    f=ImageFont.truetype(str(cinzel),100)
    pos=5
    for ch in 'EMMANUEL':
        pen.text((pos,5),ch,font=f,anchor='lt',fill=255)
        pos+=f.getlength(ch)+12
    side=side.crop(side.getbbox()).resize((165,19),Image.Resampling.LANCZOS).transpose(Image.Transpose.ROTATE_270)
    text.paste((226,196,143,255),(534,282,553,447),side)
    letters=plane()
    for name,layer,radius in [('script',script,4),('text',text,1.7)]:
        layer.save(directory/('emmanuel-'+name+'.png'))
        shade=plane()
        shade.paste((19,10,6,255),(0,0,*base.size),layer.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(radius)).point(lambda a:round(.78*a)))
        letters.alpha_composite(shade)
        letters.alpha_composite(layer)
    letters.save(directory/'emmanuel-letters.png')
    front=Image.alpha_composite(base,letters).convert('RGB')
    untouched=np.asarray(letters)[:,:,3]==0
    assert np.array_equal(np.asarray(front)[untouched],np.asarray(base.convert('RGB'))[untouched])
    # Remove only old reading and side title; retain original script, horizontal
    # Chinese scripture and brand. The common proof renderer adds larger type.
    cleantext=text.copy()
    cleantext.paste((0,0,0,0),(220,1715,724,1934))
    cleantext.paste((0,0,0,0),(530,278,558,452))
    kept=plane()
    for layer,radius in [(script,4),(cleantext,1.7)]:
        shade=plane()
        shade.paste((19,10,6,255),(0,0,*base.size),layer.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(radius)).point(lambda a:round(.78*a)))
        kept.alpha_composite(shade);kept.alpha_composite(layer)
    cleanfront=np.asarray(Image.alpha_composite(base,kept).convert('RGB')).copy()
    oldfront=np.asarray(front).copy()
    # Only glyph shadows/ink from old reading and title differ.
    change=np.any(oldfront!=cleanfront,axis=2)
    new_side=side_mask('EMMANUEL',cinzel,29)
    sideclean=cleanfront
    # Reading function restores both retired glyph supports before adding type.
    # Empty old-side mask: it is already part of 'change'.
    sideproof=((534,282,553,447),sideclean,np.zeros((165,19),dtype=np.uint8),new_side,(509-new_side.width,282),(226,196,143))
    reading('01',oldfront,cleanfront,change,phrases.split(),verse,ref,ink,glyph,cinzel,1950,side=sideproof,left_limit=215,old_z=21,old_e=19,legacy_safe=False)
    buf=io.BytesIO()
    front.save(buf,format='PNG')
    return buf.getvalue()
