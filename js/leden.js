"use strict";
/* Leden: vaste speeldagen, wie erbij mag, je account weghalen, en het seintje aan de robot */

/* ---------- seintje: de robot kijkt meteen, in plaats van bij de volgende ronde ---------- */
const ROBOT_ADRES45=/^https:\/\/padelmaten-robot-[a-z0-9-]+(\.[a-z0-9-]+)*\.run\.app$/;
let seinKlok45=0,spiegelAan45=false;

const robotGoogle45=()=>notificationStatus?.plek==="google"&&Date.now()-stamp(notificationStatus.lastRun)<3*3600000;

/* wie nog geen lid is, kan de stand van de robot niet zien; dan volgt het adres uit dat van de banenradar */
function robotAdres45(){
 if(active()){const a=String(notificationStatus?.adres||"");return robotGoogle45()&&ROBOT_ADRES45.test(a)?a:""}
 const m=/^https:\/\/padelmaten-radar24-([a-z0-9]+-[a-z]+\.a\.run\.app)\/radar$/.exec(window.PADEL_RADAR_CONFIG?.url||"");
 return m?"https://padelmaten-robot-"+m[1]:""
}

async function stuurSein45(nog=1){
 const adres=robotAdres45(),wie=authUser;if(!adres||!online||geenNet()||!wie||wie.isAnonymous)return false;
 try{
  const token=await wie.getIdToken(),r=await fetch(adres+"/seintje",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({groep:group})});
  if(r.status===429&&nog){await pause27(3000);return stuurSein45(nog-1)}
  return r.ok
 }catch{return false}
}

function seintje45(){clearTimeout(seinKlok45);seinKlok45=setTimeout(stuurSein45,1200)}

/* na een eigen wijziging: de robot waarschuwen en de planning voor gasten bijwerken */
function gewijzigd45(){seintje45();spiegel45()}

/* wat gasten zien wordt alleen opgehaald als er iets te verversen is */
function spiegel45(){
 if(!online||zonderNet||voorlopig36||!groupRef||!active())return;
 if(!spiegelAan45){
  spiegelAan45=true;
  subOff.push(...["publicPlayers","publicMatches"].map(kind=>(kind==="publicMatches"?groupRef.collection(kind).where("date",">=",today()):groupRef.collection(kind)).onSnapshot(s=>{mirrorData[kind]=mapSnapshot(s);mirrorReady[kind]=true;queueMirror()},e=>{if(e.code!=="permission-denied")syncError(e)})))
 }
 queueMirror()
}

async function wachtSpiegel45(){spiegel45();for(let i=0;i<50&&!Object.values(mirrorReady).every(Boolean);i++)await pause27(100)}

const straks45=()=>robotGoogle45()?"over een minuut":"over een half uur";

/* ---------- databaseregels: staan de goede in Firebase? ---------- */
let regels45=null,regelsBasis47=true;
const REGELS_PAGINA="https://console.firebase.google.com/project/padelmaten/firestore/rules";

async function kijkRegels45(){
 if(!online||!admin()||!active())return;
 const staat=async v=>{try{await groupRef.collection("regels").doc(v).get();return true}catch(e){if(e?.code==="permission-denied")return false;throw e}};
 try{const goed=await staat("48");regelsBasis47=goed||await staat("47");regels45=goed}catch{}
 render()
}

function regelsRij45(){return row28("gear","Databaseregels",regels45===null?"Nog niet gecontroleerd":regels45?"Bij, versie 48":"Let op: er staan oude regels in Firebase","regels45")}

function regelsVenster45(){
 modal('<div class="ruim45">'+head("Databaseregels")+(regels45?'<p>De goede regels staan in Firebase. Je hoeft niets te doen.</p>'+B("Sluiten","close","","main28"):
 '<p>In Firebase staan nog oude regels. '+(regelsBasis47?'De app werkt gewoon, maar de code van de baan, laatst online en de herinnering aan de planning werken nog niet.':'Daardoor werken sommige knoppen niet, zoals nieuwe spelers toelaten.')+'</p><ol class="stappen30"><li>Open het bestand met de regels dat je van Claude kreeg en kopieer alles.</li><li>Open Firebase met de knop hieronder.</li><li>Haal de oude tekst weg, plak de nieuwe en klik op <b>Publiceren</b>.</li></ol><a class="biglink" href="'+REGELS_PAGINA+'" target="_blank" rel="noopener">Firebase openen</a>'+B("Opnieuw controleren","kijk45","","text28"))+'</div>')
}

