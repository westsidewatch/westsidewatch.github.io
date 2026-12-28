#!/usr/bin/env python3
"""Mirror only public reading assets at build time. Source remains Holy Spirit FM."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urljoin, urlparse
from html.parser import HTMLParser
import sys, json, hashlib, time
SITE="https://holy-spirit-fm.pages.dev"
ROOT=Path(sys.argv[1])
ROOT.mkdir(parents=True,exist_ok=True)
records={}
def retrieve(url):
    err=None
    for i in range(3):
        try:
            with urlopen(Request(url,headers={"User-Agent":"WestsideWatch publication sync/1.0"}),timeout=25) as r:
                data=r.read()
                if not data: raise RuntimeError("empty source")
                return data
        except Exception as e:
            err=e
            if i<2: time.sleep(1+i)
    raise RuntimeError(f"{url}: {err}")
def write(path,url,data):
    p=ROOT/path.lstrip("/")
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_bytes(data)
    records[path]={"source":url,"sha256":hashlib.sha256(data).hexdigest(),"size":len(data)}
def sync(path):
    data=retrieve(SITE+path)
    if path.endswith(".json"):
        j=json.loads(data)
        if path.split("/")[-1][0].isdigit():
            assert j["meta"]["timezone"]=="America/Toronto" and len(j["days"])>=365
    if path.endswith("broadcast-data.js"):
        assert b"window.HSFM_BROADCAST" in data
    write(path,SITE+path,data)
    return data
paths=[f"/editorial/daily-calendar-r09/{y}.json" for y in range(2024,2031)]+[
    "/editorial/daily-calendar-r09/manifest.json","/editorial/broadcast-data.js",
    "/editorial/daily-scroll-s01.webp","/editorial/ed09b/paper.webp",
    "/images/scroll.webp","/design-book/symbol.svg","/design-book/wordmark-stacked.svg"]
with ThreadPoolExecutor(max_workers=5) as pool:
    list(pool.map(sync,paths))
home=retrieve(SITE+"/")
write("/home.txt",SITE+"/",home)
class ScrollSource(HTMLParser):
    def __init__(self): super().__init__(); self.found=False; self.src=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get("id")=="christmas-scroll": self.found=True
        if self.found and tag=="img" and not self.src: self.src=a.get("src")
p=ScrollSource();p.feed(home.decode("utf-8"))
if p.src and not p.src.startswith("data:"):
    url=urljoin(SITE+"/",p.src)
    if urlparse(url).netloc==urlparse(SITE).netloc:
        write("/christmas-original.jpg",url,retrieve(url))
# Exact public YouTube thumbnail; do not use or display unpublished scheduled videos.
def thumbnail(video):
    for variant in ("maxresdefault","hqdefault"):
        try:
            url=f"https://i.ytimg.com/vi/{video}/{variant}.jpg"
            data=retrieve(url)
            if len(data)<3000 or not data.startswith(b"\xff\xd8"): continue
            write(f"/youtube/{video}.jpg",url,data); return
        except Exception: pass
    raise RuntimeError(f"Unable to obtain published thumbnail {video}")
with ThreadPoolExecutor(max_workers=2) as pool:
    list(pool.map(thumbnail,["QkJh0PTcHkY","xk5gQEi4gPE"]))
(ROOT/"source-manifest.json").write_text(json.dumps(records,ensure_ascii=False,indent=2))
print("HSFM public source mirror verified:",len(records),"files")
