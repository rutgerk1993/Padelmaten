"use strict";
/* Eén speelavond van dichtbij: baan, spelers, gasten en delen */

function playerSlot(p,guest=false){return '<div class="player">'+(p?avatarMarkup(guest?{}:people[p.key]||{},p.name):vacancy131())+'<span>'+E(p?.name||"Vrije plek")+'</span></div>'}

function reserveList25(r){return (r.wait.length?'<div class="reserveList25">'+(r.confirmedWait.length?'<p><b>Reserves</b> · '+E(r.confirmedWait.map(p=>p.name).join(", "))+'</p>':"")+(r.maybeWait.length?'<p><b>Misschien</b> · '+E(r.maybeWait.map(p=>p.name).join(", "))+'</p>':"")+(r.preferenceWait.length?'<p><b>Beschikbaar, buiten speelvoorkeur</b> · '+E(r.preferenceWait.map(p=>p.name).join(", "))+'</p>':"")+'</div>':"")}

/* een avond die nog niet geboekt is: dezelfde kaart als een geboekte avond, in het paars */
function kaart44(m,units,o){
 const r=roster(m),n=r.players.length,cap=seatCount24(m),t=spec25(m,1),plek=place20(m),g=m.guests25?.[uid],knop=(icon,naam,a,id=m.id)=>'<button data-action="'+a+'" data-id="'+E(id)+'"'+(a==="find11"?' aria-label="Baan zoeken"':"")+'>'+ic28(icon)+naam+'</button>';
 const knoppen=[o.delen&&knop("up","Delen","share"),o.zoek&&knop("find","Zoeken","find11"),o.gast&&knop("plus","Gast","guest25"),o.tijd&&knop("clock","Starttijd","time25",m.id+"|1"),o.praat&&praatKnop43(m)].filter(Boolean),
  gast=g&&!o.over?'<p class="gast44"><span><b>Jouw gast</b> · '+E(g.name)+'</span>'+B("Verwijderen","removeGuest25",m.id,"text28")+'</p>':"";
 return '<section class="tkt28 open44"><div class="top28"><img src="'+IMG26.paars+'" alt="" decoding="sync"><small>'+E(o.kop)+'</small><p><b>'+n+'<u>/'+cap+'</u></b></p><h3>'+E(plek==="Locatie volgt"?"Plek volgt":plek)+'</h3><em>'+E(t.time==="18:00–20:00"?"Tussen 18:00 en 20:00":"Om "+t.time)+'</em>'+units.map(b=>wie43(b,m,o.geheim)).join("")+'</div><div class="low28">'+
  (o.tekst?'<p class="tekst44">'+E(o.tekst)+'</p>':"")+o.main+(o.geheim?B("Bekijk de teams","baan37",m.id,"rand44 baan37"):"")+(o.lock||"")+
  (knoppen.length?'<div class="acts28" style="--n:'+knoppen.length+'">'+knoppen.join("")+'</div>':"")+(o.praat&&keep13===m.id?praat43(m):"")+
  (gast||o.wacht?'<div class="extra28">'+gast+o.wacht+'</div>':"")+o.af+'</div></section>'
}

