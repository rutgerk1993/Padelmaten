"use strict";
/* Alleen voor de beheerder: spelers en avonden */

async function markAttendance(key){if(!requireName())return;const[id,k]=key.split("|"),m=matches[id];if(!m||!matchFinished(m)||!bookedFor(m,uid))return;const value=k==="yes";if(online){await matchRef(id).update({["attendance."+uid]:value});if(m.date<vanafDag)m.attendance={...(m.attendance||{}),[uid]:value};wisOud45(id)}else m.attendance={...(m.attendance||{}),[uid]:value};notice("Aanwezigheid opgeslagen.")}

function admin10(){const old=legacySettings(),dups=duplicateGroups(),members=Object.entries(people).filter(([id,p])=>p.name);if(!admin())return profileHead10("Groep beheren");if(profilePage==="players")return profileHead10("Spelers beheren")+`<section class="panel"><h3>Unieke spelersnamen</h3><p class="muted">${root.nameClaimsReady?"Dubbele namen worden bij een nieuwe registratie of naamswijziging geblokkeerd.":"Beveilig bestaande namen voordat nieuwe spelers zich aanmelden."}</p>${dups.length?'<div class="alert">Dubbele namen gevonden. Hernoem, schakel uit of verwijder eerst dubbele profielen.</div>':""}${B(root.nameClaimsReady?"Opnieuw controleren":"Namen beveiligen","initnames","","outline wide")}</section><section class="panel"><h3>Actieve spelers</h3>${members.filter(([id,p])=>p.active).map(([id,p])=>`<div class="listrow"><div class="row"><strong>${E(p.name)}${id===uid?" (jij)":""}</strong></div><div class="actions">${B("Hernoemen","adminrename",id,"outline")}${id===uid?"":B("Uitschakelen","toggleplayer",id,"outline")+B("Definitief verwijderen","deleteplayer",id,"delete101")}</div></div>`).join("")}</section><section class="panel"><h3>Inactieve spelers</h3>${members.filter(([id,p])=>!p.active).map(([id,p])=>`<div class="listrow"><strong>${E(p.name)}</strong><small> · ${p.archived?"Verwijderd":"Uitgeschakeld"}</small><div class="actions">${B("Hernoemen","adminrename",id,"outline")}${B("Herstellen","toggleplayer",id,"outline")+B("Definitief verwijderen","deleteplayer",id,"delete101")}</div></div>`).join("")||'<p class="muted">Geen inactieve spelers.</p>'}<small>Uitschakelen is omkeerbaar. Definitief verwijderen verwijdert het groepsprofiel en alle gekoppelde inschrijvingen en betaalgegevens, ook oude. Dit kan niet worden teruggedraaid.</small></section>`;if(profilePage==="archive")return profileHead10("Gearchiveerde speelavonden")+`<section class="panel">${Object.entries(matches).filter(([id,m])=>m.cancelled).sort((a,b)=>b[1].date.localeCompare(a[1].date)).map(([id,m])=>`<div class="row listrow"><div><strong>${E(dt(m.date))}</strong><small>${E(m.club)}</small></div>${B("Herstellen","restorematch",id,"outline")}</div>`).join("")||"<p class='muted'>Geen gearchiveerde avonden.</p>"}</section>`;return profileHead10("Groep beheren")+menu10([["Spelers beheren",members.filter(([id,p])=>p.active).length+" actief","profile","players"],["Speelavond toevoegen","Handmatig een losse avond voorstellen","new",""],["Archief","Verwijderde speelavonden herstellen","profile","archive"],["Activiteit","Recente wijzigingen","profile","activity"]])+section10(old,"Beheer · groepsinstellingen")+section10(old,"Gastplanning & back-up")}

async function initializeNames(){if(!admin())return;if(online&&!mirrorReady.players)throw Error("Wacht tot de spelers geladen zijn.");let groups=duplicateGroups();if(groups.length)throw Error("Los eerst de dubbele actieve namen op via Spelers beheren.");let list=Object.entries(people).filter(([id,p])=>p.active&&!p.archived&&p.name);for(const [id,p] of list){let normalized;try{normalized=normalizedName(p.name)}catch{throw Error("Pas eerst een ongeldige spelersnaam aan.")}await claimProfile(id,normalized);}
 if(online)await groupRef.update({nameClaimsReady:true});root.nameClaimsReady=true;notice("Namen beveiligd. Dubbele namen kunnen nu niet meer.")}

