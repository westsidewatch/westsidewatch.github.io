#!/usr/bin/env python3
"""Extend eight-window archive/correction jobs: rights-gated source localization for quartet pilots."""
import json, hashlib, pathlib, urllib.request, urllib.parse, io
from PIL import Image
root=pathlib.Path("static")
reg=json.loads((root/"data/ws-art-curation.json").read_text())
def fetch(url):
    req=urllib.request.Request(url,headers={"User-Agent":"WestsideWatch editorial art archive (public-domain research)"})
    with urllib.request.urlopen(req,timeout=45) as r: return r.read()
for ident, a in reg["assets"].items():
    if "met" not in a and "commons" not in a: continue
    if "met" in a:
        obj=json.loads(fetch("https://collectionapi.metmuseum.org/public/collection/v1/objects/"+str(a["met"])))
        assert obj["isPublicDomain"] and (obj["primaryImage"] or obj["primaryImageSmall"]), ident
        data=fetch(obj["primaryImage"] or obj["primaryImageSmall"])
    else:
        name=a["commons"].replace(" ","_")
        h=hashlib.md5(name.encode()).hexdigest()
        url="https://upload.wikimedia.org/wikipedia/commons/"+h[0]+"/"+h[:2]+"/"+urllib.parse.quote(name)
        data=fetch(url)
        if a.get("sha1"): assert hashlib.sha1(data).hexdigest()==a["sha1"],ident
    im=Image.open(io.BytesIO(data)).convert("RGB")
    assert min(im.size)>=250, (ident, im.size)
    im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
    path=root/a["src"].lstrip("/")
    path.parent.mkdir(parents=True,exist_ok=True)
    im.save(path,quality=90,method=6)
    print(ident, im.size, hashlib.sha256(path.read_bytes()).hexdigest())
for realm, r in reg["realms"].items():
    for s in r["sets"]:
        assert len(s["plates"])==len(set(s["plates"]))==4
        for ident in s["plates"]:
            assert (root/reg["assets"][ident]["src"].lstrip("/")).is_file(), (realm,ident)

# Registry is the only editable source; derive browser data from it at build time.
p=root/"js/ws-art-curation.js"
s=p.read_text()
start=s.index("const data=")+len("const data=")
end=s.index(";const week=",start)
p.write_text(s[:start]+json.dumps(reg,ensure_ascii=False,separators=(",",":"))+s[end:])
