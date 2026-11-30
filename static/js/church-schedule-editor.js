/* Local export-only editor: no GitHub token, secret, or personal information. */
(() => {
'use strict';
const root=document.querySelector('#sunday-editor'),rows=document.querySelector('#sunday-rows'),verses=document.querySelector('#sunday-scriptures'),preview=document.querySelector('#preview');
const addScripture=document.querySelector('#add-sunday-scripture');
const schedulePath='/data/church/current-sunday.json';
const repository='westsidewatch/westsidewatch.github.io';
let original=null;const f=name=>root.elements.namedItem(name);
const field=(parent,name,label,value)=>{const box=document.createElement('label');box.textContent=label;const inp=document.createElement('input');inp.name=name;inp.value=String(value||'');box.append(inp);parent.append(box);return inp;};
fetch(schedulePath,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('missing data');return r.json();}).then(data=>{
 original=data;
 for(const name of ['date','status','theme','serviceTime','location','sermonTitle','pastor','chair','worshipLeader','speaker'])f(name).value=data[name]||'';
 data.schedule.forEach((row,i)=>{const el=document.createElement('div');el.className='schedule-row';field(el,'time'+i,'時間',row.time);field(el,'title'+i,'第 '+(i+1)+' 段名稱',row.title);field(el,'detail'+i,'內容',row.detail);rows.append(el);});
 (data.scriptures||[]).forEach(scripture=>appendScripture(scripture));
 addScripture.disabled=false;
 const n=data.nextSunday||{};f('nextDate').value=n.date||'';f('nextSpeaker').value=n.speaker||'';f('nextChair').value=n.chair||'';f('nextWorship').value=n.worshipLeader||'';
 preview.textContent='已載入 '+data.date+' 的 '+(data.status==='archive'?'歷史日程':'現行日程')+'，共七段。';
}).catch(()=>preview.textContent='原始檔案未能載入，為避免覆蓋日程，本編輯器暫時停止匯出。');
function appendScripture({reference='',text=''}={}){
 const row=document.createElement('fieldset');
 row.className='fields scripture-row';
 const legend=document.createElement('legend');
 legend.textContent='主題經文';
 row.append(legend);
 const referenceInput=field(row,'scripture-reference','出處',reference);
 field(row,'scripture-text','經文',text);
 const remove=document.createElement('button');
 remove.type='button';
 remove.textContent='刪除此條經文';
 remove.addEventListener('click',()=>{
  const neighbour=row.nextElementSibling||row.previousElementSibling;
  row.remove();
  (neighbour?.querySelector('input')||addScripture).focus();
 });
 row.append(remove);
 verses.append(row);
 return referenceInput;
}

addScripture.addEventListener('click',()=>appendScripture().focus());

function sundayDate(value,label){
 const date=new Date(value+'T00:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value||date.getUTCDay()!==0){
  throw Error(label+'必須是有效的星期日日期。');
 }
}

function startMinutes(value,label){
 const parts=value.split(/\s*[-–—]\s*/);
 if(parts.length>2||parts.some(part=>!/^(?:[01]?\d|2[0-3]):[0-5]\d$/.test(part))){
  throw Error(label+'請用 24 小時時間，例如 10:30–11:00。');
 }
 const times=parts.map(part=>{
  const [hours,minutes]=part.split(':').map(Number);
  return hours*60+minutes;
 });
 if(times.length===2&&times[1]<times[0])throw Error(label+'的結束時間早於開始時間。');
 return times[0];
}

function getData(){
 if(!original)throw Error('資料未載入');if(!root.reportValidity())throw Error('請補齊必填欄位');
 const pick=name=>String(f(name)?.value||'').trim();
 const copy={...original};
 for(const name of ['date','status','theme','serviceTime','location','sermonTitle','pastor','chair','worshipLeader','speaker'])copy[name]=pick(name);
 copy.dateLabel=copy.date===original.date?original.dateLabel:copy.date;
 copy.schedule=original.schedule.map((_,i)=>({time:pick('time'+i),title:pick('title'+i),detail:pick('detail'+i)}));
 if(copy.schedule.some(r=>!r.time||!r.title))throw Error('七段程序的時間與標題均不可留空');
 copy.scriptures=Array.from(verses.querySelectorAll('.scripture-row'),row=>({
  reference:row.querySelector('[name="scripture-reference"]').value.trim(),
  text:row.querySelector('[name="scripture-text"]').value.trim(),
 }));
 copy.nextSunday=pick('nextDate')?{date:pick('nextDate'),speaker:pick('nextSpeaker'),chair:pick('nextChair'),worshipLeader:pick('nextWorship')}:null;
 sundayDate(copy.date,'崇拜日期');
 startMinutes(copy.serviceTime,'崇拜時間');
 let previous=-1;
 copy.schedule.forEach((row,index)=>{
  const label='第 '+(index+1)+' 段';
  const start=startMinutes(row.time,label);
  if(start<previous)throw Error(label+'的開始時間早於上一段。');
  previous=start;
 });
 if(copy.scriptures.some(verse=>!verse.reference||!verse.text))throw Error('每段經文都必須填寫出處和內容。');
 if(copy.nextSunday){
  sundayDate(copy.nextSunday.date,'下週日期');
  if(copy.nextSunday.date<=copy.date)throw Error('下週日期必須晚於崇拜日期。');
 }
 return copy;
}
function exportedData(){
 return JSON.stringify(getData(),null,2)+'\n';
}

function canonical(value){
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==='object')return Object.fromEntries(
  Object.keys(value).sort().map(key=>[key,canonical(value[key])])
 );
 return value;
}

