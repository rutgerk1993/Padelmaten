'use strict';
/* De robot en de reservekopie met een database in het geheugen */
const {test}=require('node:test'),assert=require('node:assert/strict'),Module=require('node:module');
const {dag,avond,basis,groep,groepsdata}=require('./hulp.cjs');
class Tijd{constructor(s,n){this.seconds=s;this.nanoseconds=n}toMillis(){return this.seconds*1000+this.nanoseconds/1e6}static van(ms){return new Tijd(Math.floor(ms/1000),(ms%1000)*1e6)}}
const NU={nu:1};
function nep(docs){
 const D={...docs};let gelezen=0;const get=v=>v instanceof Date?+v:v?.toMillis?v.toMillis():v;
 const vast=(v,o)=>v===NU?Tijd.van(Date.now()):v===null||typeof v!=='object'||v instanceof Tijd||Buffer.isBuffer(v)||v instanceof Uint8Array?v:Array.isArray(v)?v.map(x=>vast(x)):v.unie?[...new Set([...(o||[]),...v.unie])]:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,vast(x,o?.[k])]));
 const doc=p=>({id:p.split('/').at(-1),path:p,collection:c=>col(p+'/'+c),get:async()=>{gelezen++;return {id:p.split('/').at(-1),ref:doc(p),exists:!!D[p],data:()=>D[p]&&{...D[p]}}},set:async(d,o)=>{D[p]=o?.merge?{...D[p],...vast(d,D[p])}:vast(d)},update:async d=>{if(!D[p])throw Error('weg');D[p]={...D[p],...vast(d,D[p])}},create:async d=>{if(D[p])throw Object.assign(Error('al'),{code:6});D[p]=vast(d)},delete:async()=>{delete D[p]},
  listCollections:async()=>[...new Set(Object.keys(D).filter(k=>k.startsWith(p+'/')).map(k=>k.slice(p.length+1).split('/')[0]))].map(c=>col(p+'/'+c))});
 const col=(p,q=[])=>({id:p.split('/').at(-1),doc:id=>doc(p+'/'+(id||Math.random().toString(36).slice(2))),listDocuments:async()=>[...new Set(Object.keys(D).filter(k=>k.startsWith(p+'/')).map(k=>k.slice(p.length+1).split('/')[0]))].map(i=>doc(p+'/'+i)),
  where:(k,o,v)=>col(p,[...q,a=>a.filter(([,d])=>{const x=get(d[k]),w=get(v);return x!==undefined&&(o==='>='?x>=w:o==='>'?x>w:o==='<'?x<w:x===w)})]),orderBy:k=>col(p,[...q,a=>a.sort((x,y)=>get(x[1][k])-get(y[1][k]))]),limit:n=>col(p,[...q,a=>a.slice(0,n)]),
  get:async()=>{let a=Object.entries(D).filter(([k])=>k.startsWith(p+'/')&&!k.slice(p.length+1).includes('/'));for(const f of q)a=f(a);gelezen+=a.length;return {size:a.length,docs:a.map(([k,d])=>({id:k.split('/').at(-1),ref:doc(k),exists:true,data:()=>({...d})}))}}});
 return {D,lezen:()=>gelezen,db:{collection:col,runTransaction:async f=>{const w=[];const r=await f({get:r=>r.get(),set:(r,d,o)=>w.push(()=>r.set(d,o)),create:(r,d)=>w.push(()=>r.create(d)),update:(r,d)=>w.push(()=>r.update(d)),delete:r=>w.push(()=>r.delete())});for(const x of w)await x();return r}}}
}
const verstuurd=[];let huidig;
const load=Module._load;Module._load=function(n,...a){
 if(n==='firebase-admin/app')return {initializeApp(){},cert:x=>x};
 if(n==='firebase-admin/firestore')return {getFirestore:()=>huidig.db,FieldValue:{serverTimestamp:()=>NU,arrayUnion:(...x)=>({unie:x})},Timestamp:Tijd};
 if(n==='firebase-admin/messaging')return {getMessaging:()=>({send:async m=>{verstuurd.push(m)}})};
 return load.call(this,n,...a)};
const robot=require('../automation/notify.cjs'),kopie=require('../automation/reservekopie.cjs');
process.env.FIREBASE_SERVICE_ACCOUNT='{"project_id":"padelmaten"}';process.env.PADEL_GROUP=groep;process.env.PADEL_DIRECT_RADAR='yes';
const ronde=async(uur,docs)=>{const echt=Date.now,basisTijd=new Date(dag(0)+'T'+String(uur).padStart(2,'0')+':20:00+01:00').getTime(),D=Date;global.Date=class extends D{constructor(...a){a.length?super(...a):super(basisTijd)}static now(){return basisTijd}};try{huidig=docs.D?docs:nep(docs);await robot.main();return huidig}finally{global.Date=D;D.now=echt}};
const vol=()=>{const d=groepsdata();d['padelV6/'+groep+'/push/u1/devices/a']={token:'tok1'};d[basis+'matches/day-'+dag(3)]=avond(dag(3),['u1','u2','u3','u4'],{confirmed25:{},guests25:{}});for(let i=1;i<=40;i++)d[basis+'matches/day-'+dag(-20-i)]=avond(dag(-20-i),['u1','u2'],{booker:'u1',price:36});
 d[basis+'prefs20/u2/settings/main']={mine:true};d[basis+'games16/x']={match:'x',players:['u1','u2','u3','u4'],start:5,log:'AAB',done:true,leeg:null,op:Tijd.van(1700000000123)};d[basis+'cards13/u1']={image:'data:image/jpeg;base64,'+require('node:crypto').randomBytes(45000).toString('base64')};return d};

