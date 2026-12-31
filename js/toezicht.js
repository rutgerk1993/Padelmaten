"use strict";
/* Toezicht: draait de robot nog, welke fouten zijn er geweest, en het scherm aan laten tijdens het tellen */

const ROBOT_PAGINA="https://github.com/rutgerk1993/Padelmaten/actions/workflows/padelmeldingen.yml";
const ROBOT_REGEL45="rm -rf padelrobot && git clone --depth 1 https://github.com/rutgerk1993/Padelmaten padelrobot && bash padelrobot/automation/installeer.sh";
const ROBOT_STIL=720; /* minuten: GitHub slaat soms uren over, pas na een halve dag is er echt iets mis */

function robotMinuten(){const t=stamp(notificationStatus?.lastRun);return t?Math.max(0,Math.floor((Date.now()-t)/60000)):null}

function geleden(min){return min<1?"zojuist":min<60?min+" min geleden":min<1440?Math.floor(min/60)+" uur geleden":Math.floor(min/1440)+(min<2880?" dag":" dagen")+" geleden"}

function robotStil(){const m=robotMinuten();return online&&admin()&&!zonderNet&&m!==null&&m>=ROBOT_STIL}

function robotBalk(){
 if(!robotStil())return "";
 return '<button class="nudge28 stil30" data-action="toezicht" data-id="robot">'+ic28("bell",24)+'<span><b>De robot staat stil</b><small>Laatst gezien: '+E(geleden(robotMinuten()))+'. Er gaan geen meldingen uit en nieuwe scoreborden blijven dicht.</small></span></button>'
}

function robotRij(){
 const m=robotMinuten();
 return row28("bell","Robot voor meldingen",m===null?"Nog niet gezien":m>=ROBOT_STIL?"Let op: laatst gezien "+geleden(m):"Werkt"+(notificationStatus?.plek==="google"?" bij Google":"")+", laatst gezien "+geleden(m),"toezicht","robot")
}

function robotVenster(){
 const m=robotMinuten(),google=notificationStatus?.plek==="google";
 modal('<div class="ruim45">'+head("Robot voor meldingen")+'<p>'+(m===null?"De robot is nog niet gezien.":"Laatst gezien: <b>"+E(geleden(m))+"</b>."+(notificationStatus.nacht?"<br>Laatste reservekopie: <b>"+E(notificationStatus.nacht===today()?"vandaag":dt(notificationStatus.nacht))+"</b>.":""))+'</p>'+
 (google?'<p>De robot draait bij Google. Valt er iemand af of verandert er iets, dan kijkt hij meteen. Verder kijkt hij elk kwartier, en \'s nachts elk uur.</p><p>Staat hij stil? Dan neemt GitHub het na een paar uur over. Voer de stappen hieronder dan nog een keer uit.</p>':
 '<p>De robot draait nu op GitHub en kijkt ongeveer elk half uur. Bij Google kijkt hij meteen als er iets verandert. Dat zet je één keer aan, achter je computer.</p>')+
 '<details class="fold28" '+(google?"":"open")+'><summary>Robot bij Google zetten</summary><ol class="stappen30"><li>Kopieer de regel met de knop hieronder.</li><li>Open Google en log in met het account van de banenradar. Plak de regel in het zwarte vak en druk op Enter.</li><li>Plak de groepslink als erom wordt gevraagd. Het hele bericht van Groepslink delen plakken mag ook. Daarna gaat alles vanzelf.</li></ol>'+B("Regel kopiëren","robot45","","soft28 wide")+'<a class="biglink" href="https://shell.cloud.google.com/?project=padelmaten-radar-test&show=terminal" target="_blank" rel="noopener">Google openen</a></details>'+
 (google?"":'<details class="fold28"><summary>Staat hij stil?</summary><ol class="stappen30"><li>Open de robot op GitHub en log in.</li><li>Zie je <b>Enable workflow</b>? Klik daarop.</li><li>Klik op <b>Run workflow</b> en nog een keer op <b>Run workflow</b>.</li></ol><a class="biglink" href="'+ROBOT_PAGINA+'" target="_blank" rel="noopener">Robot openen op GitHub</a></details>')+'</div>')
}

/* ---------- fouten: zonder namen, zonder groepscode ---------- */
const foutGezien=new Set;
let foutenLijst=null,foutenDicht=false;

function schoonFout(t){return String(t||"").replace(/https?:\/\/[^\s)]*\/(js\/)?/g,"").replace(/\?[^\s:)]*/g,"").replace(/[a-f0-9]{20,}/gi,"…").replace(/[A-Za-z0-9_-]{26,}/g,"…").replace(/\S+@\S+/g,"…").slice(0,300)}

