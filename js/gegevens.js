"use strict";
/* Verkeer met de database: ophalen, opslaan en bijhouden */

function memberRef(id=uid){return groupRef.collection("players").doc(id)}

function matchRef(id){return groupRef.collection("matches").doc(id)}

function serverTime(){return online?firebase.firestore.FieldValue.serverTimestamp():Date.now()}

function normalizedName(name){name=String(name||"").normalize("NFKC").trim().replace(/\s+/gu," ");if(!name||name.length>40||!/^[\p{L}\p{N}]/u.test(name)||/[\/\x00-\x1f\x7f]/u.test(name)||/^__.*__$/.test(name))throw Error("Gebruik een herkenbare naam van maximaal 40 tekens, zonder schuine strepen.");return name}

function nameKey(name){return normalizedName(name).toLowerCase()}

function duplicateGroups(){let groups={};for(const [id,p] of Object.entries(people)){if(!p.active||p.archived||!p.name)continue;let key;try{key=nameKey(p.name)}catch{key=p.name.toLowerCase()}(groups[key]??=[]).push({id,name:p.name})}return Object.values(groups).filter(g=>g.length>1)}

function localNameConflict(key,id){return Object.entries(people).some(([u,p])=>{if(u===id||!p.name||!p.active||p.archived)return false;try{return nameKey(p.name)===key}catch{return false}})}

async function claimProfile(id,name,options={}){if(removedAccount101||removedDemo101[id])throw Error("Dit profiel is definitief verwijderd.");name=normalizedName(name);const key=nameKey(name),own=id===uid;if(!own&&!admin())throw Error("Alleen de beheerder kan dit aanpassen.");
 /* wie nog geen lid is, vraagt het eerst aan de beheerder */
 if(own&&online&&root?.adminUid!==uid&&!me()&&!(await memberRef().get()).exists)return vraagToegang45(name);
 if(localNameConflict(key,id))throw Error("Deze naam is al in gebruik. Kies een andere naam of log in op het bestaande profiel.");
 if(online){if(!root?.nameClaimsReady&&!admin())throw Error("De beheerder moet bestaande namen eerst controleren via Groep beheren > Namen beveiligen.");const ref=memberRef(id),claim=groupRef.collection("nameClaims").doc(key);await db.runTransaction(async tx=>{let [ps,cs]=await Promise.all([tx.get(ref),tx.get(claim)]),p=ps.exists?ps.data():null;if(cs.exists&&cs.data().uid!==id)throw Error("Deze naam hoort al bij een ander profiel. Kies een andere naam.");if(p?.active===false&&!options.activate&&!admin())throw Error("Dit profiel is uitgeschakeld. Vraag de beheerder.");let oldClaim=null,oldSnap=null;if(p?.nameKey&&p.nameKey!==key){oldClaim=groupRef.collection("nameClaims").doc(p.nameKey);oldSnap=await tx.get(oldClaim)}
 let update={name,nameKey:key};if(options.activate){update.active=true;update.archived=false}if(options.pinName)update.pinName=options.pinName;if(!p){update.active=true;update.availability={};const photo=own?googleAvatar():"";if(photo)update.photo=photo;tx.set(ref,update)}else tx.update(ref,update);
 if(!cs.exists)tx.set(claim,{uid:id});if(oldClaim&&oldSnap?.exists&&oldSnap.data().uid===id)tx.delete(oldClaim);
 });}
 else {const p=people[id]||{active:true,availability:{}};people[id]={...p,name,nameKey:key,...(options.activate?{active:true,archived:false}:{})};if(options.pinName)people[id].pinName=options.pinName;}
}

async function setName(name){if(await claimProfile(uid,name,{pinName:undefined})==="vraag"){try{sessionStorage.removeItem("padel-profile-error")}catch{}notice("Je aanvraag is verstuurd.");return}try{sessionStorage.removeItem("padel-profile-error")}catch{}notice("Naam opgeslagen.")}

