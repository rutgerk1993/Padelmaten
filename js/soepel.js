"use strict";
/* Voelt als een iPhone-app: meteen open, direct antwoord, terugvegen, en kiezen zonder internet */

/* ---------- openen: de bewaarde planning staat er meteen, de echte gegevens volgen ---------- */
let voorlopig36=0,vroeg36=null,stil36=null,welkom36=false,kalm36=false,geraamte36=0;
const wachters36=[];

/* zet de bewaarde stand klaar; geeft false als die er niet is, te oud is of van een ander */
function legStand36(d){
 uid=d.uid;authUser={uid,isAnonymous:false,displayName:d.naam,providerData:[],getIdToken:async()=>{throw Error(GEEN_NET)}};
 root=d.root;people=d.people;matches=d.matches;cards13=d.cards13||{};teams13=d.teams13||{};signals13=d.signals13||{};totals131=d.totals131||{};sessions16=d.sessions16||{};offsets16=d.offsets16||{};claims12=d.claims12||{};pays12=d.pays12||{};changes34=d.changes34||{};tellers=d.tellers||{};codes48=d.codes48||{};
 bron36=matches;bronP36=people
}

async function leesStand36(){
 if(dicht46())return null;let d;try{d=await kluis("readonly",s=>s.get(group))}catch{}
 return d?.uid&&d.people?.[d.uid]?.active&&d.matches&&d.root?d:null
}

async function toonVoorlopig36(){
 if(!online||navigator.onLine===false)return false;
 const d=await leesStand36();if(!d||Date.now()-d.at>7*86400000||authUser)return false;
 legStand36(d);voorlopig36=d.at;startupError="";loaded=true;await laadWachtrij36();
 setTimeout(()=>{if(voorlopig36)netBalk()},6000);
 return true
}

/* de telefoon blijkt niet (meer) ingelogd als deze speler */
async function vergeet36(){
 voorlopig36=0;people={};matches={};bron36=bronP36=null;cards13={};teams13={};signals13={};totals131={};sessions16={};offsets16={};claims12={};pays12={};changes34={};tellers={};codes48={};wens36.clear();
 focusMatch=empty20=livePage16="";tab="home";welkom36=true;loaded=false;await wisStand()
}

const nogNiet36=()=>!!voorlopig36||online&&!!root&&personal()&&!removedAccount101&&!loadFailure32&&!!waiting32();

/* bij elke verversing: zijn de echte gegevens er al? */
function echt36(){
 if(voorlopig36&&(removedAccount101||loadFailure32||zonderNet||mirrorReady.players&&(!active()||mirrorReady.matches))){voorlopig36=0;netBalk()}
 if(wachters36.length&&!nogNiet36())for(const f of wachters36.splice(0))f()
}

function wachtEcht36(ms=12000){return nogNiet36()?new Promise(ok=>{wachters36.push(ok);setTimeout(ok,ms)}):Promise.resolve()}

/* bladeren kan altijd; iets wijzigen wacht tot de echte gegevens er zijn, de tik wordt onthouden */
const VRIJ36=new Set(["tab","profile","detailback","show","selectday","guestday","month","all13","filter","paint","availability","brand20","preview20","plan20","prev15","next15","week13","close","reload","signin","yes15","maybe15","clear15","join","dayjoin","newyes20","newmaybe20","maybe20","unmaybe20","daystatus","ticket31","expand16","namen37","kopie48","avond48","alles48","soort41","baan41","tekst41","app41","nee41"]);
let klikNa36=0;
function later36(b){
 const {action,id}=b.dataset,nr=++klikNa36;b.classList.add("bezig36");
 wachtEcht36().then(()=>{if(nr!==klikNa36)return;b.classList.remove("bezig36");if(nogNiet36()){notice("Geen verbinding. Probeer het zo nog eens.");return}
  [...document.querySelectorAll("[data-action]")].find(x=>x.dataset.action===action&&x.dataset.id===id&&!x.closest("[inert]"))?.click()})
}

/* de opening: de eerste keer in het geheel, daarna kort */
function opening36(){
 if(!motion14())return 300;
 try{const v=localStorage.getItem("pm-intro36"),nu=today();localStorage.setItem("pm-intro36",nu);return v===null?2200:v===nu?850:1500}catch{return 2000}
}

