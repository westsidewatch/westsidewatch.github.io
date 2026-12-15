import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {api} from './worker.mjs';
const require=createRequire(path.join(process.env.HSFM_TEST_DEPS,'package.json'));
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||'dist');
const writes=[];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname.startsWith('/api/commerce/')){
   if(req.method!=='GET')writes.push(url.pathname);
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   const response=await api(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,...(req.method==='GET'?{}:{body:Buffer.concat(chunks)})}),{});
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname)+(url.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
  const bytes=await fs.readFile(file);res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404).end('Not found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const locale of ['zh','en'])for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:844}});
  const page=await context.newPage(),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',route=>{if(!route.request().url().startsWith(origin+'/')){external.push(route.request().url());return route.abort()}return route.continue()});
  const prefix=locale==='en'?'/en':'';
  const checkLayout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow '+locale+' '+width+' '+page.url());
  const checkState=async(s)=>{await page.locator('.steps .current').waitFor();assert.equal(await page.locator('.steps .current').textContent(),s)};
  const cfg=await (await context.request.get(origin+'/api/commerce/config')).json();
  assert.equal(cfg.open,false);assert.equal(cfg.payments,false);assert.equal(cfg.methods.length,8);assert(cfg.methods.every(m=>!m.enabled));
  await page.goto(origin+prefix+'/store/?work=bp-1-01');
  await page.locator('#store-products article').first().waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),locale==='en'?'en':'zh-Hant');
  assert.equal(await page.locator('#store-products article').count(),11);
  assert.equal(await page.locator('.selected-work').count(),1);
  assert(await page.locator('#name').isDisabled());assert(await page.locator('#email').isDisabled());
  assert(await page.locator('#order button[type=submit]').isDisabled());
  await page.locator('[data-add="BP-1-01"]').click();
  assert.match(await page.locator('#cart-total').textContent(),/1/);
  await page.locator('[data-cart-qty="0"]').fill('2');await page.locator('[data-cart-qty="0"]').press('Tab');
  assert.match(await page.locator('#cart-total').textContent(),/2/);
  await page.reload();await page.locator('[data-cart-qty="0"]').waitFor();assert.equal(await page.locator('[data-cart-qty="0"]').inputValue(),'2');
  await page.locator('header a:last-child').click();await page.locator('[data-cart-qty="0"]').waitFor();assert.equal(await page.locator('[data-cart-qty="0"]').inputValue(),'2');assert.equal(new URL(page.url()).searchParams.get('work'),'bp-1-01');
  await page.locator('header a:last-child').click();await page.locator('[data-cart-qty="0"]').waitFor();assert.equal(await page.locator('[data-cart-qty="0"]').inputValue(),'2');
  await page.locator('[data-remove="0"]').click();assert(await page.locator('#order button[type=submit]').isDisabled());
  await page.locator('[data-add="BP-1-01"]').click();await page.locator('#clear-cart').click();assert(await page.locator('#order button[type=submit]').isDisabled());
  await page.locator('#store-collection').selectOption('gift');await page.locator('[data-add="BP-GIFT-SET20"]').click();assert.match(await page.locator('#cart-total').textContent(),/20/);assert(await page.locator('#order button[type=submit]').isDisabled());
  await page.locator('#clear-cart').click();await page.locator('#store-collection').selectOption('v2');assert.equal(await page.locator('#store-products article').count(),11);await page.locator('[data-custom="BP-2-01"]').fill('6');
  await page.locator('#store-collection').selectOption('v1');await page.locator('[data-custom="BP-1-01"]').fill('4');await page.locator('#add-custom').click();assert.match(await page.locator('#cart-total').textContent(),/10/);assert(await page.locator('#order button[type=submit]').isDisabled());
  await page.locator('#clear-cart').click();await page.locator('#store-collection').selectOption('lingxi');assert.equal(await page.locator('#store-products article').count(),10);assert.equal(await page.locator('#store-products [data-add]').count(),0);await checkLayout();
  await page.locator('#store-collection').selectOption('v1');
  await page.locator('[data-custom="BP-1-01"]').fill('9');assert(await page.locator('#add-custom').isDisabled());
  await page.locator('[data-custom="BP-1-02"]').fill('1');assert(await page.locator('#add-custom').isEnabled());
  await page.locator('#add-custom').click();assert.match(await page.locator('#cart-total').textContent(),/10/);
  await page.locator('#delivery').selectOption('shipping');assert(await page.locator('#shipping-fields').isVisible());
  await page.locator('#ship-estimate').click();assert.match(await page.locator('#ship-estimate-result').textContent(),locale==='en'?/not measured/:/尚未測量/);
  await checkLayout();
  await page.locator('#order button[type=submit]').click();await checkState(locale==='en'?'Awaiting quote':'待核價');
  await page.locator('#demoquote').click();await checkState(locale==='en'?'Quote ready':'待確認');
  assert.equal(await page.locator('[name=payment-method][value=cash]').count(),0);
  await page.locator('#pay').click();assert.match(await page.locator('#message').textContent(),locale==='en'?/Accept the terms/:/確認條款/);
  await page.locator('#accept').check();await page.locator('#pay').click();await checkState(locale==='en'?'Awaiting payment':'待付款');
  await page.locator('#sent').click();await checkState(locale==='en'?'Awaiting bank verification':'待銀行核款');
  await page.locator('#demopaid').click();await checkState(locale==='en'?'Paid':'已付款');
  await page.locator('#demo-fulfill').click();await checkState(locale==='en'?'Fulfilled':'已交付');await checkLayout();
  await page.locator('#back').click();await page.locator('#store-products article').first().waitFor();
  await page.locator('#delivery').selectOption('pickup');await page.locator('#order button[type=submit]').click();await page.locator('#demoquote').click();
  assert.equal(await page.locator('[name=payment-method]').count(),8);
  await page.locator('[name=payment-method][value=card]').check();await page.locator('#accept').check();await page.locator('#pay').click();
  assert(await page.locator('#instructions button').isDisabled());
  await page.route('**/api/commerce/config',route=>route.abort());await page.goto(origin+prefix+'/store/');await page.locator('#message').waitFor();assert(await page.locator('#order button[type=submit]').isDisabled());assert.match(await page.locator('#message').textContent(),locale==='en'?/Connection interrupted/:/連線中斷/);await page.unroute('**/api/commerce/config');
  await page.goto(origin+prefix+'/admin/');await page.locator('#key').waitFor();
  assert.equal(await page.locator('#key').getAttribute('type'),'password');
  assert(await page.locator('#fee-lab').isVisible());assert(await page.locator('#shipping-lab').isVisible());
  assert(await page.locator('#workbench .workbench').isVisible());assert.match(await page.locator('#workbench-asof').textContent(),locale==='en'?/No operational data/:/尚無營運資料/);
  await page.locator('[data-period="day"]').click();assert.equal(await page.locator('#dash-from').inputValue(),await page.locator('#dash-to').inputValue());
  await page.locator('[data-period="week"]').click();assert.equal(new Date(await page.locator('#dash-from').inputValue()+'T00:00:00Z').getUTCDay(),1);
  await page.locator('[data-period="month"]').click();assert.equal((await page.locator('#dash-from').inputValue()).slice(-2),'01');
  assert(await page.locator('#control-panel').isVisible());await page.locator('#control-content [data-control-asset]').first().waitFor({state:'attached'});assert.equal(await page.locator('[data-control-asset]').count(),20);assert.match(await page.locator('#control-mode').textContent(),locale==='en'?/operational data unknown/:/營運資料未知/);await page.locator('#control-content details summary').click();assert(await page.locator('#control-content [data-control-asset]').first().isVisible());await page.locator('#control-refresh').click();await page.locator('#control-content [data-control-asset]').first().waitFor({state:'attached'});await page.locator('#control-content details summary').click();assert(await page.locator('#control-content [data-control-asset]').first().isVisible());
  assert(await page.locator('#setup-panel').isVisible());assert.equal(await page.locator('#setup-steps .setup-step').count(),9);
  await page.locator('#setup-refresh').click();assert.match(await page.locator('#setup-state').textContent(),locale==='en'?/No live setup confirmed/:/不代表已完成/);
  await page.locator('[data-setup-go="products"]').click();assert(await page.locator('#catalog-panel').isVisible());
  assert(await page.locator('#publication-panel').isVisible());assert.equal(await page.locator('[data-pub-id]').count(),33);
  await page.locator('#pub-series').selectOption('lingxi');assert.equal(await page.locator('[data-pub-id]').count(),10);
  await page.locator('#pub-series').selectOption('banlan-festive');await page.locator('#pub-volume').selectOption('banlan-festive-v02');assert.equal(await page.locator('[data-pub-id]').count(),11);
  await page.locator('[data-pub-id="BP-2-01"] summary').click();await page.locator('[data-pub-form="BP-2-01"] [name=price]').fill('3.00');await page.locator('[data-pub-form="BP-2-01"] [name=stage]').selectOption('in_review');await page.locator('[data-pub-form="BP-2-01"] button').click();
  assert.match(await page.locator('#pub-mode').textContent(),locale==='en'?/Plan saved/:/籌備資料已儲存/);
  await page.locator('[data-pub-id="BP-2-01"] summary').click();assert.equal(await page.locator('[data-pub-form="BP-2-01"] [name=price]').inputValue(),'3.00');
  assert(await page.locator('#release-panel').isVisible());assert(await page.locator('#release-form button[type=submit]').isDisabled());await page.locator('#asset-audit').waitFor();assert.match(await page.locator('#asset-audit').textContent(),locale==='en'?/Asset technical audit|No verified asset/:/資產技術驗收|沒有可核實/);
  assert(await page.locator('#inventory-register').isVisible());await page.locator('#inventory-register [name=sku]').selectOption('BP-2-01');await page.locator('#inventory-register [name=confirm]').check();await page.locator('#inventory-register button').click();
  assert.equal(await page.locator('#print-create [name=sku] option[value="BP-2-01"]').count(),1);
  assert(await page.locator('#business-intelligence .bi').isVisible());assert(await page.locator('#bi-export').isDisabled());assert.match(await page.locator('#bi-status').textContent(),locale==='en'?/No operational data/:/尚無營運資料/);
  assert.equal(await page.locator('#dash-error').textContent(),'');
  await checkLayout();
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await context.close();
  console.log('PASS browser '+locale+' '+width+' cart, custom set, shipping, manual payment, hosted lock, admin, layout');
 }
 assert.deepEqual(writes,[],'Preview demo must never POST');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
