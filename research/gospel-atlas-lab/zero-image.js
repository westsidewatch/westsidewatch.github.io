const MODEL="gpt-image-2-2026-04-21";
const SIZES=new Set(["768x2304","1024x1536","1024x1024","1536x1024"]);
const QUALITIES=new Set(["low","medium","high"]);
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function matches(a,b){
  const enc=new TextEncoder();
  const [x,y]=await Promise.all([a,b].map(v=>crypto.subtle.digest("SHA-256",enc.encode(v))));
  let d=0;const aa=new Uint8Array(x),bb=new Uint8Array(y);
  for(let i=0;i<aa.length;i++)d|=aa[i]^bb[i];return d===0;
}
export async function onRequest({request,env}){
  if(request.method!=="POST")return json({error:"只接受獨立生成請求"},405);
  if(!env.OPENAI_API_KEY||!env.ATLAS_LAB_ACCESS_TOKEN||env.ATLAS_LAB_ACCESS_TOKEN.length<32)return json({error:"生成服務尚未啟用"},503);
  if(request.headers.get("Origin")!==new URL(request.url).origin)return json({error:"來源不符"},403);
  if(!await matches(request.headers.get("X-Atlas-Lab-Token")||"",env.ATLAS_LAB_ACCESS_TOKEN))return json({error:"無權限"},401);
  if(!/^application\/json(?:;|$)/i.test(request.headers.get("Content-Type")||""))return json({error:"只接受文字 JSON"},415);
  let input;
  try{const raw=await request.text();if(raw.length>40000)return json({error:"文字過長"},413);input=JSON.parse(raw)}catch{return json({error:"格式錯誤"},400)}
  if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).sort().join(",")!=="prompt,quality,size")return json({error:"拒絕圖像、歷史或其他參數"},400);
  const {prompt,size,quality}=input;
  if(typeof prompt!=="string"||!prompt.trim()||prompt.length>16000||!SIZES.has(size)||!QUALITIES.has(quality)||/data:image\/|<image\b/i.test(prompt))return json({error:"請檢查純文字指令和畫幅"},400);
  const body={model:MODEL,prompt,size,quality,n:1,output_format:"png",background:"opaque",stream:false};
  const id=crypto.randomUUID(), started=new Date().toISOString();
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(body))))).map(x=>x.toString(16).padStart(2,"0")).join("");
  try{
    const res=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify(body)});
    const requestId=res.headers.get("x-request-id");
    const record={id,started,finished:new Date().toISOString(),endpoint:"/v1/images/generations",input_image_count:0,request:body,request_sha256:hash,provider_request_id:requestId,provider_status:res.status,seed:null};
    if(!res.ok)return json({error:"生成未完成；不自動重試，請確認額度與模型權限",record},502);
    const result=await res.json();
    if(result.data?.length!==1||typeof result.data[0].b64_json!=="string")return json({error:"未取得一張原畫",record},502);
    return json({image:result.data[0].b64_json,record:{...record,usage:result.usage??null,provider_created:result.created??null,revised_prompt:result.data[0].revised_prompt??null}});
  }catch{return json({error:"連線失敗，費用狀態可能未知；不自動重試",record:{id,started,endpoint:"/v1/images/generations",input_image_count:0,request:body,request_sha256:hash}},502)}
}