async function recordActivity(type,date="",target=""){if(online)gewijzigd45();if(!online){let id=uuid();activityLog[id]={type,date,target,actor:uid,createdAt:Date.now()};return}/* niet op wachten: het logboek mag een aanmelding nooit ophouden */groupRef.collection("activity").add({type,date,target,actor:uid,createdAt:serverTime()}).catch(e=>console.warn("Activiteit niet vastgelegd.",e?.code))}

function choiceDeltaStap1(m,value,u=uid,stampValue){const signups={...(m?.signups||{})},maybeSignups={...(m?.maybeSignups||{})};if(value==="yes"){if(!(u in signups))signups[u]=stampValue;delete maybeSignups[u]}else if(value==="maybe"){if(!(u in maybeSignups))maybeSignups[u]=stampValue;delete signups[u]}else{delete signups[u];delete maybeSignups[u]}const confirmed25={...(m?.confirmed25||{})},guests25={...(m?.guests25||{})};if(value!=="yes"){delete confirmed25[u];delete guests25[u]}return {signups,maybeSignups,...(m?.confirmed25?{confirmed25}:{}),...(m?.guests25?{guests25}:{})}}

function choiceDelta(m,value,u=uid,stampValue){
 const out=choiceDeltaStap1(m,value,u,stampValue);
 if(value==="yes"&&u===uid&&m?.date&&!m.booker&&!m.guests25?.[u]&&(m.signups||m.confirmed25)&&m.createdBy!==undefined&&matches[matchId25(m)]&&fits25(m,u))out.confirmed25={...(m.confirmed25||{}),[u]:{1:specKey25(m,1),2:specKey25(m,2)}};
 return out}

/* wie zelf betaald heeft, zit vast; de anderen kunnen nog wisselen */
function vast35(b){
 if(b?.booker&&b.paid?.includes(uid))throw Error("Je betaling is al bevestigd. Vraag "+unitName(b)+" om die eerst terug te zetten bij Kosten. Daarna kun je je afmelden.");
 if(locked25(b))throw Error("Alles is al betaald. Overleg met "+unitName(b)+".")
}

function askedLeave(m,value){return !m||value==="yes"||!bookedFor(m,uid)||confirm("Deze baan is al geboekt. Wil je echt afmelden? Overleg eventuele kosten met de boeker.")}