test('robot: meldt compleet, telt iedereen mee en leest geen oude avonden',async()=>{
 verstuurd.length=0;const n=await ronde(12,vol());
 assert.ok(verstuurd.some(m=>/compleet/.test(m.data.title)));assert.equal(Object.keys(n.D[basis+'matches/day-'+dag(3)].confirmed25).length,4);
 assert.ok(n.D[basis+'automationStatus/worker'].lastRun);assert.ok(n.lezen()<200,'te veel gelezen: '+n.lezen());
 const nog=verstuurd.length;await ronde(12,n);assert.equal(verstuurd.length,nog,'dubbele melding');
});
test('robot: elke nacht één reservekopie, en de datum staat bij de status',async()=>{
 const n=await ronde(4,vol());assert.ok(n.D[basis+'reservekopie/'+dag(0)]);assert.equal(n.D[basis+'automationStatus/worker'].nacht,dag(0));
 const at=n.D[basis+'reservekopie/'+dag(0)].at;await ronde(5,n);assert.equal(n.D[basis+'reservekopie/'+dag(0)].at,at);
 const v=await ronde(1,vol());assert.ok(!v.D[basis+'reservekopie/'+dag(0)]);
});
test('robot: beheerder krijgt één bericht per dag over fouten',async()=>{
 verstuurd.length=0;const d=vol();d[basis+'fouten/a']={tekst:'x',at:Tijd.van(Date.now()-86400000*2)};d[basis+'fouten/b']={tekst:'y',at:Tijd.van(Date.now()-86400000*3)};
 const n=await ronde(12,d);assert.equal(verstuurd.filter(m=>/iets mis/.test(m.data.title)).length,1);await ronde(13,n);assert.equal(verstuurd.filter(m=>/iets mis/.test(m.data.title)).length,1);
});
test('reservekopie: proef terugzetten is precies gelijk en laat niets achter',async()=>{
 const n=nep(vol()),root=n.db.collection('padelV6').doc(groep),r=await kopie.maken(root,dag(0));assert.ok(r.aantal>45);
 const voor=JSON.stringify(Object.keys(n.D).sort());const p=await kopie.proef(n.db,root,'',Tijd);assert.equal(p.aantal,r.aantal);assert.equal(JSON.stringify(Object.keys(n.D).sort()),voor);
});
test('reservekopie: echt terugzetten haalt een gewiste avond terug, met de goede tijden',async()=>{
 const d=vol(),n=nep(d),root=n.db.collection('padelV6').doc(groep),k=basis+'matches/day-'+dag(3);await kopie.maken(root,dag(-1));
 const was=JSON.stringify(n.D[k]);delete n.D[k];n.D[basis+'players/u1'].name='Kapot';await kopie.terugzetten(root,dag(-1),Tijd,dag(0));
 assert.deepEqual(n.D[k],JSON.parse(was));assert.equal(n.D[basis+'players/u1'].name,'Alex');assert.equal(n.D[basis+'games16/x'].op.toMillis(),1700000000123);assert.ok(n.D[basis+'games16/x'].op instanceof Tijd);
});
test('reservekopie: hooguit veertien, en een beschadigde wordt geweigerd',async()=>{
 const n=nep(vol()),root=n.db.collection('padelV6').doc(groep);for(let i=20;i>0;i--)await kopie.maken(root,dag(-i));
 assert.equal(Object.keys(n.D).filter(k=>/reservekopie\/[^/]+$/.test(k)).length,14);n.D[basis+'reservekopie/'+dag(-1)].merk='fout';await assert.rejects(kopie.open(root,dag(-1)),/beschadigd/);
 assert.ok(!JSON.stringify(await kopie.lees(root)).includes('tok1'));
});

test('robot: zet zichzelf klaar, maar nooit zonder pauze en nooit dubbel',async()=>{
 const {ronde}=require('../automation/ronde.cjs'),nu=Date.parse('2027-01-06T12:00:00Z');
 const github=(gemaakt,runs)=>{const gestart=[],f=async(u,o={})=>{if(o.method==='POST'){gestart.push(u);return {ok:true,status:204}}return {ok:true,status:200,json:async()=>/\/runs\/7$/.test(u)?{created_at:gemaakt}:{workflow_runs:runs}}};return {f,gestart}};
 const env={GITHUB_REPOSITORY:'a/b',GITHUB_RUN_ID:'7',GH_TOKEN:'x'},doe=async(soort,g)=>[await ronde(soort,env,g.f,nu),g.gestart.length];
 const zelf={id:7,status:'in_progress'};
 assert.deepEqual(await doe('volgende',github('2027-01-06T11:29:00Z',[zelf])),['klaargezet',1]);
 assert.deepEqual(await doe('volgende',github('2027-01-06T11:59:30Z',[zelf])),['geen pauze',0]);
 assert.deepEqual(await doe('volgende',github('2027-01-06T11:29:00Z',[zelf,{id:8,status:'waiting'}])),['staat al klaar',0]);
 assert.deepEqual(await doe('start',github('',[{id:8,status:'waiting'}])),['staat al klaar',0]);
 assert.deepEqual(await doe('start',github('',[{id:8,status:'completed'}])),['klaargezet',1]);
});

test('robot: de poort van het scorebord is precies de speeltijd, anders weigert de database elk punt',async()=>{
 const d=vol(),id='day-'+dag(1),m=avond(dag(1),['u1','u2','u3','u4'],{booker:'u1',price:36});m.bookedRoster25=Object.entries(m.signups).map(([key,at])=>({key,at}));d[basis+'matches/'+id]=m;
 const n=await ronde(12,d),p=n.D[basis+'courtAccess16/'+id+'_1'];assert.equal(p.end-p.start,m.duration*60000);
});
