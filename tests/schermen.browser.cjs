'use strict';
// Run the exact release UI in Chromium with fixed fictional state. All external
// traffic is blocked or intercepted. The test never loads real Firebase or clubs.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=(()=>{try{return require('playwright-core')}catch{return require('playwright')}})();
const shotDir=process.env.PADEL_SCREENSHOTS;
const root=process.env.PADEL_PREVIEW_ROOT||path.resolve(__dirname,'..');
const endpoint='https://padelmaten-radar24-bm2so3yxjq-ez.a.run.app/radar';
const group='a'.repeat(32);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),begin=fs.readFileSync(path.join(root,'js/start.js'),'utf8');
const marker='\nlaunch20()\n';
const fixture=`
var logo20Ready=true;
document.documentElement.classList.remove('boot30');
booting30=false;loaded=true;root={horizon:28,adminUid:'demo1',nameClaimsReady:true};
uid='demo1';authUser={uid,isAnonymous:false,displayName:'Alex',getIdToken:async()=> 'fictional-test-token'};
people=Object.fromEntries(['Alex','Bo','Chris','Dani','Eli'].map((name,i)=>['demo'+(i+1),{name,active:true,archived:false,availability:{}}]));
mirrorReady={players:true,matches:true,publicPlayers:true,publicMatches:true};
groupRef={id:group,collection(){return {doc(){return {onSnapshot(){return ()=>{}},get:async()=>({data:()=>null})}}}}};
listenerUid23=uid;
const now24=Date.now();
for(let i=1;i<=5;i++){
 const date=shift(today(),i*2),m=blankMatch(date,'19:00',uid);
 m.signups=Object.fromEntries((i===1?['demo2','demo3','demo4']:i===2?['demo1','demo2','demo3','demo4']:['demo1','demo2']).map((id,j)=>[id,now24+j]));
 if(i===2){m.booker='demo2';m.bookerLabel='Bo';m.club='T.V. Joure';m.price=36;}
 matches['demo-match-'+i]=m;
}
week13=matches["demo-match-1"].date;choice15="demo-match-1";logo20(3);render();
`;
assert.ok(begin.includes(marker));
const preview=html,beginTest=begin.replace(marker,()=>'\n'+fixture.replace('var logo20Ready=true;','')+'\n');

