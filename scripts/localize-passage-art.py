#!/usr/bin/env python3
"""Extend eight-window archive/correction jobs: rights-gated source localization for quartet pilots."""
import json, hashlib, pathlib, urllib.request, urllib.parse, urllib.error, io, time
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone
from PIL import Image
root=pathlib.Path("static")
reg=json.loads((root/"data/ws-art-curation.json").read_text())
def fetch(url):
    req=urllib.request.Request(url,headers={"User-Agent":"WestsideWatch editorial art archive (public-domain research; https://github.com/westsidewatch/westsidewatch.github.io)"})
    # Sequential, bounded retries; respect the provider's Retry-After.
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req,timeout=45) as r:
                return r.read()
        except urllib.error.HTTPError as exc:
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 2:
                raise
            retry=exc.headers.get("Retry-After")
            delay=15 * (2 ** attempt)
            if retry:
                try:
                    delay=max(delay,float(retry))
                except ValueError:
                    try:
                        delay=max(delay,(parsedate_to_datetime(retry)-datetime.now(timezone.utc)).total_seconds())
                    except (ValueError, TypeError, OverflowError):
                        pass
            if delay > 120:
                raise RuntimeError(f"Source asks for {delay:.0f}s backoff; stop rather than exceed retry budget: {url}") from exc
            print(f"HTTP {exc.code}: {url}; waiting {delay:.0f}s",flush=True)
            time.sleep(delay)
        except (urllib.error.URLError, TimeoutError):
            if attempt == 2:
                raise
            time.sleep(15 * (2 ** attempt))
for ident, a in reg["assets"].items():
    if "met" not in a and "commons" not in a: continue
    print(f"Localizing {ident}: {a['source']}",flush=True)
    if "met" in a:
        obj=json.loads(fetch("https://collectionapi.metmuseum.org/public/collection/v1/objects/"+str(a["met"])))
        assert obj["isPublicDomain"] and (obj["primaryImage"] or obj["primaryImageSmall"]), ident
        data=fetch(obj["primaryImage"] or obj["primaryImageSmall"])
    else:
        name=a["commons"].replace(" ","_")
        h=hashlib.md5(name.encode()).hexdigest()
        url="https://upload.wikimedia.org/wikipedia/commons/"+h[0]+"/"+h[:2]+"/"+urllib.parse.quote(name)
        time.sleep(5)  # space Wikimedia requests instead of issuing a burst
        data=fetch(url)
        if a.get("sha1"): assert hashlib.sha1(data).hexdigest()==a["sha1"],ident
    im=Image.open(io.BytesIO(data)).convert("RGB")
    assert min(im.size)>=250, (ident, im.size)
    im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
    path=root/a["src"].lstrip("/")
    path.parent.mkdir(parents=True,exist_ok=True)
    im.save(path,quality=90,method=6)
    print(ident, im.size, hashlib.sha256(path.read_bytes()).hexdigest(),flush=True)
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
