const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {deliverDevices24}=require(process.env.PADEL_NOTIFY_PATH||path.join(__dirname,'../../automation/notify.cjs'));
const phone={token:'fiction-phone'},desktop={token:'fiction-desktop'};
test('per-device notification delivery retries only transient failures, never resends successful targets',async()=>{
 const delivered=new Set(),calls=[],persisted=[];
 const run=fail=>deliverDevices24([phone,desktop],delivered,{send:async d=>{calls.push(d.token);if(fail&&d===phone)throw Error('offline')},record:async k=>persisted.push(k),revoke:async()=>{}});
 assert.deepEqual(await run(true),{sent:1,failed:1,noDevice:false,complete:false});
 assert.deepEqual(await run(false),{sent:1,failed:0,noDevice:false,complete:true});
 assert.deepEqual(calls,['fiction-phone','fiction-desktop','fiction-phone']);
 assert.equal(persisted.length,2);assert.ok(persisted.every(k=>/^[a-f0-9]{32}$/.test(k)));
});
test('invalid tokens are removed; all-invalid or zero-device remain retryable',async()=>{
 const deleted=[]; const io={send:async()=>{throw Object.assign(Error(),{code:'messaging/registration-token-not-registered'})},record:async()=>{},revoke:async d=>deleted.push(d)};
 assert.equal((await deliverDevices24([phone],new Set(),io)).complete,false);
 assert.equal((await deliverDevices24([],new Set(),io)).noDevice,true);assert.deepEqual(deleted,[phone]);
});

const {matchVersion24,matchEventCurrent24,eventRecipientCurrent24}=require(process.env.PADEL_NOTIFY_PATH||path.join(__dirname,'../../automation/notify.cjs'));
const people=Object.fromEntries(['a','b','c','d','e','f','g','h','i'].map(u=>[u,{active:true,name:u}]));
const today='2026-12-24';
const fixture=()=>({date:'2027-01-03',duration:90,capacity:4,booker:'a',club:'Voorbeeldclub',time:'19:00',price:40,signups:{a:1,b:2,c:3,d:4},maybeSignups:{},cancelled:false});
const event=(key,m)=>({key,matchDate:m.date,matchVersion:matchVersion24(key,m),matchVersionScope:'court-v1',users:['a','b','c','d']});
test('failed phone booking notification survives reserve/payment/note edits, retries only phone',async()=>{
 const initial=fixture(),q=event('book|1|demo',initial);
 const sent=[],delivered=new Set();
 const deliver=fail=>deliverDevices24([phone,desktop],delivered,{send:async d=>{sent.push(d.token);if(fail&&d===phone)throw Error('offline')},record:async()=>{},revoke:async()=>{}});
 assert.equal((await deliver(true)).complete,false);
 const edited={...initial,maybeSignups:{e:5},paid:['b'],note:'Andere notitie'};
 assert.equal(matchEventCurrent24(q,edited,people,today),true);
 assert.equal(eventRecipientCurrent24(q,edited,'b',people,today),true);
 assert.equal((await deliver(false)).complete,true);
 assert.deepEqual(sent,['fiction-phone','fiction-desktop','fiction-phone']);
});
test('booking retries stay court-specific and never send to a player who left',()=>{
 const initial=fixture(),q=event('book|1|demo',initial);
 const edited={...initial,signups:{a:1,c:3,d:4,e:5},maybeSignups:{f:6}};
 assert.equal(matchEventCurrent24(q,edited,people,today),true);
 assert.equal(eventRecipientCurrent24(q,edited,'b',people,today),false);
 assert.equal(eventRecipientCurrent24(q,edited,'a',people,today),true);
 const both={...initial,signups:{a:1,b:2,c:3,d:4,e:5,f:6,g:7,h:8},second:{booker:'e',time:'20:00',club:'Andere club',price:36}};
 assert.equal(matchEventCurrent24(q,both,people,today),true);
 const q2=event('book|2|demo',both);
 assert.equal(eventRecipientCurrent24(q2,both,'e',people,today),true);
 assert.equal(eventRecipientCurrent24(q2,both,'a',people,today),false);
 assert.equal(matchEventCurrent24(q2,{...both,second:{...both.second,time:'20:30'}},people,today),false);
});
test('genuinely changed, removed, cancelled or past booking suppresses obsolete notification',()=>{
 const initial=fixture(),q=event('book|1|demo',initial);
 for(const change of [{time:'20:00'},{club:'Andere club'},{price:48},{capacity:8},{duration:60},{date:'2027-01-04'},{booker:''},{booker:'removed-booker'},{cancelled:true}]){
  assert.equal(matchEventCurrent24(q,{...initial,...change},people,today),false,JSON.stringify(change));
 }
 assert.equal(matchEventCurrent24(q,initial,people,'2027-01-04'),false);
});
test('matchday and before-match reminders survive unrelated edits, not stale venue/time',()=>{
 const initial=fixture();
 for(const kind of ['matchday','matchbefore']){
  const q=event(kind+'|1|demo',initial);
  assert.equal(matchEventCurrent24(q,{...initial,maybeSignups:{e:5},paid:['c'],price:44},people,today),true);
  assert.equal(matchEventCurrent24(q,{...initial,club:'Andere club'},people,today),false);
  assert.equal(matchEventCurrent24(q,{...initial,time:'19:30'},people,today),false);
 }
});
test('full group remains strictly four and unbooked; other event invalidation unchanged',()=>{
 const initial={...fixture(),booker:''},full=event('full|demo',initial);
 assert.equal(matchEventCurrent24(full,initial,people,today),true);
 assert.equal(matchEventCurrent24(full,{...initial,booker:'a'},people,today),false);
 assert.equal(matchEventCurrent24(full,{...initial,signups:{a:1,b:2,c:3}},people,today),false);
 const other={key:'near|demo',matchDate:initial.date,matchVersion:matchVersion24('near|demo',initial)};
 assert.equal(matchEventCurrent24(other,initial,people,today),true);
 assert.equal(matchEventCurrent24(other,{...initial,maybeSignups:{e:5}},people,today),false);
});
