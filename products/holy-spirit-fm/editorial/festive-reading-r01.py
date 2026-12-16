"""R07: native six-front editorial composition. No generated artwork.
Only the old reading region, new glyphs, and narrow brand strip can change.
Stage all six before writing any published front.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
import cv2,numpy as np,io,sys,json,hashlib,cairosvg
root=Path(sys.argv[1]); art=root/'images/festive'; directory=art/'imprint-r02'; fonts=root/'editorial/fonts'
manifest=directory/'manifest.json'; entries=json.loads(manifest.read_text()); red=(151,63,49)
specs={
'01':('emmanuel.png',(197,1916,754,2157),(258,1904,325),'道成肉身 神的帳幕 雅各天梯 接待耶穌 降世為人 設立人間 神人中保 聖靈內住','AND THE WORD WAS MADE FLESH, AND DWELT AMONG US.','JOHN 1:14',(255,250,233)),
'08':('born-of-the-spirit.webp',(38,1770,684,1948),(142,1765,345),'尼哥底母 虛心討教 耶穌強調 聖靈感動 夜訪夫子 促膝長談 重生得救 不可或缺','EXCEPT A MAN BE BORN AGAIN, HE CANNOT SEE THE KINGDOM OF GOD.','JOHN 3:3',(80,59,43)),
'02':('five-blessings.webp',(44,1920,766,2158),(145,1914,390),'同心同德 緊緊跟隨 聖靈充滿 恩上加恩 清心愛主 聖靈澆灌 聖靈果子 喜樂滿懷','AND THEY WERE ALL FILLED WITH THE HOLY GHOST.','ACTS 2:4',(250,238,215)),
'03':('rehoboth.webp',(514,1419,781,1765),(420,1690,248),'信靠順服 荒年撒種 百倍收成 重挖古井 屢次謙讓 海闊天空 寬闊之地 賜福同在','THE LORD HATH MADE ROOM FOR US, AND WE SHALL BE FRUITFUL IN THE LAND.','GENESIS 26:22',(68,44,48)),
'09':('psalm23.webp',(122,1722,594,1902),(146,1728,430),'造物主宰 大擺筵席 祝福滿滿 滿滿當當 貴重膏油 膏抹頭部 福杯滿溢 恩寵有加','THOU ANOINTEST MY HEAD WITH OIL; MY CUP RUNNETH OVER.','PSALM 23:5',(171,44,34)),
'07':('ascension.webp',(35,1648,655,1846),(140,1655,325),'基督耶穌 三天三夜 起死回生 凱旋而歸 捨生取義 埋葬墳墓 生氣勃勃 旗開得勝','BUT THANKS BE TO GOD, WHICH GIVETH US THE VICTORY THROUGH OUR LORD JESUS CHRIST.','1 CORINTHIANS 15:57',(255,255,255))}
needed=set(''.join(s[3].replace(' ','') for s in specs.values())); glyph={};sources={}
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
original_hashes={'01':'27fbe077ce6393f90a258449ab195e7326c106df93fe09c956b1f3da838ef5e4','08':'d45d16da0e0d2475fac0039ec3fd28e0dbb8def185e4651601e7f83421a14d88','02':'6265227f693636ff99b9e2cfb12db2e9f4a2346ef999d81bbe26ce6fc36b9319','03':'7e1d811d892c96a9c4728c97a3e21fe92c83661334ad8ee3c7d6b88bc9902b44','09':'d658c8e61918bf6853a6496d51b064f0c9bf3deea75c87f9ec289b9eac56b9ad','07':'73a5b77d7e4e2cb0f73437626e82f559f4105aa9f4a888be0798a05e254db602'}
results=[]
for id,(name,box,xy,phrases,verse,ref,ink) in specs.items():
 assert sha(art/name)==original_hashes[id],(id,'original source changed')
 path=directory/f'bp-1-{id}-front.png'; entry=next(e for e in entries if e['id']==id);assert sha(path)==entry['published_sha256'],(id,'input hash')
 a=np.array(Image.open(path).convert('RGB'));h,w=a.shape[:2];ori=np.array(Image.open(art/name).convert('RGB').resize((w,h),Image.Resampling.LANCZOS));l,t,r,b=box
 if id=='01':
  # Fixed registration calibrated against this exact pinned Emmanuel original.
  Y,X=np.mgrid[:h,:w].astype('float32');xx=(X-400)/400;yy=(Y-1900)/600
  co=[[47.98316554549047,9.624765535873319,.12070597399373616,-23.86844087949392,.37351256757837964,.2569911256785666],[-12.458975636078165,.17150872760711207,14.647096682345364,.510321996589498,.13164025386051595,-.025361794649732938]]
  dx,dy=[c[0]+c[1]*xx+c[2]*yy+c[3]*xx**2+c[4]*xx*yy+c[5]*yy**2 for c in co];ori=cv2.remap(ori,(X+dx).astype('float32'),(Y+dy).astype('float32'),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT101)
  fixed=ori.astype('float32')
  for k,(gain,bias) in enumerate([(0.7043999800950757,5.180701336625684),(0.7024656548506223,7.363983098806583),(0.6890193955023742,11.896359844856006)]):fixed[:,:,k]=np.clip(fixed[:,:,k]*gain+bias,0,255)
  ori=np.rint(fixed).astype('uint8')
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
 if id=='09':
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
 textdiff=np.any(new!=clean,axis=2);ys,xs=np.where(textdiff);assert ys.min()>=y-2 and ys.max()<fy-20 and xs.min()>=x-2 and xs.max()<w-8,(id,'text bounds',xs.min(),ys.min(),xs.max(),ys.max());allowed|=textdiff
 assert not np.any(np.any(new!=a,axis=2)&~allowed)
 buf=io.BytesIO();out.save(buf,format='PNG');data=buf.getvalue();record={'id':id,'revision':'R08' if id=='01' else 'R07','published_sha256':hashlib.sha256(data).hexdigest(),'previous_front_sha256':entry['published_sha256'],'original_art_sha256':sha(art/name),'phrases':P,'verse':verse,'reference':ref,'chinese_font':'Zhuque Fangsong','font_sources':{c:sources[c] for c in sorted(set(''.join(P)))},'english_font':'Cinzel','red_line_rgb':list(red),'brand':'canonical archived vector','unchanged_outside_reading_and_brand':True}
 entry['published_sha256']=record['published_sha256'];entry['bilingual_reading']=record;results.append((path,data,record));print('Festive reading',record['revision'],id,'OK',flush=True)
assert len(results)==6
for path,data,record in results:
 path.write_bytes(data);assert sha(path)==record['published_sha256']
manifest.write_text(json.dumps(entries,ensure_ascii=False,indent=2));(directory/'reading-r01.json').write_text(json.dumps([r for _,_,r in results],ensure_ascii=False,indent=2))
