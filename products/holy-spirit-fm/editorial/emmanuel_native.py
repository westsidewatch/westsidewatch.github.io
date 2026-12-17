"""Native Emmanuel: two C5 author masks and type on transparent planes."""
import io, math, colorsys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageFilter, ImageOps

def typeset(master, directory, glyph, cinzel, alpha_svg, root, phrases, verse, ref, red, ink):
    base = Image.open(master).convert('RGBA')
    assert base.size == (724,2172)
    safe = math.ceil(base.width*.10)  # 5 mm on 50 mm trim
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
        x,y = (base.width-safe-12-w,217) if name=='title' else (safe+12,1950-h)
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
    # R12 native type: 21 -> 28px Chinese, 19 -> 26px English.
    # Preserve original artwork, no backing panel; keep the lower author mask clear.
    z,e,pitch,gap=28,26,34,12
    words=phrases.split()
    assert len(words)==8 and all(len(word)==4 for word in words)
    ef=ImageFont.truetype(str(cinzel),e)
    rf=ImageFont.truetype(str(cinzel),22)
    rows=[]; line=''
    for word in verse.split():
        test=(line+' '+word).strip()
        if line and d.textlength(test,font=ef)>194:
            rows.append(line);line=word
        else: line=test
    rows.append(line)
    assert ' '.join(rows)==verse
    english_width=math.ceil(max([d.textlength(row,font=ef) for row in rows]+[d.textlength(ref,font=rf)]))
    total=4*pitch+2*gap+english_width
    x=max(safe+12+118+12,round((base.width-total)/2))
    y=1696
    height=8*pitch+gap
    assert x+total<=base.width-safe-12
    for j,word in enumerate(words):
        for k,ch in enumerate(word):
            d.text((x+(3-j%4)*pitch+pitch/2,y+(j//4)*(4*pitch+gap)+k*pitch+pitch/2),ch,font=chinese(ch,z),fill=ink,anchor='mm')
    sep=x+4*pitch+gap
    d.line((sep,y+3,sep,y+height-3),fill=red,width=2)
    cy=y+height//2
    d.polygon([(sep,cy-5),(sep+5,cy),(sep,cy+5),(sep-5,cy)],fill=red)
    lineh=33
    ty=y+(height-(len(rows)+1)*lineh-5)//2
    for row in rows:
        d.text((sep+gap,ty),row,font=ef,fill=ink,anchor='lt')
        ty+=lineh
    d.text((sep+gap,ty+5),ref,font=rf,fill=ink,anchor='lt')
    for i,ch in enumerate('神與我們同在'):
        d.text((362+(i-2.5)*54,2034),ch,font=chinese(ch,46),fill=ink,anchor='mm')
    brand=alpha_svg((root/'editorial/en-imprints/brand.svg').read_text(),275)
    brand.thumbnail((275,18),Image.Resampling.LANCZOS)
    text.paste((245,232,203,255),((724-brand.width)//2,2072,(724+brand.width)//2,2072+brand.height),brand)
    # Original 19px visible capital height -> at least 29px.
    # Render the real Cinzel outlines at final size, never upscale a bitmap.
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
    title_x=base.width-safe-12-118
    text.paste((226,196,143,255),(title_x-12-side.width,282,title_x-12,282+side.height),side)
    letters=plane()
    for name,layer,radius in [('script',script,4),('text',text,1.7)]:
        layer.save(directory/('emmanuel-'+name+'.png'))
        shade=plane()
        shade.paste((19,10,6,255),(0,0,*base.size),layer.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(radius)).point(lambda a:round(.78*a)))
        letters.alpha_composite(shade)
        letters.alpha_composite(layer)
    bounds=letters.getbbox()
    assert bounds[0]>=safe and bounds[1]>=safe and bounds[2]<=base.width-safe and bounds[3]<=base.height-safe,('5mm safety',bounds,safe)
    letters.save(directory/'emmanuel-letters.png')
    front=Image.alpha_composite(base,letters).convert('RGB')
    untouched=np.asarray(letters)[:,:,3]==0
    assert np.array_equal(np.asarray(front)[untouched],np.asarray(base.convert('RGB'))[untouched])
    import json,hashlib
    (directory/'emmanuel-r12-audit.json').write_text(json.dumps({'source_sha256':hashlib.sha256(master.read_bytes()).hexdigest(),'size':list(base.size),'trim_mm':[50,150],'safe_margin_px':safe,'letter_bounds':list(bounds),'chinese_px':z,'english_px':e,'english_title_visible_height_px':side.width,'english_title_font_px':size,'unchanged_outside_lettering':True,'backing_panel':False},ensure_ascii=False,indent=2))
    buf=io.BytesIO()
    front.save(buf,format='PNG')
    return buf.getvalue()
