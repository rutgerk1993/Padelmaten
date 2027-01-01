"use strict";
/* Reservekopie van de groep, elke nacht één. Staat in de database zelf, alleen leesbaar voor de robot.
   Gebruik: node reservekopie.cjs maken | proef [datum] | terugzetten [datum] */
const {gzipSync,gunzipSync}=require("node:zlib"),{createHash}=require("node:crypto");
const MAP="reservekopie",BEWAAR=14,DEEL=700000;
/* tijdelijke dingen en wat de robot zelf weer maakt */
const NIET=new Set([MAP,"notificationOutbox24","notificationState","notificationFeed","notificationRequests","push","courtChecks","courtAccess16","radarResults23","radarRequests23","automationStatus","publicPlayers","publicMatches","courtReports","slots20","fouten","tellers","online48","seintjes48","codes48"]);
/* deze verzameling heeft per speler een eigen laag eronder */
const DIEP={prefs20:"settings"};

function pak(v){
 if(v===null||typeof v!=="object")return v===undefined?null:v;
 if(typeof v.toMillis==="function")return {$t:[v.seconds,v.nanoseconds]};
 if(Array.isArray(v))return v.map(pak);
 return {$o:Object.keys(v).sort().map(k=>[k,pak(v[k])])}
}
function uit(v,Tijd){
 if(v===null||typeof v!=="object")return v;
 if(Array.isArray(v))return v.map(x=>uit(x,Tijd));
 if(v.$t)return new Tijd(v.$t[0],v.$t[1]);
 return Object.fromEntries(v.$o.map(([k,x])=>[k,uit(x,Tijd)]))
}
async function lees(root){
 const alles=[],zelf=await root.get();if(!zelf.exists)throw Error("Groep niet gevonden");alles.push(["",pak(zelf.data())]);
 for(const c of await root.listCollections()){
  if(NIET.has(c.id))continue;
  if(DIEP[c.id]){for(const d of await c.listDocuments())for(const x of (await d.collection(DIEP[c.id]).get()).docs)alles.push([[c.id,d.id,DIEP[c.id],x.id].join("/"),pak(x.data())]);continue}
  for(const d of (await c.get()).docs)alles.push([c.id+"/"+d.id,pak(d.data())])
 }
 return alles.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)
}
const merk=x=>createHash("sha256").update(x).digest("hex");
async function maken(root,datum,nu=Date.now()){
 const alles=await lees(root),tekst=JSON.stringify(alles),z=gzipSync(tekst),ref=root.collection(MAP).doc(datum),delen=Math.ceil(z.length/DEEL);
 for(let i=0;i<delen;i++)await ref.collection("delen").doc(String(i)).set({d:z.subarray(i*DEEL,(i+1)*DEEL)});
 await ref.set({at:nu,delen,aantal:alles.length,merk:merk(tekst)});
 const oud=(await root.collection(MAP).get()).docs.map(d=>d.id).sort().slice(0,-BEWAAR);
 for(const id of oud){const o=root.collection(MAP).doc(id);for(const d of (await o.collection("delen").get()).docs)await d.ref.delete();await o.delete()}
 return {datum,aantal:alles.length,kb:Math.ceil(z.length/1024)}
}
async function open(root,datum){
 if(!datum)datum=(await root.collection(MAP).get()).docs.map(d=>d.id).sort().at(-1);
 if(!/^\d{4}-\d\d-\d\d$/.test(datum||""))throw Error("Er is nog geen reservekopie");
 const ref=root.collection(MAP).doc(datum),kop=(await ref.get()).data();if(!kop)throw Error("Geen reservekopie van "+datum);
 const delen=[];for(let i=0;i<kop.delen;i++){const d=(await ref.collection("delen").doc(String(i)).get()).data();if(!d)throw Error("Reservekopie is niet compleet");delen.push(Buffer.from(d.d))}
 const tekst=gunzipSync(Buffer.concat(delen)).toString("utf8");if(merk(tekst)!==kop.merk)throw Error("Reservekopie is beschadigd");
 return {datum,alles:JSON.parse(tekst)}
}
async function schrijf(root,alles,Tijd){for(const [pad,d] of alles){let ref=root;const p=pad?pad.split("/"):[];for(let i=0;i<p.length;i+=2)ref=ref.collection(p[i]).doc(p[i+1]);await ref.set(uit(d,Tijd))}}
/* zet de kopie op een lege plek terug, vergelijkt alles en ruimt weer op. De echte groep blijft onaangeraakt. */
async function proef(db,root,datum,Tijd){
 const k=await open(root,datum),plek=db.collection("padelProef").doc(k.datum);
 try{await schrijf(plek,k.alles,Tijd);const terug=await lees(plek);if(JSON.stringify(terug)!==JSON.stringify(k.alles))throw Error("De teruggezette gegevens zijn niet gelijk")}
 finally{for(const [pad] of k.alles.slice().reverse()){let ref=plek;const p=pad?pad.split("/"):[];for(let i=0;i<p.length;i+=2)ref=ref.collection(p[i]).doc(p[i+1]);await ref.delete()}}
 return {datum:k.datum,aantal:k.alles.length}
}
async function terugzetten(root,datum,Tijd,vandaag){
 const k=await open(root,datum);
 /* eerst de stand van nu bewaren, zodat dit ook weer terug te draaien is */
 const nu=await maken(root,vandaag);if(nu.datum===k.datum)console.log("De kopie van vandaag is ververst met de stand van vlak voor het terugzetten.");
 await schrijf(root,k.alles,Tijd);return {datum:k.datum,aantal:k.alles.length}
}
module.exports={maken,proef,terugzetten,open,lees,pak,uit,MAP,BEWAAR};
if(require.main===module)(async()=>{
 const [actie,datum]=process.argv.slice(2),env=process.env;
 if(!env.FIREBASE_SERVICE_ACCOUNT||!/^[a-f0-9]{32,64}$/.test(env.PADEL_GROUP||""))throw Error("De GitHub-geheimen ontbreken");
 const {initializeApp,cert}=require("firebase-admin/app"),{getFirestore,Timestamp}=require("firebase-admin/firestore");
 initializeApp({credential:cert(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT))});const db=getFirestore(),root=db.collection("padelV6").doc(env.PADEL_GROUP),vandaag=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Amsterdam"});
 if(actie==="maken"){const r=await maken(root,vandaag);console.log("Gelukt: reservekopie van "+r.datum+", "+r.aantal+" onderdelen, "+r.kb+" KB.")}
 else if(actie==="proef"){const r=await proef(db,root,datum,Timestamp);console.log("Gelukt: de kopie van "+r.datum+" is op een proefplek teruggezet, "+r.aantal+" onderdelen zijn precies gelijk. De proefplek is weer leeg.")}
 else if(actie==="terugzetten"){if(env.BEVESTIG!=="TERUGZETTEN")throw Error("Typ TERUGZETTEN in het vak bevestiging");const r=await terugzetten(root,datum,Timestamp,vandaag);console.log("Gelukt: de groep staat weer op "+r.datum+", "+r.aantal+" onderdelen.")}
 else throw Error("Kies maken, proef of terugzetten")
})().catch(e=>{console.error("Niet gelukt: "+(/^[A-Z][^{}\/]{0,120}$/.test(e.message)?e.message:"controleer de rechten en probeer opnieuw"));process.exitCode=1});
