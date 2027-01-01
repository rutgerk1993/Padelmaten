"use strict";
const {createHash}=require("node:crypto");
const hash=x=>createHash("sha256").update(String(x)).digest("hex").slice(0,32);
const stamp=t=>typeof t==="number"?t:t?.toMillis?.()??(t?.seconds||0)*1000;
const dateShift=(s,n)=>{const d=new Date(s+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
function localParts(now){const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Amsterdam",weekday:"short",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now).map(p=>[p.type,p.value]));return {date:p.year+"-"+p.month+"-"+p.day,hour:Number(p.hour),minute:Number(p.minute),weekday:p.weekday}}
const plan25=require("./planning25.cjs"),kopie=require("./reservekopie.cjs"),leden=require("./leden.cjs");
/* zoveel dagen terug kijkt de robot: genoeg voor de laatste betaalherinnering */
const TERUG=9;
const {rosters}=plan25;
function roster(m,people){return rosters(m,people,"0000-00-00").players.map(p=>p.key)}
const shortDate=s=>{const [y,m,d]=s.split("-");return d+"-"+m};
const eligibleUrl=s=>{try{const u=new URL(s);return u.protocol==="https:"&&u.username===""&&u.password===""?u.href:null}catch{return null}};
function bookingWindows(m,today){const open=dateShift(m.date,-14);return [{club:"Padelhal Joure",opensOn:open,open:today>=open}]}
function availabilityTarget(m,r){const secondReady=m.capacity===4&&!m.second?.booker&&plan25.ready(m,r,2);return {phase:m.booker?"second":"first",courts:m.booker?1:(secondReady?2:m.capacity/4)}}
async function checkAvailability(m,today,env,fetcher=fetch,target={phase:"first",courts:m.capacity/4}){
 const result={date:m.date,time:m.time||"",duration:m.duration,capacity:m.capacity,courts:target.courts,phase:target.phase,checkedAt:new Date().toISOString(),windows:bookingWindows(m,today),state:"manual",slots:[]};
 if(!env.PADEL_AVAILABILITY_URL)return result;
 const endpoint=eligibleUrl(env.PADEL_AVAILABILITY_URL);
 if(!endpoint||!env.PADEL_AVAILABILITY_TOKEN)return {...result,state:"error"};
 try{const res=await fetcher(endpoint,{method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),headers:{"Content-Type":"application/json","Authorization":"Bearer "+env.PADEL_AVAILABILITY_TOKEN},body:JSON.stringify({date:m.date,duration:m.duration,courts:target.courts,windowStart:"08:00",windowEnd:"21:30",preferredStart:m.booker?m.time:null,region:["Joure","Lemmer","Sneek","Heerenveen"]})});
 if(!res.ok)throw Error();const p=await res.json();if(p.date!==m.date||p.duration!==m.duration||!Array.isArray(p.slots))throw Error();
 const slots=p.slots.slice(0,300).map(s=>{const url=eligibleUrl(s.url);if(!url||typeof s.club!=="string"||!s.club.trim()||typeof s.start!=="string"||!/^\d{2}:[0-5]\d$/.test(s.start)||s.start<"08:00"||s.start>"21:30"||!/:00$|:30$/.test(s.start)||!Number.isInteger(s.courts)||s.courts<target.courts)throw Error();return {club:s.club.slice(0,100),start:s.start,price:typeof s.price==="number"&&s.price>=0&&s.price<=1000?s.price:null,url}}).sort((a,b)=>(a.price??Infinity)-(b.price??Infinity)||a.start.localeCompare(b.start));return {...result,state:"verified",slots}
 }catch{return {...result,state:"error"}}
}
const pubFields=["date","time","duration","capacity","club","booker","bookerLabel","signups","legacy","legacyWait","cancelled"];
function pubMatch(m,people={},today="0000-00-00",allMatches={}){const d=Object.fromEntries(pubFields.map(k=>[k,m[k]]));d.maybeSignups=m.maybeSignups||{};d.guests25=Object.fromEntries(Object.entries(m.guests25||{}).map(([k,g])=>[k,{name:g.name,at:g.at}]));const roster=rosters(m,people,today,allMatches);d.confirmed25=m.confirmed25||{};d.proposal25=m.proposal25||{};if(m.bookedRoster25)d.bookedRoster25=m.bookedRoster25;d.second=m.second?.booker?{booker:m.second.booker,bookerLabel:m.second.bookerLabel||"",time:m.second.time,club:m.second.club,firstSeeds:m.second.firstSeeds||[],secondSeeds:m.second.secondSeeds||[]}:null;return d}
function norm(x){return x===null||typeof x!=="object"?x:typeof x.toMillis==="function"?x.toMillis():Array.isArray(x)?x.map(norm):Object.fromEntries(Object.keys(x).sort().map(k=>[k,norm(x[k])]))}
/* alleen een andere prijs is geen gewijzigde boeking */
const zonderPrijs35=x=>String(x||"").split("|").slice(0,-1).join("|");
const eq=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b));
function units(m,r){const split=!!m.second?.booker,a={...m,n:1,players:r.first,seats:split?4:m.capacity};return split?[a,{...m.second,n:2,players:r.second,seats:4}]:[a]}
function dueAmounts(m,people,today){if(m.cancelled||m.date>=today)return [];return units(m,rosters(m,people,today)).filter(b=>b.booker&&b.booker!=="removed-booker"&&b.price>0).flatMap(b=>plan25.debtors(b).filter(p=>!p.old&&p.key!==b.booker&&!(b.paid||[]).includes(p.key)).map(p=>({uid:p.key,amount:plan25.cents(b,p.key)/100,n:b.n})))}
const formatMoney=n=>n.toLocaleString("nl-NL",{style:"currency",currency:"EUR"});
// A booking/reminder belongs to a specific booked court, not to the entire
// match document. A reserve, note, payment or unrelated court edit must not
// cancel delivery to still-assigned players. No raw fields are added to outbox.
function bookedEventCourt24(key,item){
 const k=String(key||"").match(/^(book|matchday|matchbefore)\|([12])\|/);
 if(!k||!item)return null;
 const n=Number(k[2]),b=n===1?item:item.second;
 return b?.booker&&b.booker!=="removed-booker"?{n,b,type:k[1]}:null;
}
function scopedBookingEvent24(key){return /^(book|matchday|matchbefore)\|[12]\|/.test(String(key||""))}
function matchVersion24(key,item){
 if(!scopedBookingEvent24(key))return hash(JSON.stringify(norm(item)));
 const court=bookedEventCourt24(key,item);
 if(!court)return null;
 const {n,b,type}=court;
 return hash(JSON.stringify(norm({type,n,date:item.date,duration:item.duration,booker:b.booker,time:b.time,club:b.club,...(type==="book"?{capacity:item.capacity}:{})})));
}
function matchEventCurrent24(q,item,people,today,allMatches={},clock=null){
 if(!item||item.date!==q.matchDate||item.date<today||item.cancelled&&!q.key.startsWith("cancel|"))return false;
 if(q.key.startsWith("confirm25|")||q.key.startsWith("full25|")||q.key.startsWith("extra25|")){
  const n=q.key.startsWith("extra25|")?2:q.key.startsWith("confirm25|")?Number(q.key.split("|")[1]):1;
  const r=rosters({...item,id:q.match},people,today,{...allMatches,[q.match]:item}),p=plan25.confirmationPlan(item,r,n);
  return !!p&&q.key.split("|").includes(hash(p.key))&&(q.key.startsWith("confirm25|")?!p.ready:p.ready);
 }
 if(q.key.startsWith("full|"))return false;
 const court=bookedEventCourt24(q.key,item);
 if(clock!==null&&court&&["matchday","matchbefore"].includes(court.type)){
  if(item.date!==today||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(court.b.time||""))return false;
  const [h,m]=court.b.time.split(":").map(Number),start=h*60+m;
  if(court.type==="matchday"&&(clock<9*60||clock>=start-120))return false;
  if(court.type==="matchbefore"&&(clock<start-120||clock>=start))return false;
 }
 if(q.key.startsWith("cancel|")&&!item.cancelled)return false;
 if(q.key.startsWith("unbook|")&&item.booker)return false;
 const current=q.matchVersionScope==="court-v1"?matchVersion24(q.key,item):hash(JSON.stringify(norm(item)));
 return current!==null&&q.matchVersion===current;
}
function eventRecipientCurrent24(q,item,u,people,today,allMatches={}){
 if(!item)return true;
 if(q.key.startsWith("confirm25|")||q.key.startsWith("full25|")||q.key.startsWith("extra25|")){
  const n=q.key.startsWith("extra25|")?2:q.key.startsWith("confirm25|")?Number(q.key.split("|")[1]):1;
  const p=plan25.confirmationPlan(item,rosters({...item,id:q.match},people,today,{...allMatches,[q.match]:item}),n);
  return !!p&&(q.key.startsWith("confirm25|")?p.pending:p.recipients).includes(u);
 }
 if(q.key.startsWith("full|"))return false;
 if(scopedBookingEvent24(q.key)){
  const court=bookedEventCourt24(q.key,item);
  return !!court&&units(item,rosters({...item,id:q.match},people,today,{...allMatches,[q.match]:item})).some(b=>b.n===court.n&&b.players.some(p=>p.key===u));
 }
 return true;
}

