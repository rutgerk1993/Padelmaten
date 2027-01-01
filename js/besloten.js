"use strict";
/* Wat niet iedereen ziet: de code van de baan, en voor de beheerder wie wanneer online was */

/* ---------- een geboekte baan: kosten, code en link zijn voor wie er speelt ---------- */
function magBaan48(b){return personal()&&active()&&(admin()||b?.booker===uid||!!b?.players?.some(p=>payer25(p)===uid))}

/* de code staat los van de avond, zodat de database hem alleen aan de spelers geeft */
let codes48={};const volgers48=new Map,geweigerd48=new Map;
function volgCodes48(){
 if(!online||zonderNet||voorlopig36||!groupRef||!loaded)return;
 const nodig=!personal()||!active()?[]:allUpcoming().filter(m=>m.booker&&(bookedFor(m,uid)||m.booker===uid||m.second?.booker===uid||admin()&&focusMatch===m.id)).flatMap(m=>bookingUnits(m).filter(b=>b.booker&&magBaan48(b)).map(b=>id13(m.id,b.n)));
 for(const [k,uit] of volgers48)if(!nodig.includes(k)){uit();volgers48.delete(k);delete codes48[k]}
 for(const k of nodig){
  if(volgers48.has(k)||Date.now()-(geweigerd48.get(k)||0)<60000)continue;
  volgers48.set(k,groupRef.collection("codes48").doc(k).onSnapshot(s=>{const c=s.exists?String(s.data().code||""):"";if((codes48[k]||"")===c)return;if(c)codes48[k]=c;else delete codes48[k];render()},()=>{volgers48.delete(k);geweigerd48.set(k,Date.now())}))
 }
}

function code48(b){
 const c=codes48[id13(b.id,b.n)];
 return c?'<button class="code48" data-action="kopie48" data-id="'+E(c)+'" aria-label="Code van de baan '+E(c)+', tik om te kopiëren"><span><small>Code van de baan</small><b'+(c.length>10?' class="lang48"':"")+'>'+E(c)+'</b></span><i>'+ic28("key",22)+'</i></button>':""
}

/* na het opslaan van de boeking; een mislukte code mag de boeking nooit tegenhouden */
/* was: de code van voor het opslaan; na het verwijderen van een boeking is hij hier al weg */
async function bewaarCode48(key,f,was){
 const [id,part]=key.split("|"),n=Number(part)||1,k=id13(id,n),nu=codes48[k]||was||"",nieuw=f.booker?String(f.code??nu).trim().slice(0,60):"";
 if(nieuw===nu)return true;
 if(online){
  const ref=groupRef.collection("codes48").doc(k);
  try{if(nieuw)await ref.set({match:id,n,booker:uid,code:nieuw,at:serverTime()});else await ref.delete()}
  catch(e){if(!nieuw)return true;notice("Je boeking is opgeslagen, maar de code nog niet. "+(e?.code==="permission-denied"?"De beheerder moet eerst de databaseregels bijwerken.":"Probeer het zo nog eens."),true);return false}
 }
 if(nieuw)codes48[k]=nieuw;else delete codes48[k];return true
}

/* datum en tijd zijn twee velden; samen vormen ze de oude annuleringstermijn */
function termijn48(f){
 if(!("annuleerdag" in f))return f.deadline||"";
 if(!f.annuleerdag)return "";
 if(!/^\d\d:\d\d$/.test(f.annuleertijd||""))throw Error("Vul ook in tot hoe laat je gratis kunt annuleren.");
 return f.annuleerdag+"T"+f.annuleertijd
}

/* ---------- wanneer was iemand voor het laatst online? Alleen de beheerder kan dit lezen ---------- */
const ONLINE48=15*60000;let meldOp48=0;
function meldOnline48(){
 if(!online||zonderNet||voorlopig36||typeof firebase==="undefined"||!groupRef||!loaded||document.hidden||Date.now()-meldOp48<ONLINE48||!personal()||!active())return;
 const sleutel="pm-online48-"+uid;let was=0;try{was=Number(localStorage.getItem(sleutel))||0}catch{}
 meldOp48=Date.now()-was<ONLINE48&&was<=Date.now()?was:Date.now();if(meldOp48===was)return;
 try{localStorage.setItem(sleutel,String(meldOp48))}catch{}
 groupRef.collection("online48").doc(uid).set({at:serverTime()}).catch(()=>{})
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(meldOnline48,1500)});