function fullMatchCard(m){
 const r=roster(m),cap=seatCount24(m),left=cap-r.players.length,own=!!m.signups?.[uid],maybe=!!m.maybeSignups?.[uid],wait=r.wait.some(p=>p.key===uid),units=bookingUnits(m),booked=!!m.booker,over=matchFinished(m),inFour=own&&!wait,extra=!over&&booked&&secondReady(m),l=lock12(m,1),pend=later27[m.id+"|1"]?.by===uid;
 let hint="",kop=left>0?plek37(left):"Compleet",main="",wa=false;
 if(over)kop="Gespeeld";
 else if(!own){
  kop=left>0?(left===1?"Nog één plek vrij":"Nog "+left+" plekken vrij"):"Vol";hint=left>0?"":"Vol. Je kunt op de reservelijst.";
  main=B(maybe?"Ik kan toch":left>0?"Ik doe mee":"Zet me op de reservelijst","join",m.id,"main28")+B(maybe?"Toch niet":"Misschien",maybe?"unmaybe20":"maybe20",m.id,"rand44")
 }else if(wait)hint=booked&&vrijeBaan35(m)&&r.confirmedWait.some(p=>p.key===uid)?"Er is een plek vrij.":booked?"Je staat reserve. Valt er iemand af, dan kun je hier de vrije plek overnemen.":"Je staat reserve. Valt er iemand af, dan schuif je door.";
 else if(left>0){kop=left===1?"Nog één speler nodig":"Nog "+left+" spelers nodig";wa=true;main='<button class="main28 wa28" data-action="share" data-id="'+E(m.id)+'">Vraag je maten</button>'}
 else if(!booked&&pend)main=confirmPanel25(m).match(/<div class="later27">[\s\S]*?<\/div>/)?.[0]||"";
 else if(!booked&&l&&l.actor!==uid)kop=nameOf(l.actor)+" regelt de baan";
 else if(!booked){kop="Jullie zijn compleet";main=B("Baan boeken","book",m.id+"|1","main28 go27")}
 const swap=booked&&!over&&wait?confirmPanel25(m):"",mineCourt=myCourt12(m),begun=booked&&valid16(mineCourt,sessions16[id13(m.id,mineCourt.n)]);
 const lock=!over&&(inFour&&!booked&&!left||extra)?lockUI12(m):"",wacht=wacht36(m.date);
 const af=own&&!over&&!begun?B(wait?"Van de reservelijst af":"Afmelden","join",m.id,"af43 off28"):"",onder={praat:own&&!over,wacht:extra||over?"":reserveList25(r),af};
 return '<article class="card detailCard25 day28 '+(booked?"booked28":"")+'">'+progress25(m,r).replace(/<p class="when26">.*?<\/p>/,"")+
 (booked?units.filter(b=>b.booker).map((b,i,a)=>ticket28(b,m,i===Math.max(0,a.findIndex(x=>x.players.some(p=>p.key===uid)))?onder:null)).join("")+(hint||wacht?'<p class="hint28">'+E(hint)+wacht+'</p>':"")+main:
  kaart44(m,units,{...onder,over,kop,tekst:own||left>0?hint:"",main,lock,geheim:!!mijnVier37(m)&&geheim37(m),delen:!over&&!wa,zoek:!over,gast:own&&!over&&!m.guests25?.[uid],tijd:inFour&&!over})+(wacht?'<p class="hint28">'+wacht+'</p>':""))+swap+
 (extra?'<div class="second28"><b>Genoeg spelers voor een tweede baan</b><small>'+E(names26(r.confirmedWait.slice(0,4).map(p=>p.name)))+' staan reserve.</small>'+(booked&&canBook(m,2)?B("Tweede baan boeken","book",m.id+"|2","main28"):"")+'</div>':"")+
 (urgency(m)?'<p class="flag">Let op: gratis annuleren kan bijna niet meer.</p>':"")+(booked?lock:"")+
 (admin()?'<details class="admin28"><summary>Beheer</summary>'+(m.legacy||[]).map((n,i)=>B("Oude inschrijving · "+n+" ×","legacyremove",m.id+"|legacy|"+i,"outline")).join("")+(m.legacyWait||[]).map((n,i)=>B("Oude reserve · "+n+" ×","legacyremove",m.id+"|legacyWait|"+i,"outline")).join("")+B("Speelavond verwijderen","cancel",m.id,"danger")+'</details>':"")+'</article>'
}

function fullGuestCard(m){const r=roster(m);return '<article class="card detailCard25">'+progress25(m,r)+(m.booker?bookingUnits(m).filter(b=>b.booker).map(b=>ticket28(b,m,null)).join("")+B("Aanmelden om mee te doen","signin","","wide"):kaart44(m,bookingUnits(m),{kop:r.players.length>=seatCount24(m)?"Compleet":plek37(seatCount24(m)-r.players.length),tekst:"",main:B("Aanmelden om mee te doen","signin","","main28"),wacht:reserveList25(r),af:""}))+'</article>'}

// guestPlanning replaced in v10
function compactCard10(m,guest=false){const r=roster(m),[statusText,cl]=status(m),own=!!(m.signups?.[uid]||m.maybeSignups?.[uid]);const court=myCourt12(m),statusLine=m.booker?court.time+" · "+court.club+(isSecond(m)&&own&&bookedFor(m,uid)?" · Baan "+court.n:""):"Tijd volgt · avond";const players=Array.from({length:seatCount24(m)},(_,i)=>playerSlot(r.players[i],guest));return `<article class="card compact10" data-action="show" data-id="${E(m.id)}" tabindex="0" role="button" aria-label="Bekijk ${E(dt(m.date))}"><div class="row"><h3>${E(dt(m.date))}</h3><span class="label ${cl}">${E(statusText)}</span></div><small>${E(statusLine)}${isSecond(m)&&!bookedFor(m,uid)?" · 2 banen":""}</small><div class="progress"><i style="width:${Math.min(100,100*r.players.length/seatCount24(m))}%"></i></div><div class="players10">${players.join("")}</div><div class="action10"><span>${r.players.length}/${seatCount24(m)} spelers${r.wait.length?" · "+r.wait.length+" reserve":""}${own?(m.maybeSignups?.[uid]?" · Misschien":r.players.some(p=>p.key===uid)?" · Jij doet mee":" · Jij bent reserve"):""}</span><span>${actionNeeded(m)?"Baan zoeken →":"Bekijk →"}</span></div></article>`}

function detail10(m){return detail20(m)}

function newMatch(d=shift(today(),1)){if(!requireName()||!admin())return notice("Alleen de beheerder kan een losse speelavond voorstellen.");modal(head("Nieuwe speelavond")+`<form id="newform"><p class="muted">Tijdstip wordt pas bij de boeking bepaald. Voorkeur: 18.00–20.00 uur.</p><div class="formgrid"><label class="field full">Datum<input name="date" type="date" value="${E(d)}" min="${today()}" max="${shift(today(),horizon()-1)}" required></label><label class="field full">Locatie (voorkeur)<select name="club">${clubs.map(c=>"<option>"+E(c)+"</option>").join("")}</select></label><label class="field">Speelduur<select name="duration"><option value="90">90 min</option><option value="30">30 min</option><option value="60">60 min</option><option value="120">120 min</option></select></label><label class="field">Ik kan<select name="join"><option value="yes">Ja</option><option value="no">Alleen voorstellen</option></select></label></div><button class="wide dialogfoot">Speelavond plaatsen</button></form>`)}

