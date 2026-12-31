"use strict";
/* Pushmeldingen en het meldingenoverzicht */

function deviceId(){let d;try{d=localStorage.getItem(pushDeviceKey);if(!d){d=uuid();localStorage.setItem(pushDeviceKey,d)}}catch{throw Error("Browseropslag is nodig voor meldingen.");}return d}

function pushRef(){return groupRef.collection("push").doc(uid).collection("devices").doc(deviceId())}

function legacyNotificationPanel(){const configured=!!window.PADEL_PUSH_CONFIG?.vapidKey,latest=notificationStatus?.lastRun?new Date(stamp(notificationStatus.lastRun)).toLocaleString("nl-NL"):"Nog geen geslaagde achtergrondcontrole";return `<section class="panel"><h3>Meldingen</h3>${feedRows()}</section><section class="panel"><h3>Pushmeldingen</h3><p><strong>${!online?"Demomodus":!configured?"Nog niet ingesteld door de beheerder":pushStatus==="on"?"Meldingen aan op dit apparaat":"Meldingen uit op dit apparaat"}</strong></p><small>Achtergrondtaak: ${E(latest)}${notificationStatus?.lastRun&&Date.now()-stamp(notificationStatus.lastRun)>45*60000?" · Controle loopt achter":""}${admin()&&notificationStatus?" · "+(notificationStatus.retryPending||0)+" wachtend · "+(notificationStatus.noDevice||0)+" zonder toestel":""}</small><div class="actions9">${online&&configured?(pushStatus==="on"?B("Uitschakelen","pushoff","","outline"):B("Meldingen inschakelen","pushon")):""}${online&&configured&&pushStatus==="on"?B("Testmelding aanvragen","notifytest","","outline"):""}</div><p><small>Op iPhone: voeg PadelMaten toe aan je beginscherm en open het icoon. De gratis achtergrondtaak controleert ongeveer ieder half uur (vertraging is mogelijk).</small></p><form id="notifyform"><h3>Welke meldingen wil je?</h3><div class="notifychoices">${notifKinds.map(([k,t])=>`<label><input type="checkbox" name="${k}" ${me()?.notifications?.[k]!==false?"checked":""}>${E(t)}</label>`).join("")}</div><button class="wide">Voorkeuren opslaan</button></form></section>`}

async function saveNotificationPrefs(f){if(!requireName())return;const notifications=Object.fromEntries(notifKinds.map(([k])=>[k,f[k]==="on"]));if(online)await memberRef().update({notifications});else me().notifications=notifications;notice("Meldingsvoorkeuren opgeslagen.")}

async function requestTestPush(){if(!requireName())return;if(pushStatus!=="on")throw Error("Schakel eerst pushmeldingen in.");await groupRef.collection("notificationRequests").doc(uid).set({requestedAt:serverTime()});notice("Test gevraagd. Wacht op de volgende achtergrondcontrole.")}

async function markNotificationRead(id){if(!requireName())return;if(online)await groupRef.collection("notificationFeed").doc(uid).collection("items").doc(id).update({read:true});else if(feed[id])feed[id].read=true}

async function initMessaging(){if(messaging)return messaging;await loadScript("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");if(firebase.messaging.isSupported&&!await firebase.messaging.isSupported())throw Error("Webpush wordt niet ondersteund.");messaging=firebase.messaging();messaging.onMessage(p=>notice((p.data?.title||p.notification?.title||"PadelMaten")+" — "+(p.data?.body||p.notification?.body||"")));return messaging}

async function registerPush(){const key=window.PADEL_PUSH_CONFIG?.vapidKey;if(!key)throw Error("De beheerder moet pushmeldingen nog instellen.");await initMessaging();let reg=await navigator.serviceWorker.register("./firebase-messaging-sw.js",{scope:"./"});let token=await messaging.getToken({vapidKey:key,serviceWorkerRegistration:reg});if(!token)throw Error("Meldingen registreren is mislukt.");await pushRef().set({token,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});pushStatus="on"}

async function updatePushStatusStap1(){if(!online||!personal()||!root)return;try{let s=await pushRef().get();if(!s.exists&&await herstelPush47())return;pushStatus=s.exists&&"Notification" in window&&Notification.permission==="granted"?"on":"off";if(s.exists&&window.PADEL_PUSH_CONFIG?.vapidKey&&"Notification" in window&&Notification.permission==="granted"){try{await registerPush()}catch{pushStatus="off"}}if(tab==="me")render()}catch{pushStatus="off"}}

