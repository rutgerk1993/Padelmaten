"use strict";
/* Je profiel alvast afmaken terwijl je op toelating wacht: foto, plek op de baan, uitleg, avonden en meldingen */

const STAPPEN47=["mail","pin","naam","foto","plek","werkt","dagen","meld"];
const KANT47=[["left","Links"],["right","Rechts"],["both","Allebei"]],STIJL47=[["Aanvaller","Dicht bij het net"],["Verdediger","Achterin, bij het glas"],["Allrounder","Waar het nodig is"],["Ik ontdek het nog","Van alles wat"]];
const sleutel47=()=>"pm-profiel47-"+uid,LEEG47={foto:"",kant:"",stijl:"",dagen:[],meld:false,gezien:false,af:false};
const DATAFOTO47=/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

/* wat iemand kiest staat meteen op de telefoon; met de aanvraag gaat het mee naar de groep */
function profiel47(){let p=null;try{p=JSON.parse(localStorage.getItem(sleutel47())||"null")}catch{}return {...LEEG47,...(p&&typeof p==="object"?p:concept47)}}
let concept47={};
function zetProfiel47(x){const p={...profiel47(),...x};concept47=p;try{localStorage.setItem(sleutel47(),JSON.stringify(p))}catch{}return p}

/* alleen wat klopt gaat door, ook als het van een andere telefoon komt */
function schoon47(p){
 const d=[...new Set(Array.isArray(p?.dagen)?p.dagen:[])].filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).sort().slice(0,40),uit={};
 if(typeof p?.foto==="string"&&p.foto.length<=60000&&DATAFOTO47.test(p.foto))uit.foto=p.foto;
 if(["left","right","both"].includes(p?.kant))uit.kant=p.kant;
 if(["Aanvaller","Verdediger","Allrounder"].includes(p?.stijl))uit.stijl=p.stijl;
 if(d.length)uit.dagen=d;
 return uit
}
const aanvraagRef47=()=>groupRef.collection("aanvragen").doc(uid);

/* met oude databaseregels gaat de aanvraag zonder profiel door; dan blijft het op deze telefoon staan */
async function schrijfAanvraag47(naam){
 const photo=googleAvatar(),basis=()=>({naam,at:serverTime(),stand:"wacht",...(photo?{photo}:{})}),extra=schoon47(profiel47());
 if(Object.keys(extra).length)try{await aanvraagRef47().set({...basis(),profiel:extra});return}catch(e){if(e?.code!=="permission-denied")throw e}
 await aanvraagRef47().set(basis())
}
async function stuurProfiel47(){
 if(!online||!personal()||active()||!Object.keys(schoon47(profiel47())).length)return;
 try{const s=await aanvraagRef47().get();if(s.exists&&s.data().stand==="wacht")await schrijfAanvraag47(s.data().naam)}catch(e){console.warn("Profiel blijft op dit toestel",e?.code)}
}

/* ---------- de stappen ---------- */
const kanPush47=()=>"Notification" in window&&"serviceWorker" in navigator&&"PushManager" in window;
const pushStand47=()=>ios26()||!kanPush47()?"beginscherm":Notification.permission;
const letters47=()=>((profiel47().naam||aanvraag45?.naam||me()?.name||name27||"PM").trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("")||"PM").toUpperCase();
const wieBen47=()=>({foto:profiel47().foto||(active()?photo131(uid):""),letters:letters47()});

function kalender47(gekozen){
 const l=days(),leeg=(dateObj(l[0]).getDay()+6)%7;
 return '<div class="kal47">'+["ma","di","wo","do","vr","za","zo"].map(x=>'<small>'+x+'</small>').join("")+'<span></span>'.repeat(leeg)+l.map((d,i)=>'<button type="button" data-dag47="'+d+'" aria-pressed="'+gekozen.includes(d)+'" aria-label="'+E(dt(d))+'" style="--i:'+i+'">'+(d.slice(8)==="01"||!i?'<em>'+E(dt(d,{month:"short"}).replace(".",""))+'</em>':"")+Number(d.slice(8))+'</button>').join("")+'</div>'
}
const tel47=n=>n?n+(n===1?" avond":" avonden")+" gekozen":"Nog niets gekozen";