async function setAvailableStap1(d,v=paint,opt={}){if(!requireName()||!dateValid(d)||d<today()||d>=shift(today(),horizon()))return;selectedDay=d;if(v==="view"){render();return}let existing=opt.matchId&&matches[opt.matchId]?{...matches[opt.matchId],id:opt.matchId}:matchAt(d),id=existing?.id||"day-"+d,old=calendarKind(d),value=opt.absolute?v:old===v?"":v;let celebrate13=0;
 // Old availability-only marks need an actual registration, rather than a second tap clearing them.
 if(!opt.absolute&&["yes","maybe"].includes(v)&&old===v&&!signupKind(existing))value=v;
 if(!opt.confirmed&&!askedLeave(existing,value))return;if(!online||!opt.confirmed)magWeg36(existing&&{...existing,id},value);
 let reserve111=false;const apply=(m,p)=>{celebrate13=value==="yes"&&m&&!m.signups?.[uid]&&roster(m).players.length===seatCount24(m)-1?m.capacity:0;reserve111=value==="yes"&&!!m&&!m.signups?.[uid]&&roster(m).players.length>=m.capacity;let av={...(p.availability||{})};if(value)av[d]=value;else delete av[d];for(const k of Object.keys(av))if(k<today())delete av[k];let next=m?choiceDelta(m,value,uid,serverTime()):null;if(!m&&["yes","maybe"].includes(value)){m=blankMatch(d,"",uid);m.club=opt.club||m.club;m.duration=[30,60,90,120].includes(opt.duration)?opt.duration:90;/* een nieuwe avond begint zonder bevestiging; die volgt vanzelf */next=choiceDeltaStap1(m,value,uid,serverTime());return {av,data:{...m,...next},create:true}}return {av,data:next,create:false}};
 if(online){let ref=memberRef(),mref=matchRef(id);await db.runTransaction(async tx=>{let [ps,ms]=await Promise.all([tx.get(ref),tx.get(mref)]),p=ps.data(),m=ms.exists?ms.data():null;if(!p?.active)throw Error("Profiel uitgeschakeld.");if(m?.cancelled)throw Error("Deze speelavond is geannuleerd. Vraag de beheerder om herstel of kies een andere dag.");if(m&&matchFinished(m))throw Error("Deze speelavond is afgelopen.");if(m&&value!=="yes"&&bookedFor(m,uid)){vast35(myCourt12({...m,id}));}let q=apply(m,p);if(value!=="yes"&&m?.signups?.[uid]){const rr=groupRef.collection("replies13").doc(id13(id,uid));if((await tx.get(rr)).exists)tx.delete(rr)}tx.update(ref,{availability:q.av});if(q.create)tx.set(mref,q.data);else if(q.data&&!sameMirror({...m,...q.data},m))tx.update(mref,q.data)})}
 else{let m=matches[id]||null,p=me();let q=apply(m,p);if(value!=="yes")delete signals13[id13(id,uid)];p.availability=q.av;if(q.create)matches[id]=q.data;else if(q.data)Object.assign(matches[id],q.data)}
 if(!online&&(value==="yes"||value==="maybe"))buzz14();await recordActivity(value==="yes"?"join":value==="maybe"?"maybe":"leave",d,id);if(value==="yes"&&!reserve111&&tab==="home"&&!focusMatch&&$("card15")&&!calm26()){/* de kaart zelf laat het al zien */}else notice(value==="yes"?(reserve111?"✓ Beschikbare reserve voor ":"✓ Beschikbaar voor ")+dt(d):value==="maybe"?"Op de reservelijst (misschien)":opt.vrij45?"Je bent afgemeld. De anderen horen "+straks45()+" dat er een plek vrij is.":value==="no"?"Afmelding bijgewerkt":"Keuze gewist");return true;
}

async function migrateChoices(){const choices=legacyChoices();if(!choices.length)return; if(!confirm("Wil je "+choices.length+" eerdere beschikbaarheidskeuze(s) omzetten in echte inschrijvingen of reserves?"))return;for(const x of choices)await setAvailable(x.d,x.v,{absolute:true,confirmed:true});notice("Oude keuzes omgezet.")}

async function makeMatch(form){if(!admin())throw Error("Alleen de beheerder kan een losse speelavond voorstellen.");let d=form.date;if(!dateValid(d)||d<today()||d>=shift(today(),horizon()))throw Error("Controleer de datum.");let m=matchAt(d);if(form.join==="yes")await setAvailable(d,"yes",{absolute:true,club:form.club,duration:Number(form.duration)});else if(!m){let id="day-"+d,data=blankMatch(d,"",uid);data.duration=[30,60,90,120].includes(Number(form.duration))?Number(form.duration):90;data.club=form.club;if(online){let ref=matchRef(id);await db.runTransaction(async tx=>{let snap=await tx.get(ref);if(!snap.exists)tx.set(ref,data);else if(snap.data().cancelled)throw Error("Deze datum is geannuleerd.")})}else if(!matches[id])matches[id]=data}tab="home";filter="all"}

async function join(id,day){if(!requireName())return;let m=id?matches[id]:matchAt(day),d=day||m?.date;if(!d)return;let val=signupKind(m)==="yes"?"no":"yes";if(day)val="yes";await setAvailable(d,val,{absolute:true,matchId:id||m?.id});}

function mapSnapshot(s){return Object.fromEntries(s.docs.map(d=>[d.id,d.data()]))}

function syncError(e){notice("Bijwerken lukt niet. "+errtext(e));console.error(e);meldFout(e,"bijwerken")}

