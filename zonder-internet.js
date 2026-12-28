"use strict";
/* Zonder internet: de laatste planning blijft op de telefoon staan en is dan te bekijken, niet te wijzigen */

let zonderNet=null,bewaarKlok=0,bewaardOp=0;

function geenNet(){return online&&(!!zonderNet||navigator.onLine===false)}

const GEEN_NET="Geen internet. Wijzigen kan zodra je weer verbinding hebt.";

/* tijden uit de database worden gewone getallen, zodat ze bewaard kunnen worden */
function platteStand(x){if(x===null||typeof x!=="object")return x;if(typeof x.toMillis==="function")return x.toMillis();if(Array.isArray(x))return x.map(platteStand);return Object.fromEntries(Object.entries(x).filter(([k,v])=>v!==undefined&&typeof v!=="function").map(([k,v])=>[k,platteStand(v)]))}

function kluis(mode,fn){
 return new Promise((ok,no)=>{
  const r=indexedDB.open("padelmaten",1);
  r.onupgradeneeded=()=>r.result.createObjectStore("stand");
  r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("bezet"));
  r.onsuccess=()=>{const d=r.result,t=d.transaction("stand",mode),q=fn(t.objectStore("stand"));t.oncomplete=()=>{d.close();ok(q?.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}
 })
}

function bewaarStraks(){
 if(!online||zonderNet||!loaded||booting30||!root||!personal()||!active()||!mirrorReady.matches||navigator.onLine===false||bewaarKlok)return;
 bewaarKlok=setTimeout(async()=>{
  bewaarKlok=0;if(!personal()||!active()||!mirrorReady.matches||zonderNet)return;
  try{await kluis("readwrite",s=>s.put(platteStand({at:Date.now(),uid,naam:authUser?.displayName||"",root,people,matches,cards13,teams13,signals13,totals131,sessions16,offsets16,claims12,pays12,changes34,tellers}),group))}catch{}
  bewaardOp=Date.now();onthoudOpen()
 },Math.max(2500,bewaardOp+20000-Date.now()))
}

function wisStand(){return kluis("readwrite",s=>s.delete(group)).catch(()=>{})}

/* geeft true als er een bewaarde planning is om te tonen */
async function toonBewaard(){
 let d;try{d=await kluis("readonly",s=>s.get(group))}catch{}
 if(!d?.uid||!d.people?.[d.uid]?.active||!d.matches)return false;
 uid=d.uid;authUser={uid,isAnonymous:false,displayName:d.naam,providerData:[],getIdToken:async()=>{throw Error(GEEN_NET)}};
 root=d.root;people=d.people;matches=d.matches;cards13=d.cards13||{};teams13=d.teams13||{};signals13=d.signals13||{};totals131=d.totals131||{};sessions16=d.sessions16||{};offsets16=d.offsets16||{};claims12=d.claims12||{};pays12=d.pays12||{};changes34=d.changes34||{};tellers=d.tellers||{};
 mirrorReady.players=mirrorReady.matches=true;startupError="";zonderNet={at:d.at};loaded=true;netBalk();wachtOpNet();
 return true
}

function netBalk(){
 let el=document.getElementById("netbalk30");
 if(!geenNet()){el?.remove();return}
 if(!el){el=document.createElement("div");el.id="netbalk30";el.setAttribute("role","status");document.querySelector("body>main")?.prepend(el)}
 const t=zonderNet&&new Date(zonderNet.at),dag=t&&iso(t)===today()?"":t&&dt(iso(t),{weekday:"short",day:"numeric",month:"short"})+" ";
 el.textContent=t?"Geen internet. Dit is de planning van "+dag+t.toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit"})+".":"Geen internet. Wat je ziet kan verouderd zijn."
}

/* zodra er weer verbinding is, opent de app opnieuw met de echte gegevens */
function wachtOpNet(){
 const kijk=async()=>{
  if(!zonderNet)return;
  try{const r=await fetch("manifest.json?net="+Date.now(),{cache:"no-store"});if(r.ok&&!$("modal").open){location.reload();return}}catch{}
  setTimeout(kijk,15000)
 };
 setTimeout(kijk,15000)
}

window.addEventListener("offline",netBalk);
window.addEventListener("online",()=>{if(zonderNet)location.reload();else netBalk()});

/* de app zelf op de telefoon bewaren; hetzelfde bestand regelt ook de meldingen */
function bewaarApp(){
 if(!online||!window.isSecureContext||!("serviceWorker" in navigator))return;
 navigator.serviceWorker.register("./firebase-messaging-sw.js",{scope:"./"}).catch(()=>{})
}

/* ---------- oudere avonden: pas ophalen als iemand ernaar vraagt ---------- */
let vanafDag="",oudereAvonden={},ouderKlaar=false,ouderBezig=null;
const RECENT=92;

/* een avond met een open betaling blijft altijd meegeladen, hoe oud hij ook is */
function kiesVanaf(){
 let open=null;try{const v=JSON.parse(localStorage.getItem("pm-open30")||"null");if(v?.uid===uid)open=v.d}catch{}
 ouderKlaar=false;ouderBezig=null;oudereAvonden={};
 const recent=shift(today(),-RECENT);
 vanafDag=open===null?"":open<recent?open:recent;if(!vanafDag)ouderKlaar=true;
 return vanafDag
}

function onthoudOpen(){
 if(!online||zonderNet||!personal()||!active()||!mirrorReady.matches)return;
 const p=playerPaymentData(),d=p.owe.concat(p.receive).map(x=>x.b.date).sort()[0]||today();
 try{const v=JSON.stringify({uid,d});if(localStorage.getItem("pm-open30")!==v)localStorage.setItem("pm-open30",v)}catch{}
}

function haalOuder(){
 if(!online||ouderKlaar||!vanafDag||!groupRef||zonderNet||!active())return Promise.resolve();
 return ouderBezig??=groupRef.collection("matches").where("date","<",vanafDag).get().then(s=>{oudereAvonden=mapSnapshot(s);ouderKlaar=true;matches={...oudereAvonden,...matches};if(s.size)render()},e=>{ouderBezig=null;throw e})
}
