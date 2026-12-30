"use strict";
/* Toestand van de app en alle koppelingen met knoppen en aanrakingen. Dit bestand laadt als laatste. */

let booting30=true,authUser=null, checks={}, authMode="login", pushStatus="unknown", messaging=null;
let migrationProfile=null, migrationReady=false, pendingAuth="", guestDay="", mirrorTimer=0, mirrorBusy=false, mirrorAgain=false, mirrorReady={players:false,matches:false,publicPlayers:false,publicMatches:false}, mirrorData={publicPlayers:{},publicMatches:{}}, mirrorError=false;
let profilePage="main",monthCursor="",activityLog={},undoMatchId="",removedAccount101=false,removedDemo101={};
let selectedDay=/^\d{4}-\d{2}-\d{2}$/.test(params.get("dag")||"")?params.get("dag"):"",feed={},lastWhatsApp="",notificationStatus=null;
let uid="",root=null,people={},matches={},tab=selectedDay?"planning":"home",filter="all",paint="view",busyc=0,loaded=false,db,groupRef,rootOff,subOff=[],toastTimer,focusMatch="",startupError="";
const personal=()=>!!authUser&&!authUser.isAnonymous, admin=()=>personal()&&!!root&&root.adminUid===uid, me=()=>people[uid], active=()=>!!me()&&me().active===true, horizon=()=>root?.horizon||28, days=()=>Array.from({length:horizon()},(_,i)=>shift(today(),i)), dateValid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(dateObj(d).getTime());
const avatarTypes=["initials","forest","blue","orange","purple","ball","racket","star"];
let loadFailure32=''
let lastDetail25="";
document.addEventListener("error",e=>{if(e.target?.classList?.contains("clubphoto18")){e.target.hidden=true;e.target.closest("details")?.querySelector(".credit18")?.remove()}},true);
document.addEventListener("change",e=>{
 if(e.target.id!=="clubs18")return;
 const s=e.target,f=s.form,custom=f.elements.custom18;
 custom.hidden=custom.disabled=s.value!=="other18";
 const k=sources11.findIndex(c=>c.name===s.value);
 $("star18").hidden=k<0;$("favmsg18").textContent="";
 if(k>=0)$("star18").textContent=favorite121(k)?"★ Verwijder uit favorieten":"☆ Maak favoriet";
});
document.addEventListener("click",async e=>{
 if(e.target.id!=="star18")return;
 const btn=e.target,sel=$("clubs18"),name=sel.value,info=$("favmsg18"),old=me()?.favoriteClubs||[];
 if(!sources11.some(c=>c.name===name)||!active())return;
 const remove=old.includes(name);
 btn.disabled=sel.disabled=sel.form.querySelector(".dialogfoot").disabled=true;
 try{
  const op=firebase.firestore.FieldValue;
  await memberRef().update({favoriteClubs:remove?op.arrayRemove(name):op.arrayUnion(name)});
  btn.textContent=remove?"☆ Maak favoriet":"★ Verwijder uit favorieten";info.textContent=remove?"Favoriet verwijderd.":"Bewaard. Bij je volgende boeking staat deze club bovenaan.";
 }catch{info.textContent="Favoriet opslaan mislukt. Je kunt de boeking wel registreren."}
 finally{btn.disabled=sel.disabled=sel.form.querySelector(".dialogfoot").disabled=false}
});
const removedBooker101="removed-booker";
const removedCreator101="removed-player";
document.addEventListener("input",e=>{
 const f=e.target.form;if(f?.id!=="bookform")return;
 if(e.target.name==="tikkie"){const link=extract33(e.target.value);if(link)e.target.value=link}
 assist33(f)
})
let pendingReturn33=null;
document.addEventListener("click",e=>{
 const el=e.target.closest?.("a[data-tik]");if(!el)return;
 const x=playerPaymentData().owe.find(y=>y.k===el.dataset.tik);
 if(!online||!active()||!x||x.waiting||x.o||!validPay(x.b.tikkie)||x.b.tikkie!==el.getAttribute("href")){e.preventDefault();notice("Betaling gewijzigd. Open Kosten opnieuw.");return}
 pendingReturn33={k:stateKey33(),value:remember33(x),at:Date.now()};
 try{sessionStorage.setItem(stateKey33(),JSON.stringify(pendingReturn33))}catch{}
})
for(const ev of ["focus","pageshow"])window.addEventListener(ev,()=>setTimeout(checkReturn33,250));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(checkReturn33,250)})
document.addEventListener("click",e=>{let b=e.target.closest("[data-action]");if(!b)return;if(!e.target.classList?.contains("tik36"))e.preventDefault();let a=b.dataset.action,id=b.dataset.id;const was36=naam36();if(was36==="tab|"+tab)tabPlek36[tab]=window.scrollY;if(nogNiet36()&&!VRIJ36.has(a)&&!startPM.open){later36(b);return}klikNa36++;if(a.endsWith("25")){action25(a,id);return}if(["mode21","date21","split21"].includes(a))return extra21(a,id);if(a.endsWith("34")){act34(a,id);return}if(a.endsWith("33")){handle33(a,id);return}if(a.endsWith("20")){handle20(a,id);return}
 if(a.endsWith("37")){doe37(a,id);return}if(a.endsWith("41")){doe41(a,id,b);return}if(a.endsWith("45")){doe45(a,id);return}
 if(["tab","profile","detailback","show","all13","find11","live16"].includes(a))empty20="";
 if(a.endsWith("16")){action16(a,id);return}if(a.endsWith("15")){action15(a,id);return}if(a.endsWith("13")){action13(a,id);return}if(a==="tab"||a==="profile"){if($("toast").querySelector('[data-action="undo12"]'))$("toast").style.display="none";livePage16="";expanded16="";all131=false;week13="";offset15=0;choice15="";}
 if(a==="claim12"||a==="free12"){actionWork(()=>claim12(id,a==="free12"));return}
 if(a==="pay12"||a==="unpay12"){actionWork(()=>pay12(id,a==="unpay12"));return}
 if(a==="go12"){const t=feed[id];if(!t)return;if(t.kind==="vast"){if(!t.read)actionWork(()=>markNotificationRead(id));weekVraag45();return}window.scrollTo(0,0);if(t.kind==="beheer"&&admin()){if(!t.read)actionWork(()=>markNotificationRead(id));tab="me";profilePage="players";focusMatch="";render();return}focusMatch="";if(/^\d{12}$/.test(t.search21||"")&&days().includes(decode21(t.search21).date)){const x=decode21(t.search21);day11=x.date;duration11=x.duration;period34=x.period;courts34=x.courts;city34=x.city;surface121=x.roof;window22=null;peak34=x.peak;clubMode21=false;tab="radar";return11={tab:"me"}}else if(t.kind==="payments")tab="costs";else if(t.match&&matches[t.match]){focusMatch=t.match;tab="home"}else tab="planning";actionWork(()=>markNotificationRead(id));return}
 if(a==="style27"){editStyle27();return}
 if(a==="setstyle27"){saveStyle27(id);$("modal").close();render();return}
 if(a==="signin"){showAuth();return}
 if(a==="authmode"){showAuth(id);return}
 if(a==="guestday"){guestDay=id;monthCursor=id.slice(0,7);focusMatch="";render();return}
 if(a==="month"){const sel=monthCursor||(personal()?selectedDay:guestDay)||today(),key=sel.slice(0,7),d=dateObj((key<today().slice(0,7)||key>shift(today(),horizon()-1).slice(0,7)?today().slice(0,7):key)+"-01");d.setMonth(d.getMonth()+Number(id));monthCursor=iso(d).slice(0,7);let target=monthCursor+"-01";if(target<today())target=today();if(personal())selectedDay=target;else guestDay=target;focusMatch="";render();return}
 if(a==="profile"){if(!personal()){showAuth();return}tab="me";profilePage=id;focusMatch="";render();window.scrollTo(0,0);return}
 if(a==="detailback"){focusMatch="";render();window.scrollTo(0,back20);back20=0;animate15("#card15");return}
 if(a==="attendance"){actionWork(()=>markAttendance(id));return}
 if(a==="selectday"){selectedDay=id;monthCursor=id.slice(0,7);focusMatch="";tab="planning";render();return}
 if(a==="daystatus"){let [d,v]=id.split("|");kiesWerk36(()=>setAvailable(d,v,{absolute:true}));return}
 if(a==="migratechoices"){actionWork(()=>klus35(migrateChoices));return}
 if(a==="weekshare"){weekShare();return}
 if(a==="watekst"){tekstVenster34(id||"geboekt");return}
 if(a==="copywa"){copy(lastWhatsApp);return}
 if(a==="nativewa"){shareText(lastWhatsApp);return}
 if(a==="notifytest"){actionWork(requestTestPush);return}
 if(a==="notifyread"){actionWork(()=>markNotificationRead(id));return}
 if(a==="google"){actionWork(()=>googleLogin(id));return}
 if(a==="pin29"||a==="mail29"){if(personal())pinPanel29(a==="mail29");return}
 if(a==="verify29"){actionWork(async()=>{notice(await securitySubmit29("verify",{}))});return}
 if(a==="googlepin31"){recoverGoogle31();return}
 if(a==="ticket31"){
 const next=nextBooking31(list20());if(!next)return;
 week13=next.date;choice15=next.id;offset15=Math.max(0,Math.floor(days().indexOf(week13)/7));render();
 if(!document.querySelector('.ticket16')){focusMatch=next.id;render();window.scrollTo(0,0);return}
 const ticket=document.querySelector('.ticket16')
 if(ticket){ticket.scrollIntoView({behavior:motion14()?'smooth':'auto',block:'center'});ticket.querySelector('button')?.focus({preventScroll:true})}return}
 if(a==="refresh30"){actionWork(refresh30);return}
 if(a==="recover29"){recoveryPanel29();return}
 if(a==="avatar"){actionWork(async()=>{await chooseAvatar(id);if(photo131(uid))await savePhoto131("")});return}
 if(a==="mirror"){actionWork(async()=>{if(!admin())return;await wachtSpiegel45();if(!Object.values(mirrorReady).every(Boolean))throw Error("De openbare planning wordt nog geladen. Controleer de nieuwe Firestore-regels.");await syncMirrors();if(mirrorError)throw Error("Synchronisatie mislukt. Controleer de Firestore-regels.");notice("Gastplanning bijgewerkt.")});return}
 if(a==="angle18"){const tilted=b.previousElementSibling.classList.toggle("tilted18");b.setAttribute("aria-pressed",String(tilted));b.textContent=tilted?"Recht van boven":"Schuin van boven";const slider=b.nextElementSibling.querySelector("input");slider.value=tilted?27:0;setAngle28(slider);return}if(a==="agenda18"){agenda18();return}if(a==="logout"){if(confirm(mail29()?"Uitloggen? Zorg dat je opnieuw kunt inloggen.":"Er is nog geen hersteladres gekoppeld. Zonder je oude gegevens kom je mogelijk niet meer binnen. Toch uitloggen?"))actionWork(logout);return}
 if(a==="pushon"){actionWork(enablePush);return}
 if(a==="pushoff"){actionWork(disablePush);return}
 if(a==="copytext"){copy(awaitShareText);return}
 if(a==="find11"){
  const m=matches[id];
  if(!m||m.cancelled)return notice("Deze speelavond is niet meer beschikbaar.");
  return openSearch24(m.date,m)
 }
 if(a==="back11"){
  clubMode21=false;status21='';tab=return11?.tab||"planning";focusMatch=return11?.id||"";empty20=return11?.empty||"";
  const scroll=return11?.scroll||0;return11=null;render();window.scrollTo(0,scroll);return
 }
 if(a==="date11"){day11=id;render();return}
 if(a==="duration11"){duration11=Number(id);render();return}
 if(a==="club11"){club11=Number(id);render();return}
 if(a==="report11"){club11=Number(id);report11();return}
 if(a==="tab"){paint="view";route12=false;if(id==="radar"){clubMode21=false;status21="";return11={tab,id:focusMatch};day11=selectedDay||today();duration11=matchAt(day11)?.duration||90}tab=id;focusMatch="";if(id==="me")profilePage="main";const y36=id==="me"||id==="radar"?0:tabPlek36[id]||0;render();if(was36==="tab|"+id)window.scrollTo({top:0,behavior:motion14()?"smooth":"auto"});else window.scrollTo(0,y36);return}
 if(a==="filter"){filter=id;render();return}
 if(a==="paint"){paint=paint===id?"view":id;render();return}
 if(a==="reload"){location.reload();return}
 if(a==="uid"){copy(uid);return}
 if(a==="group"){if(online)shareText("🎾 PadelMaten — meld je aan met Google of je e-mailadres en pincode:\n"+location.origin+location.pathname+"?groep="+encodeURIComponent(group));else notice("Dit is de lokale demoversie.");return}
 if(a==="rules121"){openRules121();return}
 if(a==="surface121"){surface121=id;render();return}
 if(a==="close"){$("modal").close();return}
 if(a==="new"){newMatch(id||undefined);return}
 if(a==="book"){book(id);return}
 if(a==="show"){
 if($("toast").querySelector('[data-action="undo12"]'))$("toast").style.display="none";
 if(!matches[id]||matches[id].cancelled){notice("Deze avond is niet meer beschikbaar.");render();return}
 if(!focusMatch&&!b.closest(".hero20"))back20=window.scrollY
 const origin=b.getBoundingClientRect();edit13="";route12=false;focusMatch=id;render();window.scrollTo(0,0)
 const target=document.querySelector(".hero20")
 if(target&&motion14()&&target.animate){
 const end=target.getBoundingClientRect()
 const from=b.classList.contains("tile20")||b.classList.contains("evening20")?"translate("+(origin.left-end.left)+"px,"+(origin.top-end.top)+"px) scale("+(origin.width/end.width)+","+(origin.height/end.height)+")":"translateY(12px)"
 target.animate([{transformOrigin:"top left",transform:from,opacity:.35},{transformOrigin:"top left",transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.8,.2,1)"})
 animate15("#view .card")
 }return}
 if(a==="rename"){modal(head("Naam wijzigen")+`<form id="renameform"><input name="name" maxlength="40" required value="${E(me()?.name)}"><button class="wide dialogfoot">Opslaan</button></form>`);return}
 if(a==="share"){if(personal())share(id);else showAuth();return}
 if(a==="agenda"){agenda(id);return}
 if(a==="release"){release(id);return}
 if(a==="toezicht"){toezicht(id);return}if(a==="backup"){if(admin())actionWork(async()=>{await haalOuder();file("padelmaten-v6-backup.json",JSON.stringify({root,people,matches},null,2),"application/json")});return}
 if(a==="cancel"){actionWork(()=>setCancelled(id,true));return}
 if(a==="restorematch"){actionWork(()=>setCancelled(id,false));return}
 if(a==="toggleplayer"){actionWork(()=>togglePlayer(id));return}
 if(a==="archiveplayer"){actionWork(()=>klus35(()=>archivePlayer(id)));return}
 if(a==="deleteplayer"){deletePlayerDialog101(id);return}
 if(a==="copyplayerid"){if(admin())copy(id);return}
 if(a==="initnames"){actionWork(()=>klus35(initializeNames));return}
 if(a==="adminrename"){if(!admin())return;modal(head("Speler hernoemen")+`<form id="adminrenameform" data-id="${E(id)}"><label class="field">Unieke naam<input name="name" maxlength="40" required value="${E(people[id]?.name||"")}"></label><button class="wide">Opslaan</button></form>`);return}
 if(a==="legacyremove"){actionWork(()=>legacyRemove(id));return}
 if(a==="import"){actionWork(()=>klus35(importOld));return}
 if(a==="onbetaald35"){actionWork(()=>onbetaald35(id));return}
 if(a==="paid"){const [mid,u,num]=id.split("|"),b=by13(mid,+num);if(!b||b.booker!==uid||raw16(b,{key:u}))return notice("Alleen de boeker kan een open ontvangst definitief bevestigen.");if(!confirm("Heb je de ontvangst van "+money(due16(b,u))+" op je rekening gecontroleerd?"))return;actionWork(()=>paid(id));return}
 if(a==="join"){kiesWerk36(()=>join(id));return}
 if(a==="dayjoin"){kiesWerk36(()=>join("",id));return}
 if(a==="availability"){if(!requireName())return;selectedDay=id;let selected=paint;if(selected==="view"){render();return}const run=async()=>{await setAvailable(id,selected);render()};availabilityQueue=availabilityQueue.then(run).catch(e=>notice(errtext(e)));return}
});
let availabilityQueue=Promise.resolve();
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("article.compact10")){e.preventDefault();e.target.click()}});
document.addEventListener("submit",e=>{let form=e.target;if(["prefsForm25","guestForm25","timeForm25"].includes(form.id)){e.preventDefault();actionWork(()=>submit25(form));return}if(form.id==="roundForm131"){e.preventDefault();actionWork(()=>submit13(form));return}if(form.id==="report11"){e.preventDefault();actionWork(()=>saveReport11(form));return}if(!["security29","nameform","renameform","newform","bookform","settingsform","notifyform","adminrenameform","preferencesform","deleteplayerform"].includes(form.id))return;e.preventDefault();let f=Object.fromEntries(new FormData(form));actionWork(async()=>{if(form.id==="security29"){
 const text=await securitySubmit29(form.dataset.op,f)
 form.reset()
 if(form.isConnected&&$("modal").open)modal(head("E-mail en pincode")+"<p>"+E(text)+"</p>"+B("Klaar","close","","wide"))
 else notice(text)
 return
 }else if(form.id==="nameform"||form.id==="renameform")await setName(f.name);else if(form.id==="adminrenameform")await claimProfile(form.dataset.id,f.name);else if(form.id==="deleteplayerform")await klus35(()=>permanentlyDeletePlayer101(form.dataset.id,f.confirmation));else if(form.id==="newform")await makeMatch(f);else if(form.id==="bookform")await saveBook(form.dataset.id,f);else if(form.id==="notifyform"){await saveNotificationPrefs(f)}else if(form.id==="settingsform"){if(!admin())return;let updates={horizon:Number(f.horizon),preferred:f.preferred,cadence:Number(f.cadence)};const max=Number(f.maxLeden)||0;if(max!==maxLeden45())updates.maxLeden=max;if(online)await groupRef.update(updates).catch(e=>{throw e?.code==="permission-denied"&&"maxLeden" in updates?Error("Het maximum opslaan kan pas als de nieuwe databaseregels in Firebase staan."):e});else Object.assign(root,updates)}if($("modal").open)$("modal").close()})});