/* lege vormen van Home, alleen als er nog niets op de telefoon staat */
function geraamteHtml36(){
 geraamte36||=performance.now();
 return '<div class="geraamte36" role="status" aria-label="Je speelavonden ophalen"><i class="r36"></i><div class="w36">'+"<i></i>".repeat(7)+'</div><i class="k36"></i><i class="r36"></i><i class="l36"></i><i class="l36"></i></div>'
}

/* ---------- een nieuwe versie openen zonder dat je er iets van merkt ---------- */
function herlaad36(){
 try{sessionStorage.setItem("pm-stil36",JSON.stringify({at:Date.now(),s:vak36(),y:scrollY}))}catch{}
 location.reload()
}

function leesStil36(){
 try{const x=JSON.parse(sessionStorage.getItem("pm-stil36")||"null");sessionStorage.removeItem("pm-stil36");return x&&Date.now()-x.at<60000&&x.s?x:null}catch{return null}
}

/* hooguit eens per tien minuten dezelfde versie proberen, en nooit onder je vingers */
let werkBij36Loopt=false;
function werkBij36(v){
 try{const x=JSON.parse(sessionStorage.getItem("pm-nieuw36")||"null");if(x?.v===v&&Date.now()-x.at<600000)return}catch{}
 if(werkBij36Loopt)return;werkBij36Loopt=true;
 const kan=()=>{
  if(document.hidden||bezig35()||Date.now()-touched28<3000)return setTimeout(kan,3000);
  try{sessionStorage.setItem("pm-nieuw36",JSON.stringify({v,at:Date.now()}))}catch{}
  herlaad36()
 };kan()
}

/* ---------- direct antwoord: jouw keuze staat er meteen, de database volgt ---------- */
const wens36=new Map;
let bron36=null,bronP36=null;

function echteMatches36(x){bron36=x;legWens36()}
function echteMensen36(x){bronP36=x;legWens36()}

function legWens36(){
 if(bron36)matches=wens36.size?{...bron36}:bron36;
 if(bronP36)people=wens36.size?{...bronP36}:bronP36;
 for(const [d,w] of [...wens36]){
  const m=matches[w.id];
  if(w.klaar&&signupKind(m)===w.v||d<today()&&!w.wacht){wens36.delete(d);continue}
  if(m?.cancelled||!m&&!w.v)continue;
  const b=m||{...blankMatch(d,"",uid),club:w.club||"Locatie flexibel",duration:w.duration||90};
  matches[w.id]=b;matches[w.id]={...b,...(m?choiceDelta({...b,id:w.id},w.v,uid,w.at):choiceDeltaStap1(b,w.v,uid,w.at))};
  const p=people[uid];if(p){const av={...(p.availability||{})};if(w.v)av[d]=w.v;else delete av[d];people[uid]={...p,availability:av}}
 }
}

const netFout36=e=>["unavailable","deadline-exceeded"].includes(e?.code)||[TRAAG35,GEEN_NET].includes(e?.message);

/* waarom iemand zich nu niet kan afmelden */
function magWeg36(m,value){
 if(!m||value==="yes"||!bookedFor(m,uid))return;
 const b=myCourt12(m);vast35(b);
 if(open16(b)&&sessions16[id13(m.id,b.n)])throw Error("De score loopt al. Houd de opstelling tijdens de speelavond gelijk.");
 if(off16(b,uid)?.state==="ok")throw Error("De kosten zijn al verrekend. Overleg met de boeker voordat je de bezetting wijzigt.");
 if(off16(b,uid)||pending12(b,uid))throw Error("Je hebt je betaling al gemeld. Trek die melding eerst in bij Kosten en overleg met de boeker.")
}

