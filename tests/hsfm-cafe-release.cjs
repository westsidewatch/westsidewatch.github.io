const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=(process.env.RELEASE_TEST_BASE||'http://127.0.0.1:4173').replace(/\/$/,'');
(async()=>{const browser=await chromium.launch({headless:true});try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});console.log('Checking viewport',viewport.width);
  await page.goto(base+'/p2/realm.html?section=06',{waitUntil:'domcontentloaded'});
  const cal=page.locator('[data-hsfm-calendar]');await cal.waitFor();await page.waitForFunction(()=>document.querySelector('[data-hsfm-calendar]')?.dataset.calendarReady==='true',{},{timeout:45000});
  const month=await cal.getAttribute('data-month'),year=Number(month.slice(0,4)),m=Number(month.slice(5));
  assert.equal(await cal.locator('button[data-date]').count(),new Date(Date.UTC(year,m,0)).getUTCDate());
  const date=await cal.getAttribute('data-selected-date');const response=await page.request.get('https://holy-spirit-fm.pages.dev/editorial/daily-calendar-r09/'+year+'.json');assert(response.ok());const data=await response.json();
  if(!date.endsWith('-12-25')){assert.equal(await cal.getAttribute('data-verse-id'),data.days[date].id);assert((await cal.locator('.hsfm-cal-detail').innerText()).includes(data.days[date].zh));}
  await cal.getByRole('button',{name:'下一月 / Next month'}).click();await page.waitForFunction(()=>document.querySelector('[data-hsfm-calendar]')?.dataset.calendarReady==='true',{},{timeout:45000});
  assert.notEqual(await cal.getAttribute('data-month'),month);
  await cal.getByRole('button',{name:'上一月 / Previous month'}).click();await page.waitForFunction(()=>document.querySelector('[data-hsfm-calendar]')?.dataset.calendarReady==='true',{},{timeout:45000});
  if(month.endsWith('-12')){await cal.locator('button[data-date="'+year+'-12-25"]').click();assert.equal(await cal.getAttribute('data-verse-id'),'lk211');assert((await cal.locator('.hsfm-cal-detail').innerText()).includes('路加福音 2:11'));}
  await cal.locator('details summary').click();assert(await cal.locator('.hsfm-cal-list-content article').count()>=28);
  assert.equal(await page.locator('.ws-r08-hsfm-brand a').first().getAttribute('href'),'https://holy-spirit-fm.pages.dev/');
  assert(await page.locator('.hsfm-cal-detail a').getAttribute('href').then(x=>x.startsWith('https://holy-spirit-fm.pages.dev/?scripture=')));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);assert(!overflow,'horizontal overflow');
  await page.goto(base+'/daylight-cafe/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('[data-hsfm-calendar]')?.dataset.calendarReady==='true',{},{timeout:45000});
  assert.equal(await page.locator('[data-hsfm-calendar]').getAttribute('data-verse-id'),date.endsWith('-12-25')?'lk211':data.days[date].id);
  await page.goto(base+'/church/visit/',{waitUntil:'domcontentloaded'});const gospel=page.locator('#gospel');assert.equal(await gospel.count(),1);assert((await gospel.innerText()).includes('使徒行傳 4:12'));assert((await gospel.innerText()).includes('Acts 4:12'));
  await page.waitForFunction(()=>document.querySelector('#sunday .ws-church-lead')?.textContent.includes('王玫牧師'),{},{timeout:30000});
  assert((await page.locator('#sunday').innerText()).includes('從法利賽人到基督'));assert.equal(await page.locator('#sunday .ws-church-scriptures p').count(),2);
  await page.close();
 }
 console.log('Calendar, canonical link, permanent Gospel, Sunday: desktop and mobile verified');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
