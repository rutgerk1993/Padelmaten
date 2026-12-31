const {test}=require('node:test'),assert=require('node:assert/strict'),p=require('../automation/planning25.cjs');
const people=Object.fromEntries(['a','b','c','d'].map(u=>[u,{active:true,name:u}]));
const day=(date,o={})=>({date,duration:90,capacity:4,booker:'',signups:{a:1,b:2,c:3,d:4},paid:[],legacyPaid:[],...o});
test('Ik kan telt meteen mee en maakt de groep boekbaar',()=>{const all={x:day('2027-01-05'),y:day('2027-01-06')};for(const {id,u} of p.autoConfirms(all,people,'2027-01-01'))all[id].confirmed25={...all[id].confirmed25,[u]:{1:p.specKey(all[id],1),2:p.specKey(all[id],2)}};
 for(const id of ['x','y'])assert.ok(p.ready({...all[id],id},p.rosters({...all[id],id},people,'2027-01-01',all)));assert.deepEqual(p.autoConfirms(all,people,'2027-01-01'),[])});
test('Eigen limiet, afgelopen, geannuleerd en betaald blijven ongemoeid',()=>{const q={...people,a:{...people.a,playPrefs25:{max:1,rest:false}}};const r=p.autoConfirms({x:day('2027-01-05'),y:day('2027-01-06'),old:day('2026-12-01'),no:day('2027-01-07',{cancelled:true}),paid:day('2027-01-20',{booker:'b',paid:['a']})},q,'2027-01-01');
 assert.equal(r.filter(v=>v.u==='a').length,1);assert.equal(r.filter(v=>v.u==='b').length,2);assert.ok(r.every(v=>['x','y'].includes(v.id)))});
test('Nieuwe starttijd wordt opnieuw meegeteld',()=>{const m=day('2027-01-05',{proposal25:{1:{time:'14:00',duration:90}},confirmed25:{a:{1:'18:00–20:00/90'}}});assert.equal(p.autoConfirms({x:m},people,'2027-01-01').length,4)});

/* ---------- 46: wat is er nieuw, en na een week opnieuw aanmelden ---------- */
const fs46=require('node:fs'),path46=require('node:path'),{env:env46}=require('./fixture.cjs'),{map:map46}=require('./hulp.cjs');
const maak46=async t=>(await env46(t,'',{initial:`globalThis.kast={};Object.assign(localStorage,{getItem:k=>kast[k]??null,setItem:(k,v)=>{kast[k]=String(v)},removeItem:k=>{delete kast[k]}});`})).evaluate;

test('de nieuwtjes staan van nieuw naar oud, met een bestaand icoon en zonder techniek',async t=>{
 const e=await maak46(t),l=JSON.parse(e('JSON.stringify(NIEUWS46)')),versie=Number(fs46.readFileSync(path46.join(map46,'index.html'),'utf8').match(/data-versie="(\d+)"/)[1]);
 assert.ok(l[0].v<=versie);
 for(let i=1;i<l.length;i++)assert.ok(l[i].v<l[i-1].v&&Date.parse(l[i].op)<Date.parse(l[i-1].op));
 for(const x of l)for(const [icoon,kop,tekst] of x.punten){assert.ok(e(`!!P28['${icoon}']`),icoon);assert.ok(kop.length<=34&&tekst.length<=110,kop);assert.doesNotMatch(kop+tekst,/firebase|database|robot|server|cache|beheer/i)}
});
test('wie iets miste krijgt alles sinds die versie, wie nieuw is niets',async t=>{
 const e=await maak46(t);const n=()=>e('gemist46().map(x=>x.v).join()');
 e(`authUser={uid,metadata:{creationTime:'Mon, 01 Dec 2025 10:00:00 GMT'}}`);assert.equal(n(),'47,46,45');
 e(`kast[nieuwSleutel46()]='41'`);assert.equal(n(),'47,46,45,44,43');
 e(`delete kast[nieuwSleutel46()];authUser.metadata.creationTime='Fri, 01 Jan 2027 10:00:00 GMT'`);assert.equal(n(),'');
});
test('pas na zeven volle dagen opnieuw aanmelden',async t=>{
 const e=await maak46(t),na=d=>e(`(kast['pm-open46']=String(Date.now()-(${d})*86400000),teLang46())`);
 assert.equal(e('teLang46()'),false);assert.equal(na(6.99),false);assert.equal(na(7.01),true);assert.equal(na(-30),false);
});