function normValue(x){if(x===null||typeof x!=="object")return x;if(typeof x.toMillis==="function")return x.toMillis();if(Array.isArray(x))return x.map(normValue);return Object.fromEntries(Object.keys(x).sort().map(k=>[k,normValue(x[k])]))}

function sameMirror(a,b){return JSON.stringify(normValue(a))===JSON.stringify(normValue(b))}

function publicPlayer(p){return {name:p.name,active:p.active}}

function publicMatch(m){const d=Object.fromEntries(publicFields.map(k=>[k,m[k]]));d.maybeSignups=m.maybeSignups||{};d.guests25=Object.fromEntries(Object.entries(m.guests25||{}).map(([k,g])=>[k,{name:g.name,at:g.at}]));d.confirmed25=m.confirmed25||{};d.proposal25=m.proposal25||{};if(m.bookedRoster25)d.bookedRoster25=m.bookedRoster25;d.second=m.second?.booker?{booker:m.second.booker,bookerLabel:m.second.bookerLabel||"",time:m.second.time,club:m.second.club,firstSeeds:m.second.firstSeeds||[],secondSeeds:m.second.secondSeeds||[]}:null;return d}

function queueMirror(){if(zonderNet||!online||!personal()||!active()||!Object.values(mirrorReady).every(Boolean))return;if(mirrorBusy){mirrorAgain=true;return}clearTimeout(mirrorTimer);mirrorTimer=setTimeout(syncMirrors,250)}

async function syncMirrors(){if(mirrorBusy||!personal()||!active())return;/* pas delen als de database het heeft bevestigd */if(wens36.size){clearTimeout(mirrorTimer);mirrorTimer=setTimeout(syncMirrors,1500);return}mirrorBusy=true;mirrorAgain=false;const jobs=[];for(const [kind,source,convert] of [["publicPlayers",people,publicPlayer],["publicMatches",matches,publicMatch]])for(const [id,value] of Object.entries(source)){if(kind==="publicMatches"&&value.date<today())continue;const data=convert(value);if(Object.values(data).includes(undefined)||sameMirror(data,mirrorData[kind][id]))continue;jobs.push([kind,id,data])}
 try{for(let i=0;i<jobs.length;i+=8){await Promise.all(jobs.slice(i,i+8).map(([kind,id,data])=>groupRef.collection(kind).doc(id).set(data))) }mirrorError=false}
 catch{mirrorError=true}
 finally{mirrorBusy=false;if(mirrorAgain&&!mirrorError)queueMirror()}
}

function listenSubs(){loadFailure32="";mirrorReady.players=mirrorReady.matches=mirrorReady.publicPlayers=mirrorReady.publicMatches=false;if(!voorlopig36){cards13={};teams13={};signals13={};totals131={};sessions16={};offsets16={}}edit13="";draft13=[];subOff.forEach(f=>f());subOff=[];spiegelAan45=false;aanvraag45=undefined;if(!root)return;if(!personal()){
 memberRef().get().then(s=>{migrationProfile=s.exists?s.data():null;if(migrationProfile||root.adminUid===uid)authMode="register";migrationReady=true;if(pendingAuth){const mode=pendingAuth;pendingAuth="";showAuth(mode==="auto"?undefined:mode)}},e=>{pendingAuth="";notice("Profielcontrole mislukt. Vernieuw de pagina en controleer de Firestore-regels.");syncError(e)});
 subOff=[groupRef.collection("publicPlayers").onSnapshot(s=>{echteMensen36(mapSnapshot(s));render()},e=>{if(e.code!=="permission-denied")syncError(e)}),groupRef.collection("publicMatches").where("date",">=",today()).onSnapshot(s=>{echteMatches36(mapSnapshot(s));render()},e=>{if(e.code!=="permission-denied")syncError(e)})];return}
 listenPersonal101()
}

