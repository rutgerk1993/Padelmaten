"use strict";
/* Zonder internet: de laatste planning blijft op de telefoon staan. Aan- en afmelden kan, de rest is dan alleen te bekijken */

let zonderNet=null,bewaarKlok=0,bewaardOp=0;

function geenNet(){return online&&(!!zonderNet||navigator.onLine===false)}

const GEEN_NET="Geen internet. Dit kan zodra je weer verbinding hebt.";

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
  bewaarKlok=0;if(voorlopig36)return;if(!personal()||!active()||!mirrorReady.matches||zonderNet)return;
  try{await kluis("readwrite",s=>s.put(platteStand({at:Date.now(),uid,naam:authUser?.displayName||"",root,people:bronP36||people,matches:bron36||matches,cards13,teams13,signals13,totals131,sessions16,offsets16,claims12,pays12,changes34,tellers,codes48}),group))}catch{}
  bewaardOp=Date.now();onthoudOpen()
 },Math.max(2500,bewaardOp+20000-Date.now()))
}

function wisStand(){return kluis("readwrite",s=>{s.delete(rijSleutel36());s.delete(oudSleutel45());s.delete(spelSleutel45());return s.delete(group)}).catch(()=>{})}

/* geeft true als er een bewaarde planning is om te tonen */
async function toonBewaard(){
 const d=await leesStand36();if(!d)return false;
 legStand36(d);
 mirrorReady.players=mirrorReady.matches=true;startupError="";voorlopig36=0;zonderNet={at:d.at};loaded=true;await laadWachtrij36();netBalk();wachtOpNet();
 return true
}

function netBalk(){
 let el=document.getElementById("netbalk30");
 const traag=!!voorlopig36&&performance.now()>5000;
 if(!geenNet()&&!traag){el?.remove();return}
 if(!el){el=document.createElement("div");el.id="netbalk30";el.setAttribute("role","status");document.querySelector("body>main")?.prepend(el)}
 const t=(zonderNet||traag)&&new Date(zonderNet?.at||voorlopig36),dag=t&&iso(t)===today()?"":t&&dt(iso(t),{weekday:"short",day:"numeric",month:"short"})+" ";
 el.textContent=t?(traag&&!geenNet()?"Verbinding maken…":"Geen internet.")+" Dit is de planning van "+dag+t.toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit"})+".":"Geen internet. Wat je ziet kan verouderd zijn."
}

/* zodra er weer verbinding is, opent de app opnieuw met de echte gegevens */
function wachtOpNet(){
 const kijk=async()=>{
  if(!zonderNet)return;
  try{const r=await fetch("manifest.json?net="+Date.now(),{cache:"no-store"});if(r.ok&&!bezig35()){herlaad36();return}}catch{}
  setTimeout(kijk,15000)
 };
 setTimeout(kijk,15000)
}

window.addEventListener("offline",netBalk);
window.addEventListener("online",()=>{if(zonderNet&&!bezig35())herlaad36();else netBalk()});

/* de app zelf op de telefoon bewaren; hetzelfde bestand regelt ook de meldingen */
function bewaarApp(){
 if(!online||!window.isSecureContext||!("serviceWorker" in navigator))return;
 navigator.serviceWorker.register("./firebase-messaging-sw.js",{scope:"./"}).catch(()=>{})
}

/* ---------- oudere avonden: pas ophalen als iemand ernaar vraagt ---------- */
let vanafDag="",oudereAvonden={},oudeTeams45={},oudeRondes45={},ouderKlaar=false,ouderBezig=null;
const RECENT=92;

/* een avond met een open betaling blijft altijd meegeladen, hoe oud hij ook is */
function kiesVanaf(){
 let open=null;try{const v=JSON.parse(localStorage.getItem("pm-open30")||"null");if(v?.uid===uid)open=v.d}catch{}
 ouderKlaar=false;ouderBezig=null;oudereAvonden={};oudeTeams45={};oudeRondes45={};
 const recent=shift(today(),-RECENT);
 vanafDag=open===null?"":open<recent?open:recent;if(!vanafDag)ouderKlaar=true;
 return vanafDag
}

function onthoudOpen(){
 if(!online||zonderNet||!personal()||!active()||!mirrorReady.matches)return;
 const p=playerPaymentData(),d=p.owe.concat(p.receive).map(x=>x.b.date).sort()[0]||today();
 try{const v=JSON.stringify({uid,d});if(localStorage.getItem("pm-open30")!==v)localStorage.setItem("pm-open30",v)}catch{}
}

/* teams en rondes horen bij een avond en laden net zo ver terug */
const recent45=naam=>vanafDag?groupRef.collection(naam).where("match",">=","day-"+vanafDag):groupRef.collection(naam);

/* oude avonden veranderen niet meer. Ze blijven een maand op de telefoon staan, zodat ze niet elke keer opnieuw worden opgehaald. */
const oudSleutel45=()=>group+"|oud45";
async function leesOud45(){try{const c=await kluis("readonly",s=>s.get(oudSleutel45()));return c?.v===1&&c.uid===uid&&Date.now()-c.at<30*86400000?c:null}catch{return null}}
function wisOud45(id){if(matches[id]?.date<vanafDag||!vanafDag)kluis("readwrite",s=>s.delete(oudSleutel45())).catch(()=>{})}

async function haalOuderStap45(){
 const grens=vanafDag,c=await leesOud45();let avonden=c?.avonden||{},teams=c?.teams||{},rondes=c?.rondes||{};
 if(!c||c.tot<grens){
  const vraag=(naam,veld,voor)=>{const q=groupRef.collection(naam).where(veld,"<",voor+grens);return (c?q.where(veld,">=",voor+c.tot):q).get()};
  const [ms,ts,rs]=await Promise.all([vraag("matches","date",""),vraag("teams13","match","day-"),vraag("rounds131","match","day-")]);
  avonden={...avonden,...mapSnapshot(ms)};teams={...teams,...mapSnapshot(ts)};rondes={...rondes,...mapSnapshot(rs)};
  kluis("readwrite",s=>s.put(platteStand({v:1,uid,at:c?.at||Date.now(),tot:grens,avonden,teams,rondes}),oudSleutel45())).catch(()=>{})
 }
 oudereAvonden=avonden;oudeTeams45=teams;oudeRondes45=rondes;ouderKlaar=true;
 teams13={...teams,...teams13};totals131={...rondes,...totals131};echteMatches36({...avonden,...(bron36||matches)});
 if(Object.keys(avonden).length)render()
}

function haalOuder(){
 if(!online||ouderKlaar||!vanafDag||!groupRef||zonderNet||!active())return Promise.resolve();
 return ouderBezig??=haalOuderStap45().catch(e=>{ouderBezig=null;throw e})
}