async function get(url){
 const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('目前無法取得發布狀態，請查看 GitHub Actions。');
 return response;
}

document.querySelector('#check-sunday-release').addEventListener('click',async event=>{
 const button=event.currentTarget;
 button.disabled=true;
 try{
  const draft=getData();
  preview.textContent='正在查驗正式站和 GitHub Actions…';
  const cacheKey='?check='+Date.now();
  const [proofResponse,scheduleResponse]=await Promise.all([get('/release-proof.json'+cacheKey),get(schedulePath+cacheKey)]);
  const [proof,bytes]=await Promise.all([proofResponse.json(),scheduleResponse.arrayBuffer()]);
  const live=JSON.parse(new TextDecoder().decode(bytes));
  if(JSON.stringify(canonical(draft))!==JSON.stringify(canonical(live))){
   preview.textContent='目前正式站仍是其他版本。請確認這份草稿已提交 GitHub。';
   return;
  }
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),byte=>byte.toString(16).padStart(2,'0')).join('');
  if(proof.routes?.[schedulePath]?.sha256!==hash||!/^[a-f0-9]{40}$/.test(proof.commit)){
   preview.textContent='正式資料已更新，發布指紋尚未確認。';
   return;
  }
  const endpoint='https://api.github.com/repos/'+repository+'/actions/workflows/deploy-pages.yml/runs?head_sha='+proof.commit+'&per_page=10';
  const runs=(await (await get(endpoint)).json()).workflow_runs;
  if(JSON.stringify(canonical(draft))!==JSON.stringify(canonical(getData()))){
   preview.textContent='草稿在查驗期間已變更，請重新查驗。';
   return;
  }
  const verified=runs.find(run=>run.head_sha===proof.commit&&run.conclusion==='success');
  if(verified){
   preview.textContent='已上線 · '+live.date+'。P2、教會導覽與訪客頁的發布驗收已完成。';
  }else{
   const failed=runs.find(run=>run.head_sha===proof.commit&&run.status==='completed');
   preview.textContent=failed?'正式資料已更新，但發布驗收未通過。請查看 GitHub Actions。':'正式資料已更新，等待三處發布驗收完成。';
  }
 }catch(error){preview.textContent=error.message;}
 finally{button.disabled=false;}
});

root.addEventListener('submit',event=>event.preventDefault());
document.querySelector('#download-sunday').addEventListener('click',()=>{
 try{const text=exportedData(),blob=new Blob([text],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download='current-sunday.json';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),5000);preview.textContent='已匯出草稿。請在 GitHub 提交資料，等發布後回來查驗。';
 }catch(e){preview.textContent=e.message;}
});
document.querySelector('#copy-sunday').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(exportedData());preview.textContent='已複製草稿。請在 GitHub 貼上並提交，等發布後回來查驗。';}
 catch(e){preview.textContent=e.message||'複製失敗，請使用下載 JSON。';}
});
})();