/* ---------- erbij komen: eerst vragen ---------- */
let aanvraag45,aanvragen45={},vol45=false,naamOpen45=false,aanvraagOff45=null;
const maxLeden45=()=>Number(root?.maxLeden)||0;
const wachtend45=()=>admin()?Object.entries(aanvragen45).filter(([,a])=>a.stand==="wacht").sort((a,b)=>stamp(a[1].at)-stamp(b[1].at)):[];

/* iemand met een login, maar zonder profiel in deze groep */
function volgAanvraag45(){
 const af=e=>{aanvraag45=null;mirrorReady.players=true;if(e&&e.code!=="permission-denied")console.warn("Aanvraag niet te lezen",e.code);render()};
 aanvraagOff45?.();aanvraagOff45=groupRef.collection("aanvragen").doc(uid).onSnapshot(async s=>{
  aanvraag45=s.exists?s.data():null;
  if(!aanvraag45&&maxLeden45())try{const p=await groupRef.collection("publicPlayers").get();vol45=mapActief45(p).length>=maxLeden45()}catch{}
  mirrorReady.players=true;render()
 },af);
 subOff.push(()=>{aanvraagOff45?.();aanvraagOff45=null})
}
const mapActief45=s=>s.docs.map(d=>d.data()).filter(p=>p.active!==false);

async function vraagToegang45(name){
 name=normalizedName(name);const leden=mapActief45(await groupRef.collection("publicPlayers").get());
 if(localNameConflict(nameKey(name),uid)||leden.some(p=>{try{return nameKey(p.name)===nameKey(name)}catch{return false}}))throw Error("Deze naam is al in gebruik. Kies een andere naam, bijvoorbeeld met je achternaam erbij.");
 if(!aanvraag45&&maxLeden45()&&leden.length>=maxLeden45()){vol45=true;throw Error("De groep zit vol. Vraag de beheerder of er plek is.")}
 try{await schrijfAanvraag47(name)}
 catch(e){throw e?.code==="permission-denied"?Error("Aanmelden lukt nu niet. Vraag de beheerder om de databaseregels bij te werken."):e}
 naamOpen45=false;seintje45();return "vraag"
}

function wachtScherm45(){
 const a=aanvraag45,naam=a?.naam||(authUser?.displayName||"").slice(0,40),fout=profileError10(),veld=(knop,uitleg)=>'<form id="nameform" class="naam45"><label for="nameInput">Je naam of bijnaam</label><input id="nameInput" name="name" maxlength="40" autocomplete="name" value="'+E(naam)+'" required><button class="main28">'+knop+'</button><small>'+uitleg+'</small></form>'+(fout&&!a?'<p class="alert">'+E(fout)+'</p>':"");
 const weg=B("Uitloggen","logout","","text28");
 if(a?.stand==="nee")return '<section class="panel wacht45"><h2>Niet toegelaten</h2><p>De beheerder heeft je aanvraag niet geaccepteerd. Klopt dat niet? Vraag het dan even na.</p>'+weg+'</section>';
 if(a&&!naamOpen45)return '<section class="panel wacht45"><h2>Je aanvraag is verstuurd</h2><p>De beheerder laat je toe als <b>'+E(a.naam)+'</b>. Daarna opent de planning vanzelf.</p>'+(profiel47().af?"":B("Maak je profiel af","profiel47","","main28"))+B("App de beheerder","app45","",profiel47().af?"main28 wa28":"soft28 wide")+B("Naam aanpassen","naam45","","text28")+weg+'</section>';
 if(!a&&vol45)return '<section class="panel wacht45"><h2>De groep zit vol</h2><p>Er kunnen nu geen spelers meer bij. Vraag de beheerder of er plek komt.</p>'+weg+'</section>';
 return '<section class="panel wacht45"><h2>'+(a?"Naam aanpassen":"Meedoen met deze groep")+'</h2>'+(a?"":'<p>Vul je naam in. De beheerder laat je daarna toe.</p>')+veld(a?"Opslaan":"Vraag toegang","Kies een naam die je maten herkennen.")+(a?"":weg)+'</section>'
}

