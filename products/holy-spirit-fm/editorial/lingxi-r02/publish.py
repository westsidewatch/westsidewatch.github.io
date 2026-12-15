from pathlib import Path
import hashlib,json
from PIL import Image,ImageChops
root=Path("products/holy-spirit-fm/editorial/lingxi-r02")
dest=Path("dist/images/leaves")
items=json.loads((root/"manifest.json").read_text())
assert len(items)==14 and len({x["id"] for x in items})==14
assert next(x for x in items if x["id"]=="bm027")["en"]=="A Perfect Match"
for x in items:
    id=x["id"]
    im=Image.open(root/(id+".png")).convert("RGB")
    old=Image.open(dest/(id+".webp")).convert("RGB")
    assert im.size==old.size==(260,724),id
    assert hashlib.sha256(im.tobytes()).hexdigest()==x["pixel_sha256"],id
    box=ImageChops.difference(im,old).getbbox()
    assert box and box[0]>=36 and box[1]>=679 and box[2]<=224 and box[3]<=694,(id,box)
    out=dest/(id+".webp")
    im.save(out,format="WEBP",lossless=True,method=6)
    assert Image.open(out).convert("RGB").tobytes()==im.tobytes(),id
    print(id,x["en"],box,"pixel-exact")
(dest/"lingxi-r02-manifest.json").write_text(json.dumps(items,ensure_ascii=False,indent=2))
# Editorial source files are not public assets.
import shutil
shutil.rmtree(Path("dist/editorial/lingxi-r02"))