function agenda18(){
 const ev=allUpcoming().flatMap(m=>bookingUnits(m).filter(b=>b.booker&&b.time&&b.players.some(p=>p.key===uid)).map(b=>({uid:m.id+"-"+b.n,start:timeICS(m.date,b.time),duration:m.duration,title:"Padel · "+b.club,desc:"PadelMaten · Baan "+b.n,alarm:60})));
 if(!ev.length)return notice("Nog geen geboekte speelavonden voor jou.");
 agendaFile(ev,"PadelMaten-"+today())
}

function agendaFile(events,name){let lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//PadelMaten//NL","CALSCALE:GREGORIAN"],stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+Z$/,"Z");for(let e of events){lines.push("BEGIN:VEVENT","UID:"+e.uid+"@padelmaten","DTSTAMP:"+stamp,"DTSTART;TZID=Europe/Amsterdam:"+e.start,"DURATION:PT"+e.duration+"M","SUMMARY:"+escICS(e.title),"DESCRIPTION:"+escICS(e.desc),"BEGIN:VALARM","TRIGGER:-PT"+e.alarm+"M","ACTION:DISPLAY","DESCRIPTION:"+escICS(e.title),"END:VALARM","END:VEVENT")}lines.push("END:VCALENDAR");file(name+".ics",lines.join("\r\n")+"\r\n","text/calendar;charset=utf-8");notice("Importeer het agendabestand om de herinnering te ontvangen.")}

function agenda(id){const m=matches[id];if(!m)return;const booked=bookingUnits(m).filter(b=>b.booker&&b.time),own=booked.filter(b=>b.players.some(p=>p.key===uid)),units=own.length?own:booked;if(!units.length)return notice("Er is nog geen definitieve speeltijd.");let ev=units.map(b=>({uid:id+"-"+b.n,start:timeICS(m.date,b.time),duration:m.duration,title:"Padel · "+b.club,desc:"Spelers: "+b.players.map(p=>p.name).join(", "),alarm:1440}));for(const b of units)if(b.deadline&&nlTijd35(b.deadline)>Date.now()){let [d,t]=b.deadline.split("T");ev.push({uid:id+"-deadline-"+b.n,start:timeICS(d,t.slice(0,5)),duration:5,title:"Controleer annuleringstermijn padel",desc:"Niet automatisch geannuleerd.",alarm:1440})}agendaFile(ev,"padel-"+m.date)}

async function setCancelled(id,cancelled){if(!admin())throw Error("Alleen de beheerder kan dit doen.");const m=matches[id];if(!m)return;if(cancelled&&bookingUnits({...m,id}).some(b=>b.booker&&(locked25(b)||hasPayment25(b))))throw Error("Een speelavond met bevestigde kosten blijft in de historie.");if(cancelled){
  const kosten=bookingUnits({...m,id}).filter(b=>b.booker&&b.price>0),gemeld=kosten.flatMap(b=>debtors25(b).filter(p=>pending12(b,p.key)).map(p=>p.name));
  if(gemeld.length)throw Error(names26(gemeld)+(gemeld.length>1?" hebben":" heeft")+" al een betaling gemeld. Laat de boeker die eerst bevestigen of afwijzen bij Kosten.");
  const open=kosten.reduce((n,b)=>n+debtors25(b).filter(p=>p.key!==b.booker).reduce((x,p)=>x+due16(b,p.key),0),0);
  if(!confirm("Speelavond naar archief verplaatsen? De echte baan wordt NIET geannuleerd."+(open>0?"\n\nEr staat nog "+money(open)+" open. Die kosten verdwijnen dan uit de app. Moeten jullie de baan toch betalen, laat de avond dan staan.":"")))return
 }if(online)await db.runTransaction(async tx=>{const ref=matchRef(id),fresh=(await tx.get(ref)).data();for(const [nu,was] of [[fresh,m],[fresh.second,m.second]])if(cancelled&&nu?.booker&&nu.booker!==was?.booker)throw Error(unitName(nu)+" heeft net een baan geboekt voor deze avond. Bekijk de avond opnieuw.");if(cancelled&&bookingUnits({...fresh,id}).some(b=>b.booker&&(locked25(b)||hasPayment25(b))))throw Error("Deze afrekening is gewijzigd of afgesloten.");tx.update(ref,{cancelled})});else m.cancelled=cancelled;await recordActivity(cancelled?"match-archive":"match-restore",m.date,id);if(cancelled){undoMatchId=id;tab="home";focusMatch="";notice("Speelavond gearchiveerd. Herstel via Beheer.")}else{undoMatchId="";notice("Speelavond hersteld.")}
}

async function importOld(){if(!online||!admin())return;if(!confirm("Oude speelavonden toevoegen? De oude namen worden als historische inschrijvingen overgenomen. Bestaande nieuwe speelavonden blijven intact."))return;let snap=await db.collection("groups").doc(group).get();if(!snap.exists)return notice("Geen oude planning gevonden.");let old=JSON.parse(snap.data().payload),n=0;for(let m of old.matches||[]){if(!dateValid(m.date)||!/^\d{2}:\d{2}$/.test(m.time))continue;let id="old-"+String(m.id||uuid()).replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,100),ref=matchRef(id),data={...blankMatch(m.date,m.time,uid),duration:[60,90,120].includes(m.duration)?m.duration:90,capacity:m.capacity===8?8:4,club:String(m.club||"Locatie flexibel").slice(0,150),booker:m.booker?uid:"",bookerLabel:String(m.booker||"").slice(0,80),price:Math.min(10000,Math.max(0,Number(m.price)||0)),deadline:String(m.deadline||"").slice(0,30),link:safeLink(m.link).slice(0,1000),note:String(m.note||"").slice(0,300),legacy:(m.players||[]).slice(0,8).map(String),legacyWait:(m.wait||[]).slice(0,40).map(String),legacyPaid:(m.paid||[]).slice(0,8).map(String)};await db.runTransaction(async tx=>{let ex=await tx.get(ref);if(!ex.exists){tx.set(ref,data);n++}})}notice(n+" oude speelavond(en) toegevoegd. Oude beschikbaarheid blijft in de originele back-up.")}