function stapHtml47(step,{kop,vak}){
 const p=profiel47(),knop=(t,a="verder",c="go27")=>'<button type="button" class="'+c+'" data-doe47="'+a+'">'+t+'</button>',later='<button type="button" class="x46 grijs46" data-doe47="later">Later doen</button>';
 if(step==="foto")return '<div class="mid46">'+kop("Laat je gezicht zien","Dan weet iedereen wie er op de baan staat.")+'</div><div class="foto47'+(p.foto?" heeft47":"")+'" id="preview131">'+(p.foto?'<img src="'+E(p.foto)+'" alt="Jouw foto">':'<b aria-hidden="true">'+E(letters47())+'</b>')+'</div><p class="fotohulp47" id="lead28"></p><label class="zoom28" hidden id="zoom28"><span>Inzoomen</span><input type="range" min="100" max="400" value="100" aria-label="Inzoomen"></label><input id="file131" type="file" accept="image/*" hidden><p id="fileState131" role="status"></p><button type="button" hidden id="savePhoto131"></button>'+knop(p.foto?"Andere foto kiezen":"Foto kiezen","kies","s46").replace('class="s46"','class="s46" id="pick28"')+knop("Verder")+later;
 if(step==="plek")return kop("Waar sta jij?","Je maten zien dit op je spelerskaart.")+'<div class="baan47" id="baan47"></div><div class="seg47" role="group" aria-label="Kant van de baan"><u aria-hidden="true"></u>'+KANT47.map(([k,t])=>'<button type="button" data-kant47="'+k+'" aria-pressed="'+(p.kant===k)+'">'+t+'</button>').join("")+'</div><div class="stijl47" role="group" aria-label="Speelstijl">'+STIJL47.map(([k,t])=>'<button type="button" data-stijl47="'+k+'" aria-pressed="'+(p.stijl===k)+'"><b>'+(k==="Ik ontdek het nog"?"Weet ik nog niet":k)+'</b><small>'+t+'</small></button>').join("")+'</div>'+knop("Verder")+later;
 if(step==="werkt")return kop("Zo werkt het","Drie dingen, meer is het niet.")+[['<span class="kan47"><span>Ik kan</span><span>✓ Ik kan</span></span>',"Tik op Ik kan","Je staat er meteen op."],['<span class="vier47">'+["A","B","C","J"].map(x=>'<i>'+x+'</i>').join("")+'</span>',"Met vier is het rond","Nummer vijf is de eerste reserve."],['<span class="uur47">19:00<em>Baan 3</em></span>',"Eén boekt de baan","Iedereen krijgt een seintje en betaalt zijn deel."]].map(([b,t,u],i)=>'<div class="uitleg47" style="--i:'+i+'"><div aria-hidden="true">'+b+'</div><p><b>'+t+'</b>'+u+'</p></div>').join("")+knop("Snap ik");
 if(step==="dagen")return kop("Wanneer kun je?","Tik op de avonden waarop je mee wilt doen.")+vak(kalender47(p.dagen))+'<p class="tel47" id="tel47" role="status">'+tel47(p.dagen.filter(d=>days().includes(d)).length)+'</p>'+knop("Verder")+later;
 if(step==="meld"){const s=pushStand47();return '<div class="mid46"><div class="bel47" aria-hidden="true">'+ic28("bell",66)+'</div>'+kop("Mis geen vrije plek",s==="granted"?"Meldingen staan aan op deze telefoon.":s==="denied"?"Je telefoon blokkeert meldingen van PadelMaten. Je zet ze aan bij de instellingen van je telefoon.":s==="beginscherm"?ios26()?"Op een iPhone werkt dit vanaf je beginscherm.":"Meldingen werken niet in deze browser. Dat kan later op je telefoon.":"Je krijgt een seintje als jullie met vier zijn of als er een plek vrijkomt.")+'</div>'+(ios26()?vak(stappen36()):'<div class="mel47" aria-hidden="true"><img src="pm200-192.png" alt=""><span><b>Jullie zijn compleet!</b>Donderdag met Alex, Bo, Chris en jij</span></div>')+(s==="default"?knop("Zet meldingen aan","meld")+later:knop("Verder"))}
 const n=p.dagen.filter(d=>days().includes(d)).length,recap=[p.stijl&&p.stijl!=="Ik ontdek het nog"&&p.stijl,n&&n+(n===1?" avond":" avonden"),pushStand47()==="granted"&&"Meldingen aan"].filter(Boolean);
 return '<div class="mid46"><div class="duo47" aria-hidden="true"></div>'+kop("Je bent klaar"+(aanvraag45?.naam||name27?", "+E((aanvraag45?.naam||name27).split(" ")[0]):""),active()?"Je hoort er al bij. We zetten je keuzes meteen goed.":"De beheerder laat je toe. Open je de app daarna, dan staat alles voor je klaar.")+'</div>'+(recap.length?'<p class="recap47">'+recap.map(x=>'<span>'+E(x)+'</span>').join("")+'</p>':"")+knop(active()?"Naar Home":"Klaar","klaar")+(active()?"":'<button type="button" class="s46" data-doe47="app">App de beheerder</button>')
}