function listenPersonal101(){
 let privateOff=[];
 let ledenAan=false,vraagAan=false,ledenOff=[];
 const stop=()=>{ledenAan=false;for(const f of [...ledenOff,...privateOff])f();ledenOff=[];privateOff=[]};
 subOff.push(stop);
 function updatePrivate(){
 if(!active()){privateOff.forEach(f=>f());privateOff=[];echteMatches36({});cards13={};teams13={};signals13={};totals131={};sessions16={};offsets16={};claims12={};pays12={};reports11={};tellers={};prefs34={};changes34={};recent34={};rules34="";mirrorReady.matches=false;return}
 if(privateOff.length)return;
 privateOff=[...subscribe34(),(kiesVanaf()?groupRef.collection("matches").where("date",">=",vanafDag):groupRef.collection("matches")).onSnapshot({includeMetadataChanges:true},s=>{if(s.metadata?.fromCache)return;const incoming=mapSnapshot(s);try{watch31(matches,incoming)}catch{console.warn("Extra speelmelding overgeslagen")}echteMatches36({...oudereAvonden,...incoming});mirrorReady.matches=true;render();queueMirror()},e=>failed32("Je speelavonden",e)),groupRef.collection("games16").where("players","array-contains",uid).onSnapshot(s=>{sessions16=mapSnapshot(s);render()},syncError),groupRef.collection("offsets16").onSnapshot(s=>{offsets16=mapSnapshot(s);render()},syncError),recent45("rounds131").onSnapshot(s=>{totals131={...oudeRondes45,...mapSnapshot(s)};render()},syncError),groupRef.collection("cards13").onSnapshot(s=>{cards13=mapSnapshot(s);render()},syncError),groupRef.collection("replies13").where("match",">=","day-"+shift(today(),-1)).onSnapshot(s=>{signals13=mapSnapshot(s);render()},syncError),recent45("teams13").onSnapshot(s=>{teams13={...oudeTeams45,...mapSnapshot(s)};render()},syncError),groupRef.collection("arranging").where("at",">",new Date(Date.now()-3600000)).onSnapshot(s=>{claims12=mapSnapshot(s);render()},syncError),groupRef.collection("paymentSignals").onSnapshot(s=>{pays12=mapSnapshot(s);render()},syncError),groupRef.collection("tellers").where("at",">",new Date(Date.now()-172800000)).onSnapshot(s=>{tellers=mapSnapshot(s);tellersAan=true;render()},()=>{tellersAan=false}),groupRef.collection("courtReports").where("date",">=",today()).onSnapshot(s=>{reports11=mapSnapshot(s);if(tab==="radar")render()},syncError)];
 }

 /* wie lid is, ziet de groep */
 function startLeden(){
  if(ledenAan)return;ledenAan=true;
  aanvraagOff45?.();aanvraagOff45=null;
  ledenOff.push(groupRef.collection("players").onSnapshot({includeMetadataChanges:true},s=>{if(s.metadata?.fromCache)return;echteMensen36(mapSnapshot(s));mirrorReady.players=true;updatePrivate();render();queueMirror()},e=>{
   /* net uitgeschakeld of verwijderd: dan mag dit niet meer, en vertelt het eigen profiel de rest */
   if(e.code==="permission-denied")memberRef().get().then(s=>{if(s.data()?.active===true)failed32("Je profiel",e)},()=>failed32("Je profiel",e));else failed32("Je profiel",e)}),
  groupRef.collection("courtChecks").where("date",">=",today()).onSnapshot(s=>{checks=mapSnapshot(s);render()},e=>{if(e.code!=="permission-denied")syncError(e)}),
  groupRef.collection("notificationFeed").doc(uid).collection("items").orderBy("createdAt","desc").limit(30).onSnapshot(s=>{const incoming=mapSnapshot(s);bell21(incoming);feed=incoming;render()},e=>{if(e.code!=="permission-denied")syncError(e)}),
  ()=>{activiteitUit?.();activiteitUit=null},
  groupRef.collection("automationStatus").doc("worker").onSnapshot(s=>{notificationStatus=s.exists?s.data():null;if(tab==="me"||tab==="home"&&admin())render()},e=>{if(e.code!=="permission-denied")syncError(e)}));
  if(root.adminUid===uid){ledenOff.push(groupRef.collection("aanvragen").onSnapshot(s=>{aanvragen45=mapSnapshot(s);render()},()=>{aanvragen45={}}));setTimeout(kijkRegels45,2500)}
  updatePushStatus()
 }
 /* eerst het eigen profiel: wie geen lid (meer) is, krijgt niets van de groep te zien */
 subOff.push(memberRef().onSnapshot({includeMetadataChanges:true},async s=>{
  if(s.metadata?.fromCache)return;
  const p=s.exists?s.data():null;
  if(p?.active===true||p&&root.adminUid===uid){if(!ledenAan){if(!me())echteMensen36({[uid]:p});vraagAan=false;mirrorReady.players=false;startLeden()}return}
  if(ledenAan){stop();cards13={};teams13={};signals13={};totals131={};sessions16={};offsets16={};feed={};activityLog={}}
  echteMatches36({});echteMensen36(p?{[uid]:p}:{});mirrorReady.matches=false;
  if(p){mirrorReady.players=true;render();return}
  if(root.adminUid===uid){mirrorReady.players=true;render();return}
  if(vraagAan)return;vraagAan=true;
  try{if((await groupRef.collection("removedPlayers").doc(uid).get()).exists){removedAccount101=true;mirrorReady.players=true;subOff.forEach(f=>f());subOff=[];render();return}}catch{}
  volgAanvraag45()
 },e=>failed32("Je profiel",e)))
}

