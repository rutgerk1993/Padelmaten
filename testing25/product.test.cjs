'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {env}=require('./fixture.cjs');
const build=async t=>env(t,'..',{offline:true,initial:`
 matches={}; people=Object.fromEntries(['Alex','Bo','Chris','Dani','Eli','Fay','Gio','Hugo'].map((name,i)=>['demo'+(i+1),{name,active:true,availability:{},playPrefs25:{max:1,rest:true}}]));
 function fake25(id,d,ids){const m=blankMatch(d,'',uid);m.signups=Object.fromEntries(ids.map((u,i)=>[u,Date.now()+i]));matches[id]=m;return m}
 const d25=shift(today(),3);let m25,b25,sun,mon,x25,y25,z25;
 `});
const json=(app,x)=>JSON.parse(JSON.stringify(app.evaluate(x)));
test('availability does not permit booking until four explicit commitments; time change invalidates previous agreement',async t=>{
 const a=await build(t);
 assert.equal(a.evaluate(`m25=fake25('a',d25,['demo1','demo2','demo3','demo4']);firstReady(m25)`),false);
 a.evaluate(`m25.confirmed25=Object.fromEntries(Object.keys(m25.signups).map(u=>[u,{1:specKey25(m25)}]));`);
 assert.equal(a.evaluate('firstReady(m25)'),true);assert.equal(a.evaluate('canBook(m25)'),true);
 assert.equal(a.evaluate('timeApproved25(m25,1,"21:00",90)'),false);
 assert.equal(a.evaluate('timeApproved25(m25,1,"19:00",90)'),true);
 a.evaluate('m25.proposal25={1:{time:"21:00",duration:90}}');
 assert.equal(a.evaluate('firstReady(m25)'),false);
 a.evaluate('m25.confirmed25=Object.fromEntries(Object.keys(m25.signups).map(u=>[u,{1:specKey25(m25)}]))');
 assert.equal(a.evaluate('firstReady(m25)'),true);assert.equal(a.evaluate('timeApproved25(m25,1,"21:00",90)'),true);
});
test('one evening or rest-day setting across week boundary; independent groups retained',async t=>{
 const a=await build(t);
 a.evaluate(`sun=shift(today(),7-((dateObj(today()).getDay())%7));mon=shift(sun,1);x25=fake25('x',sun,['demo1','demo2','demo3','demo4']);y25=fake25('y',mon,['demo1','demo5','demo6','demo7']);z25=fake25('z',shift(mon,2),['demo5','demo6','demo7','demo8']);x25.confirmed25={demo1:{1:specKey25(x25)}}`);
 assert.equal(a.evaluate('fits25(y25,"demo1")'),false);
 assert.equal(a.evaluate('roster(y25).players.some(p=>p.key==="demo1")'),false);
 assert.equal(a.evaluate('roster(z25).players.length'),4);
});
test('guest shares: €40, host two shares, other two €10; guest has no separate debt',async t=>{
 const a=await build(t);
 a.evaluate(`m25=fake25('a',d25,['demo1','demo2','demo3']);m25.guests25={demo2:{name:"Gast",at:Date.now()}};m25.confirmed25=Object.fromEntries(Object.keys(m25.signups).map(u=>[u,{1:specKey25(m25)}]));`);
 assert.equal(a.evaluate('firstReady(m25)'),true);
 a.evaluate(`m25.booker="demo1";m25.price=40;m25.time="19:00";m25.bookedRoster25=roster(m25).players.map(p=>({key:p.key,at:p.at}));b25=bookingUnit({...m25,id:"a"},1)`);
 assert.equal(a.evaluate('b25.players.length'),4);
 assert.deepEqual(json(a,'debtors25(b25).map(p=>[p.key,shareCents25(b25,p.key)])'),[['demo1',1000],['demo2',2000],['demo3',1000]]);
 assert.equal(a.evaluate('debtors25(b25).some(p=>p.key.startsWith("guest25-"))'),false);
 a.evaluate('m25.booker="demo2";b25=bookingUnit({...m25,id:"a"},1)');
 assert.equal(a.evaluate('isPaid(b25,debtors25(b25).find(p=>p.key==="demo2"))'),true);
 assert.equal(a.evaluate('debtors25(b25).reduce((sum,p)=>sum+shareCents25(b25,p.key),0)'),4000);
});
test('admin not owning court cannot edit; receipt irreversible and fully settled booking read-only',async t=>{
 const a=await build(t);
 a.evaluate(`m25=fake25('a',d25,['demo1','demo2','demo3','demo4']);m25.booker="demo2";m25.time="19:00";m25.club="T.V. Joure";m25.price=40;`);
 assert.equal(a.evaluate('admin()'),true);
 assert.equal(a.evaluate('canBook(m25)'),false);
 await assert.rejects(a.evaluate('paid("a|demo1|1")'),/Alleen de boeker/);
 a.evaluate('uid="demo2"');
 assert.equal(a.evaluate('canBook(m25)'),true);
 await a.evaluate('paid("a|demo1|1")');
 assert.deepEqual(json(a,'m25.paid'),['demo1']);
 await assert.rejects(a.evaluate('paid("a|demo1|1")'),/definitief/);
 a.evaluate('m25.paid=["demo1","demo3","demo4"]');
 assert.equal(a.evaluate('locked25(bookingUnit({...m25,id:"a"},1))'),true);
 assert.equal(a.evaluate('canBook(m25)'),false);
 assert.doesNotMatch(a.evaluate('group16()'),/Tikkie wijzigen|Tikkie toevoegen|Markeer betaald/);
 await assert.rejects(a.evaluate('saveBook("a|1",{})'),/Geen boekingsrechten/);
});
test('fully paid past match today is no longer shown; open amount retains it',async t=>{
 const a=await build(t);
 a.evaluate(`m25=fake25("a",today(),["demo1","demo2","demo3","demo4"]);m25.booker="demo1";m25.time="00:00";m25.price=40;m25.club="Testbaan";m25.paid=["demo2","demo3","demo4"];`);
 assert.equal(a.evaluate('after34()'),'');
 a.evaluate('m25.paid=["demo2","demo3"]');
 assert.match(a.evaluate('after34()'),/VANDAAG GESPEELD/);
});
