"""Extract the original white calligraphy on purple from BM008 source photo.
Requires Pillow and NumPy. No generative redraw, no substitute font.
Usage: python3 extract-bm008-ink.py source.jpg output.png
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
if len(sys.argv)!=3: raise SystemExit(__doc__)
src, dst=map(Path,sys.argv[1:])
im=Image.open(src).convert('RGB')
if abs(im.width/im.height-1111/1500)>.02: raise SystemExit('Unexpected source proportions; verify original photo')
crop=im.crop(tuple(round(v*s) for v,s in zip((410,110,715,1400),(im.width/1111,im.height/1500,im.width/1111,im.height/1500))))
p=np.asarray(crop,dtype=float)
# Purple has much lower green than the white strokes; retain soft edge opacity.
g=p[:,:,1]
bg=float(np.percentile(g,25))
fg=float(np.percentile(g,99))
if fg-bg<100: raise SystemExit('Unexpected source contrast; inspect original')
a=np.uint8(np.clip((g-bg-4)/(fg-bg-4),0,1)*255)
a[a<10]=0
if not np.any(a>128): raise SystemExit('No ink pixels')
out=np.empty((*a.shape,4),dtype=np.uint8);out[:,:,:3]=(41,50,42);out[:,:,3]=a
ink=Image.fromarray(out,'RGBA')
ink=ink.crop(ink.getbbox())
if ink.height/ink.width<3.5: raise SystemExit('Unexpected ink proportions; inspect original')
ink.save(dst)
print('Original source-derived PNG:',dst,ink.size)
print('Effective native PPI at 10.7 mm width, 54 mm height:',min(ink.width/10.7,ink.height/54)*25.4)