const publicFields=["date","time","duration","capacity","club","booker","bookerLabel","signups","legacy","legacyWait","cancelled"];
/* Personal PIN profiles, booking status and notification opt-in (v7) */
const pinKey="padel-v7-login-"+(group||"demo");
let awaitShareText="";
let day11="",duration11=90,club11=0,reports11={},return11=null;
let surface121="Alle";
const type121=["Binnen","Buiten","Binnen","Binnen","Binnen","Binnen","Binnen","Binnen en buiten","Buiten","Buiten"];
let period34=2,city34="Alle",courts34=1,sort34="Tijd",recent34={},prefs34={},rules34="",changes34={},peak34=true;
const towns34=["Joure","Joure","Lemmer","Sneek","Heerenveen","Heerenveen","Sneek","Sneek","Sneek","Lemmer"];
const parts34=["Ochtend","Middag","Avond"];
// A missing configuration must never enqueue a delayed Firestore request.
const RADAR_URL24='';
const cities21=["Alle","Joure","Lemmer","Sneek","Heerenveen"],surfaces21=["Alle","Binnen","Buiten"];
let clubMode21=false,more21=typeof innerWidth!=="undefined"&&innerWidth>740,scan21="",status21="",scanSeq21=0;
const automatic24=new Set([1,8,9]);
document.addEventListener('change',e=>{
 const v=e.target.value;
 switch(e.target.id){
 case 'city34':city34=v;break;
 case 'roof21':surface121=v;break;
 case 'prime':peak34=e.target.checked;break;
 case 'size21':courts34=parseInt(v)/4;break;
 case 'sort21':sort34=v;break;
 default:return
 }
 status21='';render()
})
document.addEventListener('toggle',e=>{if(e.target.id==='more21'&&e.target.isConnected)more21=e.target.open},true)
const presets22=[[360,720],[720,1080],[1080,1380]]
let window22=null
document.addEventListener('input',e=>{
 if(!/^r22[01]$/.test(e.target.id))return
 const a=$('r220'),b=$('r221')
 if(e.target===a)a.value=Math.min(+a.value,+b.value-30);else b.value=Math.max(+b.value,+a.value+30)
 window22=[+a.value,+b.value];peak34=false;status21=''
 $('out22').textContent=window22.map(time22).join(' – ')
 e.target.setAttribute('aria-valuetext',time22(+e.target.value))
 a.parentNode.style.setProperty('--lo',(a.value-360)/10.8+'%');a.parentNode.style.setProperty('--hi',(b.value-360)/10.8+'%')
})
document.addEventListener('change',e=>{if(/^r22[01]$/.test(e.target.id)){const id=e.target.id;render();$(id)?.focus({preventScroll:true})}})
let gesture34=null,suppress34=0;
document.addEventListener("touchstart",e=>{
 release34();if(e.touches.length!==1||tab!=="home"||$("modal").open||focusMatch||livePage16)return;
 const t=e.touches[0],card=e.target.closest?.("#card15");
 if(card&&!e.target.closest?.(".ops28")&&t.clientX>=24&&t.clientX<window.innerWidth-20)gesture34={x:t.clientX,y:t.clientY,card};

},{passive:true});
document.addEventListener("touchmove",e=>{
 const g=gesture34;if(!g||e.touches.length!==1)return release34();
 const dx=e.touches[0].clientX-g.x,dy=e.touches[0].clientY-g.y;
 if(g.pull){if(dy>28&&dy>Math.abs(dx)&&motion14())document.querySelector(".brand canvas")?.style.setProperty("rotate",Math.min(dy,120)+"deg");return}
 if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx))return release34();
 if(motion14()&&Math.abs(dx)>12)swipe21(g,dx);if(motion14()&&Math.abs(dx)>12)g.card.style.transform="translateX("+Math.max(-90,Math.min(90,dx*.52))+"px) rotate("+Math.max(-2,Math.min(2,dx/80))+"deg)"
},{passive:true});
document.addEventListener("touchcancel",()=>{release34();document.querySelector(".brand canvas")?.style.removeProperty?.("rotate")});
document.addEventListener("touchend",e=>{
 const g=gesture34;if(!g)return;release34();
 const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
 if(g.pull){document.querySelector(".brand canvas")?.style.removeProperty?.("rotate");if(dy>85&&Math.abs(dx)<40&&window.scrollY<=0&&online&&!busyc)reload21();return}
 if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.4){suppress34=Date.now()+420;move34(dx<0?1:-1)}
},{passive:true});
document.addEventListener("click",e=>{if(Date.now()<suppress34&&e.target.closest?.("#card15")){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener("keydown",e=>{if(e.target.closest?.("#card15")&&["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();move34(e.key==="ArrowLeft"?-1:1);$("card15")?.querySelector(".open28")?.focus({preventScroll:true})}});
let prev34=null;
setInterval(()=>{if(tab==="radar"&&!document.querySelector?.("#br21 select:focus,#br21 input:focus")&&!focusMatch&&!$("modal").open&&!document.activeElement?.matches?.("input"))render()},60000);
const pushDeviceKey="padel-push-device";
const notifKinds=[["matchday","Speeldag en twee uur van tevoren"],["places","Vrije plek en reserves"],["booking","Complete groepen en boekingen"],["reminders","Planning en boekingsherinneringen"],["payments","Betaalverzoeken en herinneringen"]];
let claims12={},pays12={},route12=true;
const myCourt12=m=>bookingUnits(m).find(b=>b.players.some(p=>p.key===uid))||bookingUnit(m,1);
const key12=(m,n,u)=>m.id+"_"+n+(u?"_"+u:"");
const rules121=[
["Mag de bal tegen het hek of glas?","Bij een opslag moet de bal eerst in het juiste vak stuiten. Daarna mag hij tegen het glas, maar raakt hij vóór de tweede stuit het hek, dan is de opslag fout.","In een rally mag de bal na de eerste stuit bij de tegenstanders wél tegen hun hek of glas. Raakt hij hun wand of hek vóór de grond, dan verlies je het punt. De overgang precies tussen vloer en wand telt als goed."],
["Opslag en voetfouten","Begin rechts en serveer om en om van rechts en links. Stuit de bal in de ruimte achter de servicelijn aan jouw kant van de denkbeeldige middenlijn. Vóór de slag mag hij die grenzen niet passeren.","Blijf met minstens één voet in die ruimte, raak de lijnen niet met je voeten en houd bij het slaan minstens één voet op de grond. Sla onderhands op of onder taillehoogte, schuin over het net. De lijn van het ontvangende vak is in.","Je hebt twee pogingen. Misslaan bij een opslagpoging telt als fout. Ook fout zijn je partner raken en een opslag die na de juiste stuit direct door de deur gaat als buitenspel niet is toegestaan."],
["Net bij de service en de return","Raakt de opslag het net of de paal en landt hij goed zonder vóór de tweede stuit het hek te raken? Herhaal die poging. Bij een tweede service krijg je dus alleen de tweede terug. Via het net buiten het vak of na de stuit tegen het hek is fout.","Wacht tot de ontvanger klaar is. Wie probeert te retourneren kan zich daarna niet meer op ongereedheid beroepen. De ontvanger moet de service laten stuiten. Direct op je lichaam of racket zonder stuit kost je het punt, behalve bij een netservice die een speler raakt."],
["Rally, volley en eigen wand","Na de return mag je volleren of de bal één keer laten stuiten. Speel vóór de tweede stuit. Je mag via je eigen glas terugslaan, ook via de zijwand. Na je slag mag de bal niet tegen je eigen hek of vloer.","Een netbandje tijdens de rally is geen let als de bal daarna goed landt. Raakt je slag het plafond of de verlichting vóór de stuit aan de overkant, dan verlies je het punt. Na een geldige stuit win je dat punt."],
["Over het net reiken of het net aanraken","Raak de bal pas nadat hij op jouw helft is gekomen. Je racket mag na de slag doorzwaaien over het net. Spring niet over het net heen. Zolang het punt loopt mogen jij, je kleding en je racket het net, de netpalen, de kabel en het speelveld van de tegenpartij niet raken.","Stuitert een smash op jouw helft en vliegt hij door effect of het glas terug over het net? Dan mag je over het net reiken om hem terug te spelen, zonder het net of hun baan te raken."],
["Wanneer verlies je het punt?","Onder meer bij twee opslagfouten, een tweede stuit, een bal tegen je lichaam of kleding, je partner raken, twee losse slagen of als jullie allebei de bal raken. Een vloeiende slag met één natuurlijk raakmoment is toegestaan.","Gooi nooit je racket naar de bal. Doe het veiligheidskoord om je pols. Laat je het racket vallen of breekt het koord tijdens het punt, dan verlies je het punt."],
["Smash buiten de kooi","Zonder toestemming voor buitenspel is het punt gewonnen zodra de bal na een geldige stuit buiten de kooi vliegt. Alleen op een daarvoor ingerichte baan met vrije veiligheidszone mag je buiten de baan doorspelen.","Bij toegestaan buitenspel mag je de bal via de deur of over de zijwand nog terughalen vóór de tweede stuit of contact met een vreemd object. Over de achterwand is het punt direct voorbij. Na een goede stuit vast in of door het gaas, of vast boven op de muur, is ook een gewonnen punt."],
["Puntentelling en sets","Noem de score van de serveerder eerst. Je telt 0, 15, 30, 40 en game. Spreek vooraf af hoe je 40–40 speelt. Meestal wint het team dat als eerste twee sets heeft.","Een set win je bij zes games met twee verschil. Bij 5–5 wordt het 7–5 of bij 6–6 volgt een tiebreak. Bij een verkorte set speel je tot vier met twee verschil en bij 4–4 een tiebreak."],
["40–40, deuce, golden point en star point","Bij voordeel speel je vanaf gelijk door tot één team twee punten achter elkaar wint. Bij golden point beslist het eerstvolgende punt op 40–40. Bij star point speel je maximaal twee keer met voordeel. Bij de derde gelijke stand vanaf 40–40 beslist één punt.","Bij zo’n beslissend punt kiest het ontvangende team de kant zonder van positie te wisselen. In gemengd dubbel ontvangt de speler van hetzelfde geslacht als de serveerder."],
["Tiebreak en supertiebreak","Tel 1, 2, 3 enzovoort. De eerste aan de beurt serveert één punt vanaf rechts. Daarna serveert iedere speler in de gebruikelijke volgorde twee punten, eerst links en dan rechts. Wissel na elke zes punten van speelhelft.","Speel tot minimaal zeven met twee verschil. Het team dat de tiebreak begon met serveren ontvangt in de eerste game van de volgende set. Bij 1–1 in sets kun je vooraf afspreken de derde set te vervangen door een beslissende tiebreak tot zeven of tien, steeds met twee verschil."],
["Loting, positie en volgorde","Speel twee tegen twee. De winnaar van de loting kiest serveren, ontvangen of speelhelft, of laat de tegenstander eerst kiezen. Het andere team kiest wat overblijft. Behalve de serveerder mag iedereen op de eigen helft zelf positie kiezen.","Eén speler serveert een hele game. Daarna serveert het andere team. De partners wisselen hun servicegames af. Leg per set vast wie eerst serveert en wie rechts retourneert. De ontvangende spelers wisselen elkaar per punt af.","Verkeerde serveerder of kant? Corrigeer zodra je het merkt. Gespeelde punten blijven gelden. Bij een afgeronde game blijft de gewijzigde servicevolgorde gelden. Bij verkeerde ontvangstvolgorde maak je de game of tiebreak zo af en herstel je daarna de volgorde."],
["Wisselen en pauzes","Wissel na de eerste, derde en elke volgende oneven game van speelhelft. In de tiebreak wissel je na zes punten. Een vergeten wissel herstel je zodra je de fout merkt, de punten blijven staan.","Bij officiële wedstrijden gelden drie minuten inspelen, maximaal twintig seconden tussen punten, negentig seconden bij een kantwissel en twee minuten na een set. Na de eerste game en tijdens de tiebreak wissel je zonder rustpauze."],
["Let, hinder en een bal van de buren","Stop meteen bij gevaar, bijvoorbeeld als er een andere bal de baan op rolt. Bij een onvoorziene onderbreking of een kapotte bal speel je het hele punt opnieuw, met eerste service. Roep meteen let.","Opzettelijke hinder kost het punt. Bij onbedoelde hinder kan de scheidsrechter de eerste keer een let geven en bij herhaling het punt aan de tegenpartij."],
["Baan, materiaal en ballen","De dubbelbaan is 10 bij 20 meter. Het net is in het midden 88 cm hoog en aan de uiteinden maximaal 92 cm. Gebruik een padelracket met polskoord en geschikte padelballen.","Bij wedstrijden bepaalt de organisatie wanneer je ballen wisselt. Een geplande wissel aan het begin van de tiebreak schuift door tot na de eerste game van de volgende set. Het officiële reglement bevat ook de materiaalvereisten, uitzonderingen en gedragsregels."]];
setInterval(()=>{if(focusMatch&&!edit13&&!$("modal").open&&tab!=="radar"&&!document.activeElement?.matches?.('input,textarea,select'))render()},30000);
const svg13=(path)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" width="22" height="22"><path d="'+path+'"/></svg>';
const icons13={home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',planning:'M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M8 14H9M13 14H14M8 17H9',costs:'M10 6a6 3 0 1 0 12 0a6 3 0 1 0 -12 0M10 6v4M22 6v9q0 3-7 3M22 10q0 3-7 3M2 14a6 3 0 1 0 12 0a6 3 0 1 0 -12 0M2 14v4a6 3 0 0 0 12 0v-4',route:'M3 12H21M14 5L21 12L14 19',person:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0',heart:'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',bell:'M4 17h16l-2-4V9A6 6 0 0 0 6 9v4zM10 21h4',edit:'M4 16 17 3 21 7 8 20 3 21ZM14 6 18 10',gear:'M12 3v3M12 18v3M3 12h3M18 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0',cup:'M7 3H17V9A5 5 0 1 1 7 9ZM7 5H3Q3 12 7 12M17 5H21Q21 12 17 12M12 14V21M7 21H17',clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7V12L16 14',more:'M4 6h16M4 12h16M4 18h16'};
const icon13=k=>svg13(icons13[k]||icons13.more), cap13=s=>s[0].toUpperCase()+s.slice(1),date13=d=>cap13(dt(d,{weekday:"long",day:"numeric",month:"short"}).replace(/\./g,""));
let cards13={},teams13={},signals13={},expanded13=false,week13="",edit13="",pick13=-1,draft13=[],draftStamp13="",mode13="auto";
try{mode13=localStorage.getItem(online?"pm-theme":"pm-theme-demo")||"auto"}catch{}
/* de rand van het scherm is van de telefoon: terugvegen en vooruitvegen */
const midden36=e=>e.touches[0].clientX>=24&&e.touches[0].clientX<=innerWidth-24;
let touch14=null;
document.addEventListener("touchstart",e=>{touch14=paint==="view"&&e.touches.length===1&&e.target.closest(".calendar10")&&midden36(e)?e.touches[0]:null},{passive:true});
document.addEventListener("touchcancel",()=>touch14=null);
document.addEventListener("touchend",e=>{
 const p=touch14;touch14=null;if(!p||e.touches.length||!e.target.closest(".calendar10"))return;
 const q=e.changedTouches[0],x=q.clientX-p.clientX,y=q.clientY-p.clientY;
 if(Math.abs(x)<60||Math.abs(x)<2*Math.abs(y))return;
 if(e.cancelable)e.preventDefault();
 const b=document.querySelector('.monthhead10 [data-id="'+(x<0?1:-1)+'"]');if(b&&!b.disabled)b.click()
},{passive:false});
theme13();
window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change",theme13)
const one13=id=>matches[id]?{...matches[id],id}:null;
setInterval(tick13,30000);
let offset15=0,choice15="",touch15=null,lastSwipe15=0;
document.addEventListener("change",e=>{if(e.target.id==="choose15"){choice15=e.target.value;week13=matches[choice15]?.date||week13;render()}});
document.addEventListener("touchstart",e=>{touch15=e.touches.length===1&&e.target.closest("#strip15")&&midden36(e)?e.touches[0]:null},{passive:true});
document.addEventListener("touchcancel",()=>touch15=null);
document.addEventListener("touchend",e=>{
 const p=touch15;touch15=null;if(!p||e.touches.length)return;
 const q=e.changedTouches[0],x=q.clientX-p.clientX,y=q.clientY-p.clientY;
 if(Math.abs(x)<48||Math.abs(x)<1.6*Math.abs(y))return;
 if(e.cancelable)e.preventDefault();lastSwipe15=Date.now();pageChange15(x<0?1:-1)
},{passive:false});
let empty20="",back20=0;
let finger20=null
document.addEventListener('touchstart',e=>{finger20=e.touches.length===1&&e.target.closest('.hero20,.head26')&&!e.target.closest('button')&&midden36(e)?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{if(!finger20)return;const x=finger20.clientX-e.changedTouches[0].clientX,y=finger20.clientY-e.changedTouches[0].clientY;finger20=null;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5)swipeDetail25(x>0)},{passive:true})
let all131=false;
const reactions13=["👍","🔥","🍻","Ik kan rijden","Ik wil meerijden","Ik neem ballen mee","Ik blijf hangen","Ik ben iets later"];
const id13=(id,n)=>id+"_"+n,by13=(id,n)=>bookingUnit(one13(id),n),keys13=b=>b.players.map(p=>p.key),can13=(m,b)=>personal()&&active()&&(admin()||b.booker===uid||keys13(b).includes(uid));
const stamp13=b=>JSON.stringify([keys13(b),teams13[id13(b.id,b.n)]?.players||[],teams13[id13(b.id,b.n)]?.score||""]);
let keep13="",drag13=-1;
let totals131={};
setInterval(tick31,1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick31();clockCheck16()}})
document.addEventListener("dragstart",e=>{const el=e.target.closest('[data-action="swap13"]');if(el){drag13=+el.dataset.id;e.dataTransfer.setData("text/plain",String(drag13))}});
document.addEventListener("dragover",e=>{if(drag13>=0)e.preventDefault()});
document.addEventListener("drop",e=>{const el=e.target.closest('[data-action="swap13"]');if(el&&drag13>=0){e.preventDefault();pick13=drag13;drag13=-1;swap13(+el.dataset.id)}});
document.addEventListener("dragend",()=>drag13=-1);
document.addEventListener("change",e=>{if(e.target.id==="file131"){prepare131(e.target);return}if(e.target.id==="list13"){filter=e.target.value;week13="";render()}if(e.target.id==="theme13"){mode13=e.target.value;try{localStorage.setItem(online?"pm-theme":"pm-theme-demo",mode13)}catch{}theme13()}});
let sessions16={},offsets16={},flip16="",demoCourt16="",livePage16="",lastClock16="";
const start16memo=new Map;
setInterval(clockCheck16,5000);
document.addEventListener("visibilitychange",clockCheck16);
const cents16=b=>Math.floor(Math.round(b.price*100)/b.seats);
let expanded16="";
const startPM=$('welcome27'),panel20=$('progress27'),skip20=$('skip27'),dock27=$('dock27'),body27=$('body27'),glass27=$('glass27')
const logo20=painter20('#brand20 canvas',false),screen20=painter20('#ink27',false),night27=painter20('#chalk27',true)
let email29=''
const sent31=new Map()
let ra20=0,leaving20=false,choice20=false,step27='',name27='',role27='',secret27='',busy27=false
const roles27={'Ik ontdek het nog':'Ik probeer van alles.',Aanvaller:'Ik maak het af aan het net.',Verdediger:'Ik krijg elke bal terug.',Allrounder:'Ik wissel graag van tempo.'}
body27.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||busy27)return
 const k=b.dataset.to
 if(b.dataset.role){role27=b.dataset.role;page27('pin');return}
 if(k==='google'||k==='link'){request27(()=>googleLogin(k==='link'?'link':'login'));return}
 if(k==='forgot'){email29=body27.querySelector('input[name=email]')?.value||email29}
 if(k==='back'){page27(({forgot:'login',sent:'login',legacy:'login',guide:'welcome',scherm:'welcome',login:'welcome',name:'guide',role:'name',pin:'role',repeat:'pin'})[step27]);return}
 if(k){if(k==='login'||k==='guide')name27='';page27(k)}
})
body27.addEventListener('submit',e=>{
 e.preventDefault();e.stopPropagation()
 if(busy27)return
 const data=Object.fromEntries(new FormData(e.target))
 try{
 if(step27==='name'){email29=address29(data.email);name27=normalizedName(data.name);if(localNameConflict(nameKey(name27),uid))throw Error('Deze naam is al in gebruik. Kies een andere naam of meld je aan.');page27('role');return}
 if(step27==='forgot'){email29=address29(data.email);request27(async()=>{await reset29(email29);page27('sent')});return}
 if(step27==='login'||step27==='legacy'){if(data.email)email29=data.email;data.legacy=step27==='legacy';authMode='login';request27(()=>authenticate(data));return}
 if(!/^\d{6}$/.test(data.pin))throw Error('Vul zes cijfers in.')
 if(step27==='pin'){pinFields({name:name27,pin:data.pin,confirmPin:data.pin},true);secret27=data.pin;page27('repeat');return}
 if(step27==='repeat'){
 if(secret27!==data.pin){e.target.reset();throw Error('De codes verschillen. Herhaal je eerste code.')}
 authMode='register';request27(()=>authenticate({email:email29,name:name27,pin:secret27,confirmPin:data.pin,role27}))
 }
 }catch(err){fail27(err.message)}
})
skip20.onclick=()=>pmEnter(true)
startPM.addEventListener('cancel',e=>{e.preventDefault();if(choice20&&!$('flow22'))pmEnter(true)})
let drag21=null,blockClick21=0,ringUser21='';
document.addEventListener('pointermove',e=>{
 const card=e.target.closest?.('.pro34');if(!card||!motion14())return;
 const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 card.style.setProperty('--light21',100*x+'% '+100*y+'%');card.style.transform='perspective(900px) rotateY('+(x-.5)*12+'deg) rotateX('+(y-.5)*-10+'deg)';
 card.onpointerleave=()=>{card.style.transform='';card.style.removeProperty('--light21')}
})
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest?.('[data-action="availability"]');
 if(!el||el.disabled||paint==='view'||busyc||!e.isPrimary||e.button!==0||e.clientX<16)return;
 drag21={id:e.pointerId,v:paint,nodes:new Map};addDay21(el)
})
document.addEventListener('pointermove',e=>{
 if(drag21?.id===e.pointerId)addDay21(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-action="availability"]'))
})
document.addEventListener("pointercancel",endDrag21);
document.addEventListener("pointerup",endDrag21);
document.addEventListener("click",e=>{if(Date.now()<blockClick21&&e.target.closest?.('.calendar10')){e.preventDefault();e.stopImmediatePropagation()}},true)
document.addEventListener("input",e=>{if(e.target.matches?.(".angle28 input"))setAngle28(e.target)})
document.addEventListener("pointermove",e=>{
 if(e.pointerType!=="mouse")return
 const el=e.target.closest?.(".match28")
 if(!el||!motion14())return
 const box=el.getBoundingClientRect()
 el.style.setProperty("--x28",12*((e.clientX-box.left)/box.width-.5)+"px")
 el.style.setProperty("--y28",10*((e.clientY-box.top)/box.height-.5)+"px")
})
const viewers23=new Map(),seen23={},rad23={}
let lastPair23,requested23={},listenerUid23=''
/* ---------- speeldag: datum links, bezetting rechts, geen losse kop meer ---------- */
const dateHead26=(d,right="",cls="")=>'<div class="head26"><h2><span>'+E(cap13(dt(d,{weekday:"long"})))+'</span>'+E(dt(d,{day:"numeric",month:"long"}))+'</h2>'+(right?'<p class="'+cls+'">'+right+'</p>':"")+'</div>';
/* naam, plaats, soort (0 binnen, 1 buiten, 2 allebei), banen, boeken via, link */
const day26=u=>()=>u+"?date="+day11;
const CLUBS26=[
 ["Padelhal Joure","Joure",0,"4 banen","Bookaball",()=>locations34(0)],
 ["T.V. Joure","Joure",1,"2 banen","Meet & Play",()=>locations34(1)],
 ["Padelclub Lemmer","Lemmer",0,"3 dubbelbanen en 2 singlebanen","Playtomic",day26("https://playtomic.com/clubs/padelclub-lemmer")],
 ["Plaza Padel Sneek","Sneek",0,"9 banen","Playtomic",day26("https://playtomic.com/clubs/plaza-padel-sneek")],
 ["Sportstad Heerenveen","Heerenveen",0,"5 banen","",()=>locations34(4)],
 ["PlayPDL Heerenveen","Heerenveen",0,"8 banen","PadelOS",()=>locations34(5)],
 ["Padelclub Sneek","Sneek",0,"3 banen","Playtomic",day26("https://playtomic.com/clubs/padelclub-sneek")],
 ["Allied Sports Club Sneek","Sneek",2,"4 binnenbanen en 2 buitenbanen","Playtomic",day26("https://playtomic.com/clubs/allied-sportsclub")],
 ["De Vliegende Bal Sneek","Sneek",1,"4 banen","Meet & Play",()=>locations34(8)],
 ["Ready Again Lemmer","Lemmer",1,"2 banen","Meet & Play",()=>locations34(9)],
 ["Padel Fabriek Leeuwarden","Leeuwarden",0,"12 banen","Playtomic",day26("https://playtomic.com/clubs/padel-fabriek-leeuwarden")],
 ["Padelclub Franeker","Franeker",0,"2 dubbelbanen en 1 singlebaan","Playtomic",day26("https://playtomic.com/clubs/padelclub-franeker")],
 ["VEEM Padel","Drachten",0,"12 banen","",()=>"https://padelgids.nl/padellocaties/veem-padel/"],
 ["Indoor Padel Burgum","Burgum",0,"3 dubbelbanen en 1 singlebaan","",()=>"https://www.indoorpadelburgum.nl/"],
 ["Padelclub Surhuisterveen","Surhuisterveen",0,"5 banen","",()=>"https://padelgids.nl/padellocaties/padelclub-nederland-surhuisterveen/"],
 ["Racket & Health Centre","Appelscha",0,"4 banen","",()=>"https://padelgids.nl/padellocaties/racket-health-centre-appelscha/"],
 ["The Padellers Emmeloord","Emmeloord",0,"4 dubbelbanen en 2 singlebanen","",()=>"https://www.thepadellers.nl/court-booking/emmeloord"],
 ["Fit & Fun Plaza","Wolvega",1,"2 banen","",()=>"https://reserveren.fitenfunplaza.nl/products?activiteiten=padel"]
];
/* clubfoto en bron: de eerste tien stonden al in de app */
const PICS26=[...photos18.map((u,i)=>[u,credits18[i].split(" · ")[0]]),...[["https://cdn.playtomic.io/tenants/c806ff66-0bd0-4e18-9bc7-3e536ab96e84/1781690006777/width=1300", "Playtomic"], ["https://cdn.playtomic.io/tenants/92873cda-44ae-4eeb-a5ba-cf92046ca7b2/1767171115352/width=1300", "Playtomic"], ["https://padelgids.nl/media/files/VEEM-Padel-Gebouw-1200x799.webp", "Padel Gids"], ["https://padelgids.nl/media/files/Schermafbeelding_2025-06-25_112926.jpg", "Padel Gids"], ["https://padelgids.nl/media/files/unnamed_-_2026-12-18T111028.554.jpg", "Padel Gids"], ["https://padelgids.nl/media/files/490823628_1212983530827371_7741890185287306550_n.jpg", "Padel Gids"], ["https://padelgids.nl/media/files/68da4c7f349cdd1a91da22dd_Padellers_opening_Doorn_HJ_Kaaks_Photography-03_2-p-2000_vOFI9Nr.webp", "Padel Gids"], ["https://padelgids.nl/media/files/640075727_1689066518715725_7099826843812174639_n.jpg", "Padel Gids"]]];
let near26={town:"",km:20,kind:"2"},open26=-1,bad26="";
try{const v=JSON.parse(localStorage.getItem("pm-near26")||"{}");if(PLACES26.has(plain26(v.town||"")))near26.town=v.town;if(v.km>=5&&v.km<=50)near26.km=v.km;if(["0","1","2"].includes(v.kind))near26.kind=v.kind}catch{}
const keep26=()=>{try{localStorage.setItem("pm-near26",JSON.stringify(near26))}catch{}};
const mini26=k=>{const c=k===1?["#cfe88a","#5e8a3c"]:["#e3ebee","#2f6275"];return '<svg class="mini26" viewBox="0 0 58 58" aria-hidden="true"><rect width="58" height="58" fill="'+c[0]+'"/><g transform="rotate(24 29 29)"><rect x="17" y="8" width="24" height="42" rx="2" fill="'+c[1]+'"/><g stroke="#fff" stroke-width="1.4" fill="none"><rect x="19" y="10" width="20" height="38"/><path d="M19 17H39M19 41H39M29 17V41"/></g><path d="M15 29H43" stroke="#1d191e" stroke-width="2.4"/></g>'+(k===2?'<path d="M58 0V58H29Z" fill="#cfe88a" opacity=".55"/>':"")+'<circle cx="41" cy="18" r="4" fill="#dfff3f"/></svg>'};
const shot26=(i,now)=>'<div class="shot26"><img class="pic26" '+(now?"src":"data-src")+'="'+E(PICS26[i][0])+'" alt="'+E(CLUBS26[i][0])+'" referrerpolicy="no-referrer" decoding="async"><span>Foto: '+E(PICS26[i][1])+'</span></div>';
/* foto weg bij de bron? Dan de getekende baan, nooit een kapot plaatje */
document.addEventListener("load",e=>{if(e.target?.classList?.contains("pic26"))e.target.classList.add("ok26")},true);
document.addEventListener("error",e=>{const t=e.target;if(t?.classList?.contains("pic26")){t.className="court26 ok26";t.parentElement.classList.add("none27");t.src="assets/court25.webp"}},true);
const list26=()=>{const el=$("clubs26");if(el)el.innerHTML=clubs26()};
document.addEventListener("input",e=>{const t=e.target;
 if(t.id==="km26"){near26.km=+t.value;t.style.setProperty("--v",(near26.km-5)/45*100+"%");$("kmout26").textContent=near26.km+" km";keep26();list26()}
 if(t.name==="kind26"){near26.kind=t.value;keep26();list26()}
 if(t.id==="town26"&&PLACES26.has(plain26(t.value)))town26(t.value)});
document.addEventListener("change",e=>{if(e.target.id==="town26")town26(e.target.value)});
document.addEventListener("keydown",e=>{if(e.target.id==="town26"&&e.key==="Enter"){e.preventDefault();e.target.blur()}});
document.addEventListener("click",e=>{
 const c=e.target.closest?.("[data-club26]"),d=e.target.closest?.("[data-day26]"),f=e.target.closest?.("[data-fill26]");
 if(c){const i=+c.dataset.club26,was=open26===i;for(const el of document.querySelectorAll(".club26.open26")){el.classList.remove("open26");el.querySelector("[data-club26]").setAttribute("aria-expanded","false")}open26=was?-1:i;if(!was){const el=c.closest(".club26");const pic=el.querySelector(".pic26[data-src]");if(pic){pic.src=pic.dataset.src;pic.removeAttribute("data-src")}el.classList.add("open26");c.setAttribute("aria-expanded","true");setTimeout(()=>{const b=el.getBoundingClientRect();if(b.bottom>innerHeight-110)window.scrollBy({top:Math.min(b.bottom-innerHeight+120,b.top-90),behavior:motion14()?"smooth":"auto"})},260)}}
 if(d){const van=box26(document.querySelector("[data-day26][aria-pressed=true]"));day11=d.dataset.day26;for(const el of document.querySelectorAll("[data-day26]"))el.setAttribute("aria-pressed",String(el===d));glij31(van,d);list26()}
 if(f){const m=matchAt(day11);if(m){book(m.id+"|1");const form=$("bookform");if(form?.elements.club)form.elements.club.value=CLUBS26[+f.dataset.fill26][0],form.elements.club.dispatchEvent(new Event("change",{bubbles:true}))}}
});
/* ---------- "Ik kan" telt meteen mee: geen tweede bevestiging ---------- */
const names26=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" en "+a.at(-1);
const tried26=new Set;
let auto26=0;
/* ---------- meldingen: trillende bel tot ze aanstaan ---------- */
const off26=()=>online&&personal()&&active()&&pushStatus==="off"&&!!window.PADEL_PUSH_CONFIG?.vapidKey;
const ios26=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!window.matchMedia?.("(display-mode: standalone)").matches;
document.addEventListener("click",e=>{if(e.target.closest?.(".bell101")&&off26()){e.preventDefault();e.stopImmediatePropagation();pushSheet26()}},true);
/* ---------- beweging ---------- */
const IMG26=window.PM26_ASSETS||{racket:"assets/racket38.webp",paars:"assets/racket43p.webp",limoen:"assets/racket43l.webp",ball:"assets/ball27.webp"},EASE26="cubic-bezier(.22,1,.36,1)",TABS26=["home","planning","costs"];
const calm26=()=>!motion14(),box26=el=>el?.getBoundingClientRect(),card26=()=>{const c=$("card15");return c?.classList?.contains("match28")?c:null};
const live29=new Set;
let wait29=false;
const play26=(el,frames,duration,delay=0,easing=EASE26,fill="backwards")=>{if(calm26())return null;const a=el?.animate?.(frames,{duration,delay,easing,fill});if(a){live29.add(a);const off=()=>live29.delete(a);a.finished.then(off,off)}return a};
const seat26=()=>document.querySelector('#card15:not(.under26) .faces28 [data-who="'+uid+'"]');
/* één bal is genoeg */
let flight26=null,deck26=null,last26={tab:null,focus:"",day:""};
let hold26=0,pend26=0;
/* tijdens een beweging wacht een tussentijdse verversing even */
let druk40=0;
/* druk: doorlopende bewegingen wachten tot de overgang klaar is */
const stil40=ms=>{document.documentElement.classList.add("druk40");clearTimeout(druk40);druk40=setTimeout(()=>document.documentElement.classList.remove("druk40"),ms)},busy26=ms=>{hold26=Math.max(hold26,performance.now()+ms);stil40(ms)};
/* kaartstapel: vorige en volgende dag liggen al klaar voordat je veegt */
let next26={},prep26=0;
document.addEventListener("touchstart",e=>{drop26();if(loopt38&&!calm26()){door38(e);gesture34=null;return}if(!gesture34?.card)return;if(performance.now()<hold26){gesture34=null;return}if(calm26()||flight26||loopt38||!$("card15"))return;const t=e.touches[0];deck26={card:gesture34.card,x0:t.clientX,y0:t.clientY,x:0,axis:"",pts:[[performance.now(),t.clientX]]};gesture34=null},{passive:true});
document.addEventListener("touchmove",e=>{
 const g=deck26;if(!g)return;if(e.touches.length!==1||!g.card.isConnected)return drop26();
 const t=e.touches[0],dx=t.clientX-g.x0,dy=t.clientY-g.y0;
 if(!g.axis){if(Math.hypot(dx,dy)<6)return;if(Math.abs(dy)>Math.abs(dx))return drop26();g.axis="x";g.x0+=Math.sign(dx)*6}
 busy26(200);g.pts.push([performance.now(),t.clientX]);if(g.pts.length>6)g.pts.shift();
 g.next=t.clientX-g.x0;if(!g.raf)g.raf=requestAnimationFrame(()=>{g.raf=0;if(deck26===g)drag26(g,g.next)})
},{passive:true});
document.addEventListener("touchend",()=>{const g=deck26;if(!g)return;cancelAnimationFrame(g.raf);if(g.axis!=="x")return drop26();drag26(g,g.next||0);const a=g.pts[0],b=g.pts.at(-1),still=performance.now()-b[0]>90;settle26(g,still?0:(b[1]-a[1])/Math.max(1,b[0]-a[0]))},{passive:true});
document.addEventListener("touchcancel",drop26);
const faces26=()=>{const map=new Map;for(const el of document.querySelectorAll("#card15:not(.under26) :is(.faces28 [data-who],[data-sp38]),:is(.courtScene25,.wie43) [data-seat-who]")){const who=el.dataset.sp38||el.dataset.who||el.dataset.seatWho;if(who&&!map.has(who))map.set(who,box26(el.querySelector(".avatar")||el))}return map};
const cells26=()=>new Map(Array.from(document.querySelectorAll(".calendar10 .datebtn:not(:disabled)"),el=>[el.dataset.id,el.className.replace(/\b(dayselected|today14)\b/g,"").trim()]));
const WIN27="18:00–20:00",draft27=new Map,clubAt27=n=>CLUBS26.findIndex(c=>c[0]===n);
document.addEventListener("click",e=>{
 const t=e.target.closest?.("[data-t27]"),f=$("bookform");
 if(t&&f){f.elements.time.value=t.dataset.t27;assist33(f)}
 if(e.target.id==="del27"&&f){f.elements.booker.value="";f.noValidate=true;f.requestSubmit();setTimeout(()=>{const g=$("bookform");if(g){g.elements.booker.value=uid;g.noValidate=false}},0)}
});
document.addEventListener("change",e=>{const f=e.target.form;if(f?.id==="bookform")setTimeout(()=>assist33(f),0)});
/* ---------- aan- en afmelden: alles netjes na elkaar, en meteen meegeteld ----------
   Twee opslagacties tegelijk botsen in Firestore: de regels toetsen dan oude gegevens aan
   de nieuwe stand en geven permission-denied. Daarom een rij, en bij een botsing met een
   ander opnieuw met verse gegevens. */
let row27=Promise.resolve();
const want27=new Map;
const pause27=ms=>new Promise(r=>setTimeout(r,ms));
const inRow27=fn=>{if(geenNet())return Promise.reject(Error(GEEN_NET));const werk=()=>hooguit35(wachtEcht36().then(fn),20),p=row27.then(werk,werk);row27=p.catch(()=>{});return p};
/* ---------- LiveScore: een kwartier eerder open, een kwartier langer door ---------- */
const EARLY27=900000,LATE27=15;
const late27=s=>Math.max(LATE27,s?.extra||0);
/* ---------- teams loten of indelen: pas op het scorebord, vóór de eerste game ---------- */
let pick27=-1;
document.addEventListener("click",e=>{
 const d=e.target.closest?.("[data-draw27]"),w=e.target.closest?.("[data-swap27]");if(!d&&!w)return;
 const b=courtBy16(livePage16);if(!b||!teams27(b))return;const p=viewOrder13(b).slice();
 if(d){for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]]}buzz14();const from=seats29();actionWork(()=>setTeams27(b,p)).then(()=>draw29(from));return}
 const i=+w.dataset.swap27;if(pick27<0){pick27=i;render();return}
 if(pick27===i){pick27=-1;render();return}
 [p[pick27],p[i]]=[p[i],p[pick27]];actionWork(()=>setTeams27(b,p))
});
/* ---------- boeken hoeft op niemand te wachten ----------
   De database legt een baan pas vast als alle vier zijn meegeteld. Is dat nog niet zo, dan
   bewaart de telefoon de boeking en zet de app hem zelf vast zodra het kan. */
