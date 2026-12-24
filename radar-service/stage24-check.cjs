'use strict';
// A single isolated end-to-end Cloud Run job; no real Firebase/Auth access.
// Even the HTTP requests stay inside the container (loopback only).
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {makeServer}=require('./server.cjs');
const {inputSpec}=require('./core.cjs');
const origin='https://release24.invalid', group='0'.repeat(32);
async function runStage({date,adapters,readModelStats=()=>({requests:0,httpStatus:null}),log=console.log,clock=Date.now}){
 const body={group,date,duration:60,courts:1,from:1080,to:1200,surface:'Alle'};
 inputSpec(body,clock());
 const token=randomUUID(),id=randomUUID(),start=performance.now();
 let first=null,completed=null,claims=0,scans=0,failed=false;
 const seconds=()=>Math.round((performance.now()-start))/1000;
 const server=makeServer({origin,clock,adapters,automaticProviders:new Set(['meet']),
  verify:async t=>{if(t!==token)throw Error('invalid');return {uid:'synthetic-fixture',firebase:{sign_in_provider:'password'}}},
  store:{
   claim:async(spec,uid)=>{assert.equal(spec.group,group);assert.equal(uid,'synthetic-fixture');claims++;return completed?{status:'cached',result:completed}:{status:'claimed',requestId:id}},
   publish:async(spec,requestId,s)=>{assert.equal(requestId,id);assert.equal(spec.group,group);if(first===null&&s.slots.length){first=seconds();log('STAGE24_FIRST '+JSON.stringify({seconds:first,slots:s.slots.length}))}if(s.phase==='complete')completed=s},
   fail:async()=>{failed=true}
  },
  scan:async args=>{scans++;return require('./core.cjs').scanProgressive(args)}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const send=(b=body,t=token,o=origin)=>fetch(base+'/radar',{method:'POST',headers:{Origin:o,'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify(b),signal:AbortSignal.timeout(60000)});
 try{
  assert.equal((await fetch(base+'/health')).status,200);
  assert.equal((await send(body,token,'https://different.invalid')).status,403);
  assert.equal((await send(body,'not-a-token')).status,401);
  assert.equal((await send({...body,courts:3})).status,400);
  assert.equal(claims,0);
  log('STAGE24_SECURITY '+JSON.stringify({health:true,wrongOriginRejected:true,noTokenRejected:true,invalidSpecRejected:true,firebase:false}));
  const r=await send();
  assert.equal(r.status,200);assert.equal(r.headers.get('access-control-allow-origin'),origin);
  const out=await r.json();assert.equal(out.status,'complete');assert.equal(failed,false);assert.ok(completed);
  const result=out.result;assert.equal(result.total,3);assert.equal(result.sourceStates.filter(x=>x.status==='manual').length,7);
  const cached=await send();assert.equal(cached.status,200);assert.equal((await cached.json()).status,'cached');
  assert.equal(scans,1); // cache hit must not fetch public sources or Gemini again
  const model=readModelStats(),positive=result.slots.length,confirmed=result.sourceStates.some(x=>x.aiStatus==='confirmed');
  const sourceResults=result.sourceStates.filter(x=>x.status!=='manual').map(({club,status,aiStatus})=>({club,status,aiStatus:aiStatus||'not_checked',slots:result.slots.filter(s=>s.club===club).map(({start,price,count,surface})=>({start,price,count,surface}))}));
  const pass=result.verifiedCount===3&&positive>0&&model.requests===1&&model.httpStatus===200&&confirmed;
  const summary={date,firstResultSeconds:first,totalSeconds:seconds(),sources:sourceResults,verifiedCount:result.verifiedCount,automatic:result.total,manual:7,positive,modelRequests:model.requests,modelHttpStatus:model.httpStatus,aiConfirmed:confirmed,cacheHit:true,pass};
  log('STAGE24_RESULT '+JSON.stringify(summary));return summary;
 }finally{await new Promise(resolve=>server.close(resolve));}
}
module.exports={runStage};
if(require.main===module){
 const project=process.env.RADAR_PROJECT_ID;
 if(process.env.RADAR_STAGE24!=='once'||process.env.CLOUD_RUN_JOB!=='radar24-release-once'||process.env.K_SERVICE||!/^padelmaten-radar-test[a-z0-9-]*$/.test(project||'')||project.length>30)throw Error('Uitsluitend de afzonderlijke eenmalige 24.0 testjob');
 const {applicationDefault}=require('firebase-admin/app'),{makeAdapters}=require('./providers.cjs'),{makeVision}=require('./vision.cjs');
 let requests=0,httpStatus=null;
 const aiVerifier=makeVision({project,getToken:async()=>(await applicationDefault().getAccessToken()).access_token,fetchFn:async(url,opt)=>{
  if(++requests!==1)throw Error('Modelbudget overschreden');
  const r=await fetch(url,opt);httpStatus=r.status;return r;
 }});
 runStage({date:process.env.RADAR_PROBE_DATE,adapters:makeAdapters({playtomicApproved:false,aiVerifier}),readModelStats:()=>({requests,httpStatus})})
 .then(s=>new Promise(resolve=>process.stdout.write('',()=>resolve(s.pass?0:3))))
 .then(code=>process.exit(code)).catch(()=>{console.error('STAGE24_ERROR integratiecontrole niet afgerond');process.exit(1)});
}
