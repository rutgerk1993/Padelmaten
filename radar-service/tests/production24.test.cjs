const test=require('node:test'),assert=require('node:assert/strict');
const {makeMemberCheck,makeIsolatedStore}=require('../production.cjs');
const {makeServer}=require('../server.cjs'),{inputSpec}=require('../core.cjs');
const group='f'.repeat(32),date='2027-01-03',time=Date.parse('2026-12-24T11:00:00Z'),origin='https://rutgerk1993.github.io',token='fixture-token-long-enough';
test('membership uses only masked own player GET, not a service identity or writes',async()=>{
 let called=0;
 const authorize=makeMemberCheck({fetchFn:async(url,opt)=>{called++;assert.equal(url.hostname,'firestore.googleapis.com');assert.equal(url.pathname,'/v1/projects/padelmaten/databases/(default)/documents/padelV6/'+group+'/players/user1');assert.deepEqual(url.searchParams.getAll('mask.fieldPaths'),['active','archived']);assert.equal(opt.method,'GET');assert.equal(opt.redirect,'error');assert.equal(opt.headers.Authorization,'Bearer '+token);return {ok:true,status:200,json:async()=>({fields:{active:{booleanValue:true}}})}}});
 await authorize(group,'user1',token);await assert.rejects(authorize(group,'a/b',token),e=>e.status===403);assert.equal(called,1);
 for(const fields of [{active:{booleanValue:false}},{active:{booleanValue:true},archived:{booleanValue:true}},{}]){
 const denied=makeMemberCheck({fetchFn:async()=>({ok:true,status:200,json:async()=>({fields})})});
 await assert.rejects(denied(group,'user1',token),e=>e.status===403);}
});
function fakeDb(){let data,tail=Promise.resolve();const ref={get:async()=>({data:()=>structuredClone(data)})};return {collection:()=>({doc:()=>ref}),dump:()=>data,runTransaction(fn){const run=tail.then(async()=>{let writes;const result=await fn({get:ref.get,set:(r,v)=>{writes=structuredClone(v)}});if(writes)data=writes;return result});tail=run.catch(()=>{});return run}}}
test('durable cap survives app restart; only hashed user/group IDs in isolated database',async()=>{
 let now=time,id=0;const db=fakeDb(),args={clock:()=>now,id:()=>String(++id),maxDaily:1};
 const store=makeIsolatedStore(db,args),spec=inputSpec({group,date,duration:60,courts:1},now);
 const claim=await store.claim(spec,'user1');assert.equal(claim.status,'claimed');
 assert.equal((await store.claim(spec,'user2')).status,'busy');
 const result={phase:'complete',state:'verified',checkedAt:new Date(now).toISOString(),sourceStates:[],slots:[],sources:[]};
 await store.publish(spec,claim.requestId,result);assert.equal((await store.status(spec)).status,'cached');
 assert.equal((await makeIsolatedStore(db,args).claim(spec,'user2')).status,'cached');
 const stored=JSON.stringify(db.dump());assert.ok(!stored.includes(group)&&!stored.includes('user1'));
 now+=121000;await assert.rejects(makeIsolatedStore(db,args).claim(spec,'user2'),e=>e.status===429);
});
test('auth-only access does not scan or claim; real loopback stream returns progress plus final, errors fail closed',async t=>{
 let claims=0,checks=0,reads=0,deny=false;
 const server=makeServer({origin,clock:()=>time,authorize:async(g,u,v)=>{assert.equal(g,group);assert.equal(v,token);if(deny)throw new (require('../store.cjs').RadarError)(403,'Geen toegang')},verify:async()=>({uid:'u',firebase:{sign_in_provider:'password'}}),automaticProviders:new Set(['meet']),store:{check:async()=>checks++,claim:async()=>{claims++;return {status:'claimed',requestId:'1'}},publish:async()=>{},fail:async()=>{}},adapters:{meet:async(club,spec,signal,progress)=>{reads++;const slots=[{start:'19:00',count:1,price:24}];await progress(slots);return {status:'verified',slots}}}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());const base='http://127.0.0.1:'+server.address().port;
 const call=(path,b)=>fetch(base+path,{method:'POST',headers:{Origin:origin,Authorization:'Bearer '+token,'Content-Type':'application/json',Accept:'application/x-ndjson'},body:JSON.stringify(b)});
 const a=await call('/radar/access',{group});assert.equal(a.status,200);assert.equal(checks,1);assert.equal(claims,0);
 deny=true;assert.equal((await call('/radar',{group,date,duration:60,courts:1})).status,403);assert.equal(claims,0);deny=false;
 const r=await call('/radar',{group,date,duration:60,courts:1});assert.match(r.headers.get('content-type'),/ndjson/);const lines=(await r.text()).trim().split('\n').map(JSON.parse);
 assert.equal(lines.at(-1).status,'complete');assert.ok(lines.some(x=>x.status==='progress'&&x.result.slots.length>0));assert.equal(reads,3);
});
