'use strict';
/* Start de app in een echte browser met de nagemaakte Firebase. Er gaat niets naar het internet. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
let pw;try{pw=require('playwright-core')}catch{pw=require('playwright')}
const map=process.env.PADEL_MAP||path.resolve(__dirname,'..'),groep='a'.repeat(32),basis='padelV6/'+groep+'/';
const soort={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',ttf:'font/ttf',json:'application/json'};
const dag=(n,van=Date.now())=>new Date(van+n*86400000).toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});
const avond=(datum,spelers,meer={})=>({date:datum,time:'19:00',duration:90,capacity:4,club:'T.V. Joure',createdBy:'u1',booker:'',bookerLabel:'',price:0,deadline:'',link:'',note:'',paid:[],signups:Object.fromEntries(spelers.map((u,i)=>[u,1700000000000+i])),maybeSignups:{},legacy:[],legacyWait:[],legacyPaid:[],cancelled:false,...meer});
const namen={u1:'Alex',u2:'Bo',u3:'Chris',u4:'Dani',u5:'Eli'};
function groepsdata(){const d={};d['padelV6/'+groep]={adminUid:'u1',horizon:28,preferred:'19:00',cadence:7,nameClaimsReady:true};
 for(const [u,n] of Object.entries(namen)){d[basis+'players/'+u]={name:n,active:true,availability:{},nameKey:n.toLowerCase()};d[basis+'nameClaims/'+n.toLowerCase()]={uid:u}}
 d[basis+'automationStatus/worker']={lastRun:Date.now()-300000};return d}
async function start({docs=groepsdata(),wie='u1',verboden=[],sw=false,breed=390}={}){
 const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]).replace(/^\/Padelmaten\//,'/');if(p==='/')p='/index.html';const f=path.join(map,p);
  if(p==='/firebase-config.js'){r.setHeader('content-type','text/javascript');return r.end('(self.window||self).PADEL_CONFIG={projectId:"test",apiKey:"test"};')}
  if(!f.startsWith(map)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}r.setHeader('content-type',soort[p.split('.').pop()]||'text/plain');r.end(fs.readFileSync(f))});
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const adres='http://127.0.0.1:'+server.address().port+'/Padelmaten/?groep='+groep;
 const browser=await pw.chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:breed,height:844},isMobile:breed<700,hasTouch:breed<700,locale:'nl-NL',timezoneId:'Europe/Amsterdam',reducedMotion:'reduce',serviceWorkers:sw?'allow':'block'});
 const nep=fs.readFileSync(path.join(__dirname,'nep-firebase.js'),'utf8');
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1:'))return r.continue();if(u.endsWith('firebase-app-compat.js'))return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:'if(self.document){'+nep+'}'});if(u.includes('/firebasejs/'))return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:''});return r.abort()});
 const page=await ctx.newPage(),fouten=[];page.on('pageerror',e=>fouten.push(e.message));page.on('dialog',d=>d.accept());
 const vul=(docs,wie,verboden)=>page.addInitScript(([d,w,v,n])=>{window.NEP={docs:d,verboden:v,user:w&&{uid:w,isAnonymous:false,displayName:n[w]||'Nieuw',providerData:[],getIdToken:async()=>'x'}}},[docs,wie,verboden,namen]);
 await vul(docs,wie,verboden);await page.goto(adres);
 const klaar=()=>page.waitForFunction(()=>typeof booting30!=='undefined'&&!booting30&&loaded&&!document.querySelector('#welcome27[open]'),null,{timeout:15000});
 return {page,ctx,fouten,adres,klaar,vul,X:(c,a)=>page.evaluate(c,a),stop:async()=>{await browser.close();server.closeAllConnections?.();server.close()},server}
}
module.exports={start,groepsdata,avond,dag,basis,groep,namen,map};
