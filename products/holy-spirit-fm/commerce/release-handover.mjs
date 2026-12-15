// R36: classify fresh preflight evidence. Not a deployment authorization.
import fs from 'node:fs';
const [manifestFile,preflightFile,out]=process.argv.slice(2);if(!out)throw Error('manifest preflight output required');
const m=JSON.parse(fs.readFileSync(manifestFile,'utf8')),p=JSON.parse(fs.readFileSync(preflightFile,'utf8'));
if(m.launch_eligible!==false||p.launch_authorized!==false||p.read_only!==true||p.production_modified!==false)throw Error('invalid authorization state');
const revision=p.project?.production_revision||null,base=m.exhibition_revision;
const current=revision&&base?revision===base:null;
const report={schema:1,checked_at:p.checked_at,commerce_revision:m.revision,exhibition_revision:base,canonical_exhibition_revision:revision,canonical_matches_candidate:current,classification:current===true?'verified_candidate_not_authorized':current===false?'stale_exhibition_candidate':'canonical_revision_unknown',production_launch_authorized:false,technical_passes:m.asset_audit.passed,technical_blocks:m.asset_audit.blocked,production_gaps:p.gaps||[],external_checks:m.required_external_checks};
fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log('R36 handover:',JSON.stringify(report));
if(current!==true)throw Error('canonical exhibition changed or unknown; candidate cannot be treated as current');