// Keep only hashed registration tokens in the outbox. Success for a desktop
// never suppresses a pending phone; retry only failed active destinations.
async function deliverDevices24(devices,delivered,{send,record,revoke}){
 const unique=[...new Map(devices.map(d=>[d.token,d])).values()];
 let sent=0,failed=0,valid=0,pending=0;
 for(const d of unique){
  const key=hash("device24|"+d.token);
  if(delivered.has(key)){valid++;continue}
  try{await send(d)}catch(e){
   failed++;
   if(["messaging/registration-token-not-registered","messaging/invalid-registration-token"].includes(e.code)){await revoke(d);continue}
   valid++;pending++;continue
  }
  // Firestore write failure is not an FCM failure. Let the run fail rather
  // than claiming delivery persisted when it has not.
  await record(key);delivered.add(key);valid++;sent++;
 }
 return {sent,failed,noDevice:valid===0,complete:valid>0&&pending===0};
}
const names26=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" en "+a[a.length-1];
const fullDay26=d=>{const t=new Date(d+"T12:00:00Z").toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"});return t[0].toUpperCase()+t.slice(1)};
/* "Ik kan" telt meteen mee, ook als iemand de app niet meer opent. */
/* geeft de spelers en avonden terug, zodat ze niet nog een keer gelezen hoeven te worden */
async function autoConfirm26(db,root,FieldValue){
 const today=localParts(new Date()).date,vraag=()=>root.collection("matches").where("date",">=",dateShift(today,-TERUG)).get();
 let [ps,ms]=await Promise.all([root.collection("players").get(),vraag()]);
 const lees=x=>Object.fromEntries(x.docs.map(d=>[d.id,d.data()]));let people=lees(ps),all=lees(ms);
 if(await leden.vasteDagen(db,root,all,people,today,FieldValue)){[ps,ms]=await Promise.all([root.collection("players").get(),vraag()]);people=lees(ps);all=lees(ms)}
 const byMatch=new Map;for(const {id,u} of plan25.autoConfirms(all,people,today))byMatch.set(id,[...(byMatch.get(id)||[]),u]);
 for(const [id,users] of byMatch){const ref=root.collection("matches").doc(id);
  await db.runTransaction(async tx=>{const m=(await tx.get(ref)).data();if(!m||m.cancelled)return;const c={...(m.confirmed25||{})};let n=0;
   for(const u of users)if(m.signups?.[u]&&!(plan25.validConfirm(m,u,1)&&plan25.validConfirm(m,u,2))){c[u]={1:plan25.specKey(m,1),2:plan25.specKey(m,2)};n++}
   if(n)tx.update(ref,{confirmed25:c})})}
 return [ps,byMatch.size?await vraag():ms]
}
/* één keer per nacht, bij de eerste ronde na drie uur */
async function nachtwerk(root,today,hour,FieldValue){
 const ref=root.collection("automationStatus").doc("nacht"),was=(await ref.get()).data()||{};
 if(hour<3||was.dag===today)return was.dag||"";
 try{
  await kopie.maken(root,today);
  for(const d of (await root.collection("fouten").where("at","<",new Date(Date.now()-30*86400000)).limit(200).get()).docs)await d.ref.delete();
  await ref.set({dag:today,at:FieldValue.serverTimestamp()});return today
 }catch{console.log("::warning::De reservekopie is niet gelukt. De volgende ronde probeert het opnieuw.");return was.dag||""}
}
/* een account dat iemand zelf verwijderde; kan het nog niet, dan probeert elke ronde het opnieuw */
async function opruimen45(db,root,FieldValue,today){
 const wie=(await root.collection("verwijderen").get()).docs.map(d=>d.id),uit={weg:[],wacht:[]};if(!wie.length)return uit;
 const lees=async k=>Object.fromEntries((await root.collection(k).get()).docs.map(d=>[d.id,d.data()])),[people,all,offsets]=await Promise.all(["players","matches","offsets16"].map(lees)),baas=(await root.get()).data()?.adminUid;
 for(const u of wie){
  if(u===baas)continue;const naam=people[u]?.name||"Een speler",reden=people[u]?leden.houdtTegen(u,all,people,today,offsets):"";
  if(reden)uit.wacht.push({u,naam,reden});else{await leden.verwijder(db,root,u,all,FieldValue,today);uit.weg.push({u,naam})}
 }
 return uit
}
async function main(){
 const env=process.env;if(!env.FIREBASE_SERVICE_ACCOUNT||!env.PADEL_GROUP){console.log("Meldingen nog niet geconfigureerd: voeg de twee GitHub Secrets toe.");return}
 if(!/^[a-f0-9]{32,64}$/.test(env.PADEL_GROUP))throw Error("Invalid group");
 const {initializeApp,cert}=require("firebase-admin/app"),{getFirestore,FieldValue}=require("firebase-admin/firestore"),{getMessaging}=require("firebase-admin/messaging");
 const credentials=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);if(credentials.project_id!=="padelmaten")throw Error("Wrong Firebase project");
 initializeApp({credential:cert(credentials)});
 const uit=await ronde({db:getFirestore(),messaging:getMessaging(),FieldValue,env,plek:"github"});
 /* draait de robot al bij Google, dan zet deze ronde geen volgende klaar */
 if(uit==="google"&&env.GITHUB_OUTPUT)require("node:fs").appendFileSync(env.GITHUB_OUTPUT,"google=ja\n");
 return uit
}
/* Eén ronde. Draait bij Google (automation/server.cjs) en als reserve op GitHub. */
async function ronde({db,messaging,FieldValue,env,plek,adres=""}){
 const root=db.collection("padelV6").doc(env.PADEL_GROUP);
 if(plek==="github"){const w=(await root.collection("automationStatus").doc("worker").get()).data();if(w?.plek==="google"&&Date.now()-stamp(w.lastRun)<150*60000){console.log("De robot draait bij Google. Hier is niets te doen.");return "google"}}
 const lease=root.collection("automationStatus").doc("lease24"),owner=require("node:crypto").randomUUID();
 const locked=await db.runTransaction(async tx=>{const d=(await tx.get(lease)).data();if(d?.until>Date.now())return false;tx.set(lease,{owner,until:Date.now()+8*60000});return true});if(!locked)return "bezet";
 try{
 const gestopt=await opruimen45(db,root,FieldValue,localParts(new Date()).date);
 const [playersSnap,matchesSnap]=await autoConfirm26(db,root,FieldValue);
 const [settingsSnap,gp,gm,requests]=await Promise.all([root.get(),root.collection("publicPlayers").get(),root.collection("publicMatches").where("date",">=",localParts(new Date()).date).get(),root.collection("notificationRequests").get()]);
 if(!settingsSnap.exists)throw Error("Group not found");
 const settings=settingsSnap.data(),people=Object.fromEntries(playersSnap.docs.map(p=>[p.id,p.data()])),active=Object.keys(people).filter(u=>people[u]?.active===true),now=new Date(),{date:today,hour,minute,weekday}=localParts(now);
 const allMatches=Object.fromEntries(matchesSnap.docs.map(d=>[d.id,d.data()]));
 const devices=new Map;await Promise.all(active.map(async u=>{const d=await root.collection("push").doc(u).collection("devices").get();devices.set(u,d.docs.filter(x=>typeof x.data().token==="string").map(x=>({ref:x.ref,token:x.data().token})))}));
 // Mirror only public roster and booking status, never payment/availability/profile photo.
 const gpData=Object.fromEntries(gp.docs.map(d=>[d.id,d.data()])),gmData=Object.fromEntries(gm.docs.map(d=>[d.id,d.data()])),sync=[];
 for(const [id,p] of Object.entries(people)){if(typeof p.name!=="string"||typeof p.active!=="boolean")continue;let d={name:p.name,active:p.active};if(!eq(d,gpData[id]))sync.push([root.collection("publicPlayers").doc(id),"players"])}
 for(const doc of matchesSnap.docs){let m=doc.data();if(!m.date||m.date<today)continue;let d=pubMatch({...m,id:doc.id},people,today,allMatches);if(!Object.values(d).includes(undefined)&&!eq(d,gmData[doc.id]))sync.push([root.collection("publicMatches").doc(doc.id),"matches"])}
 for(const [ref,kind] of sync)await db.runTransaction(async tx=>{let s=await tx.get(root.collection(kind).doc(ref.id));if(!s.exists)return;let p=s.data(),d=kind==="players"?{name:p.name,active:p.active}:pubMatch({...p,id:ref.id},people,today,allMatches);if(!Object.values(d).includes(undefined))tx.set(ref,d)});
 const site=eligibleUrl(env.PADEL_SITE_URL||"https://rutgerk1993.github.io/Padelmaten/");if(!site)throw Error("Invalid site");const url=new URL(site);url.searchParams.set("groep",env.PADEL_GROUP);
 let notifications=0,errors=0,noDevice=0,retryPending=0;
 const quiet=hour<8||hour>=22,signals=new Map((await root.collection("paymentSignals").get()).docs.map(doc=>[doc.id,doc.data()]));
 function pending(id,b,u,m){const d=signals.get(id+"_"+b.n+"_"+u);return d&&d.price===b.price&&d.booker===b.booker&&d.date===m.date}
 const prefs=new Map(await Promise.all(active.map(async u=>[u,(await root.collection("prefs20").doc(u).collection("settings").doc("main").get()).data()||{}])));
 const towns=["Joure","Joure","Lemmer","Sneek","Heerenveen","Heerenveen","Sneek","Sneek","Sneek","Lemmer"];
 const reported=await root.collection("slots20").where("date",">=",today).get();
 const provider21=[];
 const byId=new Map(matchesSnap.docs.map(d=>[d.id,d.data()]));

 async function sendEvent(ref,key,recipients,title,body,kind="booking",radar20=null){
  if(quiet&&!["test","beheer"].includes(kind))return;
  const target=new URL(url),item=byId.get(ref.id);
  if(radar20){target.searchParams.set("open","radar20");if(radar20.spec)target.searchParams.set("zoek",radar20.spec);target.searchParams.set("keuze",[radar20.date,radar20.duration,radar20.period,radar20.courts].join("_"))}
  else if(kind==="payments")target.searchParams.set("open","kosten");
  else if(kind==="vast")target.searchParams.set("open","week45");
  else if(kind==="beheer")target.searchParams.set("open","leden45");
  else if(["weekly","herinner48"].includes(ref.id))target.searchParams.set("open","planning");
  else if(item){target.searchParams.set("dag",item.date);target.searchParams.set("wedstrijd",ref.id)}
  if(item&&kind!=="test"&&kind!=="payments")recipients=recipients.filter(u=>!prefs.get(u)?.mine||item.signups?.[u]||item.maybeSignups?.[u]||item.booker===u||item.second?.booker===u);
  const users=[...new Set(recipients)].filter(u=>active.includes(u)&&(kind==="test"||people[u].notifications?.[kind]!==false));if(!users.length)return;
  const event=ref.collection("events").doc(hash(key)),eventId=hash(ref.id+"|"+key);
  const out=root.collection("notificationOutbox24").doc(eventId);
  const lifetime=kind==="payments"?7*86400000:kind==="test"?3600000:radar20?5*60000:24*3600000;
  await db.runTransaction(async tx=>{const s=await tx.get(event);if(s.exists)return;tx.create(event,{createdAt:FieldValue.serverTimestamp()});tx.create(out,{eventId,key,refId:ref.id,users,title,body,kind,target:target.href,match:item?ref.id:"",matchDate:item?.date||"",...(item?{matchVersion:matchVersion24(key,item),...(scopedBookingEvent24(key)?{matchVersionScope:"court-v1"}:{})}:{}),...(radar20?.spec?{search21:radar20.spec}:{}),expiresAt:now.getTime()+lifetime,delivered:[],createdAt:FieldValue.serverTimestamp()})});
 }
 async function drainOutbox24(){
  const snap=await root.collection("notificationOutbox24").orderBy("expiresAt").limit(100).get();
  for(const doc of snap.docs){
   const q=doc.data();
   if(q.expiresAt<=now.getTime()){await doc.ref.delete();continue}
   if(quiet&&q.kind!=="test")continue;
   const item=q.match?(await root.collection("matches").doc(q.match).get()).data():null;
   if(q.match&&q.kind!=="payments"&&!matchEventCurrent24(q,item,people,today,allMatches,hour*60+minute)){await doc.ref.delete();continue}
   if(q.kind==="payments"){
    if(q.key.startsWith("due2|")||q.key.startsWith("due7|")){
     const [,id,n,u]=q.key.split("|"),m=(await root.collection("matches").doc(id).get()).data();
     const b=m&&units(m,rosters(m,people,today)).find(x=>x.n===+n);
     if(!b||!b.booker||b.paid?.includes(u)||!plan25.debtors(b).some(p=>p.key===u&&p.key!==b.booker&&!p.old&&plan25.cents(b,u)>0)||pending(id,b,u,m)){await doc.ref.delete();continue}
    }else if(q.match&&(!item||q.matchVersion!==hash(JSON.stringify(norm(item))))){await doc.ref.delete();continue}
   }
   const users=q.users.filter(u=>active.includes(u)&&(q.kind==="test"||people[u].notifications?.[q.kind]!==false)&&(!item||q.kind==="payments"||!prefs.get(u)?.mine||item.signups?.[u]||item.maybeSignups?.[u]||item.booker===u||item.second?.booker===u)&&eventRecipientCurrent24(q,item,u,people,today,allMatches));
   if(!users.length){await doc.ref.delete();continue}
   const delivered=new Set(q.deliveredDevices||[]);
   const complete=new Set();
   for(const u of users){
    const feed=root.collection("notificationFeed").doc(u).collection("items").doc(q.eventId);
    try{await feed.create({title:q.title,body:q.body,kind:q.kind,match:q.match,...(q.search21?{search21:q.search21}:{}),read:false,createdAt:FieldValue.serverTimestamp()})}catch(e){if(e.code!==6&&e.code!=="already-exists")throw e}
    // Previous candidate was never deployed, but do not resend to a user
    // already marked by an older outbox if such a record exists.
    if((q.delivered||[]).includes(u)){complete.add(u);continue}
    const result=await deliverDevices24(devices.get(u)||[],delivered,{send:d=>messaging.send({token:d.token,data:{title:q.title,body:q.body,url:q.target,key:q.eventId},webpush:{headers:{TTL:"3600"}}}),record:key=>doc.ref.update({deliveredDevices:FieldValue.arrayUnion(key)}),revoke:d=>d.ref.delete()});
    notifications+=result.sent;errors+=result.failed;
    if(result.noDevice)noDevice++;
    if(result.complete)complete.add(u);
   }
   if(users.every(u=>complete.has(u)))await doc.ref.delete();else retryPending++;
  }
 }
 for(const doc of matchesSnap.docs){
  const m={...doc.data(),id:doc.id};if(!m.date||m.date<today||m.date>=dateShift(today,settings.horizon||28))continue;
  if(m.cancelled){
   if(!quiet){const ref=root.collection("notificationState").doc(doc.id),prev=(await ref.get()).data()||{};if(!prev.cancelled){const r=rosters(m,people,today,allMatches);await sendEvent(ref,"cancel|"+m.date+"|"+(prev.bookRound||0),[...new Set([...(prev.roster||[]),...r.players.map(plan25.payer)])],"Speelavond geannuleerd",shortDate(m.date)+" · Controleer zelf eventueel de clubboeking.","booking");await ref.set({cancelled:true},{merge:true})}}continue
  }
  if(quiet)continue;
  const r=rosters(m,people,today,allMatches),n=r.players.length,all=r.all.length,full=plan25.ready(m,r,1),booked=!!m.booker,extra=m.capacity===4&&booked&&!m.second?.booker&&plan25.ready(m,r,2),remaining=(m.second?.booker?8:m.capacity)-n;
  const ref=root.collection("notificationState").doc(doc.id),prev=(await ref.get()).data()||{},edition=[m.date,m.duration,m.capacity].join("|"),sp=shortDate(m.date),when=sp+(m.booker?" om "+m.time:" · tijd volgt (18–20 uur)"),rs=r.players.map(p=>p.key),allU=r.all.map(p=>p.key),may=r.maybe.map(p=>p.key),attendees=active.filter(u=>rs.includes(u)),confirmed=active.filter(u=>allU.includes(u)),interested=active.filter(u=>!allU.includes(u)&&people[u].availability?.[m.date]!=="no"),round=(prev.round||0)+(!eq(prev.roster,rs)||!eq(prev.allU,allU)||prev.edition!==edition?1:0);
  let live=null,checked=false;
  if(env.PADEL_DIRECT_RADAR!=="yes"&&((full&&!booked)||extra)){
   const target=availabilityTarget(m,r),radar=root.collection("courtChecks").doc(doc.id),prior=(await radar.get()).data();
   if(!prior||prior.date!==m.date||prior.duration!==m.duration||prior.courts!==target.courts||prior.phase!==target.phase||prior.state==="manual"&&!!env.PADEL_AVAILABILITY_URL||now-Date.parse(prior.checkedAt)>30*60000){live=await checkAvailability(m,today,env,fetch,target);await radar.set(live);checked=true}else live=prior;
  }
 if(live?.state==="verified"&&Date.parse(live.checkedAt)>now.getTime()-1800000){
 const groups=new Map;
 for(const s of live.slots){
 const club=identify21(s.club),period=s.start<'12:00'?0:s.start<'17:00'?1:2;
 if(club<0)continue;
 const id=[m.date,club,m.duration,period,live.courts].join("_");
 if(!groups.has(id))groups.set(id,{date:m.date,club,duration:m.duration,period,courts:live.courts,times:[],checked:Date.parse(live.checkedAt)});
 groups.get(id).times.push(s.start)
 }
 for(const [id,r] of groups)provider21.push({id,data:()=>r})
 }
  const last=units(m,r).filter(b=>b.booker).map(b=>b.time).sort().pop()||"20:00";
  const passed=m.date===today&&hour*60+minute>=Number(last.slice(0,2))*60+Number(last.slice(3,5));
  const firstPlan=plan25.confirmationPlan(m,r,1),secondPlan=booked?plan25.confirmationPlan(m,r,2):null,readyKey25=firstPlan?.ready?firstPlan.key:"",extraKey25=extra?secondPlan?.key:"";
  const readySince=booked||readyKey25!==prev.readyKey25?now.getTime():prev.readySince||0,joureOpen=bookingWindows(m,today)[0].open;
  /* pas een duwtje als het viertal al een paar uur compleet is, niet bovenop het eerste bericht */
  const alCompleet=booked?!!extraKey25&&extraKey25===prev.extraKey25:!!readyKey25&&now.getTime()-readySince>=4*3600000;
  if(!passed&&!booked&&full&&readyKey25!==prev.readyKey25){let info=live?.state==="verified"?live.slots.length?live.slots.length+" passende baanoptie(s) gevonden.":"Geen passende opties bij de laatste check.":"Bekijk de banenkalender; echte beschikbaarheid is nog niet bevestigd.";await sendEvent(ref,"full25|"+edition+"|"+hash(readyKey25),firstPlan.recipients,"🎾 Jullie zijn compleet!",fullDay26(m.date)+" met "+names26(r.first.map(p=>p.name))+". Tijd om een baan te boeken.","booking")}
  if(!passed&&prev.booker&&!booked)await sendEvent(ref,"unbook|"+edition+"|"+(prev.bookRound||0),attendees,"Boeking verwijderd",sp+" · Controleer de clubboeking.","booking");
  if(!passed&&alCompleet&&((full&&!booked)||extra)&&m.date<=dateShift(today,2))await sendEvent(ref,"watchbook|"+edition+"|"+(booked?2:1),(booked?secondPlan:firstPlan)?.recipients||[],"Nog geen baan geregistreerd",sp+" · Controleer wie de baan regelt voor jullie complete groep.","reminders");
  const lost=prev.roster?.some(u=>!rs.includes(u)),vacancy=booked&&remaining>0&&!passed&&(lost||prev.vacancySince>0);
  const vacancySince=vacancy?(lost?now.getTime():prev.vacancySince):0;
  if(!passed&&!vacancy&&remaining===1&&(prev.count!==n||prev.edition!==edition))await sendEvent(ref,"near|"+edition+"|"+round,interested.filter(u=>!may.includes(u)),"🎾 Nog één speler nodig",when+" · Meld je aan in PadelMaten.","places");
  if(!passed&&extra&&extraKey25!==prev.extraKey25)await sendEvent(ref,"extra25|"+edition+"|"+hash(extraKey25),secondPlan.recipients,"🎾 Acht spelers! Extra baan mogelijk",sp+" · Vier reserves. Controleer en registreer de tweede baan.","booking");
  if(!passed&&m.capacity===4&&m.booker&&all===7&&prev.allCount!==7)await sendEvent(ref,"near-second|"+edition+"|"+round,interested,"🎾 Nog één reserve voor baan 2",sp+" · Meld je aan.","places");
  for(const b of units(m,r)){
   if(!b.booker)continue;const sig=[b.booker,b.time,b.club,b.price].join("|"),previous=b.n===1?prev.book1:prev.book2;
   if(!passed&&zonderPrijs35(previous)!==zonderPrijs35(sig))await sendEvent(ref,"book|"+b.n+"|"+edition+"|"+sig+"|"+(prev.bookRound||0),active.filter(u=>b.players.some(p=>p.key===u)),previous?"🎾 Boeking baan "+b.n+" gewijzigd":"🎾 Baan "+b.n+" geboekt",sp+" · "+b.time+" · "+b.club,"booking");
   if(m.date===today && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(b.time||"")){
    const [hh,mm]=b.time.split(":").map(Number),start=hh*60+mm,clock=hour*60+minute,recipients=b.players.filter(p=>!p.old).map(plan25.payer);
    if(clock>=9*60 && clock<start-120)await sendEvent(ref,"matchday|"+b.n+"|"+m.date+"|"+b.time,recipients,"🎾 Vandaag padellen!",b.time+" · "+b.club,"matchday");
    if(clock>=start-120 && clock<start)await sendEvent(ref,"matchbefore|"+b.n+"|"+m.date+"|"+b.time,recipients,"🎾 Bijna tijd voor padel",b.time+" · "+b.club,"matchday");
   }
   const vacancies=b.seats-b.players.length,deadline=String(b.deadline||"").slice(0,10);
   if(b.booker!=="removed-booker"&&vacancies>0&&deadline&&deadline>=today&&deadline<=dateShift(today,1))await sendEvent(ref,"deadline|"+b.n+"|"+edition+"|"+b.deadline,[b.booker],"Annuleringstermijn nadert",sp+" · Nog "+vacancies+" speler(s) voor baan "+b.n+". Controleer de boeking.","reminders");
  }
  if(prev.roster?.some(u=>!rs.includes(u))&&booked){
   const promoted=rs.filter(u=>prev.allU?.includes(u)&&!prev.roster.includes(u));
   if(!passed&&promoted.length)await sendEvent(ref,"promotion|"+edition+"|"+round,promoted,"🎾 Jij bent doorgeschoven",sp+" · Je speelt mee. Bekijk je baan en tijd.","places");
   if(!passed)await sendEvent(ref,"leave|"+edition+"|"+round,attendees.filter(u=>!promoted.includes(u)),"Padelplanning gewijzigd",sp+" · Bekijk de nieuwe bezetting.","places");
  }
  if(!passed&&remaining>0&&may.length)await sendEvent(ref,"confirm-maybe|"+edition+"|"+round+"|"+hash(may.join(",")),may,remaining===1?"🎾 Maak jij het viertal compleet?":"🎾 Er is plek vrij",sp+" · Je staat op misschien. Bevestig ‘Ik kan’ als je mee wilt doen.","places");
  /* wie al reserve staat hoort het als eerste, dan de rest; morgen of vandaag hoort iedereen het tegelijk */
  const reserves45=r.reserves.filter(p=>!p.old&&!p.guest).map(p=>p.key);
  if(vacancy&&reserves45.length)await sendEvent(ref,"plek45|"+vacancySince,reserves45,"🎾 Er is een plek voor jou",when+" · Open de avond en neem de vrije plek. Wie het eerst is, speelt mee.","places");
  if(vacancy&&(!may.length&&!reserves45.length||m.date<=dateShift(today,1)||now.getTime()-vacancySince>=15*60000))await sendEvent(ref,"replace|"+vacancySince,interested.filter(u=>!may.includes(u)&&!prev.departed?.includes(u)&&!prev.roster?.includes(u)),"🎾 Vervanger gezocht",sp+" · Er is een plek vrij op een geboekte baan.","places");
    if(!passed&&alCompleet&&prev.joureOpen===false&&((full&&!booked)||extra)&&joureOpen)await sendEvent(ref,"window|"+edition+"|"+(booked?"second":"first"),(booked?secondPlan:firstPlan)?.recipients||[],"Boekingsvenster Padelhal Joure open",sp+" · Controleer zelf of een baan vrij is.","reminders");
  if(checked&&live?.state==="verified"&&live.slots.length&&prev.liveCount===0)await sendEvent(ref,"slots|"+edition+"|"+round,(booked?secondPlan:firstPlan)?.recipients||[],"🎾 Baanopties gevonden",sp+" · Open de banenkalender.","booking");
  const book1=m.booker?[m.booker,m.time,m.club,m.price].join("|"):"",book2=m.second?.booker?[m.second.booker,m.second.time,m.second.club,m.second.price].join("|"):"";
  await ref.set({cancelled:false,joureOpen,readySince,vacancySince,departed:vacancy?(lost?prev.roster.filter(u=>!rs.includes(u)):prev.departed||[]):[],edition,count:n,allCount:all,roster:rs,allU,extra,readyKey25,extraKey25,booker:m.booker||"",book1,book2,round,bookRound:(prev.bookRound||0)+(book1!==prev.book1||book2!==prev.book2?1:0),liveCount:live?.state==="verified"?live.slots.length:-1,updatedAt:FieldValue.serverTimestamp()});
 }
 const alerts=root.collection("notificationState").doc("radar20");

 for(const u of active){
  const pref=prefs.get(u);
  if(!pref.watch)continue;
  for(const doc of [...reported.docs,...provider21]){
   const r=doc.data();
   if(r.actor===u||r.actor&&!active.includes(r.actor))continue;
   for(const {k,times} of hits21(pref,r,towns[r.club],now.getTime())){
    const future=times.filter(t=>time16(r.date,t)>now.getTime()).sort();
    if(future.length)await sendEvent(alerts,"watch|"+doc.id+"|"+u+"|"+k+"|"+future.join(","),[u],(r.actor?"Vrij gemeld in ":"Baan gevonden in ")+towns[r.club],shortDate(r.date)+" · "+future.join(", ")+" · "+r.courts+" baan/banen. Controleer bij de club.","booking",{...r,spec:k})
   }
  }
 }
 const weekRef=root.collection("notificationState").doc("weekly");
 const offsets16=new Map((await root.collection("offsets16").get()).docs.map(doc=>[doc.id,doc.data()]));
 const gates16=new Map((await root.collection("courtAccess16").get()).docs.map(doc=>[doc.id,doc.data()]));
 function time16(day,time){
 const base=Date.parse(day+"T"+time+":00Z");if(!Number.isFinite(base))return NaN;
 const hh=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Amsterdam",hour:"2-digit",hourCycle:"h23"}).format(base));
 return base-((hh-new Date(base).getUTCHours()+24)%24)*3600000
 }
 for(const doc of matchesSnap.docs){
   const m={...doc.data(),id:doc.id};if(!m.date||m.cancelled||m.date<dateShift(today,-9))continue;
   const ref=root.collection("notificationState").doc(doc.id);
   for(const b of units(m,rosters(m,people,today,allMatches))){
    if(!b.booker||b.booker==="removed-booker")continue;
    const start=time16(m.date,b.time),end=start+m.duration*60000,age=now.getTime()-end,k=doc.id+"_"+b.n;
    if(age<3600000&&b.players.length===4&&!b.players.some(p=>p.old||p.guest)){
     /* de echte speeltijd; de databaseregels geven zelf een kwartier speling ervoor en erna */
     const gate={start,end,players:b.players.map(p=>p.key),day:m.date,time:b.time,booker:b.booker};
     if(!eq(gates16.get(k),gate))await root.collection("courtAccess16").doc(k).set(gate);
     gates16.delete(k)
    }
    if(!b.price||quiet)continue;
    let complete=b.players.length===b.seats;
    for(const p of plan25.debtors(b)){
     if(p.old){if(!b.legacyPaid?.includes(p.name))complete=false;continue}
     if(p.key===b.booker||b.paid?.includes(p.key))continue;
     const key=k+"_"+p.key,o=offsets16.get(key),r=offsets16.get(o?.other);
     const valid=o&&o.price===b.price&&o.booker===b.booker&&r?.other===key&&r.state===o.state;
     const due=(plan25.cents(b,p.key)-(valid&&o.state==="ok"?o.credit:0))/100;
     if(due<=0)continue;
     complete=false;
     if(valid&&o.state==="ask")continue;
     if(!valid&&!b.tikkie&&!pending(doc.id,b,p.key,m)&&age>=0){
       await sendEvent(ref,"missing-link20|"+b.n+"|"+b.booker,[b.booker],"Nog een betaalverzoek toevoegen?",shortDate(m.date)+" · Koppel een verzoek in Kosten als spelers nog moeten betalen.","payments");
       continue
     }
     if(pending(doc.id,b,p.key,m)){
      const d=signals.get(key);
      await sendEvent(ref,"checkpayment|"+b.n+"|"+p.key+"|"+stamp(d.at),[b.booker],"Betaling controleren",shortDate(m.date)+" · Controleer de ontvangst bij Kosten.","payments");
     }else if(age>=48*3600000){
      const stage=age>=7*86400000?"due7":"due2";
      await sendEvent(root.collection("notificationState").doc("payment-reminders"),stage+"|"+doc.id+"|"+b.n+"|"+p.key,[p.key],"Padelbetaling staat nog open",shortDate(m.date)+" · baan "+b.n+" · "+formatMoney(due)+" nog te betalen. Bekijk je kostenoverzicht.","payments")
     }else if(!valid&&b.tikkie)await sendEvent(ref,"tikkie|"+b.n+"|"+hash(b.tikkie)+"|"+p.key,[p.key],"Betaalverzoek staat klaar",shortDate(m.date)+(p.shares25>1?" · Je betaalt ook het gastdeel. Bekijk het totaal in Kosten.":" · Open Kosten voor je betaalverzoek."),"payments");
    }
    if(complete&&age<8*86400000)await sendEvent(ref,"settled16|"+b.n+"|"+b.booker,[b.booker],"Alles is betaald",shortDate(m.date)+" · Baan "+b.n+" is helemaal afgehandeld.","payments")
   }
 }
 for(const k of gates16.keys())await root.collection("courtAccess16").doc(k).delete();
 if(weekday==="Sun"&&hour>=18){
  /* wie vaste dagen heeft, krijgt elke week de vraag of het nog klopt; die melding kan niet uit */
  const dagNaam=d=>new Date(d+"T12:00:00Z").toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"}),vaste=active.filter(u=>leden.vast(people[u]).length);
  for(const u of vaste){const mijn=matchesSnap.docs.map(doc=>doc.data()).filter(m=>!m.cancelled&&m.date>today&&m.date<=dateShift(today,7)&&m.signups?.[u]).map(m=>m.date).sort();
   await sendEvent(weekRef,"vast|"+today+"|"+u,[u],"Klopt je week nog?",mijn.length?"Je staat op "+names26([...new Set(mijn)].map(dagNaam))+". Kun je niet? Meld je dan nu af.":"Je staat komende week nergens op. Klopt dat? Kijk het even na.","vast")}
  await sendEvent(weekRef,"week|"+today,active.filter(u=>!vaste.includes(u)&&!prefs.get(u)?.mine&&!matchesSnap.docs.some(doc=>{const m=doc.data();return !m.cancelled&&m.date>today&&m.date<=dateShift(today,7)&&(m.signups?.[u]||m.maybeSignups?.[u])})),"🎾 Nieuwe padelweek","Vul je dagen voor de komende twee weken in.","reminders");

 }
 for(const doc of requests.docs){const u=doc.id,t=stamp(doc.data().requestedAt);if(active.includes(u)&&t&&now.getTime()-t<7*86400000)await sendEvent(root.collection("notificationState").doc("test"),"test|"+u+"|"+t,[u],"🎾 PadelMaten testmelding","De meldingsdienst heeft je aanvraag verwerkt.","test")}
 /* de beheerder vraagt iemand zijn planning in te vullen; 's nachts blijft het een dag liggen */
 for(const doc of (await root.collection("seintjes48").get()).docs){const u=doc.id,t=stamp(doc.data().at);if(active.includes(u)&&t&&now.getTime()-t<24*3600000)await sendEvent(root.collection("notificationState").doc("herinner48"),"herinner48|"+u+"|"+t,[u],"🎾 Vul je planning in","Vergeet je planning niet in te vullen. Op welke dagen kun je spelen?","reminders")}
 /* de beheerder hoort het als iemand wil meedoen of is gestopt */
 if(active.includes(settings.adminUid)){
  const ref=root.collection("notificationState").doc("leden"),baas=[settings.adminUid];
  for(const d of (await root.collection("aanvragen").where("stand","==","wacht").get()).docs){const a=d.data();await sendEvent(ref,"vraag|"+d.id+"|"+a.naam,baas,"Nieuwe speler",a.naam+" wil meedoen. Laat je diegene toe?","beheer")}
  for(const x of gestopt.weg)await sendEvent(ref,"weg|"+x.u,baas,"Een speler is gestopt",x.naam+" heeft het account verwijderd.","beheer");
  for(const x of gestopt.wacht)await sendEvent(ref,"wacht|"+x.u+"|"+x.reden,baas,x.naam+" wil stoppen",x.reden==="baan"?"Er is nog een baan geboekt. Daarna wordt het account vanzelf verwijderd.":"Er staat nog een betaling open. Is die klaar, dan wordt het account vanzelf verwijderd.","beheer")
 }
 /* de beheerder krijgt hooguit één keer per dag bericht over nieuwe fouten */
 if(!quiet&&active.includes(settings.adminUid)){
  const ref=root.collection("notificationState").doc("fouten"),was=(await ref.get()).data()||{};
  if(was.dag!==today){const s=await root.collection("fouten").where("at",">",new Date(was.tot||0)).limit(50).get();
   if(s.docs.length){await sendEvent(ref,"fouten|"+today,[settings.adminUid],"Er ging iets mis in de app",(s.docs.length===1?"Er is 1 nieuwe fout gemeld.":"Er zijn "+s.docs.length+" nieuwe fouten gemeld.")+" Kijk bij Profiel en dan Beheer.","reminders");await ref.set({dag:today,tot:now.getTime()})}}
 }
 await drainOutbox24();
 const nacht=await nachtwerk(root,today,hour,FieldValue);
 await root.collection("automationStatus").doc("worker").set({lastRun:FieldValue.serverTimestamp(),sent:notifications,failed:errors,noDevice,retryPending,nacht,plek,adres,noPush:active.filter(u=>!devices.get(u)?.length)});
 if(env.PADEL_DIRECT_RADAR!=="yes")try{
 const auto=matchesSnap.docs.map(d=>({...d.data(),id:d.id})).filter(m=>!quiet&&!m.cancelled&&m.date>=today&&m.date<dateShift(today,settings.horizon||28)&&!m.booker&&m.capacity===4&&plan25.ready(m,rosters(m,people,today,allMatches),1)&&rosters(m,people,today,allMatches).all.length<8).sort((a,b)=>a.date.localeCompare(b.date))
 const found=await require('./radar.cjs').run(root,today,active,auto)
 for(const doc of matchesSnap.docs){
 const m={...doc.data(),id:doc.id},r=found[m.date+'_'+m.duration]
 if(!r||env.PADEL_AVAILABILITY_URL||r.state!=='verified'||m.cancelled||m.booker||m.capacity!==4)continue
 const roster=rosters(m,people,today,allMatches);if(!plan25.ready(m,roster,1)||roster.all.length>=8)continue
 await root.collection('courtChecks').doc(doc.id).set({...await checkAvailability(m,today,{},fetch),...r,slots:r.slots.filter(s=>!s.indicative)})
 }
 }catch{console.log('::warning::Banenradar kon niet draaien. Controleer installatie en rechten.')}
 console.log("Controle afgerond. Verzonden: "+notifications+"; mislukte pogingen: "+errors+".");
 return "klaar"
 }finally{await db.runTransaction(async tx=>{const x=(await tx.get(lease)).data();if(x?.owner===owner)tx.delete(lease)})}
}
const cities21=["Alle","Joure","Lemmer","Sneek","Heerenveen"],surfaces21=["Alle","Binnen","Buiten"];
function code21(d,t,p,n,c,s,h){return d.slice(2).replaceAll("-","")+[t/30,p,n,cities21.indexOf(c),surfaces21.indexOf(s),+(p===2&&h)].join("")}
function decode21(k){return {date:"20"+k.slice(0,2)+"-"+k.slice(2,4)+"-"+k.slice(4,6),duration:+k[6]*30,period:+k[7],courts:+k[8],city:cities21[k[9]],roof:surfaces21[k[10]],peak:k[11]==="1"}}
function watches21(pref){
 const raw=String(pref?.watch||"");if(!raw)return [];
 if(raw.includes("_")){const [d,t,p,n,c]=raw.split("_");return [{k:code21(d,+t,+p,+n,c,"Alle",false),since:stamp(pref.watched)}]}
 return raw.split(".").filter(x=>/^\d{6}[234][012][12][0-4][012][01][a-z0-9]{7}$/.test(x)).map(x=>({k:x.slice(0,12),since:parseInt(x.slice(12),36)*1000}))
}
function pack21(a){return a.map(({k,since})=>k+Math.floor(since/1000).toString(36).padStart(7,"0")).join(".")}
function identify21(name){
 const key=String(name).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
 return [['padelhaljoure'],['tvjoure','tennisverenigingjoure'],['padelclublemmer','padelclubnederlandlemmer'],['plazapadelsneek'],['sportstadheerenveen'],['playpdlheerenveen'],['padelclubsneek','padelclubnederlandsneek'],['alliedsportsclubsneek','alliedsportsclub'],['devliegendebalsneek','devliegendebal'],['readyagainlemmer','readyagain']].findIndex(x=>x.includes(key))
}
function hits21(pref,r,city,now){
 const age=now-stamp(r.checked);
 if(!(age>=0&&age<1800000)||!Array.isArray(r.times))return [];
 const surface=[1,2,1,1,1,1,1,3,2,2][r.club];
 const out=[];
 for(const {k,since} of watches21(pref)){
 const x=decode21(k);
 if(stamp(r.checked)<=since||x.date!==r.date||x.period!==r.period||x.courts!==r.courts||x.duration!==r.duration||!["Alle",city].includes(x.city)||x.roof!=="Alle"&&surfaces21[surface]!==x.roof)continue;
 const times=r.times.filter(t=>!x.peak||t>="18:00"&&t<="20:00");
 if(times.length)out.push({k,times})
 }
 return out
}
function matchesWatch20(p,r,city,now){return !!hits21(p,r,city,now).length}
module.exports={main,ronde,deliverDevices24,matchVersion24,matchEventCurrent24,eventRecipientCurrent24,matchesWatch20,rosters,roster,localParts,checkAvailability,bookingWindows,dateShift,pubMatch,availabilityTarget,dueAmounts};
if(require.main===module)main().catch(()=>{console.error("Controle mislukt. Controleer Firebase-rechten, configuratie en Secrets; er worden geen gevoelige gegevens gelogd.");process.exitCode=1});
