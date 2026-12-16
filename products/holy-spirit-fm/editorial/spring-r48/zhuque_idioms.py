"""Exact Spring R48 idiom-type replacement using the canonical pinned Zhuque font.
No fallback. No changes to any other pixels of the approved front.
"""
import io, hashlib
from pathlib import Path
from PIL import Image, ImageFont, ImageDraw
from fontTools.ttLib import TTFont
import numpy as np

# Coordinates measured against the approved RGB fronts and the original art.
# Each string contains the two existing phrases in a single vertical column.
CELLS = [
 (169,945,"春意盎然福如東海","新春快樂冬去春來"),
 (18,1655,"根深葉茂繁衍生息","神恩浩大落地生根"),
 (30,1438,"主恩常在苦盡甘來","艱難困苦呼求上主"),
 (30,630,"愛慕之情同心同德","百年好合天長地久"),
 (337,1000,"言傳身教教導有方","桃李滿門碩果累累"),
 (40,65,"心存感恩蒙主保守","信心滿滿無需擔憂"),
 (455,1055,"清幽典雅純潔真摯","呵氣如蘭香氣四溢"),
 (40,1660,"必然得救主常同在","遵循真道悔改歸正"),
 (30,1150,"回歸故土浪子回頭","生死相依婆媳同行"),
 (42,1455,"蒙主保守平安無事","信心滿滿心存感恩"),
]
INK=(96,91,70)
ROWS=(0,31,62,93,148,179,210,241)
FONT_SIZE=28

class Zhuque:
    def __init__(self, root):
        family_dir=Path(root)/"editorial/fonts"
        css=(family_dir/"zhuque-fangsong.css").read_text()
        assert "Zhuque Fangsong" in css, "Canonical Zhuque CSS unavailable"
        needed=set("".join(left+right for _,_,left,right in CELLS))
        self.glyphs={}
        self.sources={}
        # Only scan assets from the already pinned Zhuque npm package,
        # never system fonts, Cinzel, or any substitute.
        assets=sorted(p for p in (family_dir/"fonts").rglob("*") if p.suffix.lower() in {".woff2",".woff",".ttf",".otf"})
        assert assets,"Canonical Zhuque font assets unavailable"
        for p in assets:
            with TTFont(p,lazy=True) as font:
                cmap=font.getBestCmap() or {}
                chars={c for c in needed if ord(c) in cmap and cmap[ord(c)]!=".notdef"}
                if not chars: continue
                names=" ".join(font["name"].getDebugName(n) or "" for n in (1,4,6,16))
                assert "zhuque" in names.lower() or "朱雀" in names, ("Unexpected font family",p,names)
                font.flavor=None
                buf=io.BytesIO()
                font.save(buf)
                face=ImageFont.truetype(io.BytesIO(buf.getvalue()),FONT_SIZE)
                digest=hashlib.sha256(p.read_bytes()).hexdigest()
                for c in chars:
                    self.glyphs[c]=face
                    self.sources[c]={"asset":str(p.relative_to(family_dir)),"sha256":digest,"family":names}
                needed-=chars
            if not needed: break
        assert not needed, "Missing glyphs in canonical Zhuque font: "+''.join(sorted(needed))
        assert len(CELLS)==10 and all(len(a)==len(b)==8 for _,_,a,b in CELLS)

    def replace(self, number, approved, original):
        x,y,left,right=CELLS[number-1]
        a=np.asarray(approved).copy()
        orig=np.asarray(original)
        assert a.shape==orig.shape==(2048,682,3)
        box=(x-2,y-2,x+60,y+270)
        l,t,r,b=box
        # Restore only the two idiom columns to the unlettered original.
        old=a.copy()
        assert np.count_nonzero(np.any(a[t:b,l:r]!=orig[t:b,l:r],axis=2))>500
        a[t:b,l:r]=orig[t:b,l:r]
        out=Image.fromarray(a)
        for col,phrase in enumerate((left,right)):
            for row,c in zip(ROWS,phrase):
                face=self.glyphs[c]
                bb=face.getbbox(c)
                gw,gh=bb[2]-bb[0],bb[3]-bb[1]
                assert 0<gw<=31 and 0<gh<=31, (number,c,bb)
                glyph=Image.new("L",(gw,gh))
                ImageDraw.Draw(glyph).text((-bb[0],-bb[1]),c,font=face,fill=255)
                assert glyph.getbbox(), (number,c,"Blank glyph")
                cx=x+13+31*col; cy=y+row+13
                xy=(round(cx-gw/2),round(cy-gh/2))
                assert l<=xy[0] and t<=xy[1] and xy[0]+gw<=r and xy[1]+gh<=b,(number,c,xy,box)
                out.paste(INK,(xy[0],xy[1],xy[0]+gw,xy[1]+gh),glyph)
        actual=np.asarray(out)
        diff=np.any(actual!=old,axis=2)
        permitted=np.zeros(diff.shape,dtype=bool)
        permitted[t:b,l:r]=True
        assert not np.any(diff&~permitted), "Pixels outside idiom columns changed"
        assert np.count_nonzero(diff)>500, "Typeface substitution did not take effect"
        return out,{"font":"Zhuque Fangsong","package":"@free-fonts/zhuque-fangsong@1.0.0","size_px":FONT_SIZE,"box":list(box),"glyph_count":16,"columns":[left,right],"glyph_sources":{c:self.sources[c] for c in sorted(set(left+right))},"changed_pixels":int(diff.sum()),"rgb_sha256":hashlib.sha256(out.tobytes()).hexdigest()}