async function setAvailable(d,v=paint,opt={}){
 if(v==="view"||!online)return setAvailableStap1(d,v,opt);
 if(!requireName()||!dateValid(d)||d<today()||d>=shift(today(),horizon()))return;
 /* de keuze staat vast op het moment van tikken, niet als hij aan de beurt is */
 const m=opt.matchId&&matches[opt.matchId]?{...matches[opt.matchId],id:opt.matchId}:matchAt(d);
 if(!opt.absolute){const was=calendarKind(d);v=was===v&&!(["yes","maybe"].includes(v)&&!signupKind(m))?"":v}
 /* op een vaste dag betekent wissen: deze keer niet, anders zet de robot je er weer op */
 if(!v&&isVast45(d))v="no";
 magWeg36(m,v);
 if(!opt.confirmed&&!askedLeave(m,v))return;
 const w={v:["yes","maybe"].includes(v)?v:"",ruw:v,id:m?.id||"day-"+d,at:Date.now(),club:opt.club||"",duration:opt.duration||0,geboekt:!!m?.booker},mine=Symbol();
 if(geenNet()){
  if(m&&!w.v&&bookedFor(m,uid))throw Error("Afmelden voor een geboekte avond kan alleen met internet.");
  w.wacht=true;selectedDay=d;wens36.set(d,w);legWens36();await bewaarWachtrij36();buzz14();notice("Je keuze voor "+dt(d)+" is bewaard. Hij wordt verstuurd zodra de app weer internet heeft.");render();return true
 }
 want27.set(d,mine);wens36.set(d,w);legWens36();selectedDay=d;if(w.v)buzz14();render();setTimeout(()=>{if(wens36.get(d)===w&&!w.klaar)render()},1300);
 const o={...opt,absolute:true,confirmed:true,vrij45:!w.v&&!!m&&bookedFor(m,uid)};
 try{
  const ok=await inRow27(()=>want27.get(d)!==mine?"oud":again27(()=>setAvailableStap1(d,v,o)));
  if(ok==="oud")return;
  if(wens36.get(d)===w){if(!ok)wens36.delete(d);else{w.klaar=true;setTimeout(()=>{if(wens36.get(d)===w){wens36.delete(d);legWens36();render()}},5000)}legWens36()}
  return ok
 }catch(e){
  if(wens36.get(d)!==w)return;
  if(netFout36(e)&&!(m&&!w.v&&bookedFor(m,uid))){w.wacht=true;nogEens36=Date.now()+8000;await bewaarWachtrij36();notice("Slechte verbinding. Je keuze is bewaard en wordt verstuurd zodra het kan.");render();return true}
  wens36.delete(d);legWens36();render();throw e
 }
}

/* aan- en afmelden houdt de rest van de app niet op */
async function kiesWerk36(fn){try{await fn();render()}catch(e){notice(errtext(e),true);render();console.error(e);meldFout(e,"knop")}}

function wacht36(d){
 const w=wens36.get(d);if(!w||w.klaar)return "";
 return w.wacht?'<small class="wacht36" role="status">Wacht op internet, je keuze is bewaard</small>':Date.now()-w.at>1200?'<small class="wacht36" role="status">Wordt opgeslagen…</small>':""
}

/* ---------- keuzes die nog verstuurd moeten worden ---------- */
let nogEens36=0,stuurt36=false,rijGeladen36=false;
const rijSleutel36=()=>group+"|wachtrij";

function bewaarWachtrij36(){
 const a=[...wens36].filter(([,w])=>w.wacht).map(([d,{v,ruw,id,at,club,duration,geboekt}])=>({d,v,ruw,id,at,club,duration,geboekt}));
 return kluis("readwrite",s=>a.length?s.put({uid,a},rijSleutel36()):s.delete(rijSleutel36())).catch(()=>{})
}

async function laadWachtrij36(){
 rijGeladen36=true;let r;try{r=await kluis("readonly",s=>s.get(rijSleutel36()))}catch{}
 if(!r||r.uid!==uid)return;
 for(const {d,...w} of r.a)if(!wens36.has(d))wens36.set(d,{...w,wacht:true});
 legWens36()
}