let later27={};
try{later27=JSON.parse(localStorage.getItem("pm-later27")||"{}")||{}}catch{}
const keepLater27=()=>{try{localStorage.setItem("pm-later27",JSON.stringify(later27))}catch{}};
let sending27=false;
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-drop27]");if(b){delete later27[b.dataset.drop27];keepLater27();render()}});
const P28={up:'<path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',book:'<path d="M12 6.500Q7 3.500 2.500 5.500v13.500q5-2 9.500 1 4.500-3 9.500-1V5.500Q17 3.500 12 6.500v13.500"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M6 5.300c3.300 3.600 3.300 9.800 0 13.400M18 5.300c-3.300 3.600-3.300 9.800 0 13.400"/>',cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',route:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',plus:'<circle cx="10" cy="8" r="3.8"/><path d="M3 20c.6-3.8 3.3-5.8 7-5.8 1.5 0 2.8.3 3.9 1M18 14v6M15 17h6"/>',talk:'<path d="M4 18.5V7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v6.5a2.5 2.5 0 0 1-2.5 2.5H8z"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',people:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5c.5-3.6 3-5.5 6.5-5.5s6 1.9 6.5 5.5M16 5.4a3.4 3.4 0 0 1 0 6.3M18 14.6c2 .8 3.2 2.5 3.5 4.9"/>',box:'<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',key:'<circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8-8M16 7.5l2.5 2.5"/>',mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 6 7.5-6"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',cam:'<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2.5h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/>',down:'<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>',name:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.7-4.2 3.5-6.5 7.5-6.5s6.800 2.300 7.500 6.500"/>',google:'<path d="M20 12.2c0 4.900-3.300 8.300-8 8.300a8.500 8.500 0 1 1 5.700-14.800M20 12.200h-8"/>',log:'<path d="M4 6h16M4 12h16M4 18h10"/>',cup:'<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0zM7.500 6H4.500c0 3 1 4.500 3.200 4.800M16.500 6h3c0 3-1 4.500-3.200 4.800M12 14v3.500M8.500 20h7M10 17.500h4"/>',go:'<path d="m9 5.500 6.500 6.500L9 18.500"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12.300 2.800 2.800L16.200 9.500"/>'};
const ic28=(k,n=22)=>'<svg class="ic28" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P28[k]+'</svg>';
const row28=(icon,title,sub,action,id="",end="")=>'<button class="row28" data-action="'+action+'" data-id="'+E(id)+'">'+ic28(icon)+'<span><b>'+E(title)+'</b>'+(sub?'<small>'+E(sub)+'</small>':"")+'</span>'+(end||ic28("go",18))+'</button>';
const list28=(rows,title="")=>'<section class="list28">'+(title?'<h3>'+E(title)+'</h3>':"")+rows.filter(Boolean).join("")+'</section>';
/* ---------- gezichten: foto, of een eigen zachte kleur per speler ---------- */
const tint28=u=>{let h=7;for(const c of String(u))h=(h*31+c.charCodeAt(0))>>>0;return h%6};
/* een foto is een lange tekst: één keer nakijken en daarna met een korte verwijzing tekenen, anders worden schermen traag */
const okPic28=new Map,urlPic28=new Map;
const hasFace28=u=>!!(photo131(u)||!people[u]?.avatar&&photoSafe(people[u]?.photo));
/* foto kiezen: schuiven en inzoomen tot je gezicht goed in de cirkel staat */
let crop28=null;
document.addEventListener("input",e=>{if(e.target.closest?.("#zoom28"))zoomTo28(e.target.value/100)});
/* één vriendelijke vraag, hooguit drie keer en nooit twee dagen achter elkaar */
/* nooit onder iemands vinger opduiken: wie al bezig is, krijgt de vraag een andere keer */
let touched28=0;
for(const t of ['pointerdown','keydown'])document.addEventListener(t,()=>{touched28=Date.now()},true);
let faceAsked28=false;
/* ---------- speeldag: één ding om nu te doen, de rest klein eronder ---------- */
const end28=(b,m)=>{const t=Number(b.time.slice(0,2))*60+Number(b.time.slice(3))+Number(m.duration);return String(Math.floor(t/60)%24).padStart(2,"0")+":"+String(t%60).padStart(2,"0")};
const court28=b=>{const x=String(b.note||"").match(/^\s*(?:padel)?\s*baan\s*([\w-]{1,6})\s*$/i)||String(b.note||"").match(/^\s*(\d{1,2})\s*$/);return x?x[1]:""};
const sw28=(name,on,t,sub)=>'<label class="sw26 sw28"><input type="checkbox" name="'+name+'" '+(on?"checked":"")+'><b>'+E(t)+(sub?'<small>'+E(sub)+'</small>':"")+'</b><i></i></label>';
const seg28=(name,a,on)=>'<div class="seg26">'+a.map(([v,t])=>'<label><input type="radio" name="'+name+'" value="'+v+'" '+(String(v)===String(on)?"checked":"")+'><span>'+t+'</span></label>').join("")+'</div>';
const kinds28={matchday:["Speeldag","Op de dag zelf en twee uur van tevoren"],places:["Vrije plek","Als er iemand afvalt of een plek vrijkomt"],booking:["Compleet en geboekt","Als jullie met vier zijn of de baan vastligt"],reminders:["Herinneringen","Als er nog een baan geboekt moet worden"],payments:["Betalen","Nieuwe betaalverzoeken en openstaande bedragen"]};
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-scope28]");if(b&&b.getAttribute("aria-pressed")!=="true")actionWork(async()=>{await preference34({mine:b.dataset.scope28==="true"});render()})});
/* schakelaars bewaren zichzelf */
/* ---------- 31: filter van de radar, tabs bij Kosten, eerst teams en dan tellen, favorieten meteen bewaren ---------- */
document.addEventListener("click",e=>{
 const t=e.target.closest?.("[data-filter31],[data-kant31],[data-start31],[data-teams31]");if(!t)return;
 if("filter31" in t.dataset){filter31=!filter31;const f=$("filter31");if(f){f.hidden=!filter31;if(filter31&&!calm26())play26(f,[{opacity:0,transform:"translateY(-10px)"},{opacity:1,transform:"none"}],280,0,EASE26)}document.querySelector(".zoek31 [data-filter31]")?.setAttribute("aria-expanded",String(filter31));if(filter31&&!t.closest(".zoek31"))f?.scrollIntoView({block:"center",behavior:calm26()?"auto":"smooth"});return}
 if(t.dataset.kant31){if(kant31===t.dataset.kant31)return;const van=t.getAttribute("aria-pressed")==="true";kant31=t.dataset.kant31;expanded16="";render();if(!van&&!calm26())play26(document.querySelector(".bills28"),[{opacity:0,transform:"translateX("+(kant31==="uit"?24:-24)+"px)"},{opacity:1,transform:"none"}],280,0,EASE26);return}
 const k=t.dataset.start31||t.dataset.teams31;if(t.dataset.start31)geteld31[k]=true;else delete geteld31[k];render();$("score23")?.scrollTo?.(0,0)
});
let wacht31=0;
document.addEventListener("change",e=>{const f=e.target.form;if(f?.id!=="preferencesform")return;if(geenNet()){notice(GEEN_NET);e.target.checked=!e.target.checked;return}if(!me())return;
 const v=new FormData(f).getAll("club");me().favoriteClubs=v;clearTimeout(wacht31);wacht31=setTimeout(()=>wachtEcht36().then(()=>savePersonalPreferences(v)).catch(x=>notice(errtext(x))),500)});