async function updatePushStatus(){await wissel46;await updatePushStatusStap1();bell26();nudge26()}

async function enablePushStap1(){if(!requireName())return;const key=window.PADEL_PUSH_CONFIG?.vapidKey;if(!key)throw Error("De beheerder moet pushmeldingen nog instellen.");if(!("Notification" in window)||!("serviceWorker" in navigator)||!("PushManager" in window))throw Error("Deze browser ondersteunt geen webpush. Open PadelMaten vanaf je iPhone-beginscherm of in een geschikte browser.");let permission=await Notification.requestPermission();if(permission!=="granted")throw Error("Sta meldingen toe om ze te ontvangen.");await registerPush();notice("Meldingen ingeschakeld.")}

async function enablePush(){await enablePushStap1();if($("modal").open)$("modal").close();bell26()}

async function removePushRegistration(){if(!online||!personal()||!root)return;await pushRef().delete();if(messaging)try{await messaging.deleteToken()}catch{}}

/* één keer aanzetten is genoeg: na uitloggen en weer inloggen gaan ze op dit toestel vanzelf weer aan */
function onthoudPush47(){try{if(pushStatus==="on")localStorage.setItem("pm-push47",uid);else if(localStorage.getItem("pm-push47")===uid)localStorage.removeItem("pm-push47")}catch{}}
async function herstelPush47(){
 let u="";try{u=localStorage.getItem("pm-push47")||""}catch{}
 if(u!==uid||!active()||!window.PADEL_PUSH_CONFIG?.vapidKey||!("Notification" in window)||Notification.permission!=="granted")return false;
 try{await registerPush();if(tab==="me")render();return true}catch{return false}
}

async function disablePush(){try{localStorage.removeItem("pm-push47")}catch{}await removePushRegistration();pushStatus="off";notice("Meldingen uitgeschakeld.")}

function feedRows(){
 let last="";return Object.entries(feed).sort((a,b)=>stamp(b[1].createdAt)-stamp(a[1].createdAt)).map(([id,f])=>{
 const t=new Date(stamp(f.createdAt)||Date.now()),d=iso(t),title=d===today()?"Vandaag":d===shift(today(),-1)?"Gisteren":date13(d),h=d===last?"":"<h3>"+E(title)+"</h3>";last=d;
 return h+`<button class="news13 ${f.read?"":"unread13"}" data-action="go12" data-id="${E(id)}"><span><strong>${E(f.title)}</strong><small>${E(f.body)}</small></span>›</button>`}).join("")||'<p class="panel">Je bent helemaal bij.</p>'
}

function bell21(items){
 if(ringUser21===uid&&Object.keys(items).some(k=>!feed[k]&&!items[k].read))requestAnimationFrame(()=>fx21(document.querySelector('.bell101 svg'),[0,-24,22,-16,10,0].map(x=>({rotate:x+'deg'})),680));
 ringUser21=uid
}

function agree26(){
 clearTimeout(auto26);auto26=setTimeout(async()=>{
  if(!loaded||booting30||!personal()||!active()||!mirrorReady.matches)return;
  for(const m of allUpcoming()){
   if(wens36.has(m.date)||!m.signups?.[uid]||validConfirm25(m,uid,1)&&validConfirm25(m,uid,2)||!fits25(m,uid)||bookingUnits(m).some(b=>b.paid?.includes(uid)))continue;
   const key=m.id+"|"+stamp(m.signups[uid])+"|"+specKey25(m,1)+"|"+specKey25(m,2);if(tried26.has(key))continue;tried26.add(key);
   try{await mutate25(m.id,async x=>x.signups?.[uid]?{match:{confirmed25:{...(x.confirmed25||{}),[uid]:{1:specKey25(x,1),2:specKey25(x,2)}}}}:{})}catch(e){console.warn("Aanmelding wordt later verwerkt",e?.code||"")}
  }
 },400)
}

function bell26(){const b=document.querySelector(".bell101");if(!b)return;const on=off26();b.classList.toggle("off26",on);b.setAttribute("aria-label",on?"Meldingen staan uit. Zet ze aan":"Meldingen")}