function deletePlayerDialog101(id){
 if(!admin()||id===uid||!people[id])return;
 const player=people[id],bookings=Object.values(matches).filter(m=>!m.cancelled&&(m.booker===id||m.second?.booker===id)).length;
 modal(head("Speler definitief verwijderen")+ `<form id="deleteplayerform" data-id="${E(id)}" class="authform"><p>Je verwijdert <strong>${E(player.name)}</strong> permanent uit PadelMaten, inclusief foto, inschrijvingen, betaalmarkeringen en meldingen.</p><p class="deletewarning101">Dit kan niet ongedaan worden gemaakt. De uitslagen van de andere spelers blijven staan. Op de plek van deze speler staat dan Oud-speler.${bookings?" Deze speler staat als boeker bij "+bookings+" speelavond(en). De reserveringen blijven staan; de beheerder moet de afrekening zo nodig overnemen.":""}</p><details><summary>Ook het Firebase-inlogaccount verwijderen?</summary><p class="muted">Dat doet de groepsbeheerder apart in Firebase Authentication. Kopieer het profiel-ID voor je het groepsprofiel verwijdert.</p>${B("Kopieer profiel-ID","copyplayerid",id,"outline")}</details><label class="field">Typ VERWIJDER ter bevestiging<input name="confirmation" placeholder="VERWIJDER" autocomplete="off" required pattern="VERWIJDER"></label><button class="wide danger">Definitief verwijderen</button>${B("Annuleren","close","","outline wide")}</form>`)
}

/* Van een gespeelde, geboekte avond blijft de plek van de speler staan, zonder naam.
   Anders kloppen de uitslag en de kosten van de andere drie niet meer. */
function purgePlayerFromMatch101(m,id){
 if(m.booker&&matchFinished(m))return null;
 if(bookingUnits({...m,id:matchId25(m)}).some(b=>b.booker&&(hasPayment25(b)||locked25(b))&&(payer25(b.players.find(p=>p.key===id))===id||b.booker===id)))throw Error("Een speler met een bevestigde afrekening kan niet worden verwijderd zonder de historie te behouden.");const patch={},has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj||{},k);
 const removeMap=(obj)=>{let copy={...(obj||{})};delete copy[id];return copy};
 for(const k of ["signups","maybeSignups","attendance","confirmed25","guests25"])if(has(m[k],id))patch[k]=removeMap(m[k]);
 for(const field of ["confirmed25","guests25"]){if(m[field]?.[id]){patch[field]={...m[field]};delete patch[field][id]}}
 if((m.paid||[]).includes(id))patch.paid=m.paid.filter(v=>v!==id);
 if(m.createdBy===id)patch.createdBy=removedCreator101;
 if(m.booker===id)Object.assign(patch,{booker:removedBooker101,bookerLabel:"Verwijderde boeker",tikkie:"",link:"",note:""});
 if(m.second?.booker){const b=m.second,next={...b};
  if(b.booker===id)Object.assign(next,{booker:removedBooker101,bookerLabel:"Verwijderde boeker",tikkie:"",link:"",note:""});
  if((b.paid||[]).includes(id))next.paid=b.paid.filter(v=>v!==id);
  for(const field of ["firstSeeds","secondSeeds"])if((b[field]||[]).some(x=>x.key===id))next[field]=b[field].filter(x=>x.key!==id);
  if(!sameMirror(next,b))patch.second=next;
 }
 // Freeze the already allocated seats before removing someone from a played match.
 if(matchFinished(m)&&(has(m.signups,id)||m.historyRoster?.first?.includes(id)||m.historyRoster?.second?.includes(id))){const r=roster(m);patch.historyRoster={first:r.firstPlayers.map(x=>x.key).filter(k=>k!==id),second:r.secondPlayers.map(x=>x.key).filter(k=>k!==id)}}
 return Object.keys(patch).length?patch:null;
}

async function deleteSnapshots101(docs){for(let start=0;start<docs.length;start+=3){const batch=db.batch();for(const snap of docs.slice(start,start+3))batch.delete(snap.ref);await batch.commit()}}