document.addEventListener("change",e=>{const f=e.target.form;if(f?.id==="notifyform"){const v=Object.fromEntries(new FormData(f));inRow27(()=>again27(()=>saveNotificationPrefs(v))).catch(x=>{notice(errtext(x));render()})}});
/* ---------- uitslagkaart ---------- */
let blob28=null;
const wins28=s=>{const {rounds}=tally16(s);return s.players.map(u=>({u,won:rounds.filter(z=>z.p.slice(z.win,z.win+2).includes(u)).length,games:rounds.reduce((n,z)=>n+(z.p.indexOf(u)<2?z.a:z.b),0)})).sort((a,b)=>b.won-a.won||b.games-a.games)};
const top28=w=>w.filter(x=>x.won===w[0].won);
const pic28=src=>new Promise(r=>{if(!src)return r(null);const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
document.addEventListener("click",async e=>{
 const r=e.target.closest?.("[data-result28]");if(r)return result28(r.dataset.result28);
 if(e.target.id!=="share28"||!blob28)return;const {file,line}=blob28;
 if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file],text:"🎾 "+line});return}catch(x){if(x.name==="AbortError")return}
 try{const u=URL.createObjectURL(file),a=document.createElement("a");a.href=u;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),9000)}catch{}
 const t=$("tip28");if(t)t.textContent="Delen kan hier niet rechtstreeks. Houd de kaart ingedrukt om hem te bewaren."
});
/* ---------- banenradar: elke club een eigen kleur en letters ---------- */
const club28=["PJ","TJ","PL","PS","SH","PDL","PCS","ASC","VB","RA","PF","FR","VP","IB","SU","RH","TP","FF"],hue28=[["#502359","#efdffc"],["#4f7a35","#e8f6cc"],["#1f6178","#d3edf5"],["#b04a2f","#ffe3d6"],["#2f4c8f","#dde6fb"],["#a03a66","#fbdde9"],["#24705f","#d2f0e6"],["#8a5a12","#fcebc4"]],pick28=[0,1,2,3,4,5,6,7,1,4,3,2,5,7,0,6,4,1];
const badge28=i=>{const [a,b]=hue28[pick28[i]],t=club28[i];return '<svg class="mini26" viewBox="0 0 58 58" aria-hidden="true"><rect width="58" height="58" fill="'+b+'"/><g fill="none" stroke="'+a+'" stroke-opacity=".17" stroke-width="2"><path d="M-6 44 27 20 66 38 33 64zM10 32 49 51M44 28 11 53"/></g><text x="29" y="37" text-anchor="middle" font-family="DM Sans,system-ui,sans-serif" font-weight="700" font-size="'+(t.length>2?18:23)+'" letter-spacing="-.8" fill="'+a+'">'+t+'</text></svg>'};
/* ===== PadelMaten 29: elke beweging vertelt wat er gebeurt =====
   Alleen beeld: gegevens en databaseregels blijven gelijk. Eén tik kapt een beweging af. */