async function init(){let phase="groepscode";try{if(navigator.onLine===false&&await toonBewaard()){render();return}if(!validGroup())throw Error("Gebruik de volledige geheime groepslink.");phase="configuratie";if(!window.PADEL_CONFIG)await loadScript("./firebase-config.js");if(!window.PADEL_PUSH_CONFIG)loadScript("./push-config.js?v=10").catch(()=>{});if(!window.PADEL_CONFIG?.apiKey||window.PADEL_CONFIG.apiKey==="VUL_IN")throw Error("firebase-config.js ontbreekt of is niet ingevuld.");phase="Firebase laden";const sdk30=lib=>loadScript("https://www.gstatic.com/firebasejs/10.14.1/firebase-"+lib+"-compat.js");await sdk30("app");await Promise.all([sdk30("auth"),sdk30("firestore")]);firebase.initializeApp(window.PADEL_CONFIG);phase="apparaat herkennen";const auth=firebase.auth();let user=await new Promise((resolve,reject)=>{let off=auth.onAuthStateChanged(u=>{off();resolve(u)},reject)});if(user&&!user.isAnonymous&&teLang46()){await sluit46(user,auth);user=null}if(!user)user=(await auth.signInAnonymously()).user;await vroeg36;if(voorlopig36&&(user.isAnonymous||user.uid!==uid))await vergeet36();authUser=user;uid=user.uid;wissel46=begin46(user).catch(()=>{});phase="groepsinstellingen";db=firebase.firestore();groupRef=db.collection("padelV6").doc(group);let s=await Promise.race([groupRef.get(),new Promise((ok,no)=>setTimeout(()=>no(Error("Geen verbinding. Controleer je internet.")),9000))]);root=s.exists?s.data():null;loaded=true;zonderNet=null;netBalk();render();if(root)listenSubs();if(welkom36&&!booting30){welkom36=false;open27(startStap46())}bewaarApp();rootOff=groupRef.onSnapshot(s=>{let had=!!root;root=s.exists?s.data():null;if(root&&!had)listenSubs();if(!root&&had){mirrorReady.players=mirrorReady.matches=false;subOff.forEach(f=>f());subOff=[];echteMensen36({});echteMatches36({})}render()},syncError)}catch(e){if(await toonBewaard()){render();return}startupError=errtext(e);loaded=true;root=null;render();console.error(phase,e)}}

