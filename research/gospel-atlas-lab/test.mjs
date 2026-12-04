import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const src=await readFile(new URL("./zero-image.js",import.meta.url),"utf8");
const {onRequest}=await import("data:text/javascript;base64,"+Buffer.from(src).toString("base64"));
const env={OPENAI_API_KEY:"mock",ATLAS_LAB_ACCESS_TOKEN:"x".repeat(40)};
const good={prompt:"Original pine painting",size:"768x2304",quality:"high"};
const call=(body,over={})=>onRequest({env,request:new Request("https://lab.example/api/zero-image",{method:"POST",headers:{"Origin":"https://lab.example","Content-Type":"application/json","X-Atlas-Lab-Token":env.ATLAS_LAB_ACCESS_TOKEN,...over},body:JSON.stringify(body)})});
let requests=[];globalThis.fetch=async(url,opts)=>{requests.push({url,body:JSON.parse(opts.body)});return new Response(JSON.stringify({data:[{b64_json:"dGVzdA=="}]}),{headers:{"x-request-id":"mock-id"}})};
for(const extra of [{image:"x"},{images:[]},{previous_response_id:"x"},{mask:"x"},{n:2}])assert.equal((await call({...good,...extra})).status,400);
assert.equal((await call(good,{"X-Atlas-Lab-Token":"wrong"})).status,401);
assert.equal((await call(good,{"Origin":"https://other.example"})).status,403);
assert.equal(requests.length,0);
const a=await (await call(good)).json(),b=await (await call({...good,prompt:"Original pine painting, new brushwork"})).json();
assert.equal(requests.length,2);assert.notEqual(a.record.id,b.record.id);assert.notEqual(a.record.request_sha256,b.record.request_sha256);
for(const r of requests){assert.equal(r.url,"https://api.openai.com/v1/images/generations");assert.deepEqual(Object.keys(r.body).sort(),["background","model","n","output_format","prompt","quality","size","stream"].sort());assert.equal(r.body.n,1)}
assert.equal(a.record.input_image_count,0);assert.equal(b.record.input_image_count,0);
console.log("PASS: isolated text-only requests, rejection of image/history fields, access control, exact prompt audit (mock only)");
