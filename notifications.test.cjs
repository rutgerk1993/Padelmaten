'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const plan=require('../automation/planning25.cjs');
const notify=require('../automation/notify.cjs');
const today='2026-12-24';
const people=Object.fromEntries(['a','b','c','d','e','f','g','h'].map(u=>[u,{active:true,name:u,playPrefs25:{max:1,rest:true}}]));
const make=(id,date,players=['a','b','c','d'])=>({id,date,capacity:4,duration:90,booker:'',bookerLabel:'',club:'T.V. Joure',time:'',signups:Object.fromEntries(players.map((u,i)=>[u,i+1])),maybeSignups:{},legacy:[],legacyWait:[],cancelled:false,confirmed25:{}});
const confirm=(m,u,n=1)=>{m.confirmed25[u]={...m.confirmed25[u],[n]:plan.specKey(m,n)}};
const get=(m,others={})=>plan.rosters(m,people,today,{[m.id]:m,...others});
test('four availabilities prompt individual confirmation; no booking-ready until all confirm',()=>{
 const m=make('day','2027-01-03'),r=get(m);assert.equal(r.players.length,4);assert.deepEqual(plan.confirmationPlan(m,r).pending,['a','b','c','d']);assert.equal(plan.ready(m,r),false);
 for(const u of ['a','b','c'])confirm(m,u);assert.equal(plan.ready(m,get(m)),false);
 assert.deepEqual(plan.confirmationPlan(m,get(m)).pending,['d']);
 confirm(m,'d');assert.equal(plan.ready(m,get(m)),true);
 m.proposal25={1:{time:'21:00',duration:90}};assert.equal(plan.ready(m,get(m)),false);assert.equal(plan.confirmationPlan(m,get(m)).pending.length,4)
});
test('Sunday-Monday rest and maximum week count, unrelated complete group remains',()=>{
 const sun=make('sun','2026-12-27'),mon=make('mon','2026-12-28',['a','e','f','g']),other=make('other','2026-12-29',['e','f','g','h']);confirm(sun,'a');
 assert.equal(get(mon,{sun,other}).players.some(p=>p.key==='a'),false);assert.equal(get(other,{sun,mon}).players.length,4)
});
test('guest responsibility and payment reminder amount exactly match; no ghost guest account',()=>{
 const m=make('day','2027-01-03',['a','b','c']);m.guests25={b:{name:'Gast',at:10}};for(const u of ['a','b','c'])confirm(m,u);
 assert.equal(get(m).players.length,4);assert.equal(plan.ready(m,get(m)),true);
 m.booker='a';m.time='19:00';m.price=40;m.bookedRoster25=get(m).players.map(p=>({key:p.key,at:p.at}));const r=get(m);
 assert.deepEqual(plan.debtors({...m,players:r.players,seats:4}).map(p=>p.key),['a','b','c']);
 assert.deepEqual(notify.dueAmounts(m,people,'2027-01-04').map(x=>[x.uid,x.amount]),[['b',20],['c',10]]);
 m.booker='b';assert.deepEqual(notify.dueAmounts(m,people,'2027-01-04').map(x=>[x.uid,x.amount]),[['a',10],['c',10]])
});
test('frozen booked roster never admits unconfirmed signing reserve',()=>{
 const m=make('day','2027-01-03',['a','b','c','d','e']);for(const u of ['a','b','c','d'])confirm(m,u);
 m.bookedRoster25=get(m).players.map(p=>({key:p.key,at:p.at}));m.booker='a';delete m.signups.d;
 assert.deepEqual(get(m).players.map(p=>p.key),['a','b','c']);assert.deepEqual(get(m).reserves.map(p=>p.key),['e']);
 confirm(m,'e');assert.deepEqual(get(m).players.map(p=>p.key),['a','b','c']);m.bookedRoster25=[...m.bookedRoster25.filter(x=>x.key!=='d'),{key:'e',at:m.signups.e}];assert.deepEqual(get(m).players.map(p=>p.key),['a','b','c','e'])
});
test('second court requires four separate confirmations',()=>{
 const m=make('day','2027-01-03',['a','b','c','d','e','f','g','h']);for(const u of ['a','b','c','d'])confirm(m,u);
 m.bookedRoster25=get(m).players.map(p=>({key:p.key,at:p.at}));m.booker='a';
 for(const u of ['e','f','g'])confirm(m,u,2);assert.equal(plan.ready(m,get(m),2),false);assert.deepEqual(plan.confirmationPlan(m,get(m),2).pending,['h']);
 confirm(m,'h',2);assert.equal(plan.ready(m,get(m),2),true)
});
test('mirror retains guest/booking view without private fields or payment status',()=>{
 const m=make('day','2027-01-03',['a','b','c']);m.guests25={b:{name:'Gast',at:10}};for(const u of ['a','b','c'])confirm(m,u);m.price=40;m.tikkie='private';m.paid=['a'];
 const d=notify.pubMatch(m,people,today,{day:m});assert.equal(Object.keys(d.confirmed25).length,3);assert.deepEqual(d.guests25,m.guests25);assert.deepEqual(d.confirmed25,m.confirmed25);assert.equal(d.playPrefs25,undefined);assert.equal(d.tikkie,undefined);assert.equal(d.paid,undefined);assert.equal(d.price,undefined)
});

test('partial device failure does not resend a successful device',async()=>{const devices=[{token:"desktop"},{token:"mobile"}],sent=[],done=new Set;let fail=true;const opts={send:async d=>{sent.push(d.token);if(fail&&d.token==="mobile")throw Error("temporary")},record:async k=>done.add(k),revoke:async()=>{}};assert.equal((await notify.deliverDevices24(devices,done,opts)).complete,false);fail=false;assert.equal((await notify.deliverDevices24(devices,done,opts)).complete,true);assert.deepEqual(sent,["desktop","mobile","mobile"])});
test('worker revalidates the same full-group plan with the other evenings in context',()=>{
 const m=make('day','2027-01-03',['a','b','c','d','e']),x=make('other','2027-01-04',['a','f','g','h']);confirm(x,'a');
 const context={day:m,other:x},p=plan.confirmationPlan(m,get(m,{other:x}));
 const h=require('node:crypto').createHash('sha256').update(p.key).digest('hex').slice(0,32);
 const q={key:'confirm25|1|edition|'+h+'|e',match:'day',matchDate:m.date};
 assert.equal(notify.matchEventCurrent24(q,m,people,today,context),true);
 assert.equal(notify.eventRecipientCurrent24(q,m,'e',people,today,context),true);
 assert.equal(notify.eventRecipientCurrent24(q,m,'a',people,today,context),false);
});
test('host and guest do not make a falsely complete court',()=>{
 const m=make('day','2027-01-03');m.guests25={d:{name:'Gast',at:10}};const r=get(m);assert.equal(r.players.length,3);assert.equal(r.reserves.length,2);assert.equal(plan.confirmationPlan(m,r),null);
});
test('a late match-day reminder is dropped instead of being sent after the match starts',()=>{
 const m=make('day',today);m.booker='a';m.time='19:00';m.price=40;
 const key='matchbefore|1|'+today+'|19:00',q={key,match:'day',matchDate:today,matchVersionScope:'court-v1',matchVersion:notify.matchVersion24(key,m)};
 assert.equal(notify.matchEventCurrent24(q,m,people,today,{day:m},18*60),true);
 assert.equal(notify.matchEventCurrent24(q,m,people,today,{day:m},19*60+10),false);
});