function aanvraagBalk45(){
 const w=wachtend45();if(!w.length)return regels45===false?'<button class="nudge28 stil30" data-action="regels45">'+ic28("gear",24)+'<span><b>Oude databaseregels</b><small>Zet de nieuwe regels in Firebase. Tik voor uitleg.</small></span></button>':"";
 return '<button class="nudge28 stil30" data-action="profile" data-id="players">'+ic28("people",24)+'<span><b>'+E(w.length===1?w[0][1].naam+" wil meedoen":w.length+" spelers willen meedoen")+'</b><small>Tik om toe te laten of te weigeren.</small></span></button>'
}

function aanvraagLijst45(){
 const w=wachtend45(),nee=admin()?Object.entries(aanvragen45).filter(([,a])=>a.stand==="nee"):[],max=maxLeden45(),n=Object.values(people).filter(p=>p.active&&p.name).length;
 return (w.length?'<section class="list28"><h3>Wil meedoen</h3>'+w.map(([k,a])=>'<div class="vraag45">'+gezicht47(a)+'<b>'+E(a.naam)+(over47(a)?'<small>'+E(over47(a))+'</small>':"")+'</b><div>'+B("Toelaten","laatToe45",k,"main28")+B("Weigeren","weiger45",k,"soft28 red28")+'</div></div>').join("")+'</section>':"")+
 (max?'<p class="tel45">'+n+" van "+max+' plekken bezet. Je past dit aan bij Groepsinstellingen.</p>':"")+
 (nee.length?'<details class="fold28"><summary>Geweigerd ('+nee.length+')</summary>'+nee.map(([k,a])=>'<div class="nee45"><b>'+E(a.naam)+'</b>'+B("Toch toelaten","laatToe45",k,"soft28")+B("Wissen","wis45",k,"text28")+'</div>').join("")+'</details>':"")
}

/* wat een nieuwe speler alvast heeft ingevuld */
function gezicht47(a){const f=schoon47(a.profiel).foto;return f?'<span class="avatar"><img src="'+E(f)+'" alt=""></span>':avatarMarkup({name:a.naam,photo:a.photo||""},a.naam)}
function over47(a){const p=schoon47(a.profiel),n=(p.dagen||[]).filter(d=>d>=today()).length;return [p.stijl,{left:"links",right:"rechts",both:"beide kanten"}[p.kant],n&&"kan op "+n+(n===1?" avond":" avonden")].filter(Boolean).join(", ")}

async function laatToe45(id,anders){
 if(!admin())return;const a=aanvragen45[id];if(!a)throw Error("Deze aanvraag is er niet meer.");
 const max=maxLeden45();if(max&&Object.values(people).filter(p=>p.active&&p.name).length>=max)throw Error("De groep heeft al "+max+" spelers. Verhoog het aantal bij Groepsinstellingen.");
 const name=normalizedName(anders||a.naam),key=nameKey(name);
 if(localNameConflict(key,id))return naamVenster45(id,name);
 const speler=memberRef(id),claim=groupRef.collection("nameClaims").doc(key),vraag=groupRef.collection("aanvragen").doc(id);let bezet=false;
 await db.runTransaction(async tx=>{
  const [ps,cs,vs]=await Promise.all([tx.get(speler),tx.get(claim),tx.get(vraag)]);bezet=cs.exists&&cs.data().uid!==id;if(bezet)return;
  if(ps.exists||!vs.exists)throw Error("Deze aanvraag is al afgehandeld.");
  const photo=photoSafe(vs.data().photo||"");
  tx.set(speler,{name,nameKey:key,active:true,availability:{},...(photo?{photo}:{})});if(!cs.exists)tx.set(claim,{uid:id});if(vs.data().profiel)tx.update(vraag,{stand:"ja"});else tx.delete(vraag)
 });
 if(bezet)return naamVenster45(id,name);
 if($("modal").open)$("modal").close();delete aanvragen45[id];notice(name+" hoort er nu bij.");gewijzigd45()
}