const mid29=r=>r?[r.left+r.width/2,r.top+r.height/2]:null,sum29=(a,b,u)=>a+(b-a)*u,soft29="cubic-bezier(.65,0,.35,1)",out29="cubic-bezier(.16,1,.3,1)";
const top29=()=>livePage16?200020:9999;
const after29=(a,fn)=>{if(a?.finished)a.finished.then(fn,fn);else fn()};
document.addEventListener("pointerdown",()=>{if(performance.now()<hold26&&!deck26)skip29()},true);
const SWING29=[{transform:"rotate(0deg)",easing:"cubic-bezier(.45,0,.55,1)"},{transform:"rotate(13deg)",offset:.18,easing:"cubic-bezier(.5,0,.75,.6)"},{transform:"rotate(-17deg)",offset:.33,easing:"cubic-bezier(.2,.6,.35,1)"},{transform:"rotate(-20deg)",offset:.44,easing:"cubic-bezier(.45,0,.3,1)"},{transform:"rotate(2deg)",offset:.8,easing:"ease-in-out"},{transform:"rotate(0deg)"}];
/* ---------- openen ---------- */
let intro29=false,ready29=0;
/* ---------- scorebord ---------- */
let prev29=null;
const flap29=(old,now,size,cs,bg)=>{const half=(c,t)=>'<i class="'+(t?"t29":"o29")+'" style="background:'+bg+'"><u style="font:'+cs.fontWeight+" "+cs.fontSize+"/1 "+cs.fontFamily.replace(/"/g,"'")+";letter-spacing:"+cs.letterSpacing+";color:"+cs.color+'">'+c+"</u></i>",e=document.createElement("span");e.className="flap29";e.setAttribute("aria-hidden","true");e.style.cssText="width:"+size[0]+"px;height:"+size[1]+"px;--h29:"+size[1]+"px";e.innerHTML=half(now,1)+half(old,0)+half(old,1)+half(now,0);return e};
/* loten: de vier namen draaien door elkaar en vallen in hun nieuwe team */
const seats29=()=>new Map([...document.querySelectorAll(".teams27 [data-who29]")].map(e=>[e.dataset.who29,box26(e)]));
/* ---------- aftellen op de speeldag ---------- */
/* ---------- wie boekt, houdt de stand bij; de anderen kijken live mee ----------
   Speelt de boeker zelf niet mee, dan mogen alle vier het doen. */
let taken29={},asking29="",tellers={},tellersAan=false;
try{taken29=JSON.parse(localStorage.getItem("pm-keep29")||"{}")||{}}catch{}
document.addEventListener("click",e=>{const d=e.target.closest?.("[data-take29]");if(!d)return;const k=livePage16,a=d.dataset.take29;asking29=a==="ask"?k:"";
 const b=courtBy16(k);if(b&&(a==="yes"||a==="back")){buzz14();actionWork(()=>neemTellen(b,a==="yes"));return}render()});
/* ---------- spelerskaart ---------- */
/* standen van avonden waar jij niet bij was, alleen opgehaald als je iemands kaart opent */
const other29={};
const game29=(b,k)=>[sessions16[k],seen23[k],other29[k]].find(s=>s&&valid16(b,s));
document.addEventListener("click",e=>{if(!e.target.closest?.('[data-card29="me"]'))return;$("modal").close();focusMatch="";livePage16="";tab="me";profilePage="main";render();window.scrollTo(0,0)});
/* ---------- omlaag trekken om te verversen ---------- */
let pull29=null,fresh29=false;
document.addEventListener("touchstart",e=>{
 if(fresh29||pull29)return;if(e.touches.length!==1||scrollY>0||$("modal").open||startPM.open||livePage16||!loaded||booting30||!["home","planning","costs"].includes(tab)||e.target.closest?.(".calendar10,input,select,textarea,.bottom,.topbar,#score23"))return;
 pull29={x:e.touches[0].clientX,y:e.touches[0].clientY,d:0}},{passive:true});
document.addEventListener("touchmove",e=>{
 const g=pull29;if(!g||fresh29)return;const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
 if(!g.el){if(Math.hypot(dx,dy)<10)return;if(dy<=0||Math.abs(dx)>dy*.7||scrollY>0){pull29=null;return}g.y+=10;const m=box26(document.querySelector("body>main"));g.el=document.createElement("div");g.el.className="pull29";g.el.style.top=m.top+"px";g.el.innerHTML='<img src="'+IMG26.racket+'" alt=""><img src="'+IMG26.ball+'" alt="">';document.body.append(g.el)}
 g.d=Math.max(0,Math.min(118,(t.clientY-g.y)*.46));busy26(200);if(!g.raf)g.raf=requestAnimationFrame(()=>{g.raf=0;if(pull29!==g)return;document.querySelector("body>main").style.transform="translate3d(0,"+g.d+"px,0)";g.el.style.transform="translate3d(0,"+(g.d*.6-46)+"px,0)";g.el.style.opacity=Math.min(1,g.d/60)})
},{passive:true});
const drop29=async()=>{
 const g=pull29;pull29=null;if(!g?.el)return;cancelAnimationFrame(g.raf);const main=document.querySelector("body>main"),go=g.d>=74,rest=go?104:0,E1="translate3d(0,"+(rest*.6-46)+"px,0)";
 main.style.transform=rest?"translate3d(0,"+rest+"px,0)":"";const a=main.animate?.([{transform:"translate3d(0,"+g.d+"px,0)"},{transform:"translate3d(0,"+rest+"px,0)"}],{duration:calm26()?0:260,easing:out29});
 if(!go){g.el.remove();return}
 fresh29=true;g.el.style.transform=E1;g.el.style.opacity=1;buzz14();const ball=g.el.lastChild,rk=g.el.firstChild;if(!calm26()){ball.animate([{transform:"translateY(0) rotate(0)",easing:"cubic-bezier(.2,.6,.4,1)"},{transform:"translateY(-30px) rotate(90deg)",offset:.5,easing:"cubic-bezier(.6,0,.8,.4)"},{transform:"translateY(0) rotate(180deg)"}],{duration:470,iterations:Infinity});rk.animate([{translate:"0 3px"},{translate:"0 0",offset:.18},{translate:"0 0",offset:.85},{translate:"0 3px"}],{duration:470,iterations:Infinity})}
 let fail="";try{await load29()}catch(x){fail=x.message}
 fresh29=false;main.style.transform="";main.animate?.([{transform:"translate3d(0,"+rest+"px,0)"},{transform:"none"}],{duration:calm26()?0:380,easing:out29});const f=g.el.animate?.([{opacity:1},{opacity:0}],{duration:110,fill:"both"});after29(f,()=>g.el.remove());render();if(fail)notice(fail)
};
document.addEventListener("touchend",drop29,{passive:true});
document.addEventListener("touchcancel",drop29,{passive:true});
launch20()
var logo20Ready=true
startPM.addEventListener("close",()=>setTimeout(antwoord41,80));