async function legacyRemove(key){if(!admin())return;let [id,field,index]=key.split("|"),m=matches[id],i=Number(index);if(!m||!["legacy","legacyWait"].includes(field)||!Number.isInteger(i))return;let name=m[field][i];if(bookingUnits({...m,id}).some(b=>b.booker&&(hasPayment25(b)||locked25(b))))throw Error("De afrekening is vergrendeld.");if(!name||!confirm("Oude inschrijving van "+name+" verwijderen?"))return;let updated=m[field].filter((_,j)=>j!==i);if(online)await matchRef(id).update({[field]:updated,legacyPaid:(m.legacyPaid||[]).filter(n=>n!==name)});else{m[field]=updated;m.legacyPaid=(m.legacyPaid||[]).filter(n=>n!==name)}}

function viewOrder13(b){
 const t=teams13[id13(b.id,b.n)],k=keys13(b);return t?.players?.length===4&&k.length===4&&new Set(t.players).size===4&&k.every(u=>t.players.includes(u))?t.players:loot37(b.id,b.n,k)
}

/* ---------- speeldag: dezelfde baan als op de omgedraaide kaart, met grote spelers ---------- */
function courtScene25(cells){return '<div class="courtScene25 top29" role="group" aria-label="Padelbaan">'+cells.map((c,i)=>'<div class="courtSpot25 spot'+(i+1)+'">'+c+'</div>').join("")+'</div>'}

/* op een vrije plek ligt een bal te wachten */
function vrij31(){return '<span class="avatar empty space131 vrij31" role="img" aria-label="Vrije plek"><img src="'+IMG26.ball+'" alt=""></span>'}

function court13(b,m,guest=false,actions=""){
 const key=id13(m.id,b.n),edit=edit13===key,ids=guest?keys13(b):edit?draft13:volgorde37(b),t=teams13[key],ok=can13(m,b)&&!valid16(b,sessions16[key])&&b.players.length===4&&!b.players.some(p=>p.old||p.guest),score=!guest&&t?.score&&JSON.stringify(ids)===JSON.stringify(t.players)&&!edit?t.score:"";
 const cells=Array.from({length:b.seats},(_,i)=>{
 const u=ids[i],p=b.players.find(p=>p.key===u),label=p?.name||"Vrije plek",action=edit?"swap13":p?(guest||p.old?"":p.guest?"guestInfo25":"who13"):guest?"signin":m.signups?.[uid]?"":"join";
 return `<button class="seat13 ${edit&&pick13===i?"picked13":""}" data-seat-who="${E(p?.key||"")}" aria-label="${E(label)}" title="${E(label)}" ${edit?'draggable="true"':""} ${action?'data-action="'+action+'" data-id="'+E(edit?i:p?u:m.id)+'"':"disabled"}>${p?avatarMarkup(guest?{}:people[u]||{},label):vrij31()}<span class="tag13">${E(label)}${p?.guest?" · Gast":""}</span></button>`});
 let minutes=b.booker?Number(b.time.slice(0,2))*60+Number(b.time.slice(3))+m.duration:0,end=String(Math.floor(minutes/60)%24).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");
 return `<section class="court13 courtDetail25">${isSecond(m)?'<h3>Baan '+b.n+'</h3>':""}${b.seats===8?courtScene25(cells.slice(0,4))+courtScene25(cells.slice(4)):courtScene25(cells)}${actions}${b.booker?'<div class="bookedInfo25"><strong>✓ Geboekt</strong><h3>'+E(b.club)+'</h3><span>'+E(b.time+" – "+end)+'</span></div>':""}
 ${score?"<p>Voor – achter het net · "+E(score)+"</p>":""}
 ${b.booker?'<div class="row"><span>Geboekt door</span><strong>'+E(unitName(b))+'</strong></div>'+(!guest&&b.price?'<div class="row"><span>Kosten per speler</span><strong>'+money(cents16(b)/100)+'</strong></div>':""):""}
 ${ok&&!guest?(edit?teamsLabel31(ids)+'<small class="teamNote31">Tik op twee spelers om te wisselen. De indeling is pas definitief na opslaan.</small><div class="mix13">'+B("Loot teams","random13","","outline")+B("Opslaan","commit13",m.id+"|"+b.n)+B("Annuleren","exit13","","quiet10")+"</div>":""):""}
 ${!guest&&b.booker&&(keys13(b).includes(uid)||!bookedFor(m,uid)&&b.n===1)?routes13(b,m):""}</section>`
}