function isAppFout(e){
 if(!e)return false;
 if(["TypeError","ReferenceError","RangeError","SyntaxError"].includes(e.name))return !/load failed|failed to fetch|networkerror|importing a module/i.test(e.message||"");
 return ["permission-denied","invalid-argument","resource-exhausted","internal","data-loss","unimplemented"].some(c=>String(e.code||"").endsWith(c))
}

function meldFout(e,waar=""){
 try{
  if(!isAppFout(e)||!online||!groupRef||foutenDicht||zonderNet||!personal()||!active()||foutGezien.size>=5)return;
  const tekst=schoonFout((e.code?e.code+": ":"")+(e.message||e)),plek=schoonFout((waar?waar+" ":"")+String(e.stack||"").split("\n").filter(r=>/:\d+/.test(r)).slice(0,3).join(" < "));
  if(foutGezien.has(tekst))return;foutGezien.add(tekst);
  const ua=navigator.userAgent||"";
  groupRef.collection("fouten").add({tekst,plek,scherm:(tab+(tab==="me"?"/"+profilePage:livePage16?"/score":focusMatch?"/dag":"")).slice(0,40),versie:VERSIE,toestel:/iPhone|iPad/.test(ua)?"iPhone":/Android/.test(ua)?"Android":"computer",at:serverTime()}).catch(()=>{foutenDicht=true})
 }catch{}
}

window.addEventListener("error",e=>meldFout(e.error));
window.addEventListener("unhandledrejection",e=>meldFout(e.reason));

async function haalFouten(){
 if(!online||!groupRef||!admin())return;
 try{const s=await groupRef.collection("fouten").orderBy("at","desc").limit(50).get();foutenLijst=mapSnapshot(s)}catch{foutenLijst=false}
 if(tab==="me")render()
}

function foutenRij(){
 if(foutenLijst===null){foutenLijst=undefined;setTimeout(haalFouten,0)}
 const n=foutenLijst?Object.keys(foutenLijst).length:0;
 return row28("log","Fouten in de app",foutenLijst===false?"Werkt zodra de nieuwe databaseregels aan staan":foutenLijst?n?n+(n===1?" fout":" fouten")+" gemeld":"Geen fouten gemeld":"Ophalen…","profile","fouten")
}

function foutenPagina(){
 const a=Object.entries(foutenLijst||{}).sort((x,y)=>stamp(y[1].at)-stamp(x[1].at));
 return profileHead10("Fouten in de app")+'<p class="hint28">Gaat er bij iemand iets mis, dan staat het hier. Er staan geen namen bij.</p>'+(a.length?'<section class="list28">'+a.map(([k,f])=>'<div class="fout30"><b>'+E(f.tekst)+'</b><small>'+E([new Date(stamp(f.at)).toLocaleString("nl-NL",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}),f.toestel,"versie "+f.versie,f.scherm].filter(Boolean).join(", "))+'</small><small>'+E(f.plek)+'</small></div>').join("")+'</section>'+B("Lijst kopiëren","toezicht","kopieer","soft28 wide")+B("Alles wissen","toezicht","wis","soft28 wide"):'<p class="hint28">Er zijn geen fouten gemeld.</p>')
}

function toezicht(id){
 if(id==="robot")return robotVenster();
 if(id==="kopieer")return copy(Object.values(foutenLijst||{}).map(f=>[f.versie,f.toestel,f.scherm,f.tekst,f.plek].join(" | ")).join("\n")).then(()=>notice("Lijst gekopieerd."));
 if(id==="wis")return actionWork(async()=>{const s=await groupRef.collection("fouten").limit(200).get();await deleteSnapshots101(s.docs);foutenLijst={};notice("Lijst gewist.")})
}

/* ---------- scherm aan ---------- */
let schermSlot=null,schermVraag=false;

function schermNodig(){
 if(!livePage16||document.visibilityState!=="visible"||!loaded)return false;
 const b=courtBy16(livePage16);return !!b&&canSee23(b)&&phase23(b)==="Live"
}

async function houdSchermAan(){
 if(!schermNodig()){const s=schermSlot;schermSlot=null;s?.release?.().catch(()=>{});return}
 if(schermSlot||schermVraag||!navigator.wakeLock)return;
 schermVraag=true;
 try{const s=await navigator.wakeLock.request("screen");schermSlot=s;s.addEventListener("release",()=>{if(schermSlot===s)schermSlot=null})}catch{}finally{schermVraag=false}
 if(!schermNodig())houdSchermAan()
}

document.addEventListener("visibilitychange",()=>{houdSchermAan()});
