"""Unified print proof, separate output; original compositors remain authoritative.
All reading type is rendered at physical 9pt/8.22pt, never bitmap-upscaled.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,math,io,json,hashlib
DEST=Path('print-proof')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def pt_px(w,pt):return math.ceil(w*25.4*pt/(50*72))
def reading(id,old,clean,mask,phrases,verse,ref,ink,glyph,cinzel,bottom,side=None,left_limit=None,old_z=21,old_e=21,legacy_safe=False):
    old=np.asarray(old).copy();clean=np.asarray(clean)
    h,w=old.shape[:2];safe=math.ceil(w*.1)
    z=max(pt_px(w,9),math.ceil(old_z*4/3));e=max(pt_px(w,8.22),math.ceil(old_e*4/3))
    if id in ('02','03','07'):
        # Remaining three native print proofs. New glyphs only; existing
        # canonical art and author lettering remain untouched outside old text.
        selections={
            '02':([0,5,2,6],'AND THEY WERE ALL FILLED WITH THE HOLY GHOST.','PENTECOST'),
            '03':([0,4,6,7],'WE SHALL BE FRUITFUL IN THE LAND.','FLOURISHING GRACE'),
            '07':([0,4,3,7],'VICTORY THROUGH OUR LORD JESUS CHRIST.','TRIUMPHAL')}
        indices,excerpt,label=selections[id]
        selected=[phrases[i] for i in indices]
        out=old.copy();out[mask]=clean[mask]
        layer=Image.new('RGBA',(w,h));d=ImageDraw.Draw(layer)
        color=tuple(ink[:3])+(255,);red=(151,63,49,255)
        faces={c:ImageFont.truetype(io.BytesIO(glyph[c]),z) for c in set(''.join(selected))}
        ef=ImageFont.truetype(str(cinzel),e)
        rf=ImageFont.truetype(str(cinzel),pt_px(w,6.5))
        pitch=math.ceil(z*1.11)
        xright=w-safe-5
        if id=='03':
            # Narrow open cloud at lower right, never extend left into pine.
            xleft=round(w*.62);top=round(h*.605)
            step=(xright-xleft)/4
            axis=(xleft+xright)/2
            assert step>=z,(id,step,z)
            for j,phrase in enumerate(selected):
                for k,c in enumerate(phrase):
                    d.text((xright-(j+.5)*step,top+(k+.5)*pitch),c,font=faces[c],fill=color,anchor='mm')
            sy=top+4*pitch+8
            d.line((xleft+2,sy,xright-2,sy),fill=red,width=3)
            d.polygon([(axis-6,sy),(axis,sy-6),(axis+6,sy),(axis,sy+6)],fill=red)
            ex=xleft; ew=xright-xleft; yy=sy+13
        else:
            # Four vertical columns and horizontal English on the right.
            xleft=safe+5;sep=xleft+4*pitch+8
            top=round(h*(.793 if id=='02' else .798))
            for j,phrase in enumerate(selected):
                for k,c in enumerate(phrase):
                    d.text((xleft+(3-j+.5)*pitch,top+(k+.5)*pitch),c,font=faces[c],fill=color,anchor='mm',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27,255))
            mid=top+2*pitch
            d.line((sep,top+3,sep,top+4*pitch-3),fill=red,width=3)
            d.polygon([(sep-6,mid),(sep,mid-6),(sep+6,mid),(sep,mid+6)],fill=red)
            ex=sep+12;ew=xright-ex;axis=(ex+xright)/2;yy=top
        def wrap_words(value,font):
            rows=[];line=''
            for word in value.split():
                t=(line+' '+word).strip()
                if line and d.textlength(t,font=font)>ew:rows.append(line);line=word
                else:line=t
            if line:rows.append(line)
            assert all(d.textlength(row,font=font)<=ew for row in rows),(id,rows,ew)
            return rows
        rows=wrap_words(excerpt,ef);refs=wrap_words(ref,rf)
        lh=math.ceil(e*1.12);rh=math.ceil(rf.size*1.12)
        eh=len(rows)*lh+7+len(refs)*rh
        if id!='03':yy=top+max(0,(4*pitch-eh)//2)
        for row in rows:
            d.text((axis,yy),row,font=ef,fill=color,anchor='mt',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27,255));yy+=lh
        yy+=7
        for row in refs:d.text((axis,yy),row,font=rf,fill=color,anchor='mt');yy+=rh
        bounds=layer.getbbox()
        assert bounds and bounds[0]>=safe and bounds[2]<=w-safe and bounds[1]>=safe and bounds[3]<=h-safe,(id,bounds)
        # Keep the existing lower Chinese line and the signature untouched.
        assert bounds[3]<round(h*({'02':.925,'03':.91,'07':.933}[id])),(id,'reading crosses fixed scripture',bounds)
        title_alpha=side_mask(label,cinzel,round(w*.036))
        tx,ty={'02':(round(w*.685),round(h*.15)),'03':(round(w*.765),round(h*.11)),'07':(round(w*.24),round(h*.405))}[id]
        title=Image.new('RGBA',(w,h));title.paste(color,(tx,ty,tx+title_alpha.width,ty+title_alpha.height),title_alpha)
        tb=title.getbbox()
        assert tb and tb[0]>=safe and tb[1]>=safe and tb[2]<=w-safe and tb[3]<=h-safe,(id,tb)
        assert tb[3]<bounds[1],(id,'title collides with reading')
        layer.alpha_composite(title)
        allow=mask.copy()|(np.asarray(layer)[:,:,3]>0)
        out=np.asarray(Image.alpha_composite(Image.fromarray(out).convert('RGBA'),layer).convert('RGB')).copy()
        assert not np.any(np.any(out!=old,axis=2)&~allow)
        DEST.mkdir(exist_ok=True)
        target=DEST/f'bp-1-{id}-front.png'
        Image.fromarray(out).save(target,dpi=(w*25.4/50,h*25.4/150))
        Image.fromarray(out).crop((max(0,bounds[0]-15),max(0,bounds[1]-15),min(w,bounds[2]+15),min(h,bounds[3]+15))).save(DEST/f'bp-1-{id}-detail.png')
        rec=dict(id=id,revision='remaining-three-R01',canvas=[w,h],trim_mm=[50,150],chinese_px=z,chinese_pt=round(z*50/w*72/25.4,2),english_px=e,english_pt=round(e*50/w*72/25.4,2),old_chinese_px=old_z,old_english_px=old_e,reading_box=list(bounds),safe_px=safe,side_title=label,side_title_box=list(tb),side_title_revision='R01-new-Cinzel',all_other_text_safety='legacy author calligraphy and existing footer require separate visual safety review',outside_edit_support_identical=True,no_backing_panel=True,front_sha256=sha(target),word_break_review=False,reading_layout='four vertical phrases above horizontal English excerpt' if id=='03' else 'four vertical Chinese phrases with horizontal English on right',phrases=selected,verse=excerpt,reference=ref,previous_full_verse=verse)
        (DEST/f'bp-1-{id}-audit.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
        print('REMAINING THREE R01',json.dumps(rec,ensure_ascii=False),flush=True)
        return rec
    if id=='09':
        # Overflowing Cup R01: this artwork has a narrow paper window bounded
        # by the boat, flowers, fixed Chinese scripture and fixed FM signature.
        # Use the established four-phrase reading treatment, not the generic
        # eight-phrase layout that encroaches upon the banquet illustration.
        selected=[phrases[i] for i in (1,4,6,7)]
        excerpt='MY CUP RUNNETH OVER.'
        out=old.copy();out[mask]=clean[mask]
        layer=Image.new('RGBA',(w,h));d=ImageDraw.Draw(layer)
        color=tuple(ink[:3])+(255,);red=(151,63,49,255)
        ef=ImageFont.truetype(str(cinzel),e)
        rf=ImageFont.truetype(str(cinzel),pt_px(w,6.5))
        x0,x1=125,595
        top=1706;pitch=49;bottom=top+4*pitch
        sep=337;axis=(sep+12+x1)/2
        faces={c:ImageFont.truetype(io.BytesIO(glyph[c]),z) for c in set(''.join(selected))}
        for j,phrase in enumerate(selected):
            for k,c in enumerate(phrase):
                d.text((x0+(3-j+.5)*49,top+(k+.5)*pitch),c,font=faces[c],fill=color,anchor='mm')
        d.line((sep,top+5,sep,bottom-5),fill=red,width=4)
        cy=(top+bottom)//2
        d.polygon([(sep,cy-8),(sep+8,cy),(sep,cy+8),(sep-8,cy)],fill=red)
        rows=['MY CUP','RUNNETH','OVER.']
        for row in rows:
            assert d.textlength(row,font=ef)<=x1-sep-14,(id,'verse width',row)
        lh=49;rh=rf.size+5;yy=top+(bottom-top-(3*lh+8+rh))//2
        for row in rows:
            d.text((axis,yy),row,font=ef,fill=color,anchor='mt');yy+=lh
        d.text((axis,yy+8),ref,font=rf,fill=color,anchor='mt')
        bounds=layer.getbbox()
        assert bounds[0]>=safe and bounds[2]<=w-safe and bounds[1]>=1699 and bounds[3]<=1912,(id,'paper window',bounds)
        allow=mask.copy()|(np.asarray(layer)[:,:,3]>0)
        out=np.asarray(Image.alpha_composite(Image.fromarray(out).convert('RGBA'),layer).convert('RGB')).copy()
        # R02: recolour ONLY the fixed horizontal Chinese scripture.
        # Recover its antialiased glyph coverage against the registered,
        # text-free original artwork. No redraw, movement or scaling.
        art_path=Path(cinzel).parent.parent.parent/'images/festive/psalm23.webp'
        original=np.asarray(Image.open(art_path).convert('RGB').resize((w,h),Image.Resampling.LANCZOS))
        L,T,R,B=160,1908,560,1978
        before=out[T:B,L:R].astype(np.float32)
        paper=original[T:B,L:R].astype(np.float32)
        dark=paper[:,:,1]-before[:,:,1]
        red_pixels=(before[:,:,0]-before[:,:,1]>55)&(dark>18)
        assert np.count_nonzero(red_pixels)>500,(id,'horizontal scripture mask empty')
        # Red source ink is estimated from the darkest registered strokes;
        # the destination ink is exactly the reading-area RGB.
        threshold=np.percentile(dark[red_pixels],85)
        source_ink=np.median(before[red_pixels&(dark>=threshold)],axis=0)
        denominator=np.maximum(paper[:,:,1]-source_ink[1],1)
        coverage=np.clip(dark/denominator,0,1)
        # Confine the edit to connected scripture strokes and their immediate
        # antialias fringe, excluding the surrounding unlettered paper.
        import cv2
        n,labels,stats,_=cv2.connectedComponentsWithStats(red_pixels.astype(np.uint8),8)
        valid=np.zeros(n,bool);valid[1:]=stats[1:,cv2.CC_STAT_AREA]>=4
        core=valid[labels]
        support=(cv2.dilate(core.astype(np.uint8),np.ones((3,3),np.uint8))>0)&(dark>3)
        assert 500<int(support.sum())<15000,(id,'scripture support size',int(support.sum()))
        yy0,xx0=np.where(support)
        assert xx0.min()>0 and xx0.max()<R-L-1 and yy0.min()>0 and yy0.max()<B-T-1,(id,'scripture box clipped')
        # Preserve the original glyph opacity and paper texture; only swap ink.
        target_ink=np.array(ink[:3],np.float32)
        # Recolour the registered original strokes, retaining the exact
        # source silhouette and original local texture at their edges.
        updated=np.clip(np.rint(before+coverage[...,None]*(target_ink-source_ink)),0,255).astype(np.uint8)
        out[T:B,L:R][support]=updated[support]
        allow[T:B,L:R]|=support
        scripture_box=[L+int(xx0.min()),T+int(yy0.min()),L+int(xx0.max())+1,T+int(yy0.max())+1]
        print('OVERFLOWING CUP R02 scripture ink',{'box':scripture_box,'source_ink':source_ink.tolist(),'target_ink':target_ink.tolist(),'pixels':int(support.sum())},flush=True)
        assert not np.any(np.any(out!=old,axis=2)&~allow)
        DEST.mkdir(exist_ok=True)
        target=DEST/'bp-1-09-front.png'
        Image.fromarray(out).save(target,dpi=(w*25.4/50,h*25.4/150))
        Image.fromarray(out).crop((safe,1675,w-safe,2020)).save(DEST/'bp-1-09-detail.png')
        rec=dict(id=id,revision='Overflowing-Cup-R02',horizontal_scripture_box=scripture_box,horizontal_scripture_ink=list(ink[:3]),horizontal_scripture_position_preserved=True,canvas=[w,h],trim_mm=[50,150],chinese_px=z,chinese_pt=round(z*50/w*72/25.4,2),english_px=e,english_pt=round(e*50/w*72/25.4,2),old_chinese_px=old_z,old_english_px=old_e,reading_box=list(bounds),safe_px=safe,side_title='horizontal original calligraphy retained; English heading placement and top safety require separate review',side_title_box=None,all_other_text_safety='original top calligraphy below 5mm safety; visual approval needed',outside_edit_support_identical=True,no_backing_panel=True,front_sha256=sha(target),word_break_review=False,reading_layout='four vertical Chinese phrases on left; horizontal English verse excerpt on right',reading_divider='vertical red rule and mustard seed',phrases=selected,verse=excerpt,reference=ref,previous_full_verse=verse,reading_halo='none')
        (DEST/'bp-1-09-audit.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
        print('OVERFLOWING CUP R02',rec,flush=True)
        return rec
    # Two blocks of four vertical phrases; verse on the right, no background.
    pitch=math.ceil(z*1.12);gap=math.ceil(z*.24)
    x=max(safe+4,left_limit or 0);right=w-safe-4;sep=x+4*pitch+gap;ex=sep+gap
    stacked=id in ('01','08')
    if id=='08':
        # Use the open stone pavement down to just above the unchanged Chinese verse.
        bottom=2040
    if stacked:
        # Eight vertical Chinese columns above horizontal English scripture.
        ex=x
        sep=None
    ew=right-ex
    ef=ImageFont.truetype(str(cinzel),e)
    rf=ImageFont.truetype(str(cinzel),max(math.ceil(old_e*4/3),pt_px(w,6.5)))
    probe=ImageDraw.Draw(Image.new('L',(1,1)))
    def wrap(s,f):
        rows=[];line=''
        for word in s.split():
            test=(line+' '+word).strip()
            if line and probe.textlength(test,font=f)>ew:rows.append(line);line=word
            else:line=test
        if line:rows.append(line)
        # A long unbreakable word may be broken without compressing type.
        out=[]
        for row in rows:
            if probe.textlength(row,font=f)<=ew:out.append(row);continue
            piece=''
            for ch in row:
                if piece and probe.textlength(piece+ch,font=f)>ew:
                    out.append(piece);piece=ch
                else:piece+=ch
            if piece:out.append(piece)
        return out
    rows=wrap(verse,ef);refs=wrap(ref,rf)
    lh=math.ceil(e*1.18);rh=math.ceil(rf.size*1.18)
    ch=8*pitch+gap;eh=len(rows)*lh+gap+len(refs)*rh
    height=max(ch,eh)+2*gap
    if stacked:
        ch=4*pitch
        height=ch+eh+5*gap
    bottom=min(int(bottom),h-safe-4);top=bottom-height
    assert top>=safe,(id,'reading cannot fit',top,height)
    out=old.copy();out[mask]=clean[mask]
    layer=Image.new('RGBA',(w,h));d=ImageDraw.Draw(layer);color=tuple(ink[:3])+(255,)
    red=(151,63,49,255);cy=top+height//2
    y=top+gap if stacked else top+(height-ch)//2
    assert len(phrases)==8 and all(len(p)==4 for p in phrases)
    faces={c:ImageFont.truetype(io.BytesIO(glyph[c]),z) for c in set(''.join(phrases))}
    if stacked:
        axis=(x+right)/2
        assert 8*pitch<=right-x,(id,'vertical row too wide')
        step=(right-x)/8
        for j,phrase in enumerate(phrases):
            for k,c in enumerate(phrase):
                d.text((right-(j+.5)*step,y+k*pitch+pitch/2),c,font=faces[c],fill=color,anchor='mm')
        sep_y=y+ch+gap
        d.line((x+8,sep_y,right-8,sep_y),fill=red,width=max(3,round(w*4/724)))
        r=max(6,round(w*8/724))
        d.polygon([(axis-r,sep_y),(axis,sep_y-r),(axis+r,sep_y),(axis,sep_y+r)],fill=red)
    else:
        for group in range(2):
            for j in range(4):
                for k,c in enumerate(phrases[group*4+j]):
                    d.text((x+(3-j)*pitch+pitch/2,y+group*(4*pitch+gap)+k*pitch+pitch/2),c,font=faces[c],fill=color,anchor='mm',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27,255))
        d.line((sep,top+gap,sep,bottom-gap),fill=red,width=max(3,round(w*4/724)))
        r=max(6,round(w*8/724))
        d.polygon([(sep,cy-r),(sep+r,cy),(sep,cy+r),(sep-r,cy)],fill=red)
    y=sep_y+2*gap if stacked else top+(height-eh)//2
    for row in rows:
        d.text((axis if stacked else ex,y),row,font=ef,fill=color,anchor='mt' if stacked else 'lt',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27,255));y+=lh
    y+=gap
    for row in refs:d.text((axis if stacked else ex,y),row,font=rf,fill=color,anchor='mt' if stacked else 'lt');y+=rh
    bounds=layer.getbbox()
    if id=='01':
        # Register to the actual final stroke of the unchanged author closing
        # calligraphy, using exactly the native compositor's size and placement.
        closing=Image.open(Path(cinzel).parent.parent/'emmanuel'/'closing.png').getchannel('A')
        cw=118;chh=round(cw*closing.height/closing.width)
        closing=closing.resize((cw,chh),Image.Resampling.LANCZOS)
        closing_bbox=closing.getbbox()
        assert closing_bbox is not None
        closing_bottom=1950-chh+closing_bbox[3]
        shift_y=closing_bottom-bounds[3]
        shifted=Image.new('RGBA',(w,h))
        shifted.alpha_composite(layer,(0,shift_y))
        layer=shifted
        bounds=layer.getbbox()
        assert bounds[3]==closing_bottom,(id,'closing stroke alignment',bounds,closing_bottom)
        # Same dark halo as the existing horizontal Chinese scripture:
        # native compositor uses RGB(19,10,6), MaxFilter(5), GaussianBlur(1.7),
        # and 78% alpha. No rectangular backing and no artwork retouch.
        shade=Image.new('RGBA',(w,h))
        shade.paste((19,10,6,255),(0,0,w,h),layer.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.7)).point(lambda a:round(.78*a)))
        shade.alpha_composite(layer)
        layer=shade
    painted_bounds=layer.getbbox()
    assert painted_bounds[0]>=safe and painted_bounds[1]>=safe and painted_bounds[2]<=w-safe and painted_bounds[3]<=h-safe,(id,'reading safe zone',painted_bounds)
    allow=mask.copy() | (np.asarray(layer)[:,:,3]>0)
    out=np.asarray(Image.alpha_composite(Image.fromarray(out).convert('RGBA'),layer).convert('RGB')).copy()
    title_status='existing title not independently registered; needs review'
    title_box=None
    if side:
        # side=(old bounding box, registered clean source, original exact mask,
        # fresh vector-derived mask at 150%, new anchor, ink)
        box,sideclean,oldalpha,newalpha,xy,sideink=side
        l,t,r,b=box
        assert oldalpha.shape==(b-t,r-l)
        support=np.zeros((h,w),bool);support[t:b,l:r]=oldalpha>0
        out[support]=sideclean[support];allow|=support
        sx,sy=xy
        if id=='08':
            # Exact registered text-free painting, not generated/inpainted art.
            # Recover the original author's letter support from the old flattened front.
            import cv2
            art_path=Path(cinzel).parent.parent.parent/'images/festive/born-of-the-spirit.webp'
            original=np.array(Image.open(art_path).convert('RGB'))
            legacy=np.asarray(sideclean)
            assert original.shape==legacy.shape==out.shape
            L,T,R,B=575,225,710,665
            a=legacy[T:B,L:R].astype('float32');b=original[T:B,L:R].astype('float32')
            delta=np.max(np.abs(a-b),axis=2)
            assert np.median(delta)<9,(id,'registered source mismatch')
            # Exclude compression speckles; retain original thin connected strokes.
            candidate=(delta>20).astype('uint8')
            n,labels,stats,_=cv2.connectedComponentsWithStats(candidate,8)
            valid=np.zeros(n,bool);valid[1:]=stats[1:,cv2.CC_STAT_AREA]>=5
            core=valid[labels]
            assert 1000<core.sum()<18000,(id,'calligraphy support',int(core.sum()))
            support=cv2.dilate(core.astype('uint8'),np.ones((5,5),np.uint8))>0
            alpha=np.clip((delta-5)/36,0,1)*support
            # Isolate original texture/color from old artwork; no resampling of strokes.
            aa=alpha[...,None]
            fg=np.clip((a-(1-aa)*b)/np.maximum(aa,.001),0,255)
            ys,xs=np.where(alpha>.06)
            ll,tt,rr,bb=xs.min(),ys.min(),xs.max()+1,ys.max()+1
            star_x=611 # native star center, verified on the registered original
            src_box=(L+int(ll),T+int(tt),L+int(rr),T+int(bb))
            dx=round(star_x-(src_box[0]+src_box[2])/2)
            # R04: raise the paired headings by 20 native pixels (1.38 mm).
            # The previous proof extended to y680, across the roof line.
            # Keep the original brush scale and star axis; use the open
            # sky between the bright star and the first building silhouette.
            previous_top=245
            target_top=225
            dy=target_top-src_box[1]
            script_box=(src_box[0]+dx,src_box[1]+dy,src_box[2]+dx,src_box[3]+dy)
            assert dx<0 and abs((script_box[0]+script_box[2])/2-star_x)<=.5
            # Restore only the old letter support from the clean registered painting.
            out[T:B,L:R][support]=original[T:B,L:R][support]
            allow[T:B,L:R]|=support
            dl,dt,dr,db=script_box
            assert dl>=0 and dt==target_top and dr<=w and db<=660,(id,'R04 sky placement',script_box)
            op=alpha[tt:bb,ll:rr,None]
            dest=out[dt:db,dl:dr]
            moved=np.rint(dest*(1-op)+fg[tt:bb,ll:rr]*op).astype('uint8')
            out[dt:db,dl:dr]=moved
            allow[dt:db,dl:dr]|=op[:,:,0]>0
            # Put Born Again to the RIGHT of the calligraphy, not over its strokes.
            # R02: align the actual top of the English glyphs to the first
            # brush character, then tuck the English into the right contour
            # of the brushwork. Keep the original font, size and calligraphy.
            script_ink=op[:,:,0]>.20
            yy,xx=np.where(script_ink)
            # R06: align the actual centre of the leading B to the centre
            # of the first brush character (重), not the heading's upper edge.
            # In the registered source the first character occupies roughly
            # the first quarter; locate its lower inter-character gap.
            rowmass=np.count_nonzero(op[:,:,0]>.65,axis=1)
            first_top=int(yy.min())
            scan_lo=first_top+round((db-dt)*.22)
            scan_hi=min(len(rowmass)-2,first_top+round((db-dt)*.29))
            assert scan_hi>scan_lo
            cut=min(range(scan_lo,scan_hi+1),key=lambda k:(int(rowmass[max(0,k-3):k+4].sum()),abs(k-(first_top+(db-dt)*.25))))
            first_rows=np.flatnonzero(rowmass[first_top:cut]>1)
            assert len(first_rows)>20
            first_bottom=first_top+int(first_rows[-1])+1
            first_center=dt+(first_top+first_bottom)/2
            title_ink=np.asarray(newalpha)>0
            b_rows=np.flatnonzero(np.any(title_ink,axis=1))
            gaps=np.flatnonzero(np.diff(b_rows)>1)
            assert len(gaps)>0,(id,'leading B separator')
            b_top=int(b_rows[0])
            b_bottom=int(b_rows[gaps[0]])+1
            b_center=(b_top+b_bottom)/2
            sy=round(first_center-b_center)
            assert abs(sy+b_center-first_center)<=.5
            print('BORN AGAIN R06 B-centre alignment',{'first_character_y':[dt+first_top,dt+first_bottom],'first_character_center_y':first_center,'B_center_y':sy+b_center,'title_y':sy},flush=True)
            # Match row-by-row stroke silhouettes; leave at least 4 native
            # pixels (0.28 mm) between overlapping-height ink contours.
            # Choose the leftmost position that is still on the right.
            requirements=[]
            for j in range(newalpha.height):
                iy=sy+j-dt
                if 0<=iy<script_ink.shape[0]:
                    brush=np.flatnonzero(script_ink[iy])
                    english=np.flatnonzero(title_ink[j])
                    if len(brush) and len(english):
                        requirements.append(dl+int(brush[-1])+5-int(english[0]))
            assert requirements,(id,'no common title/script height')
            # R05: make a visible additional inward adjustment from the
            # verified R04 x=677. Keep y, native cap height and calligraphy fixed.
            # Evaluate true opacity rather than bounding boxes of JPEG residuals.
            r02_x=680
            r04_x=677
            brush_alpha=np.zeros((h,w),np.float32)
            brush_alpha[dt:db,dl:dr]=op[:,:,0]
            english_alpha=np.asarray(newalpha,dtype=np.float32)/255
            candidates=[]
            for cx in range(r04_x-18,r04_x-7):
                region=brush_alpha[sy:sy+newalpha.height,cx:cx+newalpha.width]
                assert region.shape==english_alpha.shape
                strong=int(np.count_nonzero((region>.65)&(english_alpha>.65)))
                overlap=float(np.sum(region*english_alpha))
                candidates.append((strong,overlap,cx))
            # Minimise actual stroke interference before choosing inward position.
            strong_overlap,weighted_overlap,sx=min(candidates,key=lambda v:(v[0],round(v[1],1),v[2]))
            assert sx<=r04_x-8 and sx+newalpha.width<=w
            assert sy+newalpha.height<=h
            brush_core=brush_alpha>.65
            title_core=english_alpha>.65
            local=brush_core[sy:sy+newalpha.height,sx:sx+newalpha.width]
            title_clearance_px=0
            if not strong_overlap:
                for clearance in range(1,7):
                    guard=cv2.dilate(brush_core.astype(np.uint8),np.ones((2*clearance+1,2*clearance+1),np.uint8))>0
                    if np.any(guard[sy:sy+newalpha.height,sx:sx+newalpha.width]&title_core):break
                    title_clearance_px=clearance
            print('BORN AGAIN R06 inward fit',{'title_xy':[sx,sy],'previous_x':r04_x,'left_shift_px':r04_x-sx,'strong_overlap_pixels':strong_overlap,'weighted_overlap':round(weighted_overlap,2),'right_margin_mm':(w-sx-newalpha.width)*50/w},flush=True)
            print('BORN AGAIN calligraphy registration',src_box,script_box,'star',star_x,'title x',sx,flush=True)
        else:
            sx=max(safe,min(sx,w-safe-newalpha.width));sy=max(safe,min(sy,h-safe-newalpha.height))
        sideplane=Image.new('RGBA',(w,h));sideplane.paste(tuple(sideink[:3])+(255,),(sx,sy,sx+newalpha.width,sy+newalpha.height),newalpha)
        title_box=sideplane.getbbox()
        assert title_box[0]>=safe and title_box[1]>=safe and title_box[2]<=(w if id=='08' else w-safe) and title_box[3]<=h-safe
        allow|=np.asarray(sideplane)[:,:,3]>0
        out=np.asarray(Image.alpha_composite(Image.fromarray(out).convert('RGBA'),sideplane).convert('RGB')).copy()
        title_status='150% native cap height; placement requires visual approval'
    assert not np.any(np.any(out!=old,axis=2)&~allow),(id,'outside letter support')
    DEST.mkdir(exist_ok=True)
    target=DEST/f'bp-1-{id}-front.png'
    Image.fromarray(out).save(target,dpi=(w*25.4/50,h*25.4/150))
    Image.fromarray(out).crop((safe,max(0,bounds[1]-20),w-safe,min(h,bounds[3]+20))).save(DEST/f'bp-1-{id}-detail.png')
    rec=dict(id=id,canvas=[w,h],trim_mm=[50,150],chinese_px=z,chinese_pt=round(z*50/w*72/25.4,2),english_px=e,english_pt=round(e*50/w*72/25.4,2),old_chinese_px=old_z,old_english_px=old_e,reading_box=list(bounds),safe_px=safe,side_title=title_status,side_title_box=title_box,all_other_text_safety='verified by transparent layer' if legacy_safe else 'legacy flattened calligraphy and footer require visual / mask verification',outside_edit_support_identical=True,no_backing_panel=True,front_sha256=sha(target),word_break_review=any(probe.textlength(word,font=ef)>ew for word in verse.split()))
    if stacked:
        rec['reading_layout']='vertical Chinese phrases above horizontal English verse'
        rec['reading_divider']='horizontal red rule and mustard seed'
        if id=='01':
            rec['closing_calligraphy_bottom_px']=closing_bottom
            rec['reading_shift_y_px']=shift_y
            rec['reading_ink_bottom_px']=bounds[3]
            rec['reading_painted_box']=list(painted_bounds)
            rec['reading_halo']='same as native Chinese scripture: RGB 19,10,6; max filter 5; Gaussian 1.7; alpha 78%'
        else:
            rec['reading_halo']='none'
            rec['script_original_box']=list(src_box)
            rec['script_moved_box']=list(script_box)
            rec['star_center_x']=star_x
            rec['script_translation_px']=[dx,dy]
            rec['heading_vertical_revision']='R04: paired title and calligraphy raised 20 px; star and roof clearance requires visual review'
            rec['heading_upshift_px']=previous_top-target_top
            rec['side_title_position']='right of author calligraphy, leading B centred vertically on first character'
            rec['side_title_clearance_px']=title_clearance_px
            rec['side_title_inward_shift_px']=r04_x-sx
            rec['side_title_strong_overlap_pixels']=strong_overlap
            rec['side_title_weighted_overlap']=round(weighted_overlap,2)
            rec['side_title_revision']='R06'
            rec['first_character_center_y']=first_center
            rec['leading_B_center_y']=sy+b_center
            rec['side_title_top_px']=sy
            rec['script_right_margin_mm']=round((w-script_box[2])*50/w,2)
            rec['side_title_right_margin_mm']=round((w-title_box[2])*50/w,2)
            rec['all_other_text_safety']='visual proof only: star alignment and right-side title may violate 5 mm safety; review before printing'
    (DEST/f'bp-1-{id}-audit.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
    print('UNIFIED PRINT PROOF',id,rec,flush=True)
    return rec
def side_mask(label,cinzel,target_cap,tracking=.12):
    # Draw from font at native size, not from previous raster lettering.
    size=target_cap
    while True:
        f=ImageFont.truetype(str(cinzel),size)
        b=f.getbbox(label)
        if b[3]-b[1]>=target_cap:break
        size+=1
    m=Image.new('L',(math.ceil(sum(f.getlength(c)+size*tracking for c in label))+24,size*3));d=ImageDraw.Draw(m);x=8
    for c in label:
        d.text((x,8),c,font=f,fill=255,anchor='lt');x+=f.getlength(c)+size*tracking
    return m.crop(m.getbbox()).transpose(Image.Transpose.ROTATE_270)