let baanTik47=null;
function naStap47(step){
 baanTik47=null;
 if(step==="foto"){crop28=null;zetProfiel47({gezien:true});try{localStorage.setItem("pm-face28",JSON.stringify({n:1,d:today()}))}catch{}}
 if(step==="plek"){baanTik47=baan47($("baan47"),()=>profiel47(),wieBen47);schuif47()}
 if(step==="meld")try{localStorage.setItem("pm-push26",today())}catch{}
}
function schuif47(){const g=body27.querySelector(".seg47"),i=KANT47.findIndex(([k])=>k===profiel47().kant);if(g){g.style.setProperty("--k",Math.max(0,i));g.classList.toggle("leeg47",i<0)}}

const volgende47=step=>STAPPEN47[STAPPEN47.indexOf(step)+1]||"klaar";
async function doe47(wat){
 const nu=step27;
 if(wat==="kies"){$("file131").click();return}
 if(wat==="app"){shareText("Hoi! Ik heb me aangemeld bij PadelMaten als "+(aanvraag45?.naam||name27||"nieuwe speler")+". Laat je me toe? Dat kan in de app bij Profiel, Beheer, Spelers.");return}
 if(wat==="meld"){
  let r="default";try{r=await Notification.requestPermission()}catch{}
  zetProfiel47({meld:r==="granted"});if(r!=="granted"){page27("meld");if(r==="default")fail27("Je hebt nog niets gekozen. Het kan ook later, in je profiel.");return}
  page27("klaar");return
 }
 if(wat==="klaar"){zetProfiel47({af:true});request27(async()=>{if(active())await pasToe47();else await stuurProfiel47();busy27=false;await pmEnter(true);render()});return}
 if(wat==="verder"&&nu==="foto"&&crop28){const v=bake28();if(!v){fail27("Deze foto lukt niet. Kies een andere.");return}zetProfiel47({foto:v})}
 if(wat==="verder"&&nu==="meld")zetProfiel47({meld:pushStand47()==="granted"});
 crop28=null;page27(volgende47(nu));if(["foto","plek","dagen"].includes(nu)&&wat==="verder")stuurProfiel47()
}
body27.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b||busy27)return;const d=b.dataset;
 if(d.doe47)return void doe47(d.doe47);
 if(d.kant47){zetProfiel47({kant:d.kant47});for(const x of body27.querySelectorAll("[data-kant47]"))x.setAttribute("aria-pressed",x===b);schuif47();baanTik47?.();return}
 if(d.stijl47){zetProfiel47({stijl:d.stijl47});for(const x of body27.querySelectorAll("[data-stijl47]"))x.setAttribute("aria-pressed",x===b);baanTik47?.();return}
 if(d.dag47){const p=profiel47(),aan=!p.dagen.includes(d.dag47),l=aan?[...p.dagen,d.dag47]:p.dagen.filter(x=>x!==d.dag47);zetProfiel47({dagen:l});b.setAttribute("aria-pressed",aan);$("tel47").textContent=tel47(l.filter(x=>days().includes(x)).length);if(motion14()&&b.animate)b.animate([{scale:.86},{scale:1.12},{scale:1}],{duration:280,easing:"ease-out"})}
});