async function flag13(id,i){
 if(!matches[id]?.signups?.[uid])throw Error("Schrijf je eerst in.");
 const key=id13(id,uid),change=d=>{let flags=d?.flags||[];flags=flags.includes(i)?flags.filter(v=>v!==i):[...flags.filter(v=>!([3,4].includes(i)&&[3,4].includes(v))),i];return {match:id,actor:uid,flags}};
 keep13=id;
 if(online){let ref=groupRef.collection("replies13").doc(key);await db.runTransaction(async tx=>{let v=change((await tx.get(ref)).data());if(v.flags.length)tx.set(ref,v);else if((await tx.get(ref)).exists)tx.delete(ref)})}
 else {let v=change(signals13[key]);if(v.flags.length)signals13[key]=v;else delete signals13[key]}
}

async function saveTeam13(id,n,score=""){
 const b=by13(id,n),players=edit13===id13(id,n)?draft13.slice():viewOrder13(b),key=id13(id,n);
 if(valid16(b,sessions16[key])||stamp13(b)!==draftStamp13||!can13(matches[id],b)||players.length!==4||!keys13(b).every(u=>players.includes(u)))throw Error("Indeling gewijzigd. Open de avond opnieuw.");
 const d={match:id,n,players,score,actor:uid};
 if(online){let ref=groupRef.collection("teams13").doc(key);await db.runTransaction(async tx=>{const m=(await tx.get(matchRef(id))).data(),prior=(await tx.get(ref)).data();if(m.cancelled||JSON.stringify([keys13(bookingUnit({...m,id},n)),prior?.players||[],prior?.score||""])!==draftStamp13)throw Error("De indeling is intussen gewijzigd.");tx.set(ref,d)})}else teams13[key]=d;
 edit13="";pick13=-1;if($("modal").open)$("modal").close();notice(score?"Uitslag opgeslagen":"Indeling opgeslagen")
}

function swap13(k){if(pick13<0){pick13=k;render()}else move14(()=>{[draft13[pick13],draft13[k]]=[draft13[k],draft13[pick13]];pick13=-1})}

function draw13(){
 if(!edit13||draft13.length!==4||new Set(draft13).size!==4)return
 const [a,b,c,d]=draft13,options=[[a,c,b,d],[a,d,b,c]]
 let next=options[Math.floor(Math.random()*2)]
 if(Math.random()<.5)next=next.slice(2).concat(next.slice(0,2))
 move14(()=>{draft13=next;pick13=-1})
 buzz14()
 const label=document.querySelector?.('.draw31')
 if(label&&motion14())label.animate?.([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:480})
}

function teamsLabel31(ids){
 return '<div class="draw31" role="status"><span>Voor het net<b>'+teamNames16(ids.slice(0,2))+'</b></span><span>Achter het net<b>'+teamNames16(ids.slice(2,4))+'</b></span></div>'
}

function action13(a,id){
 if(a==="toggle13"&&!online){mode13=mode14()==="dark"?"light":"dark";try{localStorage.setItem("pm-theme-demo",mode13)}catch{}theme13();render();return}
 const [k,v]=String(id||"").split("|"),n=+v;
 if(a==="week13"){dayPick15(id);return}
 if(a==="all13"){focusMatch="";all131=true;filter="all";render();window.scrollTo(0,0)}
 if(a==="photo13")photoMenu131()
 if(a==="file13")$("file131").click()
 if(a==="savePhoto13"&&$("savePhoto131")?.dataset.photo){const v=$("savePhoto131").dataset.photo;actionWork(()=>savePhoto131(v))}
 if(a==="removePhoto13")actionWork(()=>savePhoto131(""))
 if(a==="plus13"||a==="minus13"){const el=$(id);el.value=Math.min(99,Math.max(0,(+el.value||0)+(a==="plus13"?1:-1)))}

 if(a==="openDay13"){tab="planning";selectedDay=guestDay=id;monthCursor=id.slice(0,7);render();window.scrollTo(0,0)}
 if(a==="who13"&&people[id])player13(id);

 if(a==="praat13"){
  /* het vakje schuift open en dicht; alles eronder glijdt mee */
  const was=box26(document.querySelector(".praat43"))?.height||0,open=keep13!==id;keep13=open?id:"";render();const p=document.querySelector(".praat43"),h=open?(box26(p)?.height||0)+16:-was-16,rij=document.querySelector(".tkt28 .acts28");
  if(rij&&(open?p:was)){const na=[];for(let e=(open?p:rij).nextElementSibling;e;e=e.nextElementSibling)na.push(e);for(let e=rij.closest(".tkt28").nextElementSibling;e;e=e.nextElementSibling)na.push(e);for(const e of na)play26(e,[{transform:"translateY("+-h+"px)"},{transform:"none"}],340,0,zacht38);play26(p,[{opacity:0,transform:"translateY(-12px)"},{opacity:1,transform:"none"}],300,60,zacht38)}
 }
 if(a==="flag13")actionWork(()=>flag13(k,n));
 if(a==="edit13"){const b=by13(k,n);draft13=viewOrder13(b).slice();draftStamp13=stamp13(b);edit13=id13(k,n);pick13=-1;render()}
 if(a==="exit13"){edit13="";render()}
 if(a==="random13")draw13()
 if(a==="swap13")swap13(+id);
 if(a==="commit13")actionWork(()=>saveTeam13(k,n));
 if(a==="score13")score13(id)

 if(a==="expand13"){expanded13=!expanded13;render()}
}

