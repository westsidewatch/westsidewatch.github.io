"""Six festive reading blocks, in the existing idiom areas only.
Use registered original art to remove the previous eight columns. All other
pixels, including handwritten calligraphy, Chinese footer and English imprint,
remain byte-for-byte identical as RGB. No substitute fonts or new artwork.
"""
from pathlib import Path
import io, sys, json, hashlib
import numpy as np
from PIL import Image, ImageFont, ImageDraw
from fontTools.ttLib import TTFont

root=Path(sys.argv[1]).resolve()
art=root/'images/festive'
directory=art/'imprint-r02'
fontroot=root/'editorial/fonts'
assert 'Zhuque Fangsong' in (fontroot/'zhuque-fangsong.css').read_text()
# Old idiom area coordinates on the inspected original production fronts.
# Reading order: upper-right, upper-left, lower-right, lower-left.
specs=[
 ('01','emmanuel.png',(800,2400),(202,1918,785,2156),
  '道成肉身降世為人','神人中保接待耶穌',
  'And the Word was made flesh, and dwelt among us.','John 1:14',(249,239,212)),
 ('08','born-of-the-spirit.webp',(724,2172),(40,1502,684,1703),
  '夜訪夫子虛心討教','重生得救聖靈感動',
  'Except a man be born again, he cannot see the kingdom of God.','John 3:3',(80,59,43)),
 ('02','five-blessings.webp',(800,2400),(44,1918,766,2156),
  '同心同德清心愛主','聖靈充滿恩上加恩',
  'And they were all filled with the Holy Ghost.','Acts 2:4',(250,238,215)),
 ('03','rehoboth.webp',(800,2400),(518,1167,785,1502),
  '信靠順服屢次謙讓','百倍收成寬闊之地',
  'The LORD hath made room for us, and we shall be fruitful in the land.','Genesis 26:22',(69,46,54)),
 ('09','psalm23.webp',(720,2160),(124,1723,592,1901),
  '造物主宰大擺筵席','膏抹頭部福杯滿溢',
  'Thou anointest my head with oil; my cup runneth over.','Psalm 23:5',(171,44,34)),
 ('07','ascension.webp',(682,2048),(35,1648,655,1842),
  '基督耶穌捨生取義','起死回生凱旋而歸',
  'But thanks be to God, which giveth us the victory through our Lord Jesus Christ.','1 Corinthians 15:57',(248,236,210)),
]
needed=set(''.join(x[4]+x[5] for x in specs))
fontbytes={}; sources={}
for path in sorted((fontroot/'fonts').rglob('*')):
    if path.suffix.lower() not in {'.ttf','.otf','.woff','.woff2'}:continue
    with TTFont(path,lazy=True) as f:
        names=' '.join(f['name'].getDebugName(n) or '' for n in (1,4,6,16))
        cmap=f.getBestCmap() or {}
        found={c for c in needed if ord(c) in cmap and cmap[ord(c)]!='.notdef'}
        if not found:continue
        assert 'zhuque' in names.lower() or '朱雀' in names, (path,names)
        f.flavor=None; b=io.BytesIO(); f.save(b)
        for c in found:
            fontbytes[c]=b.getvalue()
            sources[c]={'name':names,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
        needed-=found
    if not needed:break
assert not needed, 'Missing Zhuque glyphs: '+''.join(sorted(needed))
cinzel=fontroot/'Cinzel.ttf'
with TTFont(cinzel) as f:
    assert 'cinzel' in (f['name'].getDebugName(1) or '').lower()

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def wrap(draw,text,font,maxw):
    rows=[];line=''
    for word in text.split():
        nxt=(line+' '+word).strip()
        if line and draw.textlength(nxt,font=font)>maxw:
            rows.append(line);line=word
        else:line=nxt
    if line:rows.append(line)
    return rows

audit=[]
manifest=directory/'manifest.json'
entries=json.loads(manifest.read_text())
for id,artname,expected,box,right,left,verse,ref,ink in specs:
    path=directory/f'bp-1-{id}-front.png'
    before=Image.open(path).convert('RGB')
    w,h=before.size
    assert abs(w/expected[0]-h/expected[1])<.007,(id,before.size,expected)
    l,t,r,b=[round(v*(w/expected[0] if i%2==0 else h/expected[1])) for i,v in enumerate(box)]
    old=np.array(before)
    original=Image.open(art/artname).convert('RGB')
    if original.size!=before.size:original=original.resize(before.size,Image.Resampling.LANCZOS)
    ori=np.asarray(original)
    # Confirm that source art is spatially registered against surrounding
    # unchanged pixels before restoring the complete old reading region.
    margin=5
    outer=old[t-margin:b+margin,l-margin:r+margin].astype('int16')
    original_outer=ori[t-margin:b+margin,l-margin:r+margin].astype('int16')
    edge=np.ones(outer.shape[:2],bool);edge[margin:-margin,margin:-margin]=False
    error=np.abs(outer-original_outer)[edge]
    assert np.median(error)<=12 and np.percentile(error,90)<=36,(id,'original registration',float(np.median(error)),float(np.percentile(error,90)))
    result=old.copy()
    result[t:b,l:r]=ori[t:b,l:r]
    out=Image.fromarray(result);draw=ImageDraw.Draw(out)
    bw,bh=r-l,b-t
    # Same two stacked groups as Spring: two columns of four characters above,
    # two below. Adapt only to the original eight-column rectangle.
    sz=max(13,min(round(w*.041),int((bh-12)/9.6)))
    pitch=sz*1.10; groupgap=sz*.70
    layout_h=round(8*pitch+groupgap)
    gutter=max(8,round(sz*.44))
    chinese_w=round(2*pitch+gutter)
    remaining=bw-chinese_w-2*gutter
    assert remaining>90,(id,'insufficient English reading space')
    # Keep the compact bilingual block visually centered in the existing area.
    english_w=min(remaining,round(w*.47))
    total=chinese_w+2*gutter+english_w
    x=l+(bw-total)//2;y=t+(bh-layout_h)//2
    red=(151,63,49)  # sampled from the approved Spring R46 red line
    sep=x+chinese_w
    top=y;bottom=y+layout_h
    draw.line((sep,top,sep,bottom),fill=red,width=max(1,round(w/682)))
    cy=(top+bottom)//2;radius=max(3,round(w*3.5/682))
    draw.polygon([(sep,cy-radius),(sep+radius,cy),(sep,cy+radius),(sep-radius,cy)],fill=red)
    fonts={}
    for c in set(left+right):fonts[c]=ImageFont.truetype(io.BytesIO(fontbytes[c]),sz)
    for col,phrase in enumerate((left,right)):
        cx=x+pitch*(col+.5)
        for row,c in enumerate(phrase):
            font=fonts[c];bb=font.getbbox(c)
            gw,gh=bb[2]-bb[0],bb[3]-bb[1]
            yy=y+pitch*(row+.5)+(groupgap if row>=4 else 0)
            xx=round(cx-gw/2);yt=round(yy-gh/2)
            assert l<=xx and t<=yt and xx+gw<=r and yt+gh<=b,(id,c,'glyph boundary')
            draw.text((xx-bb[0],yt-bb[1]),c,font=font,fill=ink)
    ex=sep+gutter; maxw=min(english_w,r-ex-2)
    for es in range(min(round(sz*.96),30),11,-1):
        f=ImageFont.truetype(str(cinzel),es)
        rf=ImageFont.truetype(str(cinzel),max(11,round(es*.76)))
        rows=wrap(draw,verse.upper(),f,maxw)
        refs=wrap(draw,ref.upper(),rf,maxw)
        lineh=round(es*1.28);refh=round(max(11,round(es*.76))*1.3)
        required=lineh*len(rows)+refh*(len(refs)+1)+round(es*.40)
        if required<=layout_h:break
    else:raise AssertionError((id,'verse does not fit'))
    yy=y
    for row in rows:
        assert draw.textlength(row,font=f)<=maxw
        draw.text((ex,yy),row,font=f,fill=ink,anchor='lt'); yy+=lineh
    yy+=round(es*.40)
    for row in refs+['KJV EXCERPT']:
        assert draw.textlength(row,font=rf)<=maxw
        draw.text((ex,yy),row,font=rf,fill=ink,anchor='lt');yy+=refh
    assert yy<=b+1
    new=np.asarray(out); changed=np.any(new!=old,axis=2)
    allowed=np.zeros(changed.shape,bool);allowed[t:b,l:r]=True
    assert changed.sum()>500 and not np.any(changed&~allowed),(id,'outside original idiom area')
    prior=sha(path);out.save(path)
    assert np.array_equal(np.asarray(Image.open(path).convert('RGB')),new)
    record={'id':id,'previous_front_sha256':prior,'published_sha256':sha(path),'original_art_sha256':sha(art/artname),'box':[l,t,r,b],'chinese_font':'Zhuque Fangsong','font_sources':{c:sources[c] for c in sorted(set(left+right))},'english_font':'Cinzel','phrases':[right[:4],left[:4],right[4:],left[4:]],'verse':verse,'reference':ref,'red_line_rgb':list(red),'unchanged_outside_reading_area':True}
    audit.append(record)
    entry=next(x for x in entries if x['id']==id)
    entry['published_sha256']=record['published_sha256']
    entry['bilingual_reading']=record
    print('Festive reading',id,record['box'],record['phrases'],ref,flush=True)
assert len(audit)==6
manifest.write_text(json.dumps(entries,ensure_ascii=False,indent=2))
(directory/'reading-r01.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))