function naamVenster45(id,name){
 modal(head("Deze naam bestaat al")+'<form id="toelaat45" data-id="'+E(id)+'"><p>Er is al een '+E(name)+' in de groep. Onder welke naam laat je deze speler toe?</p><label class="field">Naam<input name="name" maxlength="40" required value="'+E(name)+'"></label><button class="wide">Toelaten</button></form>')
}

async function weiger45(id){
 if(!admin()||!aanvragen45[id]||!confirm(aanvragen45[id].naam+" niet toelaten? Je kunt dit later nog terugdraaien."))return;
 await groupRef.collection("aanvragen").doc(id).update({stand:"nee"});notice("Deze aanvraag is afgewezen.")
}

/* ---------- vaste speeldagen ---------- */
const DAGEN45=[[1,"Maandag"],[2,"Dinsdag"],[3,"Woensdag"],[4,"Donderdag"],[5,"Vrijdag"],[6,"Zaterdag"],[0,"Zondag"]];
const vaste45=()=>Array.isArray(me()?.preferredDays)?me().preferredDays:[];
const isVast45=d=>vaste45().includes(dateObj(d).getDay());
const VOORUIT45=13;

/* dagen waar je nog niets voor koos en waar je vaste dag geldt; dezelfde regel als de robot */
function teplannen45(){
 const uit=[];for(let i=1;i<=VOORUIT45&&i<horizon();i++){const d=shift(today(),i),m=matches["day-"+d],ander=matchAt(d);
  if(!isVast45(d)||me()?.availability?.[d]!==undefined||m?.cancelled||(m||ander)?.booker||ander&&ander.id!=="day-"+d||signupKind(ander))continue;uit.push(d)}
 return uit
}

async function vulVast45(){let n=0;for(const d of teplannen45())if(await setAvailable(d,"yes",{absolute:true,confirmed:true}))n++;return n}

function vastPagina45(){
 const v=vaste45(),mijn=[];for(let i=1;i<=VOORUIT45;i++){const d=shift(today(),i),m=matchAt(d);if(isVast45(d))mijn.push([d,m,signupKind(m)])}
 return profileHead10("Vaste speeldagen")+'<p class="uitleg31">Kun je elke week op dezelfde dag? Dan zet de app je twee weken vooruit op <b>Ik kan</b>.</p>'+
 '<form id="vast45" class="wit31">'+DAGEN45.map(([n,t])=>'<label class="kies31"><input type="checkbox" name="dag" value="'+n+'" '+(v.includes(n)?"checked":"")+'><span>'+t+'</span><i aria-hidden="true"></i></label>').join("")+'</form>'+
 '<section class="let45">'+ic28("bell",22)+'<p><b>Houd het zelf in de gaten.</b> Kun je een keer niet, meld je dan af. Elke zondagavond vraagt de app of je week nog klopt.</p></section>'+
 (mijn.length?list28(mijn.map(([d,m,k])=>row28(k==="yes"?"check":"cal",cap13(dt(d)),k==="yes"?m?.booker?"Geboekt om "+m.time:"Je staat op Ik kan":m?.cancelled?"Gaat niet door":k==="maybe"?"Misschien":"Je doet niet mee","selectday",d)),"Komende twee weken"):"")
}

