"""R29: inspect assembled exhibition files, not submitted attestations."""
import hashlib,json,re,sys,base64,io
from pathlib import Path
from PIL import Image
import xml.etree.ElementTree as ET
root=Path(sys.argv[1]).resolve()
revision=sys.argv[2]
if not re.fullmatch(r"[a-f0-9]{40}",revision): raise ValueError("invalid git revision")
def local(name):
    if not isinstance(name,str) or not re.fullmatch(r"images/[a-zA-Z0-9_./-]+",name) or ".." in name.split("/"): return None
    p=(root/name).resolve()
    return p if p.is_relative_to(root) and p.is_file() else None
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def inspect(name):
    p=local(name)
    if not p: return None
    try:
        if p.suffix.lower()==".svg":
            svg=ET.fromstring(p.read_bytes())
            if svg.tag!="{http://www.w3.org/2000/svg}svg": return None
            box=[float(v) for v in re.split(r"[\s,]+",svg.attrib["viewBox"].strip())]
            if len(box)!=4 or box[2]<=0 or box[3]<=0: return None
            # Reject active content and external resources. SVG is not a raster print proof.
            for el in svg.iter():
                tag=el.tag.split("}")[-1]
                if tag not in ("svg","title","desc","defs","image","clipPath","rect","g","use","circle","text","path","line","polygon","polyline","ellipse","tspan","mask","linearGradient","radialGradient","stop"): return None
                for k,v in el.attrib.items():
                    key=k.split("}")[-1].lower()
                    if key.startswith("on") or key in ("style","base") or any(not re.fullmatch(r"#[A-Za-z_][\w.-]*", u.strip()) for u in re.findall(r"url\((.*?)\)",v,re.I)): return None
                    if key=="href":
                        if re.fullmatch(r"#[A-Za-z_][\w.-]*",v): continue
                        # The canonical reverse uses a self-contained embedded raster, not a remote resource.
                        m=re.fullmatch(r"data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)",v)
                        if tag!="image" or not m or len(m[2])>16000000: return None
                        raw=base64.b64decode(m[2],validate=True)
                        with Image.open(io.BytesIO(raw)) as im:
                            if im.format.lower()!=m[1] or im.width<724 or im.height<2172 or abs(im.height-3*im.width)>1: return None
                            im.verify()
                        with Image.open(io.BytesIO(raw)) as im: im.load()
            width,height=box[2:]
            return {"path":"/"+name,"sha256":digest(p),"width":width,"height":height,"format":"SVG","ratio_ok":abs(height-3*width)<=1,"print_pixels_ok":False}
        with Image.open(p) as im:
            fmt=im.format; width,height=im.size
            im.verify()
        with Image.open(p) as im: im.load()
        if fmt not in ("PNG","JPEG","WEBP"): return None
        return {"path":"/"+name,"sha256":digest(p),"width":width,"height":height,"format":fmt,"ratio_ok":abs(height-3*width)<=1,"print_pixels_ok":width>=724 and height>=2172}
    except (OSError,ValueError,KeyError,ET.ParseError,Image.DecompressionBombError): return None
# Direct audit fixture; no artwork writes and no networking.
if len(sys.argv)>3 and sys.argv[3]=="--self-test":
    assert inspect("images/safe.svg") is not None
    assert inspect("images/remote.svg") is None
    assert inspect("images/active.svg") is None
    assert inspect("images/invalid.svg") is None
    print("PASS R31 embedded raster SVG validation")
    sys.exit(0)
def page_check(work,prefix,front):
    route=f"{prefix}festive/{work}/"
    p=root/route/"index.html"
    share=root/route/"share-card.html"
    expected=front["path"].rsplit("/",1)[-1] if front else None
    def has(q): return q.is_file() and expected is not None and expected in q.read_text()
    return {"page":"/"+route if p.is_file() else None,"share":"/"+route+"share-card.html" if share.is_file() else None,"front_linked":has(p),"share_front_linked":has(share)}
data=json.loads((root/"festive-data.js").read_text().strip().removeprefix("window.HSFestive=").removesuffix(";"))
items=data["items"]
if len(items)!=20 or {x["id"] for x in items}!={f"bp-{v}-{n:02}" for v in (1,2) for n in range(1,11)}: raise ValueError("publication identities changed; review registry")
rows={}
for x in items:
    work=x["id"]; v=int(work.split("-")[1])
    front=inspect("images/festive/imprint-r02/"+work+"-front.png" if v==1 else x.get("front"))
    back=inspect(x.get("back")); original=inspect(x.get("src"))
    zh=page_check(work,"",front); en=page_check(work,"en/",front)
    assets={"front":front,"back":back,"original":original}
    issues=[]
    for k,a in assets.items():
        if not a: issues.append(k+"_missing_or_invalid")
        elif not a["ratio_ok"]: issues.append(k+"_ratio")
        elif not a["print_pixels_ok"] and a["format"]!="SVG": issues.append(k+"_resolution")
        elif a["format"]=="SVG" and k!="back": issues.append(k+"_raster_required")
    if not all(z["front_linked"] and z["share_front_linked"] for z in (zh,en)): issues.append("bilingual_page_or_share_link")
    # A common front can be linked in both languages; this does not certify separate translated proofs.
    rows[work.upper()]={"work_id":work,"assets":assets,"pages":{"zh":zh,"en":en},"issues":issues,"ready":not issues}
    if v==1 and (not front or not zh["front_linked"] or not en["front_linked"] or not zh["share_front_linked"] or not en["share_front_linked"]):
        raise ValueError("Existing Volume I proof/link regression: "+work)
manifest={"schema":1,"mode":"assembled_independent_site","revision":revision,"items":rows}
encoded=json.dumps(manifest,ensure_ascii=False,sort_keys=True,separators=(",",":"))
(root/"publication-assets.json").write_text(encoded+"\n")
(root/"asset-manifest.mjs").write_text("export const ASSET_MANIFEST="+encoded+";\n")
print("R29 asset audit:",len(rows),"works;",sum(x["ready"] for x in rows.values()),"pass technical checks; remaining explicitly blocked")

from collections import Counter
print('R30 asset issue summary:', json.dumps(dict(Counter(issue for row in rows.values() for issue in row['issues'])),sort_keys=True))
for sku,row in sorted(rows.items()):
    print('R32 asset',sku,','.join(row['issues']) or 'PASS',json.dumps({k:None if not a else [a['width'],a['height'],a['format']] for k,a in row['assets'].items()},sort_keys=True))