async function permanentlyDeletePlayer101(id,confirmation){
 if(!admin()||id===uid||!people[id])throw Error("Je kunt alleen een ander groepsprofiel verwijderen.");
 if(confirmation!=="VERWIJDER")throw Error("Typ VERWIJDER om door te gaan.");
 await haalOuder();
 const player=people[id];
 if(Object.values(matches).some(m=>m.booker&&(m.booker===id||m.second?.booker===id||m.paid?.includes(id)||m.second?.paid?.includes(id))))throw Error("Deze speler heeft financiële historie. Archiveer het profiel zodat de eerdere afrekeningen intact blijven.");
 const schuld=allBookingUnits().filter(b=>matchFinished(b.m)).flatMap(b=>debtors25(b).filter(p=>p.key===id&&!isPaid(b,p)).map(p=>due16(b,p.key))).reduce((a,b)=>a+b,0);
 if(schuld>0)throw Error(player.name+" moet nog "+money(schuld)+" betalen. Handel dat eerst af bij Kosten, of schakel de speler alleen uit.");
 if(online){
   const ref=memberRef(id),marker=groupRef.collection("removedPlayers").doc(id),publicRef=groupRef.collection("publicPlayers").doc(id);
   // Disable first so the profile cannot create fresh reservations mid-cleanup.
   await ref.update({active:false,archived:true,availability:{}});
   const all=await groupRef.collection("matches").get(),oud=new Set(all.docs.filter(d=>matchFinished(d.data())).map(d=>d.id));
   let done=0;
   for(const doc of all.docs){
     if(!purgePlayerFromMatch101(doc.data(),id))continue;
     await db.runTransaction(async tx=>{const pub=groupRef.collection("publicMatches").doc(doc.id),[snap,mirror]=await Promise.all([tx.get(doc.ref),tx.get(pub)]);if(!snap.exists)return;const m=snap.data(),patch=purgePlayerFromMatch101(m,id);if(!patch)return;tx.update(doc.ref,patch);if(mirror.exists||m.date>=today())tx.set(pub,publicMatch({...m,...patch}))});
     done++;
   }
   const [devices,items,requests,actor,target,claims,reported,arr,sig,recv,card,respond,team,managed,rounds,debits,credits,gates]=await Promise.all([
     groupRef.collection("push").doc(id).collection("devices").get(),
     groupRef.collection("notificationFeed").doc(id).collection("items").get(),
     groupRef.collection("notificationRequests").doc(id).get(),
     groupRef.collection("activity").where("actor","==",id).get(),
     groupRef.collection("activity").where("target","==",id).get(),
     groupRef.collection("nameClaims").where("uid","==",id).get(),groupRef.collection("courtReports").where("actor","==",id).get(),
     groupRef.collection("arranging").where("actor","==",id).get(),groupRef.collection("paymentSignals").where("actor","==",id).get(),groupRef.collection("paymentSignals").where("booker","==",id).get(),groupRef.collection("cards13").doc(id).get(),groupRef.collection("replies13").where("actor","==",id).get(),groupRef.collection("teams13").where("players","array-contains",id).get(),groupRef.collection("teams13").where("actor","==",id).get(),groupRef.collection("rounds131").where("actor","==",id).get(),groupRef.collection("offsets16").where("payer","==",id).get(),groupRef.collection("offsets16").where("booker","==",id).get(),groupRef.collection("courtAccess16").where("players","array-contains",id).get()
   ]);
   const added=await Promise.all(["today20","style20",...(regels45?["online48","seintjes48"]:[])].map(c=>groupRef.collection(c).doc(id).get()).concat([groupRef.collection("prefs20").doc(id).collection("settings").doc("main").get()]));
   const reported20=await groupRef.collection("slots20").where("actor","==",id).get();
   const cleanup=[...added.filter(s=>s.exists),...reported20.docs,...gates.docs,...debits.docs,...credits.docs,...(card.exists?[card]:[]),...respond.docs,...[...team.docs,...managed.docs].filter(d=>!oud.has(d.data().match)),...rounds.docs,...arr.docs,...sig.docs,...recv.docs,...reported.docs,...devices.docs,...items.docs,...actor.docs,...target.docs,...(requests.exists?[requests]:[])];
   await deleteSnapshots101([...new Map(cleanup.map(x=>[x.ref.path,x])).values()]);
   // Remove the profile, its public projection and its actual name claim in one atomic commit.
   // Keep solely a tombstone (UID in document path + timestamp) to stop the old login recreating itself.
   await db.runTransaction(async tx=>{
     const current=await tx.get(ref);if(!current.exists)throw Error("Profiel is al verwijderd.");
     const existingClaims=await Promise.all(claims.docs.map(c=>tx.get(c.ref)));
     tx.set(marker,{deletedAt:serverTime()});tx.delete(ref);tx.delete(publicRef);
     for(const c of existingClaims)if(c.exists&&c.data().uid===id)tx.delete(c.ref);
   });
 }else{
   for(const m of Object.values(matches)){const patch=purgePlayerFromMatch101(m,id);if(patch)Object.assign(m,patch)}
   for(const [key,item] of Object.entries(activityLog))if(item.actor===id||item.target===id)delete activityLog[key];
   delete people[id];delete cards13[id];for(const [k,v] of Object.entries(totals131))if(v.actor===id)delete totals131[k];for(const [k,v] of Object.entries(signals13))if(v.actor===id)delete signals13[k];for(const [k,v] of Object.entries(teams13))if((v.actor===id||v.players.includes(id))&&!(matches[v.match]&&matchFinished(matches[v.match])))delete teams13[k];removedDemo101[id]=true;
 }
 await recordActivity("player-delete","","");
 notice("Speler en gekoppelde inschrijvingen definitief verwijderd.");
}

