"use strict";
/* Een baan vastleggen */

function extract33(s){
 const urls=String(s).trim().replace(/(^|\s)(?=tikkie\.me\/)/gi,"$1https://").match(/https?:\/\/[^\s<>"']+/gi)||[];
 /* in een bericht van de bank kan ook een gewone link staan; er mag maar één betaalverzoek in zitten */
 const goed=[...new Set(urls.map(u=>u.replace(/[.,!;)]*$/,"")).filter(validPay))];
 return goed.length===1?goed[0]:""
}

function split33(price,seats){
 const total=Math.round(Number(price)*100),part=cents16({price:Number(price),seats});
 return {total,part,own:total-(seats-1)*part}
}

/* zo stond de boeking toen je het formulier opende: alleen wat jij wijzigt wordt opgeslagen */
const basis35={},VELD35=["time","club","price","tikkie","note","deadline","link"];
function velden35(b){return Object.fromEntries(VELD35.map(k=>[k,b?.[k]??(k==="price"?0:"")]))}

/* bij een botsing met een ander één keer opnieuw, met de nieuwste gegevens */
async function saveBookStap1(key,f){
 const [id48,n48]=key.split("|"),was=codes48[id13(id48,Number(n48)||1)]||"";
 try{const uit=await saveBook35(key,f);if(uit!=="niet")await bewaarCode48(key,f,was);return uit}
 catch(e){if(!["permission-denied","aborted","failed-precondition"].includes(e?.code))throw e;await pause27(400);
  try{const uit=await saveBook35(key,{...f,ok27:1,weg35:1});await bewaarCode48(key,f,was);return uit}
  catch(x){const m=matches[key.split("|")[0]];if(x?.code==="permission-denied"&&f.booker&&m&&+f.dur23&&+f.dur23!==m.duration)throw Error("Een andere speelduur opslaan kan pas als de beheerder de nieuwe databaseregels heeft geplaatst. Kies zolang "+m.duration+" minuten.");throw x}}
}

async function saveBook35(key,f){if(f.club==="other18")f.club=f.custom18||"";let [id,part]=key.split("|"),n=Number(part)||1,original=matches[id];{const b=original&&(n===2?original.second:original);if(f.booker&&!basis35[key]&&b?.booker&&b.booker!==uid)throw Error(unitName(b)+" heeft deze baan net al geboekt.")}if(!original||!canBook(original,n))throw Error("Geen boekingsrechten.");if(lock12({...original,id},n)&&lock12({...original,id},n).actor!==uid&&!(n===2?original.second:original)?.booker)throw Error("Een andere speler regelt deze baan al.");if(!f.booker&&!f.weg35&&!confirm("Boeking uit PadelMaten verwijderen? De echte baan wordt NIET geannuleerd."))return "niet";f.price=Math.round((Number(f.price))*100)/100;const eerst=n===2?original.second:original,oud35=eerst?.booker?basis35[key]||velden35(eerst):null,ingevuld=f.booker?validateBooking(f):{};let fields=ingevuld;const takeover=f.booker==="takeover";if(takeover&&(!admin()||(n===2?original.second?.booker:original.booker)!==removedBooker101||!confirm("Neem alleen de afrekening over als dit met de betrokken spelers is afgesproken. Doorgaan?")))return;
 const updates=m=>{const before=n===2?m.second:m;const unit=bookingUnit({...m,id},n);
 /* al opgeslagen, maar het antwoord kwam niet aan */
 if(f.booker&&!eerst?.booker&&before?.booker===uid&&VELD35.every(k=>(before[k]??"")===ingevuld[k]))return null;
 /* de speelduur geldt voor de hele avond, dus alleen te wijzigen zolang er één baan is */
 const duur49=n===1&&!m.second?.booker&&DUUR49.includes(+f.dur23)&&+f.dur23!==m.duration&&!(before?.booker&&hasPayment25(unit))?+f.dur23:0;
 /* niets gewijzigd aan de boeking zelf, bijvoorbeeld alleen de code */
 if(f.booker&&oud35&&before?.booker===uid&&!duur49&&VELD35.every(k=>(ingevuld[k]??"")===(oud35[k]??"")))return null;
 fields=f.booker&&before?.booker&&oud35?{...velden35(before),...Object.fromEntries(VELD35.filter(k=>ingevuld[k]!==oud35[k]).map(k=>[k,ingevuld[k]]))}:ingevuld;if(before?.booker&&locked25(unit))throw Error("Deze afrekening is afgesloten.");if(before?.booker&&before.booker!==uid)throw Error(eerst?.booker?"Alleen de boeker kan wijzigen.":unitName(before)+" heeft deze baan net al geboekt.");if(!before?.booker&&f.booker){if(!canBook(m,n))throw Error("Nog niet iedereen is verwerkt. Probeer het "+straks45()+" opnieuw.");if(!timeApproved25(m,n,fields.time,spec25(m,n).duration))throw Error("Deze starttijd is nog niet doorgegeven. Tik bij de speelavond eerst op Andere tijd.");}if(!f.booker&&before?.booker&&hasPayment25(unit))throw Error("Verwijderen kan niet na bevestigde betalingen.");if(Object.values(offsets16).some(o=>o.match===id&&o.n===n)&&(!f.booker||before.price!==fields.price))throw Error("Deze boeking heeft een verrekening.");if(before?.booker&&hasPayment25(unit)&&Object.keys(fields).some(k=>(before[k]??"")!==fields[k]))throw Error("De afrekening is gestart; boekingsgegevens blijven bewaard.");if(f.booker&&(before?.tikkie||"")!==((n===2?original.second:original)?.tikkie||""))throw Error("Het betaalverzoek is inmiddels gewijzigd. Open de boeking opnieuw.");
 if(fields.tikkie&&fields.tikkie!==before?.tikkie&&allBookingUnits().some(y=>y.tikkie===fields.tikkie&&(y.id!==id||y.n!==n)))throw Error("Dit betaalverzoek hoort al bij een andere baan. Maak een nieuw verzoek.");
 if(fields.tikkie&&before?.tikkie===fields.tikkie&&fields.price!==before.price)throw Error("De prijs is gewijzigd. Vervang of verwijder het oude betaalverzoek.");if(!canBook(m,n))throw Error("Geen boekingsrechten.");if((before?.booker||"")!==((n===2?original.second:original)?.booker||""))throw Error("Deze boeking is intussen gewijzigd. Open de speelavond opnieuw.");if(n===2){if(!f.booker)return {second:null,capacity:4};if(!m.booker||(!isSecond(m)&&!secondReady(m)))throw Error("Boek eerst baan 1 en wacht op vier reserves.");return {second:{...fields,booker:takeover?uid:m.second?.booker||uid,bookerLabel:takeover?"":m.second?.bookerLabel||"",paid:m.second?.paid||[],legacyPaid:m.second?.legacyPaid||[],firstSeeds:m.second?.firstSeeds||roster(m).firstPlayers.map(p=>({key:p.key,at:p.at})),secondSeeds:m.second?.secondSeeds||courtCandidates25(m,2).map(p=>({key:p.key,at:p.at}))},capacity:8}}if(!f.booker){if(isSecond(m))throw Error("Verwijder eerst de tweede boeking als die ook is geannuleerd.");return {tikkie:"",booker:"",bookerLabel:"",time:"",price:0,deadline:"",link:"",note:"",paid:[],legacyPaid:[]}}return {...fields,...(!m.booker?{bookedRoster25:roster(m).firstPlayers.map(p=>({key:p.key,at:p.at}))}:{}),...(duur49?{duration:duur49}:{}),booker:takeover?uid:m.booker||uid,bookerLabel:takeover?"":m.bookerLabel||""}};
 if(fields.tikkie&&fields.tikkie!==(n===2?original.second:original)?.tikkie){
 const seats=n===2||isSecond(original)?4:original.capacity;
 if(!f.ok27&&!confirm("Klopt het bedrag van "+money(split33(fields.price,seats).part/100)+" per speler en is de ontvanger juist? PadelMaten kan dit niet uitlezen."))throw Error("Controleer de link en het bedrag.");
 }
 if(online){let ref=matchRef(id);await db.runTransaction(async tx=>{let snap=await tx.get(ref);if(!snap.exists)throw Error("Speelavond niet gevonden.");const claim=groupRef.collection("arranging").doc(id+"_"+n),l=(await tx.get(claim)).data();if(l&&stamp(l.at)>Date.now()-900000&&l.actor!==uid&&!(n===2?snap.data().second:snap.data())?.booker)throw Error("Een andere speler regelt deze baan.");const wijziging=updates(snap.data());if(wijziging)tx.update(ref,wijziging);if(l&&(l.actor===uid||admin()))tx.delete(claim)})}else {Object.assign(original,updates(original));delete claims12[id+"_"+n]}await recordActivity(f.booker?"book":"unbook",original.date,id);delete basis35[key];if(!f.stil49||eerst?.booker||!f.booker)notice(f.booker?"Boeking opgeslagen.":"De boeking is verwijderd.");
}

async function saveBook(key,f){
 f={...f,deadline:termijn48(f)};delete f.annuleerdag;delete f.annuleertijd;
 const [id,part]=key.split("|"),n=+part||1,m0=matches[id],m=m0&&{...m0,id};
 if(m&&f.booker&&!(n===2?m.second?.booker:m.booker)&&!canBook(m,n)&&candidate25(m,uid,n)&&wait27(m,n).length){
  const v={...f};if(v.club==="other18")v.club=v.custom18||"";const x=validateBooking({...v,price:Math.round(Number(v.price)*100)/100});
  if(!timeApproved25(m,n,x.time,m.duration))throw Error("Kies een tijd tussen 18:00 en 20:00, of stel eerst een andere tijd voor.");
  if(x.tikkie&&!confirm("Klopt het bedrag van het betaalverzoek en is de ontvanger juist? PadelMaten kan dit niet uitlezen."))throw Error("Controleer de link en het bedrag.");
  later27[key]={by:uid,f:{...f,ok27:1,stil49:""}};keepLater27();wis49();notice("Boeking bewaard. Je ziet het hier zodra hij voor iedereen vaststaat.");return "later"
 }
 return saveBookStap1(key,f)}

function lock12(m,n){
 const x=claims12[key12(m,n)];
 return x&&stamp(x.at)>Date.now()-900000?x:null
}

function lockUI12(m){
 let n=!m.booker?1:secondReady(m)?2:0;if(!n)return "";
 const l=lock12(m,n),key=m.id+"|"+n;
 if(l)return '<div class="tip12">'+(l.actor===uid?"Jij boekt":E(nameOf(l.actor))+" boekt")+(n===2?" baan 2":"")+' tot '+new Date(stamp(l.at)+900000).toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit"})+'. '+(l.actor===uid||admin()?B("Vrijgeven","free12",key,"outline"):"")+(l.actor===uid?B("Overdragen","pass34",key,"outline"):"")+'</div>';
 return ""
}

async function claim12(key,release){
 const [id,t]=key.split("|"),n=+t,k=id+"_"+n;
 function update(m,l){
 if(!m||m.cancelled)throw Error("Speelavond vervallen.");
 if(release){if(l&&l.actor!==uid&&!admin())throw Error("Alleen de aanvrager kan vrijgeven.");return null}
 if(!m.signups?.[uid]||(n===1?!firstReady(m):!secondReady(m)||!m.booker))throw Error("Deze baan is niet meer beschikbaar om te regelen.");
 if(l&&stamp(l.at)>Date.now()-900000&&l.actor!==uid)throw Error("Iemand anders regelt deze baan al.");
 return {actor:uid,match:id,n,at:serverTime()}
 }
 if(online){const ref=groupRef.collection("arranging").doc(k);await db.runTransaction(async tx=>{let m=await tx.get(matchRef(id)),l=await tx.get(ref),x=update(m.data(),l.data());if(x)tx.set(ref,x);else tx.delete(ref)})}
 else claims12[k]=update(matches[id],claims12[k]);
 notice(release?"Je maten kunnen nu ook boeken.":"Je maten zien dat jij boekt.")
}

function pending12(b,u){
 const p=pays12[key12(b,b.n,u)];return p&&p.booker===b.booker&&p.price===b.price&&p.date===b.date
}

function complete31(cap){
 if(!motion14()||!document.body)return
 const el=document.createElement('div')
 if(document.querySelector(".complete31"))return;el.className='complete31';serve21();el.setAttribute('role','status')
 el.innerHTML='<span aria-hidden="true"><i></i><i></i><i></i><i></i></span>'+(cap===8?'Twee banen compleet':'Vier van vier!')
 document.body.appendChild(el);setTimeout(()=>el.remove(),2200)
}

function sendLater27(){
 if(sending27||!loaded||booting30||!personal()||!active()||!mirrorReady.matches)return;
 for(const [key,x] of Object.entries(later27)){
  const [id,part]=key.split("|"),n=+part,m0=matches[id],m=m0&&{...m0,id};
  if(x.by!==uid)continue;
  const al=n===2?m?.second:m;
  if(!m||m.cancelled||matchFinished(m)||al?.booker||!m.signups?.[uid]){
   if($("modal").open)return;
   delete later27[key];keepLater27();
   if(al?.booker===uid)continue;
   const plek=(x.f?.club==="other18"?x.f.custom18:x.f?.club)||"de club";
   modal(head("Jouw boeking is niet vastgelegd")+'<div class="weg35"><p>'+E(!m||m.cancelled?"De speelavond is verwijderd.":al?.booker?unitName(al)+" heeft al een baan geboekt voor "+dt(m.date)+": "+al.time+", "+al.club+".":!m.signups?.[uid]?"Je staat niet meer ingeschreven voor "+dt(m.date)+".":"De avond van "+dt(m.date)+" is al voorbij.")+'</p><p><b>Heb je zelf ook een baan gehuurd bij '+E(plek)+(x.f?.time?" om "+E(x.f.time):"")+'? Annuleer die dan bij de club.</b></p>'+B("Begrepen","close","","wide")+"</div>");return
  }
  if(!canBook(m,n))continue;
  sending27=true;delete later27[key];keepLater27();
  saveBook(key,x.f).then(()=>render(),e=>notice("Je boeking kon niet worden vastgelegd. Vul hem opnieuw in bij Baan boeken.")).finally(()=>{sending27=false});return
 }
}
