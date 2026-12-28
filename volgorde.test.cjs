'use strict';
/* Wie het eerst "Ik kan" zegt, houdt zijn plek */
const {test}=require('node:test'),assert=require('node:assert/strict'),{env}=require('./fixture.cjs'),plan=require('../automation/planning25.cjs');
const DI='2027-01-05',VR='2027-01-08',id='day-'+DI;
const maak=async t=>(await env(t,'',{offline:true,initial:`for(const k in matches)delete matches[k];for(const k in people)delete people[k];
 for(const [u,n] of [['a','Een'],['b','Twee'],['c','Drie'],['d','Willem'],['e','Schelte'],['f','Zes']])people[u]={name:n,active:true,availability:{}};
 globalThis.zet=(d,l,ja=true)=>{const k='day-'+d,m=blankMatch(d,'','a');m.signups=Object.fromEntries(l);m.confirmed25={};matches[k]=m;if(ja)for(const [u] of l)m.confirmed25[u]={1:specKey25(m,1),2:specKey25(m,2)};return 1};
 globalThis.wie=u=>{uid=u;authUser={uid:u,isAnonymous:false};return 1};
 globalThis.veld=()=>{const r=roster({...matches['${id}'],id:'${id}'});return [r.firstPlayers.map(p=>p.key).join(''),r.confirmedWait.map(p=>p.key).join('')]};wie('a');`})).evaluate;
const robot=e=>{const a=JSON.parse(e('JSON.stringify([matches,people])')),r=plan.rosters({...a[0][id],id},a[1],'2027-01-01',a[0]);return [r.first.map(p=>p.key).join(''),r.reserves.map(p=>p.key).join('')]};
const klopt=(e,veld,reserve)=>{assert.deepEqual([...e('veld()')],[veld,reserve]);assert.deepEqual(robot(e),[veld,reserve])};
const vier=`[['a',1],['b',2],['c',3],['d',4]]`;

test('Schelte meldt zich later aan: Willem blijft staan en Schelte is reserve',async t=>{
 const e=await maak(t);e(`zet('${DI}',${vier})`);e(`zet('${VR}',[['d',5]])`);
 await e(`wie('e')&&setAvailable('${DI}','yes',{absolute:true,matchId:'${id}'})`);klopt(e,'abcd','e');
 assert.equal(e(`canBook({...matches['${id}'],id:'${id}'})`),false);
});
test('een boeking op een andere avond verandert de vier niet',async t=>{
 const e=await maak(t);e(`zet('${DI}',[['a',1],['b',2],['c',3],['d',4],['e',9]])`);e(`zet('${VR}',[['d',5],['e',6]])`);klopt(e,'abcd','e');
 e(`Object.assign(matches['day-${VR}'],{booker:'z',time:'19:00',bookedRoster25:[{key:'e',at:6}]}).booker`);klopt(e,'abcd','e');
});
test('bij het boeken worden precies de eerste vier vastgezet',async t=>{
 const e=await maak(t);e(`zet('${DI}',[['a',1],['b',2],['c',3],['d',4],['e',9]])`);e(`zet('${VR}',[['d',5]])`);
 await e(`saveBook('${id}|1',{booker:'x',club:'T.V. Joure',time:'19:00',price:36,ok27:1})`);assert.equal(e(`matches['${id}'].booker`),'a');klopt(e,'abcd','e');
});
test('na afmelden schuift de eerste reserve door, terugkomen is achteraan',async t=>{
 const e=await maak(t);e(`zet('${DI}',[['a',1],['b',2],['c',3],['d',4],['e',8],['f',9]])`);
 await e(`wie('b')&&setAvailable('${DI}','no',{absolute:true,matchId:'${id}',confirmed:true})`);klopt(e,'acde','f');
 await e(`setAvailable('${DI}','yes',{absolute:true,matchId:'${id}'})`);klopt(e,'acde','fb');
});
test('nog niet meegeteld of een nieuwe starttijd kost niemand zijn plek',async t=>{
 const e=await maak(t);e(`zet('${DI}',[['a',1],['b',2],['c',3],['d',4],['e',9]])`);e(`delete matches['${id}'].confirmed25.d`);klopt(e,'abcd','e');
 e(`matches['${id}'].confirmed25={};1`);klopt(e,'abcd','e');
});
test('eigen limiet per week blijft gelden',async t=>{
 const e=await maak(t);e(`zet('${VR}',[['d',1]])`);e(`zet('${DI}',[['a',1],['b',2],['c',3],['d',4],['e',9]],false)`);e(`people.d.playPrefs25={max:1,rest:false};1`);klopt(e,'abce','');
});