async function ensureProfile(name,pinName=""){const ref=memberRef(),snap=await ref.get(),p=snap.exists?snap.data():null,photo=googleAvatar();if(p?.active===false)return;if(p){const changes={};if(pinName)changes.pinName=pinName;if(photo&&!p.photo&&!p.avatar)changes.photo=photo;if(Object.keys(changes).length)await ref.update(changes)}else if(name&&name.trim()){await claimProfile(uid,name,{pinName});}}

function subscribe34(){
 const fail=()=>{rules34="Nieuwe groepsfuncties niet bereikbaar. Controleer de aanvullende Firestore-regels.";render()};
 const sub=(q,fn)=>q.onSnapshot(s=>{fn(mapSnapshot(s));render()},fail);
 return [sub(groupRef.collection('slots20').where('date','>=',today()),x=>recent34=x),memberRef34().onSnapshot(s=>{prefs34={[uid]:s.data()||{}};render()},fail),sub(groupRef.collection('style20'),x=>changes34=x)]
}

async function preference34(data){
 if(!requireName())return;
 if(online)await memberRef34().set(data,{merge:true});
 else prefs34[uid]={...prefs34[uid],...data};
 notice("Voorkeur opgeslagen ✓")
}

function memberRef34(){return groupRef.collection("prefs20").doc(uid).collection("settings").doc("main")}

function watch31(old,next){
 if(!personal()||!active()||!mirrorReady.matches||booting30||document.hidden)return
 for(const [id,m] of Object.entries(next)){
  const prev=old[id]
  if(!prev||m.cancelled||prev.cancelled||m.date<today()||!m.date||matchFinished(m))continue
  const before=roster(prev),after=roster(m)
  const mine=r=>r.players.some(p=>p.key===uid)
  if(me()?.notifications?.places!==false){
   if(!mine(before)&&mine(after)&&prev.signups?.[uid]&&m.signups?.[uid]){
    notice('Je bent doorgeschoven · '+dt(m.date));buzz14();return
   }
   if(m.maybeSignups?.[uid]&&before.players.length>=prev.capacity&&after.players.length<m.capacity){
    notice('Er is plek op '+dt(m.date)+'. Bevestig met Ik kan.');buzz14();return
   }
  }
  if(mine(before)&&mine(after)&&before.players.length<m.capacity&&after.players.length===m.capacity&&tab==='home'){
   complete31(m.capacity);return
  }
 }
}

async function mutate25Stap1(id,fn){if(!personal()||!active())throw Error("Meld je aan.");if(online){const ref=matchRef(id),pr=memberRef();await db.runTransaction(async tx=>{const [ms,ps]=await Promise.all([tx.get(ref),tx.get(pr)]);const m=ms.data(),p=ps.data();if(!m||m.cancelled||!p?.active||matchFinished(m))throw Error("Deze speelavond is gesloten.");const output=await fn({...m,id},p,tx);if(output.match)tx.update(ref,output.match);if(output.profile)tx.update(pr,output.profile)});spiegel45()}else{const m=matches[id];if(!m||m.cancelled||matchFinished(m))throw Error("Deze speelavond is gesloten.");const output=await fn({...m,id},me(),null);if(output.match)Object.assign(m,output.match);if(output.profile)Object.assign(me(),output.profile)}render()}

function mutate25(id,fn){return inRow27(()=>again27(()=>mutate25Stap1(id,fn)))}

async function again27(fn){for(let i=0;;i++)try{return await fn(i)}catch(e){if(!["permission-denied","aborted","failed-precondition"].includes(e?.code)||i>3)throw e;await pause27([250,600,1200,2200][i]+Math.random()*200)}}

/* de lijst met activiteit wordt pas opgehaald als iemand hem opent */
let activiteitUit=null;

function volgActiviteit(){
 if(activiteitUit||!online||zonderNet||!groupRef||!active())return;
 activiteitUit=groupRef.collection("activity").orderBy("createdAt","desc").limit(80).onSnapshot(s=>{activityLog=mapSnapshot(s);if(tab==="me"&&["activity","feed"].includes(profilePage))render()},e=>{if(e.code!=="permission-denied")syncError(e)})
}