async function verstuur36(){
 if(stuurt36||!online||geenNet()||voorlopig36||booting30||!personal()||!active()||!mirrorReady.matches||Date.now()<nogEens36)return;
 stuurt36=true;
 try{
  if(!rijGeladen36){await laadWachtrij36();if(wens36.size)render()}
  const rij=[...wens36].filter(([,w])=>w.wacht);if(!rij.length)return;
  const mis=[];
  for(const [d,w] of rij){
   if(wens36.get(d)!==w)continue;
   const m=bron36?.[w.id],waarom=d<today()||m&&matchFinished(m)?"de avond is voorbij":m?.cancelled?"de avond gaat niet door":m?.booker&&!w.geboekt&&signupKind(m)!==w.v?"er is intussen een baan geboekt":"";
   if(waarom){wens36.delete(d);legWens36();mis.push(dt(d)+": "+waarom);continue}
   try{await setAvailable(d,w.ruw,{matchId:m?w.id:undefined,absolute:true,confirmed:true,...(w.club?{club:w.club}:{}),...(w.duration?{duration:w.duration}:{})})}catch(e){mis.push(dt(d)+": "+errtext(e))}
   if(geenNet()||Date.now()<nogEens36)break
  }
  await bewaarWachtrij36();render();
  if(mis.length&&!$("modal").open)modal(head("Niet doorgegeven")+'<p>Deze keuze'+(mis.length>1?"s konden":" kon")+' niet meer worden verwerkt:</p><p>'+mis.map(E).join("<br>")+'</p><p>Kijk bij Planning of het nog klopt.</p>'+B("Begrepen","close","","wide"))
 }finally{stuurt36=false}
}
setInterval(verstuur36,9000);
window.addEventListener("online",()=>{nogEens36=0;setTimeout(verstuur36,600)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){nogEens36=0;setTimeout(verstuur36,600)}});

/* ---------- terugvegen en de terugknop van de telefoon ---------- */
let stapel36=[],plek36=0,loopt36=0,tabPlek36={};
const sessie36=Math.random().toString(36).slice(2,10);
try{history.scrollRestoration="manual"}catch{}

const vak36=()=>({tab,focusMatch,empty20,profilePage,livePage16,all131,week13,offset15,selectedDay,monthCursor,filter,return11});

function zetVak36(s){
 tab=s.tab||"home";focusMatch=s.focusMatch&&matches[s.focusMatch]&&!matches[s.focusMatch].cancelled?s.focusMatch:"";empty20=s.empty20||"";profilePage=s.profilePage||"main";livePage16=s.livePage16||"";all131=!!s.all131;
 week13=s.week13>=today()?s.week13:"";offset15=s.offset15||0;selectedDay=s.selectedDay||"";monthCursor=s.monthCursor||"";filter=s.filter||"all";return11=s.return11||null;edit13="";route12=false
}

/* hoe heet het scherm dat nu te zien is */
function naam36(){
 const dag=focusMatch?matches[focusMatch]?.date||focusMatch:empty20;
 if(dag)return "dag|"+tab+"|"+dag;
 if(tab==="home"&&livePage16)return "score|"+livePage16;
 if(tab==="home"&&all131)return "lijst|";
 return tab==="me"?"me|"+profilePage:tab==="radar"?"radar|":"tab|"+tab
}

function houdBij36(){
 if(loopt36||!loaded||booting30||!root||startPM.open||!window.history?.pushState)return;
 const n=naam36(),s=vak36(),soort=x=>x.split("|")[0],hoofd=soort(n)==="tab";
 if(!stapel36.length){
  const basis=TABS26.includes(tab)?tab:"home";
  stapel36=[{n:"tab|"+basis,s:{...s,tab:basis,focusMatch:"",empty20:"",livePage16:"",all131:false,profilePage:"main"},y:0}];plek36=0;
  history.replaceState({p36:sessie36,i:0},"")
 }
 const top=stapel36[plek36];
 if(top.n===n){top.s=s;return}
 const eerder=hoofd?0:stapel36.slice(0,plek36).map(x=>x.n).lastIndexOf(n);
 if(eerder>=0){
  const stap=plek36-eerder;plek36=eerder;stapel36[eerder]={n,s,y:stapel36[eerder].n===n?stapel36[eerder].y:0};
  if(stap)ga36(-stap);return
 }
 /* van avond naar avond vegen is hetzelfde scherm */
 if(soort(n)==="dag"&&soort(top.n)==="dag"&&top.s.tab===tab||n==="me|main"&&top.n==="me|feed"){stapel36[plek36]={n,s,y:0};return}
 stapel36.length=plek36+1;stapel36.push({n,s,y:0});plek36++;
 history.pushState({p36:sessie36,i:plek36},"")
}

/* zelf teruglopen in de geschiedenis: het scherm staat al goed */
function ga36(n){loopt36=setTimeout(()=>{loopt36=0;houdBij36()},900);history.go(n)}

