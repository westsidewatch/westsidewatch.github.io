from pathlib import Path
import hashlib,json,shutil
from PIL import Image
root=Path("products/holy-spirit-fm/editorial/lingxi-p08-p10")
dest=Path("dist/images/leaves")
m=json.loads((root/"manifest.json").read_text())
assert {x["id"]:x["revision"] for x in m["items"]}=={"bm001":"P08","bm018":"P10","bm035":"P08"}
baseline={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in dest.glob("*.webp")}
for x in m["items"]:
    p=root/(x["id"]+".webp")
    data=p.read_bytes()
    assert len(data)==x["size"] and hashlib.sha256(data).hexdigest()==x["sha256"],x["id"]
    with Image.open(p) as im:
        assert im.format=="WEBP" and im.size==(m['width'],m['height']),x["id"]
        im.verify()
    out=dest/p.name
    assert out.exists() and baseline[p.name]!=x["sha256"],x["id"]
    shutil.copyfile(p,out)
    assert out.read_bytes()==data
    print("Published",x["id"],x["revision"],len(data),"bytes")
changed={p.name for p in dest.glob("*.webp") if hashlib.sha256(p.read_bytes()).hexdigest()!=baseline[p.name]}
assert changed=={"bm001.webp","bm018.webp","bm035.webp"},changed
(dest/"lingxi-p08-p10-manifest.json").write_text(json.dumps(m,ensure_ascii=False,indent=2))
shutil.rmtree(Path("dist/editorial/lingxi-p08-p10"))

# The current display edition supersedes the historical R02 and P08/P10 images.
edition = root.parent / "lingxi-r5"
manifest = json.loads((edition / "manifest.json").read_text())
catalog = json.loads(Path("dist/bookmarks.json").read_text())
expected = {Path(item["src"]).stem for item in catalog}
assert len(manifest) == len(expected) == 14
assert {entry["id"] for entry in manifest} == expected
for entry in manifest:
    name = entry["id"] + ".webp"
    data = (edition / name).read_bytes()
    assert len(data) == entry["size"] and hashlib.sha256(data).hexdigest() == entry["sha256"], name
    with Image.open(edition / name) as image:
        assert image.format == "WEBP" and image.size == (260, 780), name
        image.load()
    target = dest / name
    assert target.is_file()
    target.write_bytes(data)
    assert target.read_bytes() == data
    print("Lingxi R5", name, entry["sha256"])
shutil.copyfile(edition / "manifest.json", dest / "lingxi-r5-manifest.json")
shutil.rmtree(Path("dist/editorial/lingxi-r5"))