/* ---------- toegelaten: alles staat klaar ---------- */
let toe47=false;
const klaarSleutel47=()=>"pm-toe47-"+uid;
async function pasToe47(){
 if(toe47||!online||zonderNet||voorlopig36||!personal()||!active())return;toe47=true;
 let af=false,lokaal=false;try{af=!!localStorage.getItem(klaarSleutel47());lokaal=!!localStorage.getItem(sleutel47())}catch{}
 if(af&&!lokaal)return;
 let ver=null;if(!af)try{const s=await aanvraagRef47().get();if(s.exists&&s.data().stand==="ja")ver=s.data()}catch{toe47=false;return}
 const eigen=lokaal?profiel47():{},p={...schoon47(ver?.profiel),...schoon47(eigen)},goed=async fn=>{try{await fn();return true}catch(e){console.warn("Voorkeur niet bewaard",e?.code||e?.message);return false}};
 let n=0;
 if(p.foto&&!photo131(uid))await goed(()=>groupRef.collection("cards13").doc(uid).set({image:p.foto},{merge:true}));
 if(p.stijl){saveStyle27(p.stijl);if(!changes34[uid]?.style)await goed(()=>groupRef.collection("style20").doc(uid).set({style:p.stijl}))}
 if(p.kant&&!me()?.playPrefs25)await goed(()=>memberRef().update({playPrefs25:{max:7,rest:false,hand:"",side:p.kant}}));
 for(const d of p.dagen||[]){const m=matchAt(d);if(!days().includes(d)||signupKind(m)||m?.booker||matches["day-"+d]?.cancelled)continue;if(await goed(()=>setAvailable(d,"yes",{absolute:true,confirmed:true})))n++}
 if(eigen.meld&&kanPush47()&&Notification.permission==="granted")await goed(async()=>{await registerPush();bell26()});
 if(ver)await goed(()=>aanvraagRef47().delete());
 try{localStorage.setItem(klaarSleutel47(),"1");localStorage.removeItem(sleutel47())}catch{}concept47={};
 if(ver||lokaal){notice("Welkom bij de groep!"+(n?" Je staat op "+n+(n===1?" avond.":" avonden."):""));render()}
}

/* dezelfde baan bij Speelstijl en voorkeuren: hij volgt wat je aantikt */
let plekTik47=null;
function plekBaan47(){
 const v=$("plekbaan47");if(!v||v.firstChild||!v.closest)return;const f=v.closest("form"),w=n=>f?.querySelector('[name="'+n+'"]:checked')?.value||"";
 plekTik47=baan47(v,()=>({kant:w("side"),stijl:w("style")}),()=>({foto:photo131(uid),letters:(nameOf(uid)||"PM").trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}))
}
document.addEventListener("change",e=>{if(e.target.form?.id==="prefsForm25")plekTik47?.()});

/* na elke verversing: een nieuwe speler gaat vanzelf verder met zijn profiel */
function na47(){
 plekBaan47();
 if(!online||!loaded||booting30||!personal()||startPM.open||leaving20)return;
 if(active()){if(mirrorReady.matches&&!toe47)setTimeout(pasToe47,0);return}
 if(aanvraag45?.stand==="wacht"&&!naamOpen45&&!profiel47().gezien){zetProfiel47({gezien:true});setTimeout(()=>{if(!active()&&!startPM.open&&!$("modal").open)open27("foto")},700)}
}
