const {test}=require('node:test'),assert=require('node:assert/strict'),p=require('../automation/planning25.cjs');
const people=Object.fromEntries(['a','b','c','d'].map(u=>[u,{active:true,name:u}]));
const day=(date,o={})=>({date,duration:90,capacity:4,booker:'',signups:{a:1,b:2,c:3,d:4},paid:[],legacyPaid:[],...o});
test('Ik kan telt meteen mee en maakt de groep boekbaar',()=>{const all={x:day('2027-01-05'),y:day('2027-01-06')};for(const {id,u} of p.autoConfirms(all,people,'2027-01-01'))all[id].confirmed25={...all[id].confirmed25,[u]:{1:p.specKey(all[id],1),2:p.specKey(all[id],2)}};
 for(const id of ['x','y'])assert.ok(p.ready({...all[id],id},p.rosters({...all[id],id},people,'2027-01-01',all)));assert.deepEqual(p.autoConfirms(all,people,'2027-01-01'),[])});
test('Eigen limiet, afgelopen, geannuleerd en betaald blijven ongemoeid',()=>{const q={...people,a:{...people.a,playPrefs25:{max:1,rest:false}}};const r=p.autoConfirms({x:day('2027-01-05'),y:day('2027-01-06'),old:day('2026-12-01'),no:day('2027-01-07',{cancelled:true}),paid:day('2027-01-20',{booker:'b',paid:['a']})},q,'2027-01-01');
 assert.equal(r.filter(v=>v.u==='a').length,1);assert.equal(r.filter(v=>v.u==='b').length,2);assert.ok(r.every(v=>['x','y'].includes(v.id)))});
test('Nieuwe starttijd wordt opnieuw meegeteld',()=>{const m=day('2027-01-05',{proposal25:{1:{time:'14:00',duration:90}},confirmed25:{a:{1:'18:00–20:00/90'}}});assert.equal(p.autoConfirms({x:m},people,'2027-01-01').length,4)});