/* dezelfde uitleg bij het welkom en bij de bel */
function stappen36(){return '<ol class="stap36"><li>Tik in Safari op het deelicoon, het vierkant met de pijl omhoog. Zie je dat niet, tik dan eerst op de drie puntjes.</li><li>Kies <b>Zet op beginscherm</b>.</li><li>Laat <b>Open als webapp</b> aan staan en tik op <b>Voeg toe</b>.</li></ol>'}

function pushSheet26(){
 const denied="Notification" in window&&Notification.permission==="denied";
 const body=ios26()?'<p>Op je iPhone werken meldingen alleen vanaf je beginscherm:</p>'+stappen36()+'<p>Open PadelMaten daarna via het nieuwe icoon, log in en tik op de bel.</p>':denied?'<p>Je telefoon blokkeert meldingen van PadelMaten. Zet ze aan bij de instellingen van je telefoon, onder Meldingen, en open de app opnieuw.</p>':'<p>Je krijgt een seintje als jullie met vier zijn, als er een baan is geboekt of als er een plek vrijkomt.</p>'+B("Meldingen aanzetten","pushon","","wide");
 modal(head("Zet je meldingen aan")+'<div class="push26"><div class="note26" aria-hidden="true"><img src="pm200-192.png" alt=""><span><b>🎾 Jullie zijn compleet!</b>Zondag met Chris, Dani, Bo en jij</span></div>'+body+B("Bekijk je meldingen","profile","feed","quiet10")+'</div>')
}

/* hooguit één keer per dag uit zichzelf openen */
function nudge26(){
 if(!off26())return;let seen="";try{seen=localStorage.getItem("pm-push26")||""}catch{}
 if(seen!==today())setTimeout(function vraag(){if(rij37.length||performance.now()<hold26+900)return setTimeout(vraag,1500);if(!off26()||wacht41()||$("modal").open||startPM.open||tab!=="home"||focusMatch)return;try{localStorage.setItem("pm-push26",today())}catch{}pushSheet26()},1600)
}

function notify28(){
 const can=online&&!!window.PADEL_PUSH_CONFIG?.vapidKey,on=pushStatus==="on",watch=alertList21(),run=notificationStatus?.lastRun,age=run?Math.round((Date.now()-stamp(run))/60000):0;
 return profileHead10("Meldingen instellen")+'<section class="push28 '+(on?"on28":"")+'"><i>'+ic28("bell",26)+'</i><span><b>'+(on?"Meldingen staan aan":"Meldingen staan uit")+'</b><small>'+(on?"Op dit apparaat krijg je een seintje.":can?"Zet ze aan om niets te missen.":"In deze versie kan dit niet.")+'</small></span>'+(can?'<button role="switch" aria-checked="'+on+'" aria-label="Meldingen op dit apparaat" class="flip28" data-action="'+(on?"pushoff":"pushon")+'"></button>':"")+'</section>'+
 '<form id="notifyform" class="list28 kinds28"><h3>Waarvoor?</h3>'+notifKinds.map(([k,t])=>sw28(k,me()?.notifications?.[k]!==false,...(kinds28[k]||[t]))).join("")+'</form>'+
 '<section class="list28 pad28"><h3>Over welke avonden?</h3><div class="seg26 scope28" role="group">'+[[false,"Alle avonden"],[true,"Alleen de mijne"]].map(([v,t])=>'<button data-scope28="'+v+'" aria-pressed="'+(!!prefs34[uid]?.mine===v)+'">'+t+'</button>').join("")+'</div><p>Betaalverzoeken krijg je altijd.</p></section>'+
 (watch?'<section class="list28 pad28"><h3>Banen die je volgt</h3>'+watch+'</section>':"")+
 (on?B("Stuur een testmelding","notifytest","","soft28 full28"):"")+
 '<details class="fold28"><summary>Krijg je niets binnen?</summary><p>Op een iPhone werkt het alleen als je PadelMaten op je beginscherm zet en via dat icoon opent. '+(robotGoogle45()?"":"Een melding kan een half uur later komen.")+'</p>'+(admin()?'<p>Laatste controle: '+(run?age<1?"zojuist":age<120?age+" minuten geleden":Math.round(age/60)+" uur geleden":"nog niet geweest")+'.</p>':"")+'</details>'
}
