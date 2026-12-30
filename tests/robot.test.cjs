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
  where:(k,o,v)=>col(p,[...q,a=>a.filter(([,d])=>{const x=get(d[k]),w=get(v);return x!==undefined&&(o==='>='?x>=w:o==='>'?x>w:o==='<'?x<w:o==='array-contains'?Array.isArray(d[k])&&d[k].includes(v):x===w)})]),orderBy:k=>col(p,[...q,a=>a.sort((x,y)=>get(x[1][k])-get(y[1][k]))]),limit:n=>col(p,[...q,a=>a.slice(0,n)]),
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

test('vaste dagen: twee weken vooruit ingepland, een eigen keuze wint altijd',async()=>{
 const wd=d=>new Date(d+'T12:00:00Z').getUTCDay(),d=groepsdata(),w=wd(dag(3)),k=n=>basis+'matches/day-'+dag(n);
 d[basis+'players/u1'].preferredDays=[w];d[basis+'players/u2'].preferredDays=[w];d[basis+'players/u2'].availability={[dag(3)]:'no'};d[basis+'players/u3']={...d[basis+'players/u3'],preferredDays:[w],active:false};
 d[k(10)]=avond(dag(10),['u4','u5'],{confirmed25:{}});
 const n=await ronde(12,d);assert.deepEqual(Object.keys(n.D[k(3)].signups),['u1']);assert.deepEqual(Object.keys(n.D[k(10)].signups).sort(),['u1','u2','u4','u5']);assert.equal(n.D[basis+'players/u1'].availability[dag(3)],'yes');assert.ok(n.D[k(3)].confirmed25.u1,'telt meteen mee');
 assert.ok(!n.D[k(17)],'niet verder dan twee weken');
 /* afgemeld blijft afgemeld */
 delete n.D[k(3)].signups.u1;n.D[basis+'players/u1'].availability[dag(3)]='no';await ronde(13,n);assert.deepEqual(Object.keys(n.D[k(3)].signups),[]);
});
test('vaste dagen: niet op een geboekte of verwijderde avond',async()=>{
 const d=groepsdata(),w=new Date(dag(3)+'T12:00:00Z').getUTCDay();d[basis+'players/u5'].preferredDays=[w];d[basis+'matches/day-'+dag(3)]=avond(dag(3),['u1','u2','u3','u4'],{booker:'u1',price:36,confirmed25:{}});d[basis+'matches/day-'+dag(10)]=avond(dag(10),['u1'],{cancelled:true,confirmed25:{}});
 const n=await ronde(12,d);assert.ok(!n.D[basis+'matches/day-'+dag(3)].signups.u5);assert.ok(!n.D[basis+'matches/day-'+dag(10)].signups.u5);
});
test('nieuwe speler: de beheerder krijgt één keer bericht, ook als het nacht was',async()=>{
 verstuurd.length=0;const d=vol();d[basis+'aanvragen/x']={naam:'Fem',at:1,stand:'wacht'};d[basis+'aanvragen/y']={naam:'Nee',at:1,stand:'nee'};
 const n=await ronde(5,d);assert.equal(verstuurd.length,0,'niet midden in de nacht');await ronde(9,n);await ronde(10,n);const m=verstuurd.filter(m=>/Nieuwe speler/.test(m.data.title));assert.equal(m.length,1);assert.match(m[0].data.body,/Fem/);assert.match(m[0].data.url,/open=leden45/);
});
test('draait de robot bij Google, dan doet GitHub niets; valt Google stil, dan neemt hij het over',async()=>{
 const d=vol(),s=basis+'automationStatus/worker';d[s]={plek:'google',lastRun:new Date(dag(0)+'T11:30:00+01:00').getTime()};const n=nep(d);await ronde(12,n);assert.equal(n.D[s].plek,'google');assert.ok(!Object.keys(n.D[basis+'matches/day-'+dag(3)].confirmed25).length);
 n.D[s].lastRun=new Date(dag(0)+'T08:00:00+01:00').getTime();await ronde(12,n);assert.equal(n.D[s].plek,'github');
});
test('account verwijderen: alles weg, gespeelde avonden blijven kloppen voor de rest',async()=>{
 const d=vol();for(const k in d)if(d[k].booker==='u1')d[k].paid=['u2'];const oud=basis+'matches/day-'+dag(-3),straks=basis+'matches/day-'+dag(3);
 d[oud]=avond(dag(-3),['u1','u2','u3','u4'],{booker:'u2',bookerLabel:'Bo',price:36,paid:['u1'],confirmed25:{},guests25:{},bookedRoster25:['u1','u2','u3','u4'].map((key,i)=>({key,at:1700000000000+i}))});
 Object.assign(d,{[basis+'verwijderen/u2']:{at:1},[basis+'cards13/u2']:{image:''},[basis+'push/u2/devices/a']:{token:'tok2'},[basis+'notificationFeed/u2/items/a']:{title:'x'},[basis+'rounds131/r']:{actor:'u2',match:'x'},[basis+'teams13/a']:{match:'day-'+dag(-3),players:['u1','u2','u3','u4']},[basis+'teams13/b']:{match:'day-'+dag(3),players:['u1','u2','u3','u4']},[basis+'publicPlayers/u2']:{name:'Bo',active:true}});
 const n=await ronde(12,d),over=Object.entries(n.D).filter(([k,v])=>!/notification(Outbox24|State|Feed\/u1)|reservekopie/.test(k)&&(k.includes('/u2')||JSON.stringify(v).includes('"Bo"'))).map(x=>x[0]);
 assert.deepEqual(over,[basis+'removedPlayers/u2']);assert.ok(!n.D[straks].signups.u2);assert.ok(n.D[oud].signups.u2!==undefined,'plek blijft');assert.equal(n.D[oud].bookerLabel,'Oud-speler');assert.deepEqual([...n.D[oud].paid].sort(),['u1','u3','u4']);assert.ok(n.D[basis+'teams13/a']);assert.ok(!n.D[basis+'teams13/b']);assert.ok(!n.D[basis+'verwijderen/u2']);
});
test('account verwijderen wacht op een open betaling of een baan die nog komt, en nooit voor de beheerder',async()=>{
 const maak=(n,m)=>{const d=groepsdata();d[basis+'matches/day-'+dag(n)]=avond(dag(n),['u1','u2','u3','u4'],{price:36,confirmed25:{},guests25:{},bookedRoster25:['u1','u2','u3','u4'].map((key,i)=>({key,at:1700000000000+i})),...m});return d};
 const a=maak(-3,{booker:'u1'});a[basis+'verwijderen/u2']={at:1};let n=await ronde(12,a);assert.ok(n.D[basis+'players/u2']);n.D[basis+'matches/day-'+dag(-3)].paid=['u2'];await ronde(13,n);assert.ok(!n.D[basis+'players/u2']);
 const b=maak(3,{booker:'u2'});b[basis+'verwijderen/u2']={at:1};n=await ronde(12,b);assert.ok(n.D[basis+'players/u2']);
 const c=groepsdata();c[basis+'verwijderen/u1']={at:1};n=await ronde(12,c);assert.ok(n.D[basis+'players/u1']);
});
test('vervanger: op de dag zelf hoort iedereen het meteen',async()=>{
 verstuurd.length=0;const d=groepsdata(),k=basis+'matches/day-'+dag(1);d[basis+'push/u5/devices/a']={token:'t5'};d[k]=avond(dag(1),['u1','u2','u3','u4'],{booker:'u1',price:36,confirmed25:{},guests25:{},maybeSignups:{},bookedRoster25:['u1','u2','u3','u4'].map((key,i)=>({key,at:1700000000000+i}))});
 const n=await ronde(12,d);delete n.D[k].signups.u2;await ronde(12,n);assert.ok(verstuurd.some(m=>/Vervanger gezocht/.test(m.data.title)&&m.token==='t5'));
});
