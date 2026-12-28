"""Fetch only rights-admitted and source-hash-pinned images; create web derivatives.
In a subsequent build already archived images are verified locally. No private files."""
import pathlib, urllib.request, time, hashlib, json, io, concurrent.futures
from PIL import Image
root=pathlib.Path('static/images/passage-curation-r04')
rows=json.loads((root/'manifest.json').read_text())
def one(r):
 assert r['isPublicDomain'] and r['sourceImageSha256'], r['objectID']
 out=pathlib.Path('static'+r['src'])
 if out.is_file():
  with Image.open(out) as im: assert im.size==(r['width'],r['height'])
  assert hashlib.sha256(out.read_bytes()).hexdigest()==r['displaySha256'], out
  return r
 last=None
 for attempt in range(3):
  try:
   with urllib.request.urlopen(r['sourceImage'],timeout=40) as f:b=f.read(40*1024*1024)
   assert hashlib.sha256(b).hexdigest()==r['sourceImageSha256'], 'source hash changed'
   im=Image.open(io.BytesIO(b)).convert('RGB');im.thumbnail((1100,1100) if str(r['objectID']).startswith('pitts') else (1800,1800))
   assert im.size==(r['width'],r['height']), (im.size,r['objectID'])
   q=88 if str(r['objectID']).startswith('pitts') else 86
   im.save(out,quality=q,method=6 if q==88 else 5)
   r['displaySha256']=hashlib.sha256(out.read_bytes()).hexdigest()
   print(r['objectID'], im.size, out,flush=True);return r
  except Exception as e:
   last=e;time.sleep(3*(attempt+1))
 raise RuntimeError(f"{r['objectID']}: {last}")
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: rows=list(pool.map(one,rows))
(root/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