function confirmButtons25(m){return canBook(m,1)?B("Zoek een baan","find11",m.id)+B("Afmelden","join",m.id,"outline"):B("Ik speel mee, afmelden","join",m.id,"joined21")}

function confirmPanel25Stap1(m){
 if(!personal()||!active()||!m.signups?.[uid])return "";
 if(m.booker)return vrijeBaan35(m)&&roster(m).confirmedWait.some(p=>p.key===uid)?B("Ik neem de vrije plek","replace25",m.id,"wide"):"";
 if(!candidate25(m,uid,1))return "";
 const full=roster(m).players.length>=seatCount24(m),t=spec25(m,1).time;
 return '<div class="start26"><span>Starttijd<b>'+E(t==="18:00–20:00"?"tussen 18:00 en 20:00":t)+'</b></span>'+B("Andere tijd","time25",m.id+"|1","quiet10")+'</div>'+(full&&!readyCourt25(m,1)?'<p class="wait27">Boeken kan zodra iedereen is verwerkt. Dat duurt '+(robotGoogle45()?"ongeveer een minuut":"meestal hooguit een half uur")+'.</p>':"")
}

function confirmPanel25(m){
 const html=confirmPanel25Stap1(m);if(!html||m.booker||roster(m).players.length<seatCount24(m))return html;
 const x=later27[m.id+"|1"];return html.replace(/<p class="wait27">.*?<\/p>/,"")+(x?.by===uid?'<div class="later27"><span><b>Jouw boeking wordt vastgelegd</b><small>'+E((x.f.club==="other18"?x.f.custom18:x.f.club)+" om "+x.f.time)+'. Dit gaat vanzelf zodra het kan, als je de app open hebt.</small></span><button data-drop27="'+E(m.id+"|1")+'">Annuleren</button></div>':B("Baan boeken","book",m.id+"|1","go27"))
}

function swipeDetail25(next){const h=document.querySelector(".nav26"),id=h?.dataset[next?"next25":"prev25"];if(!id)return;focusMatch=id;empty20="";render();window.scrollTo(0,0)}

async function confirm25(id,n){await mutate25(id,async(m,p,tx)=>{
 if((n===1?m.booker:m.second?.booker)||!m.signups?.[uid]||!candidate25(m,uid,n)||courtCandidates25(m,n).length<(n===2?4:m.capacity))throw Error("Je staat niet in de voorgestelde groep.");
 let existing=countsAs25(m,uid);const ledger=p.confirmationLedger25||{},live={};for(const [mid,x] of Object.entries(ledger)){if(mid===id)continue;let other=matches[mid];if(tx){const snap=await tx.get(matchRef(mid));other=snap.data()}if(other&&!other.cancelled&&(other.booker&&bookedFor({...other,id:mid},uid)||validConfirm25(other,uid,1)||validConfirm25(other,uid,2))){live[mid]=x;if(!existing.some(z=>z.id===mid))existing.push({id:mid,date:other.date})}}
 if(!fits25(m,uid,p.playPrefs25||pref25(uid),existing))throw Error("Deze avond past niet bij je speelvoorkeuren. Pas zo nodig je voorkeuren aan.");
 return {match:{confirmed25:{...(m.confirmed25||{}),[uid]:{...(m.confirmed25?.[uid]||{}),[n]:specKey25(m,n)}}},profile:{confirmationLedger25:{...live,[id]:{date:m.date}}}}
 });notice("Je deelname is definitief bevestigd.")}

/* op welke geboekte baan is een plek vrij */
function vrijeBaan35(m){return m?.booker&&(m.bookedRoster25||m.second?.booker)?bookingUnits(m).find(b=>b.booker&&b.players.length<4&&!locked25(b))?.n||0:0}

async function replace25(id,zeker=false){
 let gevraagd=zeker;
 await mutate25(id,async(m,p)=>{
  const n=vrijeBaan35(m),b=n&&bookingUnit(m,n);
  if(!b||!m.signups?.[uid]||!roster(m).confirmedWait.some(x=>x.key===uid)||!fits25(m,uid))throw Error("Deze reserveplek is niet meer beschikbaar.");
  if(!gevraagd&&!confirm("Meespelen om "+b.time+(m.second?.booker?" op baan "+n:"")+"?"))return {};gevraagd=true;
  const plekken=[...b.players.map(x=>({key:x.key,at:x.at})),{key:uid,at:stamp(m.signups[uid])}],eerste=!m.second?.booker||n===1;
  return {match:{confirmed25:{...(m.confirmed25||{}),[uid]:{...(m.confirmed25?.[uid]||{}),1:specKey25(m,1)}},...(eerste?{bookedRoster25:plekken}:{}),...(m.second?.booker?{second:{...m.second,[n===1?"firstSeeds":"secondSeeds"]:plekken}}:{})},profile:{confirmationLedger25:{...(p.confirmationLedger25||{}),[id]:{date:m.date}}}}
 });
 if(gevraagd&&online)gewijzigd45();
 if(gevraagd&&!zeker)notice("De vrije plek is voor jou.")
}