/* een tik is meteen bewaard */
async function zetVast45(dag,aan){
 if(!requireName())return;const was=vaste45(),nu=aan?[...new Set([...was,dag])].sort():was.filter(x=>x!==dag);
 if(online)await memberRef().update({preferredDays:nu});me().preferredDays=nu;
 const naam=DAGEN45.find(x=>x[0]===dag)[1].toLowerCase();
 if(aan){await wachtLid45(nu);const n=await vulVast45();notice(n?"Je staat vanaf nu elke "+naam+" op Ik kan.":"Elke "+naam+" staat vast.");return}
 const over=[];for(let i=1;i<=VOORUIT45;i++){const d=shift(today(),i),m=matchAt(d);if(dateObj(d).getDay()===dag&&signupKind(m)==="yes"&&!m.booker)over.push(d)}
 notice("Vaste "+naam+" is uit.");if(!over.length)return;
 modal('<div class="ruim45">'+head("Ook afmelden?")+'<p>Je staat nog op Ik kan voor '+E(namen45(over))+'.</p>'+B("Daar ook afmelden","vastaf45",over.join(","),"main28")+B("Laten staan","close","","text28")+'</div>')
}
async function wachtLid45(nu){for(let i=0;online&&i<30&&JSON.stringify(vaste45())!==JSON.stringify(nu);i++)await pause27(50);if(JSON.stringify(vaste45())!==JSON.stringify(nu)&&me())me().preferredDays=nu}
const namen45=l=>{const a=l.map(d=>dt(d));return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" en "+a.at(-1)};

/* ---------- elke week: klopt het nog? ---------- */
/* vanaf zondagavond gaat het over de week die komt */
function weekMaandag45(){
 const nu=new Date(Date.now()),z=dateObj(today()).getDay(),uur=Number(new Intl.DateTimeFormat("nl-NL",{timeZone:"Europe/Amsterdam",hour:"2-digit",hourCycle:"h23"}).format(nu));
 return z===0&&uur>=18?shift(today(),1):shift(today(),-((z+6)%7))
}
function mijnWeek45(){const ma=weekMaandag45();return allUpcoming().filter(m=>m.date>=ma&&m.date<=shift(ma,6)&&signupKind(m)==="yes").sort((a,b)=>a.date.localeCompare(b.date))}
const weekSleutel45=()=>"pm-week45-"+uid;
function weekGezien45(zet){try{if(zet)localStorage.setItem(weekSleutel45(),weekMaandag45());return localStorage.getItem(weekSleutel45())===weekMaandag45()}catch{return false}}

function weekHtml45(){
 const l=mijnWeek45();
 return head("Klopt je week nog?")+'<p class="lead28">'+(l.length?"Hier staat de app je voor klaar. Kun je niet? Tik dan op Kan niet.":"Je staat deze week nergens op. Klopt dat niet? Kies dan je dagen in Planning.")+'</p>'+
 l.map(m=>{const r=roster(m),cap=seatCount24(m);return '<div class="week45"><span><b>'+E(cap13(dt(m.date)))+'</b><small>'+E(m.booker?"Geboekt, "+myCourt12(m).time+" bij "+myCourt12(m).club:Math.min(r.players.length,cap)+" van "+cap+" spelers")+'</small></span>'+B("Kan niet","kanniet45",m.id,"soft28")+'</div>'}).join("")+
 B(l.length?"Ja, het klopt":"Ja, dat klopt","klopt45","","main28")+(l.length?"":B("Naar Planning","planning45","","text28"))
}
function weekVraag45(){if(!active())return;modal('<div class="sheet28 vraagweek45" id="weekvraag45">'+weekHtml45()+'</div>')}

/* ook zonder meldingen komt de vraag één keer per week langs */
function weekVanzelf45(){
 if(!vaste45().length||weekGezien45()||!mijnWeek45().length)return;
 setTimeout(function vraag(){
  if(rij37.length||performance.now()<hold26+900)return setTimeout(vraag,1500);
  if(weekGezien45()||wacht41()||$("modal").open||startPM.open||tab!=="home"||focusMatch||livePage16||!mirrorReady.matches)return;
  weekVraag45()
 },1300)
}

/* ---------- de link uit een melding ---------- */
let gestart45=false;
function na45(){
 if(!loaded||booting30||!active()||!mirrorReady.matches||voorlopig36)return;
 const open=route12&&params.get("open");
 if(open==="week45"){route12=false;gestart45=true;setTimeout(weekVraag45,350);return}
 if(open==="leden45"){route12=false;gestart45=true;if(admin()){tab="me";profilePage="players";setTimeout(render,0)}return}
 if(!gestart45){gestart45=true;weekVanzelf45()}
}

