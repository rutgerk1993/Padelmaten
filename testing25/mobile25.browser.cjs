'use strict';
// Run the exact release UI in Chromium with fixed fictional state. All external
// traffic is blocked or intercepted. The test never loads real Firebase or clubs.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright-core');
const shotDir=process.env.PADEL_SCREENSHOTS;
const root=process.env.PADEL_PREVIEW_ROOT||path.resolve(__dirname,'..');
const endpoint='https://padelmaten-radar24-bm2so3yxjq-ez.a.run.app/radar';
const group='a'.repeat(32);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const marker='\nlaunch20()\nvar logo20Ready=true';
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
assert.ok(html.includes(marker));
const preview=html.replace(marker,'\n'+fixture);
const diagnosis=fs.readFileSync(path.join(root,'radar24-check.html'),'utf8');
test('mobile 24 release and same-origin access diagnostic, fictional data only',{timeout:90000},async t=>{
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://fixture.invalid'),p=url.pathname;
  if(p==='/Padelmaten/'||p==='/Padelmaten/index.html'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(preview)}
  if(p==='/Padelmaten/radar24-check.html'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(diagnosis)}
  if(p==='/Padelmaten/firebase-config.js'){res.setHeader('content-type','text/javascript');return res.end('window.PADEL_CONFIG={projectId:"fixture"};')}
  if(p==='/Padelmaten/radar-config.js'){res.setHeader('content-type','text/javascript');return res.end(fs.readFileSync(path.join(root,'radar-config.js')))}
  if(/^\/Padelmaten\/assets\/v24-[a-f0-9]+\.(?:webp|ttf)$/.test(p)){
   const file=path.join(root,'assets',path.basename(p));if(fs.existsSync(file)){res.setHeader('content-type',p.endsWith('.webp')?'image/webp':'font/ttf');return res.end(fs.readFileSync(file))}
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
 await page.getByText('Jouw planning',{exact:true}).waitFor();await overflow();if(shotDir){fs.mkdirSync(shotDir,{recursive:true});await page.screenshot({path:path.join(shotDir,'01-home.png'),fullPage:true})}
 assert.equal(await page.locator('.mine18 > *').count(),4,'Four personal evening cards');
 await page.locator('#nav [data-id="planning"]').click();await page.locator('#view .calendar10').waitFor();await overflow();
 await page.locator('#nav [data-id="costs"]').click();await page.locator('#view').getByText(/Kosten/i).first().waitFor();await overflow();
 await page.locator('#nav [data-id="home"]').click();
 assert.equal(scans,0);assert.equal(await page.locator('#view .quick28').count(),0);
 await page.locator('#card15 .open28').click();
 assert.equal(await page.getByText('Reserveringsdetails',{exact:true}).count(),0);
 assert.equal(await page.getByText('Schuin van boven',{exact:true}).count(),0);assert.equal(await page.locator('.angle28').count(),0);assert.equal(await page.locator('.hero20 footer button').count(),0);if(shotDir)await page.screenshot({path:path.join(shotDir,'02-speeldag.png'),fullPage:true});const d=await page.locator('.hero20 h2').innerText();assert.ok(d.length>0);
 const find=page.getByRole('button',{name:'Vrije banen zoeken',exact:true});
 await find.waitFor();assert.equal(scans,0);await find.click();
 await page.getByRole('heading',{name:'Banenradar'}).waitFor();await overflow();
 // A single click must already have triggered the search. No helper click on scan34.
 await page.getByText('Beste bevestigde tijd',{exact:false}).first().waitFor();
 if(shotDir)await page.screenshot({path:path.join(shotDir,'03-banenradar.png'),fullPage:true});assert.equal(scans,1);assert.ok(await page.getByText('Kijken bij club',{exact:false}).count()>=1);await overflow();
 await page.getByRole('button',{name:'Banen zoeken',exact:true}).waitFor();
 await page.getByRole('button',{name:'Banen zoeken',exact:true}).click();
 await page.getByText('Beste bevestigde tijd',{exact:false}).first().waitFor();
 assert.equal(scans,1);await page.getByRole('button',{name:'Terug',exact:true}).click();await find.waitFor();
 assert.equal(await page.locator('.hero20 h2').innerText(),d);
 await page.goto(local+'/Padelmaten/radar24-check.html');
 await page.locator('#group').fill(local+'/Padelmaten/?groep='+group);
 await page.locator('#go').click();
 await page.getByText(/RADAR24_ACCESS_OK/).waitFor();assert.equal(access,1);assert.equal(scans,1);
 assert.equal(await page.locator('#group').inputValue(),'');
 assert.deepEqual(errors,[]);
});