function showGuest25(id){modal(head("Gast toevoegen")+'<form id="guestForm25" data-id="'+E(id)+'"><label class="field">Naam gast<input name="name" maxlength="40" required></label><small>Je betaalt ook het aandeel van je gast.</small><button class="wide">Toevoegen</button></form>')}

async function guestChange25(id,name){await mutate25(id,async(m)=>{if(m.booker||!m.signups?.[uid])throw Error("Een gast kan alleen vóór de boeking aan je eigen beschikbaarheid worden toegevoegd.");const guests25={...(m.guests25||{})},confirmed25={...(m.confirmed25||{})};if(name){if(guests25[uid])throw Error("Je hebt al een gast.");if(!roster(m).players.some(p=>p.key===uid)||roster(m).players.length>=m.capacity)throw Error("Deze baan is al vol.");if(Object.values(people).some(p=>p.name?.toLowerCase()===name.toLowerCase()))throw Error("Gebruik voor een vast lid het bestaande profiel.");guests25[uid]={name,at:serverTime()}}else delete guests25[uid];delete confirmed25[uid];return {match:{guests25,confirmed25}}});notice(name?"Gast toegevoegd.":"Gast verwijderd.")}

async function submit25(form){const f=Object.fromEntries(new FormData(form));if(form.id==="prefsForm25"){const max=Number(f.max);if(!Number.isInteger(max)||max<1||max>7||!["","left","right"].includes(f.hand)||!["","left","right","both"].includes(f.side))throw Error("Ongeldige voorkeuren.");const playPrefs25={max,rest:f.rest==="on",hand:f.hand,side:f.side};if(!Object.hasOwn(roles27,f.style))throw Error("Kies een speelstijl.");if(online){const batch=db.batch(),ref=groupRef.collection("style20").doc(uid);batch.update(memberRef(),{playPrefs25});if(f.style==="Ik ontdek het nog"){if(changes34[uid]?.style)batch.delete(ref)}else batch.set(ref,{style:f.style});await batch.commit()}me().playPrefs25=playPrefs25;saveStyle27(f.style);changes34[uid]={style:f.style};notice("Speelstijl en voorkeuren opgeslagen.")}else if(form.id==="guestForm25"){const name=f.name.trim().replace(/\s+/g," ");if(!name||name.length>40)throw Error("Vul een naam in.");await guestChange25(form.dataset.id,name)}else{const [id,num]=form.dataset.id.split("|"),n=+num;if(!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(f.time))throw Error("Kies een geldige tijd.");await mutate25(id,async m=>{if(!candidate25(m,uid,n)||(n===1?m.booker:m.second?.booker))throw Error("Alleen een voorgestelde speler kan de tijd aanpassen.");return {match:{proposal25:{...(m.proposal25||{}),[n]:{time:f.time,duration:m.duration}},confirmed25:{}}}});notice("Nieuwe starttijd doorgegeven.")}if($("modal").open)$("modal").close()}

/* een andere starttijd kies je met één tik, zonder invulveld */
const tijd44=(m,n)=>/^\d\d:\d\d$/.test(spec25(m,n).time)?spec25(m,n).time:"19:00";
const tijden44=nu=>[...new Set([...Array.from({length:12},(_,i)=>String(16+(i>>1)).padStart(2,"0")+":"+(i%2?"30":"00")),nu])].sort();
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-t44]");if(!b)return;b.closest("form").elements.time.value=b.dataset.t44;for(const x of b.parentElement.children)x.setAttribute("aria-pressed",String(x===b))});

function action25(a,key){const [id,num]=String(key||"").split("|"),n=+num||1,m=matches[id];if(a==="replace25")return actionWork(()=>replace25(id));if(a==="confirm25")return actionWork(()=>confirm25(id,n));if(a==="decline25"&&m)return kiesWerk36(()=>setAvailable(m.date,"no",{absolute:true,matchId:id}));if(a==="guest25")return showGuest25(id);if(a==="removeGuest25")return actionWork(()=>guestChange25(id,""));if(a==="time25"&&m)return modal(head("Andere starttijd")+'<form id="timeForm25" data-id="'+E(key)+'"><input type="hidden" name="time" value="'+E(tijd44(m,n))+'"><div class="tijden44" role="group" aria-label="Begintijd">'+tijden44(tijd44(m,n)).map(t=>'<button type="button" data-t44="'+t+'" aria-pressed="'+(t===tijd44(m,n))+'">'+t+'</button>').join("")+'</div><p>Je maten zien de nieuwe tijd bij de speelavond.</p><button class="main28">Opslaan</button></form>');if(a==="guestInfo25")return notice("Gastspeler · kosten via uitnodiger.")}

