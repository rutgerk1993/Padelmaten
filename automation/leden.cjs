"use strict";
/* Vaste speeldagen en het opruimen van een account dat iemand zelf heeft verwijderd */
const {createHash}=require("node:crypto"),plan25=require("./planning25.cjs");
const hash=x=>createHash("sha256").update(String(x)).digest("hex");
const stamp=t=>typeof t==="number"?t:t?.toMillis?.()??(t?.seconds||0)*1000;
const plus=(s,n)=>{const d=new Date(s+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const weekdag=s=>new Date(s+"T12:00:00Z").getUTCDay();
/* zoveel dagen vooruit zet een vaste dag je op Ik kan */
const VOORUIT=13;
const OUD="Oud-speler";

const vast=p=>Array.isArray(p?.preferredDays)?p.preferredDays:[];
/* wie moet waar nog ingepland worden. Een eigen keuze, ook "kan niet", wint altijd. */
function teplannen(all,people,today){
 const uit=[];
 for(let i=1;i<=VOORUIT;i++){
  const d=plus(today,i),w=weekdag(d),m=all["day-"+d],anders=Object.entries(all).some(([id,x])=>id!=="day-"+d&&x.date===d&&!x.cancelled);
  if(anders||m?.cancelled||m?.booker)continue;
  /* elke week iemand anders vooraan, zodat niet altijd dezelfde vier de plekken hebben */
  for(const u of Object.keys(people).filter(u=>mag(people[u],m,u,d,w)).sort((a,b)=>hash(d+a)<hash(d+b)?-1:1))uit.push({u,d})
 }
 return uit
}
function mag(p,m,u,d,w=weekdag(d)){return p?.active===true&&vast(p).includes(w)&&p.availability?.[d]===undefined&&!m?.signups?.[u]&&!m?.maybeSignups?.[u]}
const leeg=(date,u)=>({date,time:"",duration:90,capacity:4,club:"Locatie flexibel",createdBy:u,booker:"",bookerLabel:"",price:0,deadline:"",link:"",note:"",paid:[],signups:{},maybeSignups:{},legacy:[],legacyWait:[],legacyPaid:[],cancelled:false});
async function vasteDagen(db,root,all,people,today,FieldValue){
 let n=0;
 for(const {u,d} of teplannen(all,people,today)){
  const pr=root.collection("players").doc(u),mr=root.collection("matches").doc("day-"+d);
  await db.runTransaction(async tx=>{
   const p=(await tx.get(pr)).data(),s=await tx.get(mr),m=s.exists?s.data():null;
   if(m?.cancelled||m?.booker||!mag(p,m,u,d))return;
   if(m)tx.update(mr,{signups:{...(m.signups||{}),[u]:FieldValue.serverTimestamp()}});
   else tx.set(mr,{...leeg(d,u),signups:{[u]:FieldValue.serverTimestamp()}});
   tx.update(pr,{availability:{...(p.availability||{}),[d]:"yes"}});n++
  })
 }
 return n
}

/* ---------- account verwijderen ---------- */
function banen(m){return [[1,m],...(m.second?.booker?[[2,m.second]]:[])]}
/* waarom het nog niet kan: een baan die nog komt, of een bedrag dat nog openstaat */
function houdtTegen(u,all,people,today,offsets){
 for(const [id,m] of Object.entries(all)){
  if(m.cancelled||!m.booker)continue;
  const r=plan25.rosters(m,people,today);
  for(const [n,b] of banen(m)){
   const spelers=n===1?r.first:r.second,seats=m.second?.booker?4:(m.capacity||4);
   if(m.date>=today){if(b.booker===u||(b.paid||[]).includes(u))return "baan";continue}
   if(!(b.price>0)||b.booker===u||(b.paid||[]).includes(u))continue;
   const deel=plan25.cents({...b,players:spelers,seats},u),o=offsets[id+"_"+n+"_"+u];
   if(deel-(o?.state==="ok"?o.credit:0)>0)return "betaling"
  }
 }
 return ""
}
async function verwijder(db,root,u,all,FieldValue,today){
 for(const [id,m] of Object.entries(all)){
  if(!raakt(m,u))continue;
  await db.runTransaction(async tx=>{
   const ref=root.collection("matches").doc(id),nu=(await tx.get(ref)).data(),wijzig=nu&&zonder(nu,u,today);if(wijzig)tx.update(ref,wijzig)
  })
 }
 const c=n=>root.collection(n),weg=async(...qs)=>{for(const q of qs)for(const d of (await q.get()).docs)await d.ref.delete()};
 await weg(c("push").doc(u).collection("devices"),c("notificationFeed").doc(u).collection("items"),
  ...["activity","courtReports","slots20","arranging","replies13","rounds131","paymentSignals"].map(k=>c(k).where("actor","==",u)),
  c("activity").where("target","==",u),c("paymentSignals").where("booker","==",u));
 /* de indeling van gespeelde avonden blijft voor de anderen staan */
 for(const d of (await c("teams13").where("players","array-contains",u).get()).docs)if(!(all[d.data().match]?.date<today))await d.ref.delete();
 for(const k of ["payer","booker"])for(const d of (await c("offsets16").where(k,"==",u).get()).docs)if(d.data().state!=="ok")await d.ref.delete();
 await c("prefs20").doc(u).collection("settings").doc("main").delete();
 for(const k of ["today20","style20","cards13","notificationRequests","radarRequests23","aanvragen","online48","seintjes48"])await c(k).doc(u).delete();
 const claims=(await c("nameClaims").where("uid","==",u).get()).docs;
 await db.runTransaction(async tx=>{
  tx.set(c("removedPlayers").doc(u),{deletedAt:FieldValue.serverTimestamp()});tx.delete(c("players").doc(u));tx.delete(c("publicPlayers").doc(u));
  for(const x of claims)tx.delete(x.ref);tx.delete(c("verwijderen").doc(u))
 })
}
const raakt=(m,u)=>m.booker===u||m.second?.booker===u||m.createdBy===u||["signups","maybeSignups","attendance","confirmed25","guests25"].some(k=>m[k]&&u in m[k]);
/* een gespeelde, geboekte avond houdt zijn plek, zonder naam. Anders klopt hij voor de andere drie niet meer. */
function zonder(m,u,today){
 const uit={};
 if(m.booker&&m.date<today){
  const af=(b,extra={})=>({...b,bookerLabel:OUD,tikkie:"",link:"",note:"",paid:[...new Set([...(b.paid||[]),...Object.keys(m.signups||{}).filter(x=>x!==u)])],...extra});
  if(m.booker===u){const b=af(m);for(const k of ["bookerLabel","tikkie","link","note","paid"])uit[k]=b[k]}
  if(m.second?.booker===u)uit.second=af(m.second);
  if(m.guests25?.[u])uit.guests25={...m.guests25,[u]:{...m.guests25[u],name:"Gast"}};
 }else{
  for(const k of ["signups","maybeSignups","attendance","confirmed25","guests25"])if(m[k]&&u in m[k]){uit[k]={...m[k]};delete uit[k][u]}
  if(m.createdBy===u)uit.createdBy="removed-player"
 }
 return Object.keys(uit).length?uit:null
}
module.exports={teplannen,vasteDagen,houdtTegen,verwijder,zonder,vast,weekdag,VOORUIT};
