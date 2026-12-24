const {test}=require('node:test');
const assert=require('node:assert/strict');
const {makeServer}=require('../server.cjs');
const {RadarError}=require('../store.cjs');
const now=Date.parse('2026-12-24T11:00:00Z'),origin='https://example.test';
test('real loopback HTTP: reject unauthenticated/anonymous/origin, validate payload; stream results via store',async t=>{
  const seen=[];let claims=0;
  const token='valid-token-with-at-least-20-chars', anonymous='anonymous-token-long-enough';
  const server=makeServer({origin,clock:()=>now,
    verify:async value=>{if(value!==token&&value!==anonymous)throw Error('invalid');return {uid:'u',firebase:{sign_in_provider:value===anonymous?'anonymous':'password'}};},
    store:{claim:async()=>{claims++;return {status:'claimed',requestId:'test'};},publish:async(spec,id,s)=>seen.push(s),fail:async()=>{}},
    adapters:{bookaball:async()=>({status:'verified',slots:[{start:'19:00',price:44,count:1}]}),pdl:async()=>({status:'indicative',slots:[{start:'19:30',count:1}]}),meet:async()=>({status:'error',slots:[]}),playtomic:async()=>({status:'permission',slots:[]})}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const body={group:'a'.repeat(32),date:'2027-01-03',duration:90,courts:1};
  const send=(b=body,auth=token,o=origin)=>fetch(base+'/radar',{method:'POST',headers:{Origin:o,'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify(b)});
  assert.equal((await send(body,token,'https://evil.test')).status,403);
  assert.equal((await send(body,'not-a-token')).status,401);
  assert.equal((await send(body,anonymous)).status,401);
  assert.equal((await send({...body,courts:3})).status,400);
  assert.equal(claims,0);
  const r=await send();assert.equal(r.status,200);
  assert.equal(r.headers.get('access-control-allow-origin'),origin);
  const data=await r.json();assert.equal(data.result.slots.length,2);
  assert.equal(seen.at(-1).phase,'complete');
  assert.equal(claims,1);
});
