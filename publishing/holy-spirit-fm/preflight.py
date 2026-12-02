import json, hashlib, sys
from pathlib import Path
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
m=json.loads(Path(__file__).with_name('production.json').read_text())
assert len(m['bookmarks'])==36
assert [x['number'] for x in m['bookmarks']]==list(range(1,37))
errors=[]
for name in m['library_sources']:
    if not (root/name).is_file(): errors.append('Missing local verified bytes: '+name)
f=root/m['font']['local']
if not f.is_file(): errors.append('Missing pinned font ZIP: '+str(f))
elif hashlib.sha256(f.read_bytes()).hexdigest()!=m['font']['sha256']: errors.append('Font SHA256 mismatch')
for e in errors: print(e)
print('BLOCKED' if errors else 'SOURCE CHECK PASSED; per-bookmark art and print checks still required')
sys.exit(bool(errors))