/* loopt mee als iemand intussen is verwerkt */
function stand27(){
 const f=$("bookform");if(!f?.dataset?.id||!$("stand27"))return;const [id,part]=f.dataset.id.split("|"),n=+part,m0=matches[id];if(!m0)return;
 const m={...m0,id},b=n===2?m.second:m,had=!!b?.booker;
 $("stand27").innerHTML=had?'<b>Geboekt door '+E(b.booker===uid?"jou":unitName(b))+'</b>':'<b>Jullie zijn compleet</b><small>Boek bij de club en leg de baan hier vast.</small>'
}

async function card28(key){
 const [id]=key.split(/_(?=\d$)/),b=courtBy16(key),s=read16(b),m=one13(id),{rounds}=tally16(s),w=wins28(s),best=top28(w).map(x=>x.u);
 try{await Promise.all(['700 180px "Barlow Condensed"','600 40px "DM Sans"','700 40px "DM Sans"'].map(f=>document.fonts.load(f)))}catch{}
 const [racket,ball,...faces]=await Promise.all([pic28(IMG26.racket),pic28(IMG26.ball),...w.map(x=>pic28(photo131(x.u)))]);
 const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d"),ink="#3a2148",sans='"DM Sans",system-ui,sans-serif',tall='"Barlow Condensed","DM Sans",sans-serif';
 const round=(x,y,a,h,r,f)=>{g.beginPath();g.roundRect(x,y,a,h,r);g.fillStyle=f;g.fill()},text=(t,x,y,font,col=ink,al="left",max)=>{g.font=font;g.fillStyle=col;g.textAlign=al;g.textBaseline="alphabetic";if(max){let n=parseFloat(font.match(/(\d+)px/)[1]);while(g.measureText(t).width>max&&n>24){n-=2;g.font=font.replace(/\d+px/,n+"px")}}g.fillText(t,x,y)};
 const tints=["#e9dff3","#e9dcfb","#fbeec2","#dcefe0","#d9e8f0","#f9dbe0"];
 const face=(u,x,y,r,ring)=>{const i=w.findIndex(z=>z.u===u),im=faces[i];g.save();g.beginPath();g.arc(x,y,r+ring,0,7);g.fillStyle="#fff";g.fill();g.beginPath();g.arc(x,y,r,0,7);g.clip();if(im)g.drawImage(im,x-r,y-r,2*r,2*r);else{g.fillStyle=tints[tint28(u)];g.fill();text(nameOf(u).slice(0,2).toUpperCase(),x,y+r*.26,"700 "+Math.round(r*.7)+"px "+sans,ink,"center")}g.restore()};
 g.fillStyle="#e9dff3";g.fillRect(0,0,W,H);
 g.save();g.globalAlpha=.55;g.strokeStyle="#fff";g.lineWidth=7;g.beginPath();g.moveTo(560,0);g.lineTo(1080,470);g.moveTo(300,0);g.lineTo(1080,705);g.moveTo(1080,120);g.lineTo(700,470);g.stroke();g.restore();
 if(racket){g.save();g.translate(905,300);g.rotate(.32);g.shadowColor="#50235966";g.shadowBlur=50;g.shadowOffsetY=34;const h=640,a=racket.width/racket.height*h;g.drawImage(racket,-a/2,-h/2,a,h);g.restore()}
 if(ball)g.drawImage(ball,612,452,96,96*ball.height/ball.width);
 text(cap13(dt(m.date)),72,112,"600 36px "+sans,"#502359");
 text(best.length===1?"WINNAAR":"WINNAARS",66,282,"700 186px "+tall,ink,"left",560);
 const names=best.length>3?"Gelijkspel":names26(best.map(nameOf));text(names,72,352,"700 50px "+sans,ink,"left",520);
 const r=best.length>2?70:best.length===2?98:120;best.forEach((u,i)=>face(u,72+r+i*(r*1.86),505-(best.length===1?10:0),r,9));
 round(48,680,984,496,48,"#fff");
 w.forEach((x,i)=>{const y=746+i*110;if(i){g.fillStyle="#e7dde6";g.fillRect(92,y-56,896,2)}face(x.u,130,y,38,0);text(nameOf(x.u),194,y+14,"600 40px "+sans,ink,"left",430);
  for(let k=0;k<Math.min(rounds.length,6);k++){g.beginPath();g.arc(720+k*36-Math.max(0,Math.min(rounds.length,6)-3)*18,y,12,0,7);g.fillStyle=k<x.won?"#c3e64a":"#e7dde6";g.fill()}
  text(String(x.won),978,y+24,"700 72px "+tall,ink,"right")});
 text((rounds.length===1?"1 ronde gespeeld":rounds.length+" rondes gespeeld")+", "+b.club,72,1258,"500 32px "+sans,"#502359","left",640);
 text("PadelMaten",1002,1258,"700 40px "+sans,ink,"right");g.beginPath();g.arc(1018,1250,8,0,7);g.fillStyle="#c3e64a";g.fill();
 return {c,line:best.length>3?"Gelijkspel vanavond":names26(best.map(nameOf))+(best.length>1?" winnen":" wint")+" de padelavond"}
}