window.addEventListener("popstate",e=>{
 if(loopt36){clearTimeout(loopt36);loopt36=0;houdBij36();return}
 if(!loaded||booting30||!stapel36.length||startPM.open)return;
 const st=e.state;
 if(!st||st.p36!==sessie36){
  /* een stap van voor het herladen: begin opnieuw bij Home */
  stapel36=[];zetVak36({tab:"home"});if($("modal").open)$("modal").close();render();window.scrollTo(0,0);return
 }
 if($("modal").open){const terug=st.i<plek36;$("modal").close();if(terug&&!e.hasUAVisualTransition){ga36(plek36-st.i);return}}
 const x=stapel36[st.i];if(!x){ga36(plek36-st.i);return}
 plek36=st.i;zetVak36(x.s);
 /* heeft de iPhone de beweging zelf al getekend, dan niet nog een keer */
 kalm36=!!e.hasUAVisualTransition;clearTimeout(pend26);hold26=0;
 try{render()}finally{if(kalm36)setTimeout(()=>{kalm36=false},80)}
 window.scrollTo(0,x.y||0)
});

/* ---------- scrollen: de plek onthouden, en niets laten verspringen onder je vinger ---------- */
let rolt36=0,vinger36=0,tik36At=0,rolKlok36=0;
window.addEventListener("scroll",()=>{
 if(performance.now()-vinger36<2500)rolt36=performance.now();
 if(rolKlok36)return;rolKlok36=requestAnimationFrame(()=>{rolKlok36=0;if(!loaded||booting30||loopt36)return;const n=naam36(),top=stapel36[plek36];if(top?.n===n)top.y=scrollY;if(n==="tab|"+tab)tabPlek36[tab]=scrollY})
},{passive:true});
document.addEventListener("touchmove",()=>{vinger36=performance.now()},{passive:true});
document.addEventListener("click",()=>{tik36At=performance.now()},true);
const scrolt36=()=>performance.now()-rolt36<160&&performance.now()-tik36At>500;

/* ---------- vensters van onderaf: omlaag vegen om te sluiten ---------- */
let trek36=null,vuil36=false;
(()=>{
 const M=$("modal");if(!M)return;
 M.addEventListener("input",()=>{vuil36=true});
 /* een bericht dat achter dit venster wachtte, komt nu */
 M.addEventListener("close",()=>setTimeout(()=>{if(!M.open&&loaded&&!booting30)sendLater27()},60));
 M.addEventListener("touchstart",e=>{
  trek36=null;if(e.touches.length!==1||busyc||e.target.closest?.("input,textarea,select,canvas,.stage28"))return;
  for(let el=e.target;el&&el.nodeType===1;el=el.parentElement){if(el.scrollTop>0)return;if(el===M)break}
  const t=e.touches[0];trek36={x:t.clientX,y:t.clientY,d:0,pts:[[performance.now(),t.clientY]]}
 },{passive:true});
 M.addEventListener("touchmove",e=>{
  const g=trek36;if(!g)return;const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(!g.aan){if(Math.hypot(dx,dy)<7)return;if(dy<=0||Math.abs(dx)>dy||e.touches.length!==1||!e.cancelable){trek36=null;return}g.aan=true;g.y+=7}
  if(e.cancelable)e.preventDefault();g.pts.push([performance.now(),t.clientY]);if(g.pts.length>6)g.pts.shift();
  const d=Math.max(0,t.clientY-g.y);g.d=vuil36?d*.25:d;M.style.transform="translate3d(0,"+g.d+"px,0)"
 },{passive:false});
 const los=()=>{
  const g=trek36;trek36=null;if(!g?.aan)return;
  const a=g.pts[0],b=g.pts.at(-1),v=performance.now()-b[0]>90?0:(b[1]-a[1])/Math.max(1,b[0]-a[0]),weg=!vuil36&&(g.d>130||v>.5&&g.d>24),van="translate3d(0,"+g.d+"px,0)",h=Math.max(200,innerHeight-box26(M).top+g.d);
  M.style.transform="";
  const an=play26(M,[{transform:van},{transform:weg?"translate3d(0,"+h+"px,0)":"none"}],weg?duur36(h-g.d,v):340,0,weg?veer36(v,h-g.d):veer36(0,1),weg?"both":"backwards");
  if(!weg){if(vuil36&&g.d>12)notice("Je hebt iets ingevuld. Gebruik het kruisje om te sluiten.");return}
  const sluit=()=>{an?.cancel();if(M.open)M.close()};an?an.finished.then(sluit,()=>{}):sluit()
 };
 M.addEventListener("touchend",los,{passive:true});M.addEventListener("touchcancel",los,{passive:true})
})();

