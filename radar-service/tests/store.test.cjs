const {test}=require('node:test');
const assert=require('node:assert/strict');
const {makeStore}=require('../store.cjs');
const {inputSpec}=require('../core.cjs');
function fakeDb(data){
  function ref(path){return {path,collection:n=>col(path+'/'+n)};}
  function col(path){return {doc:n=>ref(path+'/'+n)};}
  let tail=Promise.resolve();
  return {collection:col,runTransaction(fn){
    const execute=async()=>{
      const writes=[];
      const result=await fn({
        get:async r=>({exists:data.has(r.path),data:()=>structuredClone(data.get(r.path))}),
        set:(r,value)=>writes.push([r.path,structuredClone(value)])
      });
      for(const [k,v] of writes)data.set(k,v);
      return result;
    };
    const run=tail.then(execute,execute);tail=run.catch(()=>{});return run;
  }};
}
test('access and deduplication, cache, limits, and stale writer protection',async()=>{
  let now=Date.parse('2026-12-24T11:00:00Z'), ids=0;
  const group='a'.repeat(32), path='padelV6/'+group;
  const data=new Map([[path,{}],[path+'/players/u1',{active:true}],[path+'/players/u2',{active:true}]]);
  const db=fakeDb(data), store=makeStore(db,{clock:()=>now,id:()=>String(++ids)});
  const spec=inputSpec({group,date:'2027-01-03',duration:90,courts:1},now);
  await assert.rejects(store.claim(spec,'inactive'),e=>e.status===403);
  const claims=await Promise.all([store.claim(spec,'u1'),store.claim(spec,'u2')]);
  assert.deepEqual(claims.map(x=>x.status),['claimed','busy']);
  const ref=path+'/radarResults23/'+spec.key;
  const different=inputSpec({group,date:'2027-01-04',duration:90,courts:1},now);
  await assert.rejects(store.claim(different,'u2'),e=>e.status===429);
  await store.publish(spec,'1',{date:spec.date,duration:90,courts:1,phase:'searching',state:'verified',checkedAt:new Date(now).toISOString(),sources:['Padelhal Joure'],sourceStates:[{club:'Padelhal Joure',status:'verified'}],slots:[]});
  assert.equal(data.get(ref).phase,'searching');
  await store.publish(spec,'1',{...data.get(ref),phase:'complete'});
  assert.equal((await store.claim(spec,'u2')).status,'cached');
  await assert.rejects(store.claim(different,'u1'),e=>e.status===429);
  now+=121000;
  const next=await store.claim(spec,'u1');assert.equal(next.status,'claimed');
  await assert.rejects(store.publish(spec,'1',{phase:'complete'}),e=>e.status===409);
  await store.fail(spec,next.requestId);
  assert.equal(data.get(ref).busyUntil,0);
});
