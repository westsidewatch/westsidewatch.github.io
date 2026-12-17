
# Registered background and original painted glyph mask are produced by
# the existing canonical compositor before any proof is generated.
def compose_proof(id, old, clean, oldmask, phrases, verse, reference, ink, old_z, old_e, fontbytes, cinzel, dest, preferred_y, protected_bottom):
    import numpy as np, math, io
    from PIL import Image,ImageFont,ImageDraw
    h,w=old.shape[:2];safe=math.ceil(w*.1);z=math.ceil(old_z*4/3);e=math.ceil(old_e*4/3)
    pitch=math.ceil(z*1.18);gap=math.ceil(z*.5);sep=4*pitch+gap;ex=sep+gap
    width=w-2*safe;ef=ImageFont.truetype(str(cinzel),e);rf=ImageFont.truetype(str(cinzel),math.ceil(e*.85))
    probe=ImageDraw.Draw(Image.new('L',(1,1)));rows=[];line=''
    for word in verse.split():
        test=(line+' '+word).strip()
        if line and probe.textlength(test,font=ef)>width-ex-3:rows.append(line);line=word
        else:line=test
    rows.append(line)
    lh=math.ceil(e*1.4);height=max(8*pitch+gap+2*gap,(len(rows)+2)*lh+2*gap)
    plate=Image.new('RGBA',(width,height));d=ImageDraw.Draw(plate);red=(151,63,49,255);color=tuple(ink)+(255,)
    faces={c:ImageFont.truetype(io.BytesIO(fontbytes[c]),z) for c in set(''.join(phrases))}
    for group in range(2):
        for col in range(4):
            for row,c in enumerate(phrases[group*4+col]):
                d.text(((3-col)*pitch+pitch/2,gap+group*(4*pitch+gap)+row*pitch+pitch/2),c,font=faces[c],fill=color,anchor='mm')
    cy=height//2;d.line((sep,gap,sep,height-gap),fill=red,width=3)
    d.polygon([(sep,cy-6),(sep+6,cy),(sep,cy+6),(sep-6,cy)],fill=red)
    y=(height-(len(rows)+1)*lh)//2
    for line in rows:
        d.text((ex,y),line,font=ef,fill=color,anchor='lt');y+=lh
    d.text((ex,y+gap//2),reference,font=rf,fill=color,anchor='lt')
    l,t,r,b=plate.getbbox();assert l>=0 and r<width and t>=0 and b<height,(id,'plate overflow')
    # Preserve original surrounding picture and author calligraphy;
    # the only restoration is the exact previous glyph support.
    base=old.copy();base[oldmask]=clean[oldmask];im=Image.fromarray(base)
    top=min(preferred_y,protected_bottom-height,h-safe-height)
    top=max(safe,top)
    assert top+height<=min(protected_bottom,h-safe),(id,'not enough safe reading space')
    im.paste(plate,(safe,top),plate)
    result=np.asarray(im);allowed=oldmask.copy()
    allowed[top:top+height,safe:safe+width]|=np.asarray(plate)[:,:,3]>0
    assert not np.any(np.any(result!=old,axis=2)&~allowed)
    dest.mkdir(parents=True,exist_ok=True)
    out=dest/f'bp-1-{id}-front.png';im.save(out,dpi=(w/50*25.4,h/150*25.4))
    print('PRINT-R01 full front',id,z,e,top,flush=True)
    return {'id':id,'chinese_px':z,'english_px':e,'old_chinese_px':old_z,'old_english_px':old_e,'reading_safe_margin_px':safe,'reading_box':[safe+l,top+t,safe+r,top+b],'status':'full front reading proof; other text safety and side title not yet verified'}
