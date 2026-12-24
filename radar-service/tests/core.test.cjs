const {test}=require('node:test');
const assert=require('node:assert/strict');
const {inputSpec,scanProgressive,CLUBS,normalize}=require('../core.cjs');
const now=Date.parse('2026-12-24T11:00:00Z'), group='a'.repeat(32);
const spec=inputSpec({group,date:'2027-01-03',duration:90,courts:1,from:1080,to:1200},now);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const permit=async()=>({status:'permission',slots:[]});
test('bounded date and interval, 1 or 2 courts, unique cache keys',()=>{
 assert.equal(spec.key,'r24_2027-01-03_90_1_1080_1200_Alle');
 assert.notEqual(inputSpec({group,date:spec.date,duration:90,courts:2},now).key,spec.key);
 for(const body of [
  {...spec},{group,date:'2027-02-31',duration:90,courts:1},
  {group,date:'2027-02-10',duration:90,courts:1},
  {group,date:'2026-12-23',duration:90,courts:1},
  {group,date:'2027-01-03',duration:30,courts:1},
  {group,date:spec.date,duration:90,courts:3},
  {group,date:spec.date,duration:90,courts:2,from:1200,to:1080},
  {group,date:spec.date,duration:90,courts:2,from:1081,to:1200},
  {group:'../admin',date:spec.date,duration:90,courts:1}
 ])assert.throws(()=>inputSpec(body,now));
});
test('parallel fast source appears before slow or timed-out source, 9 automatic target + Sportstad',async()=>{
 const seen=[];let slowResolved=false;
 const result=await scanProgressive({spec,now:()=>now,timeoutMs:100,
  adapters:{
   bookaball:async()=>({status:'verified',slots:[{start:'19:00',price:44,count:1},{start:'19:00',price:44,count:1}]}),
   pdl:async()=>{await sleep(35);slowResolved=true;return {status:'verified',slots:[{start:'19:30',price:null,count:1}]}},
   playtomic:permit,
   meet:async(club,spec,signal)=>{if(club.name==='T.V. Joure')return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>resolve({status:'error',slots:[]}),{once:true}));return {status:'error',slots:[]}}
  },
  publish:async snapshot=>{seen.push({snapshot,slowResolved})}});
 assert.equal(seen[0].snapshot.phase,'searching');
 const first=seen.find(x=>x.snapshot.slots.some(s=>s.club==='Padelhal Joure'));assert.ok(first);assert.equal(first.slowResolved,false);
 assert.equal(first.snapshot.sourceStates.find(s=>s.club==='T.V. Joure').status,'pending');
 assert.equal(result.phase,'complete');assert.equal(result.completed,9);assert.equal(result.total,9);
 assert.equal(result.sourceStates.filter(s=>s.status==='manual').length,1);
 assert.equal(result.sourceStates.filter(s=>s.status==='permission').length,4);
 assert.equal(result.sourceStates.find(s=>s.club==='T.V. Joure').status,'error');
 assert.equal(result.slots.length,2);assert.equal(result.verifiedCount,2);
 assert.equal(result.slots.find(s=>s.club==='Padelhal Joure').price,44);assert.equal(result.busyUntil,0);
});
test('do not duplicate start times to manufacture two courts or outside-window results',()=>{
 const s={...spec,courts:2},c=CLUBS[0];
 const r=normalize(c,{status:'verified',slots:[{start:'19:00',count:1},{start:'19:00',count:1},{start:'17:00',count:4},{start:'20:00',count:2,price:88}]},s);
 assert.deepEqual(r.slots.map(x=>[x.start,x.count,x.price]),[['20:00',2,88]]);
 assert.equal(normalize(c,{status:'verified',slots:[{start:'19:00',count:1},{start:'19:00',count:1}]},s).status,'error');
});
test('distinguish no slots, no support, permissions, malformed evidence',async()=>{
 const result=await scanProgressive({spec:{...spec,courts:2},now:()=>now,publish:async()=>{},adapters:{
  bookaball:async()=>({status:'no_slots',slots:[]}),
  pdl:async()=>({status:'unsupported',slots:[]}),
  playtomic:permit,
  meet:async()=>({status:'verified',slots:[{start:'invalid',price:-1,count:2}]})
 }});
 assert.equal(result.sourceStates.find(x=>x.club==='Padelhal Joure').status,'no_slots');
 assert.equal(result.sourceStates.find(x=>x.club==='PlayPDL Heerenveen').status,'unsupported');
 assert.equal(result.sourceStates.find(x=>x.club==='Ready Again Lemmer').status,'error');
 assert.equal(result.slots.length,0);
});
test('timed-out club retains already verified individual times but not completeness',async()=>{
 const result=await scanProgressive({spec,now:()=>now,timeoutMs:25,publish:async()=>{},adapters:{
  bookaball:async()=>({status:'no_slots',slots:[]}),pdl:async()=>({status:'unsupported',slots:[]}),playtomic:permit,
  meet:async(club,spec,signal,progress)=>{await progress([{start:'19:00',count:2,countExact:true,price:42}]);await sleep(80);return {status:'verified',slots:[]}}
 }});
 assert.equal(result.sourceStates.find(x=>x.club==='T.V. Joure').status,'partial');
 assert.equal(result.slots.find(x=>x.club==='T.V. Joure').count,2);
 assert.equal(result.verifiedCount,1);
});
test('all-failure search is not sold out',async()=>{
 const fail=async()=>{throw Error('network');};
 const result=await scanProgressive({spec,now:()=>now,publish:async()=>{},adapters:{bookaball:fail,pdl:fail,meet:fail,playtomic:fail}});
 assert.equal(result.state,'error');assert.equal(result.sources.length,0);assert.equal(result.slots.length,0);
});