async function archivePlayer(id){if(!admin()||id===uid||!people[id])return;if(!confirm("Verwijder "+people[id].name+" uit de actieve groep? Toekomstige inschrijvingen verdwijnen. Oude wedstrijden en betalingen blijven behouden. Controleer eventuele geboekte kosten."))return;
 let p=people[id];if(online)await memberRef(id).update({active:false,archived:true,availability:{}});else Object.assign(p,{active:false,archived:true,availability:{}});
 // Remove future reservations, while keeping historical records and payment flags.
 for(const m of Object.entries(matches).map(([id,m])=>({...m,id})).filter(m=>!matchFinished(m)&&(m.signups?.[id]||m.maybeSignups?.[id])&&!bookingUnits(m).some(b=>hasPayment25(b)))){const cleanup=x=>{let signups={...(x.signups||{})},maybeSignups={...(x.maybeSignups||{})};delete signups[id];delete maybeSignups[id];const confirmed25={...(x?.confirmed25||{})},guests25={...(x?.guests25||{})};delete confirmed25[id];delete guests25[id];return {signups,maybeSignups,confirmed25,guests25}};if(online)await db.runTransaction(async tx=>{let r=matchRef(m.id),snap=await tx.get(r);if(snap.exists&&!matchFinished(snap.data()))tx.update(r,cleanup(snap.data()))});else Object.assign(matches[m.id],cleanup(matches[m.id]))}
 await recordActivity("player-archive","",id);notice("Speler verwijderd uit de actieve groep.")}

async function togglePlayer(id){if(!admin()||id===uid||!people[id])return;let p=people[id];if(p.active){if(online)await memberRef(id).update({active:false});else p.active=false;await recordActivity("player-disable","",id);notice("Speler uitgeschakeld.")}else{await claimProfile(id,p.name,{activate:true});await recordActivity("player-restore","",id);notice("Speler hersteld.")}}

function admin28(){
 const act=Object.values(people).filter(p=>p.active&&p.name).length,open=sorted().length,gone=Object.values(matches).filter(m=>m.cancelled).length;
 return profileHead10("Beheer")+'<button class="main28" data-action="new">'+ic28("cal")+'Speelavond toevoegen</button>'+list28([row28("people","Spelers",act+" actief"+(wachtend45().length?", "+wachtend45().length+" wil"+(wachtend45().length>1?"len":"")+" meedoen":""),"profile","players"),row28("cal","Speelavonden",open+" gepland","profile","avonden"),row28("box","Archief",gone?gone+" verwijderd":"Leeg","profile","archive"),row28("log","Recente activiteit","Wie deed wat","profile","activity"),row28("gear","Groepsinstellingen","Vooruit plannen, tijden en back-up","profile","beheer13"),row28("up","WhatsApp-berichten","Pas de teksten zelf aan","watekst","geboekt")])+list28([robotRij(),regelsRij45(),foutenRij()],"Werkt alles?")+list28([row28("link","Groepslink delen","Jij laat daarna zelf toe wie erbij komt","group")],"Iemand uitnodigen")
}