test('mobile and desktop 25 release, fictional data only',{timeout:90000},async t=>{
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://fixture.invalid'),p=url.pathname;
  if(p==='/Padelmaten/'||p==='/Padelmaten/index.html'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(preview)}

  if(p==='/Padelmaten/js/start.js'){res.setHeader('content-type','text/javascript');return res.end(beginTest)}
  if(/^\/Padelmaten\/(js|css)\/[\w.-]+$/.test(p)){const f=path.join(root,p.slice('/Padelmaten/'.length));if(fs.existsSync(f)){res.setHeader('content-type',p.endsWith('.css')?'text/css':'text/javascript');return res.end(fs.readFileSync(f))}}
  if(p==='/Padelmaten/firebase-config.js'){res.setHeader('content-type','text/javascript');return res.end('window.PADEL_CONFIG={projectId:"fixture"};')}
  if(p==='/Padelmaten/radar-config.js'){res.setHeader('content-type','text/javascript');return res.end(fs.readFileSync(path.join(root,'radar-config.js')))}
  if(/^\/Padelmaten\/(?:assets\/)?[\w.-]+\.(?:webp|ttf|png|js|json)$/.test(p)){
   const file=path.join(root,p.slice('/Padelmaten/'.length));if(fs.existsSync(file)){res.setHeader('content-type',p.endsWith('.webp')?'image/webp':p.endsWith('.png')?'image/png':p.endsWith('.ttf')?'font/ttf':'text/javascript');return res.end(fs.readFileSync(file))}
  }
  res.writeHead(404);res.end('');
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const local='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--no-sandbox']});
 t.after(()=>browser.close());
 let scans=0,access=0;
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'nl-NL',timezoneId:'Europe/Amsterdam',reducedMotion:'reduce'});
 t.after(()=>ctx.close());
 await ctx.route('**/*',async r=>{
  const u=r.request().url();
  if(u.startsWith(local+'/'))return r.continue();
  if(u===endpoint||u===endpoint+'/access'){
   const cors={'access-control-allow-origin':local,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization,content-type,accept'};
   if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:cors});
   const body=r.request().postDataJSON();assert.equal(body.group,group);assert.equal(r.request().headers().authorization,'Bearer fictional-test-token');
   if(u.endsWith('/access')){access++;assert.deepEqual(Object.keys(body),['group']);return r.fulfill({status:200,headers:cors,json:{access:true,ready:true}})}
   scans++;assert.equal(body.from,1080);assert.equal(body.to,1200);assert.equal(body.duration,90);assert.equal(body.courts,1);
   const common={date:body.date,duration:body.duration,courts:body.courts,from:body.from,to:body.to,surface:body.surface,phase:'complete',state:'verified',checkedAt:new Date().toISOString(),verifiedCount:3,total:3,completed:3,sources:['T.V. Joure','De Vliegende Bal Sneek','Ready Again Lemmer'],slots:[{club:'T.V. Joure',start:'19:00',price:24,count:2,countExact:true,surface:'Buiten'}],sourceStates:[{club:'T.V. Joure',status:'verified',aiStatus:'confirmed'},{club:'De Vliegende Bal Sneek',status:'no_slots'},{club:'Ready Again Lemmer',status:'no_slots'}]};
   return r.fulfill({status:200,headers:{...cors,'content-type':'application/x-ndjson'},body:JSON.stringify({status:'progress',result:{...common,phase:'searching',busyUntil:Date.now()+10000}})+'\n'+JSON.stringify({status:'complete',result:common})+'\n'});
  }
  if(u==='https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js')return r.fulfill({contentType:'text/javascript',body:'window.firebase={initializeApp(){},auth(){return {onAuthStateChanged(fn){fn({uid:"demo1",isAnonymous:false,getIdToken:async()=>"fictional-test-token"})}}}};'});
  if(u==='https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js')return r.fulfill({contentType:'text/javascript',body:''});
  return r.abort();
 });
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'Document has horizontal overflow');
 await page.goto(local+'/Padelmaten/?groep='+group);
 await page.getByText('Jouw week',{exact:true}).waitFor();await overflow();if(shotDir){fs.mkdirSync(shotDir,{recursive:true});await page.screenshot({path:path.join(shotDir,'01-home.png'),fullPage:true})}
 assert.equal(await page.locator('.mine18 > *').count(),3,'Three open evenings');assert.equal(await page.locator('.tix29 .tik29').count(),1,'Booked evening as a ticket');assert.ok(await page.locator('.quietEvening25').evaluateAll(rows=>rows.every(row=>{const box=row.querySelector('.count25').getBoundingClientRect();return box.width>0&&box.right<=row.getBoundingClientRect().right})),'Counts fully visible');assert.equal(await page.getByText('Jouw planning',{exact:true}).count(),0);assert.equal(await page.getByText('Voorgestelde avond',{exact:false}).count(),0);assert.equal(await page.getByText('Nog te regelen',{exact:false}).count(),0);
 await page.locator('#nav [data-id="planning"]').click();await page.locator('#view .calendar10').waitFor();await overflow();
 await page.locator('#nav [data-id="costs"]').click();await page.locator('#view').getByText(/Kosten/i).first().waitFor();await overflow();
 await page.locator('#nav [data-id="home"]').click();
 assert.equal(scans,0);assert.equal(await page.locator('#view .quick28').count(),0);
 await page.locator('#strip15 .week13>button:has(.ring42)').first().click();await page.locator('#card15[data-state=near] .open28').click();
 assert.equal(await page.getByText('Reserveringsdetails',{exact:true}).count(),0);
 assert.equal(await page.getByText('Schuin van boven',{exact:true}).count(),0);assert.equal(await page.locator('.angle28').count(),0);assert.equal(await page.locator('.hero20').count(),0);if(shotDir)await page.screenshot({path:path.join(shotDir,'02-speeldag.png'),fullPage:true});assert.equal(await page.locator('.tkt28.open44 .wie43').first().evaluate(x=>x.querySelectorAll('[data-seat-who]').length===4),true);assert.equal(await page.locator('.open44 .low28 > .main28').count(),1);assert.ok(await page.locator('.open44 .acts28 button').count()>=2);const d=await page.locator('.head26 h2').innerText();assert.ok(d.length>0);
 const find=page.getByRole('button',{name:'Baan zoeken',exact:true});
 await find.waitFor();await find.click();
 await page.getByRole('heading',{name:'Banenradar'}).waitFor();await overflow();
 assert.equal(await page.locator('.club26').count(),18);
 await page.locator('#town26').fill('Joure');await page.locator('#town26').press('Enter');
 await page.getByRole('heading',{name:/clubs binnen 20 km/}).waitFor();
 const kms=(await page.locator('.dist26').allInnerTexts()).map(x=>parseInt(x)||0);assert.ok(kms.length>5&&kms.every((k,i)=>k<=20&&(!i||k>=kms[i-1])),'Sorted within the radius');
 await page.locator('.zoek31 [data-filter31]').click();
 await page.locator('.find26 .seg26 label',{hasText:'Buiten'}).click();
 const kinds=await page.locator('.club26 small').allInnerTexts();assert.ok(kinds.length&&kinds.every(x=>x.includes('buiten')),'Outdoor only');
 await page.locator('.find26 .seg26 label',{hasText:'Allebei'}).click();
 await page.locator('[data-club26="2"]').click();await page.locator('.club26.open26').waitFor();
 assert.match(await page.locator('.club26.open26 a').getAttribute('href'),/^https:\/\/playtomic\.com\/clubs\/padelclub-lemmer\?date=\d{4}-\d\d-\d\d$/);await page.waitForTimeout(700);
 if(shotDir)await page.screenshot({path:path.join(shotDir,'03-banenradar.png'),fullPage:true});await overflow();
 assert.equal(scans,0,'No automatic court scan');await page.getByRole('button',{name:'Terug',exact:true}).click();await find.waitFor();
 assert.equal(await page.locator('.head26 h2').innerText(),d);
 await page.locator('#nav [data-id="home"]').click();
 await page.getByRole('button',{name:'Alle speelavonden',exact:true}).click();
 await page.locator('.filters25').waitFor(); await page.getByRole('button',{name:'Mijn dagen',exact:true}).click();await overflow();
 await page.locator('#nav [data-id="planning"]').click();await page.locator('.calendar10').waitFor();assert.equal(await page.getByText('Beste speeldag',{exact:false}).count(),0);
 if(shotDir)await page.screenshot({path:path.join(shotDir,'04-planning.png'),fullPage:true});
 await page.locator('.headeravatar101').click();await page.locator('.acc43').waitFor();await overflow();
 if(shotDir)await page.screenshot({path:path.join(shotDir,'05-profile.png'),fullPage:true});
 await page.locator('[data-action=profile][data-id=speel25]').evaluate(x=>x.scrollIntoView({block:'center'}));await page.locator('[data-action=profile][data-id=speel25]').click();await page.locator('#prefsForm25').waitFor();assert.equal(await page.locator('input[name="style"]').count(),4);assert.equal(await page.locator('input[name="max"]:checked').getAttribute('value'),'7');await overflow();if(shotDir)await page.screenshot({path:path.join(shotDir,'09-voorkeuren.png'),fullPage:true});
 await page.locator('.headeravatar101').click();await page.locator('[data-action=profile][data-id=account]').evaluate(x=>x.scrollIntoView({block:'center'}));await page.locator('[data-action=profile][data-id=account]').click();assert.equal(await page.locator('#prefsForm25').count(),0);
 await page.locator('#nav [data-id="home"]').click();
 await page.locator('.headeravatar101').click();await page.locator('.acc43').waitFor();for(const x of ['Spelregels','Groepslink delen','Weekoverzicht delen','Banenradar'])assert.equal(await page.locator('.links13').getByText(x,{exact:true}).count(),1);assert.equal(await page.locator('#theme13').count(),0);assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'light');await page.locator('#nav [data-id="home"]').click();await overflow();if(shotDir)await page.screenshot({path:path.join(shotDir,'06-home-dark.png'),fullPage:true});
 await page.locator('#strip15 .week13>button:has(.ring42)').first().click();await page.locator('#card15[data-state=near] .open28').click();await page.locator('.wie43').waitFor();if(shotDir)await page.screenshot({path:path.join(shotDir,'07-detail-dark.png'),fullPage:true});
 await page.setViewportSize({width:320,height:780});await overflow();await page.setViewportSize({width:1280,height:840});await overflow();if(shotDir)await page.screenshot({path:path.join(shotDir,'08-desktop.png'),fullPage:true});
 assert.deepEqual(errors,[]);
});
