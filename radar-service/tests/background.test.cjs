const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=process.env.PADEL_RADAR_WORKER_PATH||[path.join(__dirname,'../../candidate/automation/radar.cjs'),path.join(__dirname,'../../automation/radar.cjs')].find(p=>fs.existsSync(p));
if(!file)throw Error('Apply background patch before running integration tests');
const source=fs.readFileSync(file,'utf8'), start=source.indexOf('async function run(root,today,active,auto=[],limit=2)'),end=source.indexOf('module.exports=',start);
const now=Date.parse('2026-12-24T11:00:00Z'), key='2027-01-03_90';
function fixture({initial,staleWriter}){
 let value=initial, scans=0;
 const ref={get:async()=>({data:()=>value}),firestore:{runTransaction:async(fn)=>fn({
   get:async()=>({data:()=>value}),
   set:(r,next,options)=>{value=options?.merge?{...value,...next}:next;}
 })}};
 const root={collection:n=>n==='radarRequests23'?{get:async()=>({docs:[{id:'u',data:()=>({date:'2027-01-03',duration:90,at:{toMillis:()=>now}})}]})}:{doc:k=>{assert.equal(k,key);return ref;}}};
 const context={Date:class extends Date{static now(){return now}},randomUUID:()=> 'background-lease',console:{log:()=>{}},
   scan:async()=>{scans++;if(staleWriter)value={requestId:'new-direct-lease',phase:'searching',busyUntil:now+120000};return {date:'2027-01-03',duration:90,courts:1,state:'verified',sources:['Padelhal Joure'],slots:[],checkedAt:new Date(now).toISOString()};}};
 vm.createContext(context);vm.runInContext(source.slice(start,end),context);
 return {run:()=>context.run(root,'2026-12-24',['u']),get:()=>value,scans:()=>scans};
}
test('legacy scanner does not duplicate an ongoing direct search',async()=>{
 const x=fixture({initial:{requestId:'direct',phase:'searching',busyUntil:now+90000,checkedAt:new Date(now-300000).toISOString()}});
 await x.run();assert.equal(x.scans(),0);assert.equal(x.get().requestId,'direct');
});
test('legacy scanner cannot overwrite a newer direct lease',async()=>{
 const x=fixture({staleWriter:true});await x.run();assert.equal(x.scans(),1);assert.equal(x.get().requestId,'new-direct-lease');
});
test('a normal background scan completes its own lease',async()=>{
 const x=fixture({});await x.run();assert.equal(x.get().phase,'complete');assert.equal(x.get().busyUntil,0);assert.equal(x.get().requestId,'background-lease');
});
