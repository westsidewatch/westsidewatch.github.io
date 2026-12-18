import os,json,urllib.request,urllib.error
base='https://api.cloudflare.com/client/v4/accounts/'+os.environ['CLOUDFLARE_ACCOUNT_ID']
headers={'Authorization':'Bearer '+os.environ['CLOUDFLARE_API_TOKEN'],'Content-Type':'application/json'}
def call(method,path,payload=None,allow404=False):
    req=urllib.request.Request(base+path,data=json.dumps(payload).encode() if payload is not None else None,headers=headers,method=method)
    try:
        with urllib.request.urlopen(req,timeout=30) as response:
            v=json.load(response)
    except urllib.error.HTTPError as e:
        if allow404 and e.code==404:return None
        v=json.loads(e.read())
        raise RuntimeError(f'{method} {path}: HTTP {e.code}; {v.get("errors")}')
    if not v.get('success'):raise RuntimeError(str(v.get('errors')))
    return v.get('result')
name='hsfm-bml-cloud'
project=call('GET','/pages/projects/'+name,allow404=True)
if project is None:
    project=call('POST','/pages/projects',{'name':name,'production_branch':'main'})
dbs=call('GET','/d1/database?name='+name)
db=next((x for x in dbs if x['name']==name),None)
if db is None: db=call('POST','/d1/database',{'name':name})
uid=db.get('uuid') or db.get('id')
assert uid
with open('wrangler.toml','w') as f:
    f.write('name = "hsfm-bml-cloud"\ncompatibility_date = "2026-12-01"\npages_build_output_dir = "./dist"\n[[d1_databases]]\nbinding = "BML_DB"\ndatabase_name = "hsfm-bml-cloud"\ndatabase_id = "'+uid+'"\n')
print('Independent Pages project and database provisioned.')
