"""Append V027 style candidates without modifying the audited 318-style baseline."""
from pathlib import Path
import json, sys, hashlib
p=Path(sys.argv[1])
s=p.read_text(encoding="utf-8")
marker="const data="
assert s.count(marker)==1
start=s.index(marker)+len(marker)
data,end=json.JSONDecoder().raw_decode(s[start:])
patch=json.loads(Path(__file__).with_name("atlas-v027-styles.json").read_text(encoding="utf-8"))
old=data["styles"]
assert len(old)==318 and {x["id"] for x in old}=={f"{i:03d}" for i in range(1,319)}
new=patch["styles"]
assert [x["id"] for x in new]==[f"{i:03d}" for i in range(319,327)]
names={x["name_en"].strip().casefold() for x in old}
cats={x["category"] for x in old}
for x in new:
    assert x["name_en"].strip().casefold() not in names and x["category"] in cats
    names.add(x["name_en"].strip().casefold())
    assert x["status"]=="candidate" and x["visual_status"]=="pending"
    assert 3<=len(x["keywords"])<=5 and "{SUBJECT}" in x["prompt_template"]
    assert all(k in patch["sources"] for k in x["sources"])
assert not set(data["sources"]) & set(patch["sources"])
data["styles"]=old+new
data["sources"].update(patch["sources"])
data["version"]="027"
report_path=p.with_name("reference-thumbnail-report.json")
quality_path=p.with_name("thumbnail-quality-audit.json")
report=json.loads(report_path.read_text(encoding="utf-8"))
quality=json.loads(quality_path.read_text(encoding="utf-8"))
assert report["total"]==318 and len(quality["inventory"])==318
report["total"]=326
report["missing"]+=len(new)
report["unresolved"] += [{"id":x["id"],"name":x["name_en"]} for x in new]
assert report["total"]==report["with_local_thumbnail"]+report["missing"]
quality["total"]=326
for x in new:
    quality["inventory"].append({"id":x["id"],"name":x["name_en"],"category":x["category"],"image_present":False,"state":"missing","reason":"New catalogue candidate; local reference image not yet acquired","asset_type":None,"provider":None,"author":None,"url":x["reference_url"],"sha256":hashlib.sha256(b"").hexdigest()})
data["reference_thumbnail_summary"]=report
s=s[:start]+json.dumps(data,ensure_ascii=False,separators=(",",":"))+s[start+end:]
for a,b in [("全部318種","全部326種"),("全部風格（318）","全部風格（326）"),("全部藝術風格（318）","全部藝術風格（326）"),("VOL. 026","VOL. 027")]:
    assert a in s,a
    s=s.replace(a,b)
p.write_text(s,encoding="utf-8")
report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
quality_path.write_text(json.dumps(quality,ensure_ascii=False,indent=2),encoding="utf-8")
print("V027: 326 styles; 8 new reference-only candidates; existing 318 unchanged.")