/* ---------- meldingen: stand, alles gelezen, alles weg ---------- */
function meldKop45(){
 const kan=online&&!!window.PADEL_PUSH_CONFIG?.vapidKey,aan=pushStatus==="on",lijst=Object.values(feed),nieuw=lijst.filter(f=>!f.read).length;
 return (kan&&!aan?'<section class="uit45">'+ic28("bell",26)+'<span><b>Meldingen staan uit</b><small>Je krijgt op deze telefoon geen seintje. Je mist dan bijvoorbeeld een vrije plek.</small></span>'+B("Zet ze aan","push45","","main28")+'</section>':"")+
 (lijst.length?'<div class="knop45">'+(nieuw?B("Alles gelezen","gelezen45","","soft28"):"")+B("Alles verwijderen","leeg45","","soft28 red28")+'</div>':"")
}
function meldLeeg45(){
 const aan=pushStatus==="on";
 return '<section class="leeg45">'+ic28("check",30)+'<b>Je hebt geen meldingen</b><p>'+(aan?"Meldingen staan aan op deze telefoon. Je krijgt vanzelf een seintje.":"Hier komt het als jullie compleet zijn, er een baan is geboekt of er een plek vrijkomt.")+'</p></section>'
}
const feedRef45=()=>groupRef.collection("notificationFeed").doc(uid).collection("items");
async function gelezen45(){
 const l=Object.entries(feed).filter(([,f])=>!f.read).map(([k])=>k);
 if(online)await Promise.all(l.map(k=>feedRef45().doc(k).update({read:true})));else for(const k of l)feed[k].read=true;
 notice("Alles staat op gelezen.")
}
async function leeg45(){
 if(!confirm("Alle meldingen verwijderen? Dit verandert niets aan je avonden of betalingen."))return;
 if(online)try{for(;;){const s=await feedRef45().limit(100).get();if(!s.size)break;await deleteSnapshots101(s.docs);if(s.size<100)break}}
 catch(e){throw e?.code==="permission-denied"?Error("Verwijderen kan nog niet. De beheerder moet eerst de databaseregels bijwerken."):e}
 feed={};notice("Alle meldingen zijn weg.")
}

/* ---------- je account weghalen ---------- */
function houdtTegen45(){
 if(admin())return "Jij bent de beheerder. Zonder beheerder werkt de groep niet, daarom kun jij je account hier niet verwijderen.";
 const baan=allUpcoming().find(m=>bookedFor(m,uid)||m.booker===uid||m.second?.booker===uid);
 if(baan)return "Er is een baan geboekt voor "+dt(baan.date)+" waar jij bij hoort. "+(bookingUnits(baan).some(b=>b.booker===uid)?"Verwijder eerst je boeking of wacht tot na de avond.":"Meld je daar eerst voor af.");
 const p=playerPaymentData();if(p.owe.length)return "Je moet nog "+money(p.totalOwe)+" betalen. Rond dat eerst af bij Kosten.";
 return ""
}
function wegVenster45(){
 const stop=houdtTegen45(),krijgt=playerPaymentData().totalReceive;
 if(stop)return modal('<div class="ruim45">'+head("Account verwijderen")+'<p>'+E(stop)+'</p>'+B("Begrepen","close","","main28")+'</div>');
 modal(head("Account verwijderen")+'<form id="weg45" class="authform"><p>Je naam, foto, inschrijvingen, voorkeuren en meldingen worden gewist. Je kunt daarna niet meer inloggen. Dit kan niet ongedaan worden gemaakt.</p><p>Bij avonden die al gespeeld zijn, staat voortaan <b>Oud-speler</b>. In de reservekopie verdwijn je na veertien dagen.</p>'+
 (krijgt>0?'<p class="alert">Anderen moeten jou nog '+money(krijgt)+' betalen. Dat zie je straks niet meer.</p>':"")+
 (password29()?'<label class="field">Je pincode<input type="password" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="current-password" required></label>':'<p>Je bevestigt dit straks met Google.</p>')+
 '<label class="field">Typ VERWIJDER<input name="woord" autocomplete="off" autocapitalize="characters" required placeholder="VERWIJDER"></label><button class="wide danger">Account verwijderen</button>'+B("Annuleren","close","","text28")+'</form>');showCode29($("modal"))
}
async function weg45(f){
 if(String(f.woord).trim().toUpperCase()!=="VERWIJDER")throw Error("Typ VERWIJDER om door te gaan.");
 await haalOuder();const stop=houdtTegen45();if(stop)throw Error(stop);
 const u=firebase.auth().currentUser;if(!online||!u||u.uid!==uid||u.isAnonymous)throw Error("Meld je opnieuw aan.");
 try{if(password29())await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,f.pin));else await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider())}
 catch(e){throw ["auth/wrong-password","auth/invalid-credential","auth/invalid-login-credentials"].includes(e.code)?Error("Deze pincode klopt niet."):friendlyAuth(e)}
 try{await groupRef.collection("verwijderen").doc(uid).set({at:serverTime()})}
 catch(e){throw e?.code==="permission-denied"?Error("Dit kan nog niet. De beheerder moet eerst de databaseregels bijwerken."):e}
 await stuurSein45();try{await removePushRegistration()}catch{}
 subOff.forEach(f=>f());subOff=[];
 try{await u.delete()}catch(e){console.warn("Login niet verwijderd",e?.code);try{await firebase.auth().signOut()}catch{}}
 forget33();await wisStand();
 wisSporen45();try{sessionStorage.setItem("pm-weg45","1")}catch{}
 location.reload()
}
const wisSporen45=()=>{try{for(const k of Object.keys(localStorage))if(/^(pm-|padel)/.test(k))localStorage.removeItem(k)}catch{}};
function wegZin45(){try{if(sessionStorage.getItem("pm-weg45")){sessionStorage.removeItem("pm-weg45");wisSporen45();return '<p class="hint36" role="status">Je account is verwijderd.</p>'}}catch{}return ""}

