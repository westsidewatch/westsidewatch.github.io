// Fail closed if the live exhibition has changed since the approved package. No mutation.
import fs from 'node:fs';
const account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
if(!/^[a-f0-9]{32}$/i.test(account||'')||!token)throw Error('Cloudflare credentials unavailable');
const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/pages/projects/holy-spirit-fm',{headers:{authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(20000)});
if(!res.ok)throw Error('Pages metadata unavailable HTTP '+res.status);
const body=await res.json(),project=body.result,canonical=project?.canonical_deployment,revision=canonical?.deployment_trigger?.metadata?.commit_hash;
if(body.success!==true||project?.name!=='holy-spirit-fm'||project.production_branch!=='main'||revision!=='4e799e89c358658d51ccd123483889d6a121f5f3')throw Error('Canonical project, production branch, or baseline changed; no deployment');
const m=JSON.parse(fs.readFileSync('publication-candidate/publication-release-manifest.json','utf8'));
if(m.exhibition_revision!=='962f0930d78603416410a3d02c4952250a067323'||m.presentation_revision!==process.env.GITHUB_SHA||m.commerce_revision!=='4e799e89c358658d51ccd123483889d6a121f5f3'||m.transactions_possible!==false)throw Error('Artifact does not match authorization');
console.log('Canonical project and main production branch verified; previous canonical exhibition revision '+revision+'; only publication-only candidate authorized');
