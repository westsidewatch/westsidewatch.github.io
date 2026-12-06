#!/usr/bin/env python3
"""Build a pinned composite preview with the existing Doré Offline runtime."""
import os, json, shutil, sys, gzip, struct
from pathlib import Path
import offline
import vendor_dependencies as vendor

PREVIEW="8fbc7eae7ed78f003c46888aeddb2a10b62eb26a"
CITY="5ee2bdc79f8b27ec53ad1ebda7cd4b84839efe65"
CITY_ORIGIN="https://feat-j3k-water-defense-regis.westsidewatch-github-io.pages.dev"
base_stage=offline.stage
vendor.SOURCES.update({
    vendor.GOOGLE.replace("%3B",";"):".css",
    "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js":".js",
    "https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/Flip.min.js":".js",
    "https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/Flip.min.js":".js",
})
def stage(source,target):
    base_stage(source,target)
    # The standalone maquette (unlike its P2 embed) requests the raw GLB.
    # Reassemble the exact original gzip transport; verify GLB header and size.
    chunks=[(target/"p2-maquette"/("model-v34.%d.part"%i)).read_bytes() for i in range(3)]
    binary=gzip.decompress(b"".join(chunks))
    magic,version,length=struct.unpack_from("<4sII",binary)
    if magic!=b"glTF" or version!=2 or length!=len(binary):
        raise RuntimeError("Invalid reconstructed church GLB")
    (target/"living-water-west-v34.glb").write_bytes(binary)
    print("Reassembled original church GLB:",len(binary),"bytes")
    city_source=Path(os.environ["DORE_J3K_SOURCE"])/"preview/jerusalem-3000"
    if not (city_source/"index.html").is_file():
        raise RuntimeError("Pinned city source missing")
    dest=target/"preview/jerusalem-3000"
    if dest.exists(): shutil.rmtree(dest)
    shutil.copytree(city_source,dest)
    three=Path(os.environ["DORE_THREE_SOURCE"])
    three_out=target/"offline-vendor/three-0.180.0"
    for name in ("build","examples/jsm"):
        shutil.copytree(three/name,three_out/name,dirs_exist_ok=True)
    shutil.copy2(three/"LICENSE",three_out/"LICENSE")
    cached=Path(os.environ.get("DORE_VOL00_CACHE","/nonexistent"))
    if cached.is_dir():
        shutil.copytree(cached,target/"preview/watch-city-vol00/hosanna/media/clips",dirs_exist_ok=True)
    prefix="https://cdn.jsdelivr.net/npm/three@0.180.0/"
    for p in offline.files(target):
        if p.suffix.lower() not in offline.TEXT: continue
        try: old=p.read_text(encoding="utf-8")
        except UnicodeError: continue
        new=old.replace(CITY_ORIGIN+"/preview/jerusalem-3000/", "/preview/jerusalem-3000/").replace(prefix,"/offline-vendor/three-0.180.0/")
        if new!=old: p.write_text(new,encoding="utf-8")
    required=("index.html","p2/realm.html","p2/church-tour.html","p2/church-tour.js","p2-maquette/index.html","living-water-west-v34.glb","p2-maquette/model-v34.0.part","p2-maquette/model-v34.1.part","p2-maquette/model-v34.2.part","preview/jerusalem-3000/index.html","preview/jerusalem-3000/jerusalem-3000-three.js","offline-vendor/three-0.180.0/build/three.module.js")
    for name in required:
        p=target/name
        if not p.is_file() or not p.stat().st_size: raise RuntimeError("Missing "+name)
    (target/"offline-preview-provenance.json").write_text(json.dumps({"website":PREVIEW,"jerusalem3000":CITY,"thirdPartyMedia":"External streaming services and live APIs are not bundled; no rights bypass."},indent=2),encoding="utf-8")
offline.stage=stage
if __name__=="__main__": offline.main()
