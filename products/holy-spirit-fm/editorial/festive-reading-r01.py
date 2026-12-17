"""R07: native six-front editorial composition. No generated artwork.
Only the old reading region, new glyphs, and narrow brand strip can change.
Stage all six before writing any published front.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
import cv2,numpy as np,io,sys,json,hashlib,cairosvg,math
root=Path(sys.argv[1]); art=root/'images/festive'; directory=art/'imprint-r02'; fonts=root/'editorial/fonts'
manifest=directory/'manifest.json'; entries=json.loads(manifest.read_text()); red=(151,63,49)
specs={
'01':('emmanuel.png',(197,1916,754,2157),(258,1904,325),'道成肉身 神的帳幕 雅各天梯 接待耶穌 降世為人 設立人間 神人中保 聖靈內住','AND THE WORD WAS MADE FLESH, AND DWELT AMONG US.','JOHN 1:14',(255,250,233)),
'08':('born-of-the-spirit.webp',(38,1770,684,1948),(142,1765,345),'尼哥底母 虛心討教 耶穌強調 聖靈感動 夜訪夫子 促膝長談 重生得救 不可或缺','EXCEPT A MAN BE BORN AGAIN, HE CANNOT SEE THE KINGDOM OF GOD.','JOHN 3:3',(80,59,43)),
'02':('five-blessings.webp',(44,1920,766,2158),(145,1914,390),'同心同德 緊緊跟隨 聖靈充滿 恩上加恩 清心愛主 聖靈澆灌 聖靈果子 喜樂滿懷','AND THEY WERE ALL FILLED WITH THE HOLY GHOST.','ACTS 2:4',(250,238,215)),
'03':('rehoboth.webp',(514,1419,781,1765),(420,1690,248),'信靠順服 荒年撒種 百倍收成 重挖古井 屢次謙讓 海闊天空 寬闊之地 賜福同在','THE LORD HATH MADE ROOM FOR US, AND WE SHALL BE FRUITFUL IN THE LAND.','GENESIS 26:22',(68,44,48)),
'09':('psalm23.webp',(122,1722,594,1902),(146,1728,430),'造物主宰 大擺筵席 祝福滿滿 滿滿當當 貴重膏油 膏抹頭部 福杯滿溢 恩寵有加','THOU ANOINTEST MY HEAD WITH OIL; MY CUP RUNNETH OVER.','PSALM 23:5',(171,44,34)),
'07':('ascension.webp',(35,1648,655,1846),(140,1655,325),'基督耶穌 三天三夜 起死回生 凱旋而歸 捨生取義 埋葬墳墓 生氣勃勃 旗開得勝','BUT THANKS BE TO GOD, WHICH GIVETH US THE VICTORY THROUGH OUR LORD JESUS CHRIST.','1 CORINTHIANS 15:57',(255,255,255))}
needed=set('神與我們同在')|set(''.join(s[3].replace(' ','') for s in specs.values())); glyph={};sources={}
for f in sorted((fonts/'fonts').glob('*.woff2')):
 with TTFont(f,lazy=True) as ft:
  found={c for c in needed if ord(c) in (ft.getBestCmap() or {})}
  if found:
   names=' '.join(ft['name'].getDebugName(n) or '' for n in (1,4,6,16));assert 'zhuque' in names.lower() or '朱雀' in names
   ft.flavor=None;buf=io.BytesIO();ft.save(buf)
   for c in found:glyph[c]=buf.getvalue();sources[c]=hashlib.sha256(f.read_bytes()).hexdigest()
   needed-=found
 if not needed:break
assert not needed,needed
cinzel=fonts/'Cinzel.ttf';assert 'cinzel' in TTFont(cinzel)['name'].getDebugName(1).lower()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def wrap(d,s,f,maxw):
 rows=[];line=''
 for word in s.split():
  v=(line+' '+word).strip()
  if line and d.textlength(v,font=f)>maxw:rows.append(line);line=word
  else:line=v
 return rows+[line]
def alpha_svg(svg,width):
 im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=width))).convert('RGBA');a=im.getchannel('A');return a.crop(a.getbbox())
original_hashes={'01':'622b1538f79d27dd9c73822733ece5c4dac2cc110508a7ec4e203cdbd9289ca1','08':'d45d16da0e0d2475fac0039ec3fd28e0dbb8def185e4651601e7f83421a14d88','02':'6265227f693636ff99b9e2cfb12db2e9f4a2346ef999d81bbe26ce6fc36b9319','03':'7e1d811d892c96a9c4728c97a3e21fe92c83661334ad8ee3c7d6b88bc9902b44','09':'d658c8e61918bf6853a6496d51b064f0c9bf3deea75c87f9ec289b9eac56b9ad','07':'73a5b77d7e4e2cb0f73437626e82f559f4105aa9f4a888be0798a05e254db602'}
results=[]
for id,(name,box,xy,phrases,verse,ref,ink) in specs.items():
 assert sha(art/name)==original_hashes[id],(id,'original source changed')
 path=directory/f'bp-1-{id}-front.png'; entry=next(e for e in entries if e['id']==id);assert sha(path)==entry['published_sha256'],(id,'input hash')
 if id=='01':
  assert sha(path)==sha(art/name)
  from emmanuel_native import typeset
  data=typeset(art/name,directory,glyph,cinzel,alpha_svg,root,phrases,verse,ref,red,ink)
  record=dict(id=id,revision='native-01',published_sha256=hashlib.sha256(data).hexdigest(),original_art_sha256=sha(art/name),phrases=phrases.split(),verse=verse,reference=ref,chinese_font='Zhuque Fangsong',english_font='Cinzel',brand='canonical archived vector',overlay='emmanuel-letters.png',unchanged_outside_lettering=True)
  entry['published_sha256']=record['published_sha256'];entry['bilingual_reading']=record
  results.append((path,data,record))
  continue
 a=np.array(Image.open(path).convert('RGB'));h,w=a.shape[:2];ori=np.array(Image.open(art/name).convert('RGB').resize((w,h),Image.Resampling.LANCZOS));l,t,r,b=box
 # Recover original artwork, never a flat backing panel.
 mask=np.zeros((h,w),np.uint8);mask[t:b,l:r]=255
 alpha=cv2.GaussianBlur(mask.astype('float32')/255,(0,0),2.0);rest=np.rint(a*(1-alpha[...,None])+ori*alpha[...,None]).astype('uint8')
 # Remove the previous English title using the exact title vector alpha.
 fx,fy,fr,fb=entry['old_box'];mw,mh=fr-fx,fb-fy
 svg=(directory/f'bp-1-{id}-title.svg').read_text();nm=np.array(alpha_svg(svg,round(w*.8)));scale=min(mh/nm.shape[0],w*.88/nm.shape[1]);nm=cv2.resize(nm,(max(1,round(nm.shape[1]*scale)),max(1,round(nm.shape[0]*scale))),interpolation=cv2.INTER_AREA);nh,nw=nm.shape;nx=(w-nw)//2;ny=fy+(mh-nh)//2
 foot=np.zeros((h,w),np.uint8);foot[ny:ny+nh,nx:nx+nw]=nm;foot=cv2.dilate((foot>0).astype('uint8')*255,np.ones((3,3),np.uint8));rest=cv2.inpaint(rest,foot,3,cv2.INPAINT_TELEA)
 out=Image.fromarray(rest);d=ImageDraw.Draw(out);brand=alpha_svg((root/'editorial/en-imprints/brand.svg').read_text(),round(w*.38));brand=brand.resize((brand.width,max(1,round(brand.height*min(1,mh/brand.height)))),Image.Resampling.LANCZOS);bx=(w-brand.width)//2;by=fy+(mh-brand.height)//2;brandink=(171,44,34) if id=='09' else (80,60,42) if id=='08' else (245,232,203);out.paste(brandink,(bx,by,bx+brand.width,by+brand.height),brand)
 clean=np.array(out);d=ImageDraw.Draw(out);x,y,maxw=xy;P=phrases.split();assert len(P)==8 and all(len(p)==4 for p in P)
 sz=round(w*23/800);pitch=round(w*26/800);gap=round(w*9/800);lh=8*pitch+gap;fs={c:ImageFont.truetype(io.BytesIO(glyph[c]),sz) for c in set(''.join(P))};ef=ImageFont.truetype(str(cinzel),round(w*21/800));rf=ImageFont.truetype(str(cinzel),round(w*17/800));lineh=round(w*27/800)
 if id=='07':
  pitch=22;gap=4;lh=180;fs={c:ImageFont.truetype(io.BytesIO(glyph[c]),20) for c in set(''.join(P))};ef=ImageFont.truetype(str(cinzel),21);rf=ImageFont.truetype(str(cinzel),17);lineh=26
 if id=='08':
  # R09: retain identical lettering, spacing, line breaks and ink.
  # Measure the complete bilingual group's actual painted bounds, then redraw
  # it on the original clean background with a single horizontal translation.
  def draw_08(draw,offset):
   for group in range(2):
    for j in range(4):
     for k,ch in enumerate(P[group*4+j]):
      draw.text((x+offset+(3-j)*pitch+pitch/2,y+group*(pitch*4+gap)+k*pitch+pitch/2),ch,font=fs[ch],fill=ink,anchor='mm')
   sep=x+offset+4*pitch+5;cy=y+lh//2
   draw.line((sep,y,sep,y+lh),fill=red,width=2)
   draw.polygon([(sep,cy-4),(sep+4,cy),(sep,cy+4),(sep-4,cy)],fill=red)
   ex=sep+12;rows=['EXCEPT A MAN BE BORN','AGAIN, HE CANNOT SEE THE','KINGDOM OF GOD.'];yy=y+(lh-(len(rows)*lineh+29))//2
   for row in rows:
    draw.text((ex,yy),row,font=ef,fill=ink,anchor='lt');yy+=lineh
   draw.text((ex,yy+8),ref,font=rf,fill=ink,anchor='lt')
  probe=Image.new('RGBA',(w,h),(0,0,0,0));draw_08(ImageDraw.Draw(probe),0)
  bounds=probe.getbbox();assert bounds is not None
  left,top,right,bottom=bounds
  # Author's supplied 1110px-wide proof: fixed bottom Chinese line spans approx. x215..897.
  # Register its midpoint (556px) to native artwork width, not the English brand or red rule.
  chinese_axis=w*556/1110;shift=round(chinese_axis-(left+right)/2)
  assert shift>0,(id,'expected rightward translation',bounds,shift)
  assert abs((left+right)/2+shift-chinese_axis)<=0.5,(id,'Chinese scripture centre')
  assert left+shift>=0 and right+shift<=w and bottom<fy-20
  draw_08(d,shift)
  print('BP-1-08 R10 Chinese-axis alignment',{'before':bounds,'shift_x':shift,'after_center':(left+right)/2+shift,'fixed_chinese_center':chinese_axis},flush=True)
 elif id=='09':
  dx=round((w-2*x)/8);cy=y+4*pitch+5;sep=cy+5
  for j,p in enumerate(P):
   for k,ch in enumerate(p):d.text((x+(7-j)*dx+dx/2,y+k*pitch+pitch/2),ch,font=fs[ch],fill=ink,anchor='mm',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27))
  d.line((x,sep,w-x,sep),fill=red,width=2);cx=w//2;d.polygon([(cx,sep-4),(cx+4,sep),(cx,sep+4),(cx-4,sep)],fill=red)
  rows=wrap(d,verse,ef,w-2*x);yy=sep+10
  for row in rows:d.text((w//2,yy),row,font=ef,fill=ink,anchor='mt');yy+=lineh
  d.text((w//2,yy+3),ref,font=rf,fill=ink,anchor='mt');assert yy+25<1940
 else:
  for group in range(2):
   for j in range(4):
    for k,ch in enumerate(P[group*4+j]):d.text((x+(3-j)*pitch+pitch/2,y+group*(pitch*4+gap)+k*pitch+pitch/2),ch,font=fs[ch],fill=ink,anchor='mm',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27))
  sep=237 if id=='07' else x+4*pitch+5;d.line((sep,y,sep,y+lh),fill=red,width=2);cy=y+lh//2;d.polygon([(sep,cy-4),(sep+4,cy),(sep,cy+4),(sep-4,cy)],fill=red);ex=sep+12;maxw=min(maxw,w-ex-16);rows=wrap(d,verse,ef,maxw);yy=y+(lh-(len(rows)*lineh+29))//2
  if id=='07':rows=['BUT THANKS BE TO GOD,','WHICH GIVETH US THE','VICTORY THROUGH OUR','LORD JESUS CHRIST.'];ex=252;yy=1676
  elif id=='08':rows=['EXCEPT A MAN BE BORN','AGAIN, HE CANNOT SEE THE','KINGDOM OF GOD.'];yy=y+(lh-(len(rows)*lineh+29))//2
  elif id=='02':rows=['AND THEY WERE ALL','FILLED WITH THE HOLY','GHOST.'];yy=y+(lh-(len(rows)*lineh+29))//2
  for row in rows:d.text((ex,yy),row,font=ef,fill=ink,anchor='lt',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27));yy+=lineh
  d.text((ex,yy+12 if id=='07' else yy+8),ref,font=rf,fill=ink,anchor='lt',stroke_width=1 if id=='02' else 0,stroke_fill=(55,39,27))
 new=np.array(out);allowed=(alpha>0)|(foot>0);allowed[by:by+brand.height,bx:bx+brand.width]=True
 if id=='08':
  assert np.array_equal(new[bottom+8:fy-2],a[bottom+8:fy-2]),'BP-1-08 lower Chinese scripture pixels changed'
  print('BP-1-08 R10: lower Chinese scripture pixel band preserved',flush=True)
 textdiff=np.any(new!=clean,axis=2);ys,xs=np.where(textdiff);assert ys.min()>=y-2 and ys.max()<fy-20 and xs.min()>=x-2 and xs.max()<w-8,(id,'text bounds',xs.min(),ys.min(),xs.max(),ys.max());allowed|=textdiff
 assert not np.any(np.any(new!=a,axis=2)&~allowed)
 # Separate uniform proof, with registered canonical old lettering support.
 from print_uniform import reading,side_mask
 side_proof=None
 if id=='08' and entry.get('side_title'):
  title=entry['side_title'];l,t,r,b=title['box'];legacy=np.array(Image.open(art/'bp-1-08-front.jpg').convert('RGB'))
  m=np.any(new[t:b,l:r]!=legacy[t:b,l:r],axis=2).astype('uint8')*255
  newtitle=side_mask(title['display'],cinzel,math.ceil((r-l)*1.5))
  side_proof=((l,t,r,b),legacy,m,newtitle,(l-(newtitle.width-(r-l)),t),title['color'])
 reading(id,new,clean,textdiff,P,verse,ref,ink,glyph,cinzel,min(int(ys.max())+1,fy-20),side=side_proof,old_z=20 if id=='07' else round(w*23/800),old_e=21 if id=='07' else round(w*21/800))
 buf=io.BytesIO();out.save(buf,format='PNG');data=buf.getvalue();record={'id':id,'revision':'R10' if id=='08' else 'R07','published_sha256':hashlib.sha256(data).hexdigest(),'previous_front_sha256':entry['published_sha256'],'original_art_sha256':sha(art/name),'phrases':P,'verse':verse,'reference':ref,'chinese_font':'Zhuque Fangsong','font_sources':{c:sources[c] for c in sorted(set(''.join(P)))},'english_font':'Cinzel','red_line_rgb':list(red),'brand':'canonical archived vector','unchanged_outside_reading_and_brand':True}
 entry['published_sha256']=record['published_sha256'];entry['bilingual_reading']=record;results.append((path,data,record));print('Festive reading',record['revision'],id,'OK',flush=True)
assert len(results)==6
for path,data,record in results:
 path.write_bytes(data);assert sha(path)==record['published_sha256']
manifest.write_text(json.dumps(entries,ensure_ascii=False,indent=2));(directory/'reading-r01.json').write_text(json.dumps([r for _,_,r in results],ensure_ascii=False,indent=2))


# GC-BILINGUAL-R05 — author-approved four native-size proofs.
# Preserve the six festive results and E19 archives. Fail closed on RGB mismatch.
def publish_gold_r05(root):
 from PIL import Image,ImageDraw,ImageFont
 from fontTools.ttLib import TTFont
 import io,json,hashlib,numpy as np,cv2,cairosvg,math
 base=root/'images/festive';directory=base/'imprint-r02';fontroot=root/'editorial/fonts';mf=directory/'manifest.json';entries=json.loads(mf.read_text())
 specs={
 '06':('彼此代禱 關懷備至 溫馨美好 好事將近 恭賀新禧 告別過去 迎向未來 充滿期待','FOR HE IS FAITHFUL THAT PROMISED.','HEBREWS 10:23',1785,210,520,164),
 '04':('初次邂逅 佳人蒙面 含羞答答 芳心暗許 金童玉女 佳偶天成 明媒正娶 完美結合','AND THEY SHALL BE ONE FLESH.','GENESIS 2:24',1805,44,254,155),
 '05':('比翼齊飛 唇齒相依 相親相愛 不離不棄 天長地久 執子之手 與子偕老 永結同心','CHARITY NEVER FAILETH.','1 CORINTHIANS 13:8',1405,110,225,145),
 '10':('神的兒子 耶穌基督 獨生愛子 道成肉身 奇妙策士 全能的神 永在的父 和平之君','FOR UNTO US A CHILD IS BORN.','ISAIAH 9:6',1805,365,64,132)}
 approved_rgb={'06':'5026a5f4474c09f62ec390409be35d2d07edcbd6b5564f070790780bd0528e9b','04':'a23ee11d4bdaa4b2bb152a1e122da029e7888394cbc8d219de3dd6a7c3085609','05':'f9db8ee8bf70f3a8fb63abcea5fe0b846a50594441f3a7278b1dd5086b3f6a06','10':'c1db58866293e0b9cee0ce7e477b04552bb0773838ec289b9638d3e4597b737e'}
 needed=set(''.join(v[0].replace(' ','') for v in specs.values()));glyphs={};source={}
 for p in sorted((fontroot/'fonts').glob('*.woff2')):
  with TTFont(p,lazy=True) as f:
   found={c for c in needed if ord(c) in (f.getBestCmap() or {})}
   if found:
    n=' '.join(f['name'].getDebugName(k) or '' for k in (1,4,6,16));assert 'zhuque' in n.lower() or '朱雀' in n
    f.flavor=None;buf=io.BytesIO();f.save(buf)
    for c in found:glyphs[c]=buf.getvalue();source[c]=hashlib.sha256(p.read_bytes()).hexdigest()
    needed-=found
  if not needed:break
 assert not needed,needed
 cinzel=fontroot/'Cinzel.ttf';assert 'cinzel' in TTFont(cinzel)['name'].getDebugName(1).lower()
 sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
 def wrap(d,t,f,width):
  lines=[];s=''
  for word in t.split():
   v=(s+' '+word).strip()
   if s and d.textlength(v,font=f)>width:lines.append(s);s=word
   else:s=v
  return lines+[s]
 def vector_mask(svg,w):
  a=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=w))).convert('RGBA').getchannel('A');return a.crop(a.getbbox())
 def restore(a,b,box):
  l,t,r,bt=box;diff=np.max(np.abs(a[t:bt,l:r].astype('int16')-b[t:bt,l:r].astype('int16')),axis=2);m=cv2.dilate((diff>17).astype('uint8'),np.ones((5,5),np.uint8))>0
  assert m.sum()>100
  a[t:bt,l:r][m]=b[t:bt,l:r][m]
  return m
 stage=[];red=(151,63,49);ink=(53,33,22)
 for id,(phrases,verse,ref,y,x,sx,sy) in specs.items():
  p=directory/f'bp-1-{id}-front.png';entry=next(e for e in entries if e['id']==id);assert sha(p)==entry['published_sha256']
  old=np.array(Image.open(p).convert('RGB'));artp=base/'tosa-r10'/f'bp-1-{id}-art.webp';art=np.array(Image.open(artp).convert('RGB'));assert old.shape==art.shape==(2172,724,3)
  expected_input_rgb={'06':'25782d12e2e08a88209af43e4644678a69c1af866584edd070d7f37b87b035e1','04':'674da4a0d47f816940c52ecb880c665d41c4c869ef8b2ea140869be53acd7284','05':'b87e72ac4e13727c5af1a9d4e7e944de8b5903e91209f0bd4bde9b1366367ca1','10':'9660ba1c209084273d7cb675f6ec120e0abe21be09c25a2be26ae0c1f04da8f3'}
  assert hashlib.sha256(old.tobytes()).hexdigest()==expected_input_rgb[id],(id,'input proof differs from R05 review source',hashlib.sha256(old.tobytes()).hexdigest())
  diff=np.abs(old.astype('int16')-art.astype('int16'));assert np.median(diff)<=3 and np.percentile(diff,90)<=8,(id,'source mismatch')
  result=old.copy();top=1400 if id=='05' else 1800;box=(5,top-10,719,top+215);restore(result,art,box)
  l,t,r,b=entry['footer_box'];footer=(l-3,t-3,r+3,b+3);restore(result,art,footer)
  im=Image.fromarray(result);brand=vector_mask((root/'editorial/en-imprints/brand.svg').read_text(),round(724*.38));brand.thumbnail((300,18),Image.Resampling.LANCZOS);bx=(724-brand.width)//2;by=2105+(18-brand.height)//2;im.paste(ink,(bx,by,bx+brand.width,by+brand.height),brand)
  side=vector_mask((directory/f'bp-1-{id}-title.svg').read_text(),240).transpose(Image.Transpose.ROTATE_270);side=side.resize((15,round(side.height*15/side.width)),Image.Resampling.LANCZOS);im.paste(ink,(sx,sy,sx+side.width,sy+side.height),side)
  initial_clean=np.asarray(im).copy()
  d=ImageDraw.Draw(im);sz=21;pitch=24;gap=9;lh=8*pitch+gap;P=phrases.split();assert len(P)==8 and all(len(c)==4 for c in P)
  fs={c:ImageFont.truetype(io.BytesIO(glyphs[c]),sz) for c in set(''.join(P))};ef=ImageFont.truetype(str(cinzel),21);rf=ImageFont.truetype(str(cinzel),16)
  for group in range(2):
   for j in range(4):
    for k,c in enumerate(P[group*4+j]):d.text((x+(3-j)*pitch+pitch/2,y+group*(pitch*4+gap)+k*pitch+pitch/2),c,font=fs[c],fill=ink,anchor='mm')
  sep=x+4*pitch+5;cy=y+lh//2;d.line((sep,y,sep,y+lh),fill=red,width=2);d.polygon([(sep,cy-4),(sep+4,cy),(sep,cy+4),(sep-4,cy)],fill=red)
  ex=sep+12;lines=wrap(d,verse,ef,min(365,724-ex-24,220 if id in ('04','10') else 365));lh_en=27;yy=y+(lh-(len(lines)*lh_en+26))//2
  for line in lines:d.text((ex,yy),line,font=ef,fill=ink,anchor='lt');yy+=lh_en
  d.text((ex,yy+8),ref,font=rf,fill=ink,anchor='lt')
  initial_mask=np.any(np.asarray(im)!=initial_clean,axis=2)
  left,top={'06':(558,131),'04':(306,141),'05':(298,148),'10':(79,115)}[id]
  nx,ny=left-24-side.width,top+8
  orig=np.asarray(Image.open(base/'e19'/f'bp-1-{id}-front.png').convert('RGB'))
  im.paste(Image.fromarray(orig[sy:sy+side.height,sx:sx+side.width]),(sx,sy))
  im.paste(ink,(nx,ny,nx+side.width,ny+side.height),side)
  added=np.zeros(old.shape[:2],bool)
  if id in ('06','05'):
   m=Image.new('L',(724,2172));md=ImageDraw.Draw(m)
   for group in range(2):
    for j in range(4):
     for k,c in enumerate(P[group*4+j]):md.text((x+(3-j)*pitch+pitch/2,y+group*(pitch*4+gap)+k*pitch+pitch/2),c,font=fs[c],fill=255,anchor='mm')
   md.line((sep,y,sep,y+lh),fill=255,width=2);md.polygon([(sep,cy-4),(sep+4,cy),(sep,cy+4),(sep-4,cy)],fill=255)
   yy=y+(lh-(len(lines)*27+26))//2
   for line in lines:md.text((ex,yy),line,font=ef,fill=255,anchor='lt');yy+=27
   md.text((ex,yy+8),ref,font=rf,fill=255,anchor='lt')
   mask=np.asarray(m)>0;clean=np.array(im);clean[mask]=art[mask];im=Image.fromarray(clean);d=ImageDraw.Draw(im)
   xx,yy,ee,ss=(520,1852,185,508) if id=='06' else (520,1570,150,508)
   for j,phrase in enumerate(P):
    for k,c in enumerate(phrase):d.text((xx+(7-j)*pitch+pitch/2,yy+k*pitch+pitch/2),c,font=fs[c],fill=ink,anchor='mm')
   hh=4*pitch;cc=yy+hh//2;d.line((ss,yy,ss,yy+hh),fill=red,width=2);d.polygon([(ss,cc-4),(ss+4,cc),(ss,cc+4),(ss-4,cc)],fill=red)
   ll=wrap(d,verse,ef,ss-ee-12);yyy=yy+(hh-(len(ll)*27+26))//2
   for line in ll:d.text((ss-12,yyy),line,font=ef,fill=ink,anchor='rt');yyy+=27
   d.text((ss-12,yyy+8),ref,font=rf,fill=ink,anchor='rt')
   final_reading_clean=clean.copy();final_reading_mask=np.any(np.asarray(im)!=clean,axis=2)
   added=mask|final_reading_mask
  if id not in ('06','05'):final_reading_clean,final_reading_mask=initial_clean,initial_mask
  new=np.asarray(im);allowed=np.zeros(old.shape[:2],bool)
  for L,T,R,B in (box,footer,(bx,by,bx+brand.width,by+brand.height),(sx,sy,sx+side.width,sy+side.height),(x-2,y-2,ex+370,y+lh+2)):allowed[T:B,L:R]=True
  allowed[ny:ny+side.height,nx:nx+side.width]=True;allowed|=added
  assert not np.any(np.any(new!=old,axis=2)&~allowed),(id,'outside edit zone')
  buf=io.BytesIO();im.save(buf,format='PNG');data=buf.getvalue()
  assert np.array_equal(np.asarray(Image.open(io.BytesIO(data)).convert('RGB')),new)
  actual_rgb=hashlib.sha256(new.tobytes()).hexdigest()
  assert actual_rgb==approved_rgb[id],(id,'approved R05 RGB mismatch',actual_rgb,approved_rgb[id], 'input_rgb',hashlib.sha256(old.tobytes()).hexdigest())
  from print_uniform import reading
  # Exact old side title support from the canonical vector, original E19 pixels beneath it.
  vector=(directory/f'bp-1-{id}-title.svg').read_text()
  bigger=vector_mask(vector,720).transpose(Image.Transpose.ROTATE_270)
  cap=math.ceil(side.width*1.5);bigger=bigger.resize((cap,round(bigger.height*cap/bigger.width)),Image.Resampling.LANCZOS)
  sb=(nx,ny,nx+side.width,ny+side.height)
  side_proof=(sb,orig,np.asarray(side),bigger,(nx-(cap-side.width),ny),ink)
  reading(id,new,final_reading_clean,final_reading_mask,P,verse,ref,ink,glyphs,cinzel,int(np.where(final_reading_mask)[0].max())+1,side=side_proof,old_z=21,old_e=21)
  record={'id':id,'revision':'GC-BILINGUAL-R05','previous_front_sha256':entry['published_sha256'],'published_sha256':hashlib.sha256(data).hexdigest(),'approved_rgb_sha256':approved_rgb[id],'original_art_sha256':sha(artp),'phrases':P,'verse':verse,'reference':ref,'chinese_font':'Zhuque Fangsong','english_font':'Cinzel','red_line_rgb':list(red),'side_title':entry['title'],'title_gap_px':24,'english_inset_px':12,'unchanged_outside_edit_zones':True}
  stage.append((p,data,record));entry['published_sha256']=record['published_sha256'];entry['gold_bilingual_reading']=record
  print('GC-BILINGUAL-R05',id,'approved RGB OK',flush=True)
 assert len(stage)==4
 for p,data,rec in stage:
  p.write_bytes(data);assert sha(p)==rec['published_sha256']
 mf.write_text(json.dumps(entries,ensure_ascii=False,indent=2));(directory/'gold-reading-r05.json').write_text(json.dumps([r for _,_,r in stage],ensure_ascii=False,indent=2))
# Isolate the approved R05 renderer from the runner's floating dependencies.
# Keep the six festive fronts on their existing, validated renderer.
import subprocess, tempfile, os
with tempfile.TemporaryDirectory(prefix='gc-r05-render-') as td:
    venv=Path(td)/'venv'
    subprocess.run([sys.executable,'-m','venv',str(venv)],check=True)
    py=venv/'bin/python'
    subprocess.run([str(py),'-m','pip','install','--disable-pip-version-check',
        'Pillow==12.3.0','numpy==2.3.5','opencv-python-headless==4.13.0.92',
        'CairoSVG==2.8.2','fonttools==4.63.0','brotli==1.2.0',
        'cairocffi==1.7.1','cssselect2==0.9.0','tinycss2==1.5.1',
        'cffi==2.0.0','pycparser==3.0','defusedxml==0.7.1','webencodings==0.5.1'],check=True)
    # Extract only the gold function, not the six-front composition above it.
    source=Path(__file__).read_text()
    function=source[source.index('def publish_gold_r05(root):'):source.index('# Isolate the approved R05 renderer')]
    runner=Path(td)/'render.py'
    runner.write_text('from pathlib import Path\nimport sys\n'+function+'\npublish_gold_r05(Path(sys.argv[1]))\n')
    subprocess.run([str(py),str(runner),str(root.resolve())],check=True)
