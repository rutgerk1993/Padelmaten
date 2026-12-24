const test=require('node:test'),assert=require('node:assert/strict');
const {runStage}=require('../stage24-check.cjs');
const date='2027-01-03',clock=()=>Date.parse('2026-12-24T11:00:00Z');
test('stage harness exercises real HTTP, incremental results, cache and one AI proof without network',async()=>{
 let reads=0,logs=[];
 const r=await runStage({date,clock,log:x=>logs.push(x),readModelStats:()=>({requests:1,httpStatus:200}),adapters:{meet:async(club,spec,signal,progress)=>{
  reads++;if(club.name!=='T.V. Joure')return {status:'no_slots',slots:[]};
  const slots=[{start:'19:00',count:2,price:24,surface:'Buiten'}];await progress(slots);return {status:'verified',slots,aiStatus:'confirmed'};
 }}});
 assert.equal(reads,3);assert.equal(r.pass,true);assert.equal(r.manual,7);assert.equal(r.cacheHit,true);assert.ok(logs.some(x=>x.startsWith('STAGE24_FIRST')));
});
test('stage does not pass on unconfirmed model or zero available slots',async()=>{
 const r=await runStage({date,clock,log:()=>{},readModelStats:()=>({requests:0,httpStatus:null}),adapters:{meet:async()=>({status:'no_slots',slots:[]})}});
 assert.equal(r.pass,false);assert.equal(r.verifiedCount,3);assert.equal(r.firstResultSeconds,null);
});