/* een opengeklapte speler blijft open als er iets verandert */
let speler48="";
document.addEventListener("toggle",e=>{const k=e.target.dataset?.speler48;if(k)speler48=e.target.open?k:speler48===k?"":speler48},true);

let online48={},seintjes48={},kijkt48=null;
function volgOnline48(){
 const wil=online&&!zonderNet&&!voorlopig36&&!!groupRef&&admin()&&active()&&tab==="me"&&profilePage==="players"&&!focusMatch;
 if(!wil){kijkt48?.();kijkt48=null;return}
 if(kijkt48)return;
 const uit=["online48","seintjes48"].map(k=>groupRef.collection(k).onSnapshot(s=>{if(k==="online48")online48=mapSnapshot(s);else seintjes48=mapSnapshot(s);render()},()=>{}));
 kijkt48=()=>uit.forEach(f=>f())
}

function wanneer48(t){
 const dag=iso(new Date(t)),uur=new Date(t).toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Amsterdam"});
 return dag===today()?"vandaag om "+uur:dag===shift(today(),-1)?"gisteren om "+uur:dt(dag,{day:"numeric",month:"long"})
}
function laatst48(u){
 const t=stamp(online48[u]?.at);if(!t)return "Nog niet gezien sinds deze update";
 return Date.now()-t<ONLINE48+5*60000?"Net nog online":"Online "+wanneer48(t)
}
const DAG48=20*3600000;
const herinnerd48=u=>{const t=stamp(seintjes48[u]?.at);return t&&Date.now()-t<DAG48?t:0};
const ingevuld48=u=>allUpcoming().filter(m=>m.date<=shift(today(),13)&&signupKind(m,u)).length;
const nacht48=()=>{const u=Number(new Intl.DateTimeFormat("nl-NL",{timeZone:"Europe/Amsterdam",hour:"2-digit",hourCycle:"h23"}).format(new Date(Date.now())));return u>=22||u<8};

/* de knop bij een speler, met eronder waarom hij soms niet kan */
function herinner48(u,zonder){
 if(!online||!people[u]?.active||u===uid)return "";
 const t=herinnerd48(u),uit=zonder||people[u].notifications?.reminders===false;
 return t?'<p class="stil48">Herinnerd '+E(wanneer48(t))+'. Morgen kan het weer.</p>':uit?'<p class="stil48">Heeft meldingen uit. Stuur zelf een appje.</p>'+B("App een herinnering","app48",u,"soft28"):B("Herinner aan planning","herinner48",u,"soft28")
}
async function stuurHerinnering48(u){
 if(!admin()||!people[u]?.active||u===uid)return;if(herinnerd48(u))throw Error("Je hebt "+nameOf(u)+" vandaag al herinnerd.");
 try{await groupRef.collection("seintjes48").doc(u).set({at:serverTime()})}
 catch(e){throw e?.code==="permission-denied"?Error("Dit lukt nog niet. Zet eerst de nieuwe databaseregels in Firebase, of probeer het morgen als je vandaag al een herinnering stuurde."):e}
 seintje45();notice(nacht48()?nameOf(u)+" krijgt de herinnering morgen vanaf 8 uur.":nameOf(u)+" krijgt een herinnering.")
}

function doe48(a,id){
 if(a==="kopie48")return copy(id);
 if(a==="herinner48")return actionWork(()=>stuurHerinnering48(id));
 if(a==="app48")return shareText("Hoi "+nameOf(id)+"! Vergeet je niet je padeldagen in te vullen in PadelMaten? "+location.origin+location.pathname+"?groep="+encodeURIComponent(group)+"&open=planning");
 if(a==="app48geld")return appGeld48(id);
 if(a==="avond48"){open48=open48===id?"":id;expanded16="";render();return}
 if(a==="alles48"){alles48=!alles48;render();return}
}

/* na elke verversing */
function na48(){if(booting30)return;volgCodes48();volgOnline48();meldOnline48()}