function group28(){
 return profileHead10("Groepsinstellingen")+'<form id="settingsform" class="list28 pad28 set28"><h3>Hoever vooruit plannen?</h3>'+seg28("horizon",[[14,"2 weken"],[28,"4 weken"],[40,"40 dagen"]],horizon())+'<h3>Hoe vaak spelen jullie?</h3>'+seg28("cadence",[[7,"Elke week"],[14,"Om de week"]],root.cadence||7)+'<label><h3>Vaste starttijd</h3><input name="preferred" type="time" value="'+E(root.preferred||"19:00")+'" required></label><label><h3>Hoeveel spelers mogen erbij?</h3><select name="maxLeden">'+(()=>{const nu=maxLeden45(),l=[...new Set([0,4,6,8,10,12,14,16,20,24,30,40,nu])].sort((a,b)=>a-b);return l.map(n=>'<option value="'+n+'"'+(n===nu?" selected":"")+'>'+(n?"Hooguit "+n+" spelers":"Geen maximum")+'</option>').join("")})()+'</select></label><p class="uitleg45">Nieuwe spelers komen er altijd pas in als jij ze toelaat.</p><button class="main28">Opslaan</button></form>'+
 list28([row28("down","Back-up opslaan","Alle gegevens in één bestand","backup"),online?row28("box","Oude planning overnemen","Uit PadelMaten 5","import"):"",row28("link","Gastplanning bijwerken","Wat gasten zonder profiel zien: avonden en namen","mirror")],"Gegevens")
}

function players28(){
 const all=Object.entries(people).filter(([k,p])=>p.name).sort((a,b)=>a[1].name.localeCompare(b[1].name)),off=new Set(Array.isArray(notificationStatus?.noPush)?notificationStatus.noPush:[]),dup=duplicateGroups();
 const one=([k,p])=>'<details class="pl28" data-speler48="'+E(k)+'"'+(speler48===k?" open":"")+'><summary>'+avatarMarkup(p,p.name)+'<span><b>'+E(p.name)+(k===uid?" (jij)":"")+'</b><small>'+(p.active?[online&&k!==uid?laatst48(k):"",hasFace28(k)?"":"Nog geen foto",off.has(k)?"Meldingen uit":""].filter(Boolean).join(", ")||"Helemaal klaar":p.archived?"Verwijderd":"Uitgeschakeld")+'</small></span></summary><div>'+(online&&p.active&&k!==uid?'<p class="stil48"><b>'+E(laatst48(k))+'</b>'+(ingevuld48(k)?"Komende twee weken "+ingevuld48(k)+(ingevuld48(k)===1?" dag":" dagen")+" ingevuld":"Nog niets ingevuld voor de komende twee weken")+'</p>'+herinner48(k,off.has(k)):"")+B("Naam wijzigen","adminrename",k,"soft28")+(k===uid?"":B(p.active?"Uitschakelen":"Weer inschakelen","toggleplayer",k,"soft28")+B("Definitief verwijderen","deleteplayer",k,"soft28 red28"))+'</div></details>';
 const on=all.filter(x=>x[1].active),no=all.filter(x=>!x[1].active);
 return profileHead10("Spelers")+aanvraagLijst45()+(dup.length?'<div class="alert">Er zijn dubbele namen. Wijzig of verwijder er één.</div>':"")+'<section class="list28"><h3>'+on.length+' actief</h3>'+on.map(one).join("")+'</section>'+(no.length?'<section class="list28"><h3>Niet actief</h3>'+no.map(one).join("")+'</section>':"")+
 '<details class="fold28"><summary>Wat doet uitschakelen?</summary><p>De speler kan niet meer meedoen en reserves schuiven door. Je kunt het terugdraaien. Definitief verwijderen wist ook alle inschrijvingen en betalingen, en kan niet terug.</p>'+B(root.nameClaimsReady?"Dubbele namen opnieuw controleren":"Dubbele namen voorkomen","initnames","","soft28")+'</details>'
}