/* ---------- knoppen ---------- */
function doe45(a,id){
 if(a==="regels45")return regelsVenster45();
 if(a==="kijk45")return actionWork(async()=>{await kijkRegels45();regelsVenster45()});
 if(a==="robot45")return copy(ROBOT_REGEL45);
 if(a==="naam45"){naamOpen45=true;render();$("nameInput")?.focus();return}
 if(a==="app45")return shareText("Hoi! Ik heb me aangemeld bij PadelMaten als "+(aanvraag45?.naam||"nieuwe speler")+". Laat je me toe? Dat kan in de app bij Profiel, Beheer, Spelers.");
 if(a==="laatToe45")return actionWork(()=>laatToe45(id));
 if(a==="weiger45")return actionWork(()=>weiger45(id));
 if(a==="wis45")return actionWork(()=>groupRef.collection("aanvragen").doc(id).delete());
 if(a==="push45")return pushSheet26();
 if(a==="gelezen45")return actionWork(gelezen45);
 if(a==="leeg45")return actionWork(leeg45);
 if(a==="weg45")return wegVenster45();
 if(a==="week45")return weekVraag45();
 if(a==="klopt45"){weekGezien45(true);$("modal").close();notice("Mooi, je week klopt.");return}
 if(a==="planning45"){weekGezien45(true);$("modal").close();tab="planning";focusMatch="";render();return}
 if(a==="kanniet45"){const m=matches[id];if(!m)return;return kiesWerk36(async()=>{if(await setAvailable(m.date,"no",{matchId:id,absolute:true})&&$("weekvraag45"))$("weekvraag45").innerHTML=weekHtml45()})}
 if(a==="vastaf45"){$("modal").close();return kiesWerk36(async()=>{for(const d of id.split(","))await setAvailable(d,"no",{absolute:true,confirmed:true});notice("Je bent daar ook afgemeld.")})}
}
document.addEventListener("submit",e=>{
 if(!["weg45","toelaat45"].includes(e.target.id))return;e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),id=e.target.dataset.id;
 actionWork(()=>e.target.id==="weg45"?klus35(()=>weg45(f)):laatToe45(id,f.name))
});
document.addEventListener("change",e=>{if(e.target.form?.id==="vast45"){const t=e.target;kiesWerk36(()=>zetVast45(Number(t.value),t.checked))}});