/* ---------- verende beweging die doorgaat met de snelheid van je vinger ---------- */
const kanVeer36=!!window.CSS?.supports?.("transition-timing-function","linear(0,1)");
/* tijd die past bij de afstand (px) en de snelheid (px per ms) */
const duur36=(px,v)=>Math.round(Math.max(180,Math.min(420,1.9*Math.abs(px)/Math.max(Math.abs(v),.9))));
function veer36(v=0,px=1,ms=0){
 if(!kanVeer36)return EASE26;
 const T=ms||duur36(px,v),v0=Math.min(8.5,Math.abs(v)*T/Math.max(1,Math.abs(px))),w=9,p=[];
 for(let i=0;i<=24;i++){const t=i/24;p.push(i===24?1:+(1-(1+(w-v0)*t)*Math.exp(-w*t)).toFixed(4))}
 return "linear("+p.join(",")+")"
}

/* ---------- toetsenbord: het venster en de knop blijven erboven ---------- */
(()=>{
 const vv=window.visualViewport,h=document.documentElement;if(!vv)return;
 const pas=()=>{
  const veld=document.activeElement?.matches?.("input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select"),kb=veld&&vv.scale<1.05?Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)):0,aan=kb>100,was=h.classList.contains("toets36");
  h.classList.toggle("toets36",aan);h.style.setProperty("--toets36",(aan?kb:0)+"px");
  if(aan&&!was)setTimeout(()=>{const el=document.activeElement;if(el&&$("modal").contains(el))el.scrollIntoView({block:"center"})},60)
 };
 vv.addEventListener("resize",pas);vv.addEventListener("scroll",pas);document.addEventListener("focusout",()=>setTimeout(pas,80))
})();
/* Enter gaat bij boeken naar het volgende veld in plaats van meteen op te slaan */
document.addEventListener("keydown",e=>{
 const el=e.target;if(e.key!=="Enter"||e.isComposing||el.form?.id!=="bookform"||!el.matches("input"))return;e.preventDefault();
 const a=[...el.form.elements].filter(x=>x.matches("input:not([type=hidden]),select")&&x.offsetParent&&!x.disabled),n=a[a.indexOf(el)+1];if(n)n.focus();else el.blur()
});

/* ---------- een tikje op de iPhone: alleen een echte schakelaar onder je vinger geeft dat ---------- */
const TIK36=/iPhone/.test(navigator.userAgent)&&"switch" in HTMLInputElement.prototype;
function tikje36(el){
 if(!TIK36||!el)return;
 for(const b of el.querySelectorAll('button[data-action="yes15"],button.main28[data-action="join"]')){
  if(b.querySelector(".tik36"))continue;const i=document.createElement("input");i.type="checkbox";i.setAttribute("switch","");i.className="tik36";i.tabIndex=-1;i.setAttribute("aria-hidden","true");b.append(i)
 }
}

/* ---------- het getal op het icoon: ongelezen berichten ---------- */
let teller36=-1;
function telOp36(){
 if(!online||voorlopig36||zonderNet||!personal()||!mirrorReady.players)return;
 const n=Object.values(feed).filter(x=>!x.read).length;if(n===teller36)return;teller36=n;
 try{(n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.())?.catch?.(()=>{})}catch{}
 window.caches?.open("pm-teller").then(c=>c.put("teller",new Response(String(n)))).catch(()=>{})
}

/* ---------- vanaf het beginscherm: vraag de telefoon de gegevens te bewaren ---------- */
const beginscherm36=()=>navigator.standalone===true||!!window.matchMedia?.("(display-mode: standalone)").matches;
let gevraagd36=false;
function vraagBewaren36(){
 if(gevraagd36||!personal()||!mirrorReady.matches||!beginscherm36())return;gevraagd36=true;
 navigator.storage?.persist?.().catch(()=>{})
}

/* na elke verversing */
function na36(){
 echt36();houdBij36();telOp36();vraagBewaren36();tikje36($("view"));
 if(wens36.size||!rijGeladen36)verstuur36();
 const kleur=document.querySelector("#score23")?"#2a1833":"#f7f3f0",t=$("themeColor14");if(t&&t.content!==kleur)t.content=kleur
}
