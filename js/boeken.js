"use strict";
/* Een baan vastleggen */

function book(key){
 if(!requireName())return;
 const [id,part]=key.split("|"),n=Number(part)||1,m0=matches[id];if(!m0)return;
 const m={...m0,id},cur=n===2?m.second:m,had=!!cur?.booker,b=cur||{};
 if(had&&!canBook(m,n))return notice("Alleen "+unitName(b)+" kan deze boeking wijzigen.");
 if(!had){
  if(n===2&&!isSecond(m)&&(!m.booker||!secondReady(m)))return notice("Boek eerst baan 1. Voor een tweede baan zijn vier reserves nodig.");
  if(courtCandidates25(m,n).length<(n===2?4:m.capacity||4))return notice("Boeken kan zodra jullie met z'n vieren zijn.");
  if(!candidate25(m,uid,n))return notice("Een van de vier spelers vult de boeking in.");
  const l=lock12(m,n);if(l&&l.actor!==uid)return notice(nameOf(l.actor)+" regelt deze baan al.");
 }
 const d=had?{}:draft27.get(key)||{},spec=spec25(m,n),fixed=!had&&spec.time!==WIN27,time=had?b.time:fixed?spec.time:d.time||(m.time>="18:00"&&m.time<="20:00"?m.time:"19:00"),club=d.club??(b.club||m.club||""),ps=had?bookingUnit(m,n).players:courtCandidates25(m,n);
 const v=(k,x)=>E(d[k]??x??""),more=[b.note,b.deadline,b.link].some(Boolean),eind=String(d.deadline??b.deadline??""),code=d.code??(had?codes48[id13(id,n)]:"")??"";
 basis35[key]=had?velden35(b):null;
 modal('<div class="bk27"><div class="top27"><div><h2>'+(had?"Boeking":"Baan boeken")+(n===2||isSecond(m)?" · baan "+n:"")+'</h2><p>'+E(cap13(dt(m.date)))+'</p></div>'+B("×","close","","light")+'</div><form id="bookform" data-id="'+E(id+"|"+n)+'"><input type="hidden" name="booker" value="'+E(b.booker||uid)+'"><input type="hidden" name="dur23" value="'+E(m.duration)+'">'+
 '<section class="ppl27" id="ppl27"><div>'+ps.map(p=>avatarMarkup(people[p.key]||{},p.name)).join("")+'</div><span id="stand27" role="status"></span></section>'+
 '<section><h3>Club</h3>'+clubPick27(club)+'</section>'+
 '<section><h3>Starttijd <small>'+E(m.duration)+' minuten</small></h3>'+(fixed?'<p>Jullie hebben <b>'+E(time)+'</b> afgesproken.</p><input type="hidden" name="time" value="'+E(time)+'">':'<div class="times27">'+["18:00","18:30","19:00","19:30","20:00"].map(t=>'<button type="button" data-t27="'+t+'">'+t+'</button>').join("")+'</div><label class="own27"><span>Of een andere tijd</span><input type="time" name="time" value="'+E(time)+'" '+(had?"":'min="18:00" max="20:00" ')+'required></label>')+(had?"":'<button type="button" class="link27" data-action="time25" data-id="'+E(id+"|"+n)+'">'+(fixed?"Andere tijd voorstellen":"Vroeger of later spelen? Stel een tijd voor")+'</button>')+'</section>'+
 '<section><h3>Kosten <small>mag ook later</small></h3><span class="eur27"><input name="price" type="number" inputmode="decimal" enterkeyhint="next" aria-label="Baanhuur in euro" placeholder="Baanhuur" min="0" max="10000" step=".01" value="'+v("price",Number(b.price)||"")+'"></span><span id="helper33" class="guide33"></span><label class="f27">Betaalverzoek<input type="text" autocomplete="off" inputmode="url" autocapitalize="off" spellcheck="false" enterkeyhint="next" name="tikkie" placeholder="Plak je Tikkie of link van je bank" maxlength="2000" value="'+v("tikkie",b.tikkie)+'"></label><small id="check33" role="status"></small></section>'+
 '<section><h3>Code van de padelbaan <small>mag ook later</small></h3><input name="code" aria-label="Code van de padelbaan" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" placeholder="Bijvoorbeeld 4821#" value="'+E(code)+'"><small>Alleen de spelers van deze avond en de beheerder zien de code.</small></section>'+
 '<details '+(more?"open":"")+'><summary>Baannummer en annuleren</summary><label class="f27">Baannummer of opmerking<input enterkeyhint="next" name="note" maxlength="300" placeholder="Bijvoorbeeld baan 3" value="'+v("note",b.note)+'"></label><div class="f27 tot48"><span id="tot48">Gratis annuleren tot</span><div role="group" aria-labelledby="tot48"><input name="annuleerdag" type="date" aria-label="Dag" max="'+E(m.date)+'" value="'+E(eind.slice(0,10))+'"><input name="annuleertijd" type="time" aria-label="Tijd" value="'+E(eind.slice(11,16))+'"></div></div><label class="f27">Link van je reservering<input enterkeyhint="done" name="link" type="url" inputmode="url" maxlength="1000" placeholder="https://" value="'+v("link",b.link)+'"></label></details>'+
 (had?'<button type="button" class="del27" id="del27">Boeking verwijderen</button>':"")+
 '<div class="foot27"><p id="sum27"></p><button class="dialogfoot">'+(had?"Opslaan":"Baan vastleggen")+'</button></div></form></div>');
 assist33($("bookform"));$("modal").scrollTop=0
}

function extract33(s){
 const urls=String(s).trim().match(/https?:\/\/[^\s<>"']+/gi)||[];
 /* in een bericht van de bank kan ook een gewone link staan; er mag maar één betaalverzoek in zitten */
 const goed=[...new Set(urls.map(u=>u.replace(/[.,!;)]*$/,"")).filter(validPay))];
 return goed.length===1?goed[0]:""
}

function split33(price,seats){
 const total=Math.round(Number(price)*100),part=cents16({price:Number(price),seats});
 return {total,part,own:total-(seats-1)*part}
}

function assist33(f){
 const [id,part]=f.dataset.id.split("|"),n=+part,m=matches[id];if(!m)return;const el=f.elements,b=n===2?m.second:m,had=!!b?.booker,seats=n===2||isSecond(m)?4:m.capacity,{part:pp}=split33(el.price.value,seats),link=el.tikkie.value.trim(),club=el.club.value==="other18"?el.custom18.value.trim():el.club.value;
 $("helper33").innerHTML=pp>0?'<span class="pp27"><b>'+money(pp/100)+'</b><small>per speler</small></span><div class="buttons33">'+B("Kopieer bedrag","copy33","amount","outline")+B("Kopieer omschrijving","copy33","desc","outline")+'</div>':"";
 $("check33").textContent=link?validPay(link)?bank45(link)+" herkend. Controleer zelf bedrag en ontvanger.":"Deze link herken ik niet. Plak het hele bericht van je bank.":"";
 for(const t of f.querySelectorAll("[data-t27]"))t.setAttribute("aria-pressed",String(t.dataset.t27===el.time.value));
 const info=$("club27");if(info&&info.dataset.for!==el.club.value){info.dataset.for=el.club.value;info.innerHTML=clubRow27(el.club.value,m.date)}
 $("sum27").innerHTML='<b>'+E(club||"Kies een club")+'</b>'+E(dt(m.date,{weekday:"short",day:"numeric",month:"short"})+" om "+el.time.value);
 if(!had)draft27.set(f.dataset.id,{club,time:el.time.value,price:el.price.value,tikkie:el.tikkie.value,note:el.note.value,code:el.code.value,deadline:el.annuleerdag.value?el.annuleerdag.value+"T"+el.annuleertijd.value:"",link:el.link.value});
 stand27()
}

/* zo stond de boeking toen je het formulier opende: alleen wat jij wijzigt wordt opgeslagen */
const basis35={},VELD35=["time","club","price","tikkie","note","deadline","link"];
function velden35(b){return Object.fromEntries(VELD35.map(k=>[k,b?.[k]??(k==="price"?0:"")]))}

/* bij een botsing met een ander één keer opnieuw, met de nieuwste gegevens */
async function saveBookStap1(key,f){
 try{const uit=await saveBook35(key,f);if(uit!=="niet")await bewaarCode48(key,f);return uit}
 catch(e){if(!["permission-denied","aborted","failed-precondition"].includes(e?.code))throw e;await pause27(400);const uit=await saveBook35(key,{...f,ok27:1,weg35:1});await bewaarCode48(key,f);return uit}
}

async function saveBook35(key,f){if(f.club==="other18")f.club=f.custom18||"";let [id,part]=key.split("|"),n=Number(part)||1,original=matches[id];if(!original||!canBook(original,n))throw Error("Geen boekingsrechten.");if(lock12({...original,id},n)&&lock12({...original,id},n).actor!==uid&&!(n===2?original.second:original)?.booker)throw Error("Een andere speler regelt deze baan al.");if(!f.booker&&!f.weg35&&!confirm("Boeking uit PadelMaten verwijderen? De echte baan wordt NIET geannuleerd."))return "niet";f.price=Math.round((Number(f.price))*100)/100;const eerst=n===2?original.second:original,oud35=eerst?.booker?basis35[key]||velden35(eerst):null,ingevuld=f.booker?validateBooking(f):{};let fields=ingevuld;const takeover=f.booker==="takeover";if(takeover&&(!admin()||(n===2?original.second?.booker:original.booker)!==removedBooker101||!confirm("Neem alleen de afrekening over als dit met de betrokken spelers is afgesproken. Doorgaan?")))return;
 const updates=m=>{const before=n===2?m.second:m;const unit=bookingUnit({...m,id},n);
 /* al opgeslagen, maar het antwoord kwam niet aan */
 if(f.booker&&!eerst?.booker&&before?.booker===uid&&VELD35.every(k=>(before[k]??"")===ingevuld[k]))return null;
 /* niets gewijzigd aan de boeking zelf, bijvoorbeeld alleen de code */
 if(f.booker&&oud35&&before?.booker===uid&&VELD35.every(k=>(ingevuld[k]??"")===(oud35[k]??"")))return null;
 fields=f.booker&&before?.booker&&oud35?{...velden35(before),...Object.fromEntries(VELD35.filter(k=>ingevuld[k]!==oud35[k]).map(k=>[k,ingevuld[k]]))}:ingevuld;if(before?.booker&&locked25(unit))throw Error("Deze afrekening is afgesloten.");if(before?.booker&&before.booker!==uid)throw Error(eerst?.booker?"Alleen de boeker kan wijzigen.":unitName(before)+" heeft deze baan net al geboekt.");if(!before?.booker&&f.booker){if(!canBook(m,n))throw Error("Nog niet iedereen is verwerkt. Probeer het "+straks45()+" opnieuw.");if(!timeApproved25(m,n,fields.time,+f.dur23||m.duration))throw Error("Deze starttijd is nog niet doorgegeven. Tik bij de speelavond eerst op Andere tijd.");}if(!f.booker&&before?.booker&&hasPayment25(unit))throw Error("Verwijderen kan niet na bevestigde betalingen.");if(Object.values(offsets16).some(o=>o.match===id&&o.n===n)&&(!f.booker||before.price!==fields.price))throw Error("Deze boeking heeft een verrekening.");if(before?.booker&&hasPayment25(unit)&&Object.keys(fields).some(k=>(before[k]??"")!==fields[k]))throw Error("De afrekening is gestart; boekingsgegevens blijven bewaard.");if(f.booker&&(before?.tikkie||"")!==((n===2?original.second:original)?.tikkie||""))throw Error("Het betaalverzoek is inmiddels gewijzigd. Open de boeking opnieuw.");
 if(fields.tikkie&&fields.tikkie!==before?.tikkie&&allBookingUnits().some(y=>y.tikkie===fields.tikkie&&(y.id!==id||y.n!==n)))throw Error("Dit betaalverzoek hoort al bij een andere baan. Maak een nieuw verzoek.");
 if(fields.tikkie&&before?.tikkie===fields.tikkie&&fields.price!==before.price)throw Error("De prijs is gewijzigd. Vervang of verwijder het oude betaalverzoek.");if(!canBook(m,n))throw Error("Geen boekingsrechten.");if((before?.booker||"")!==((n===2?original.second:original)?.booker||""))throw Error("Deze boeking is intussen gewijzigd. Open de speelavond opnieuw.");if(n===2){if(!f.booker)return {second:null,capacity:4};if(!m.booker||(!isSecond(m)&&!secondReady(m)))throw Error("Boek eerst baan 1 en wacht op vier reserves.");return {second:{...fields,booker:takeover?uid:m.second?.booker||uid,bookerLabel:takeover?"":m.second?.bookerLabel||"",paid:m.second?.paid||[],legacyPaid:m.second?.legacyPaid||[],firstSeeds:m.second?.firstSeeds||roster(m).firstPlayers.map(p=>({key:p.key,at:p.at})),secondSeeds:m.second?.secondSeeds||courtCandidates25(m,2).map(p=>({key:p.key,at:p.at}))},capacity:8}}if(!f.booker){if(isSecond(m))throw Error("Verwijder eerst de tweede boeking als die ook is geannuleerd.");return {tikkie:"",booker:"",bookerLabel:"",time:"",price:0,deadline:"",link:"",note:"",paid:[],legacyPaid:[]}}return {...fields,...(!m.booker?{bookedRoster25:roster(m).firstPlayers.map(p=>({key:p.key,at:p.at}))}:{}),...(!m.booker&&[30,60,90,120].includes(+f.dur23)?{duration:+f.dur23}:{}),booker:takeover?uid:m.booker||uid,bookerLabel:takeover?"":m.bookerLabel||""}};
 if(fields.tikkie&&fields.tikkie!==(n===2?original.second:original)?.tikkie){
 const seats=n===2||isSecond(original)?4:original.capacity;
 if(!f.ok27&&!confirm("Klopt het bedrag van "+money(split33(fields.price,seats).part/100)+" per speler en is de ontvanger juist? PadelMaten kan dit niet uitlezen."))throw Error("Controleer de link en het bedrag.");
 }
 if(online){let ref=matchRef(id);await db.runTransaction(async tx=>{let snap=await tx.get(ref);if(!snap.exists)throw Error("Speelavond niet gevonden.");const claim=groupRef.collection("arranging").doc(id+"_"+n),l=(await tx.get(claim)).data();if(l&&stamp(l.at)>Date.now()-900000&&l.actor!==uid&&!(n===2?snap.data().second:snap.data())?.booker)throw Error("Een andere speler regelt deze baan.");const wijziging=updates(snap.data());if(wijziging)tx.update(ref,wijziging);if(l&&(l.actor===uid||admin()))tx.delete(claim)})}else {Object.assign(original,updates(original));delete claims12[id+"_"+n]}await recordActivity(f.booker?"book":"unbook",original.date,id);delete basis35[key];notice("Boeking opgeslagen.");
}

async function saveBook(key,f){
 f={...f,deadline:termijn48(f)};delete f.annuleerdag;delete f.annuleertijd;
 const [id,part]=key.split("|"),n=+part||1,m0=matches[id],m=m0&&{...m0,id};
 if(m&&f.booker&&!(n===2?m.second?.booker:m.booker)&&!canBook(m,n)&&candidate25(m,uid,n)&&wait27(m,n).length){
  const v={...f};if(v.club==="other18")v.club=v.custom18||"";const x=validateBooking({...v,price:Math.round(Number(v.price)*100)/100});
  if(!timeApproved25(m,n,x.time,m.duration))throw Error("Kies een tijd tussen 18:00 en 20:00, of stel eerst een andere tijd voor.");
  if(x.tikkie&&!confirm("Klopt het bedrag van het betaalverzoek en is de ontvanger juist? PadelMaten kan dit niet uitlezen."))throw Error("Controleer de link en het bedrag.");
  later27[key]={by:uid,f:{...f,ok27:1}};keepLater27();notice("Boeking bewaard. Je ziet het hier zodra hij voor iedereen vaststaat.");return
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
 return m.signups?.[uid]&&actionNeeded(m)?B("Ik ga nu boeken","claim12",key,"wide outline book11")+'<p class="tip48">Dan zien je maten een kwartier lang dat jij bezig bent.</p>':""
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

function clubRow27Stap1(name,date){
 const i=clubAt27(name);if(i<0)return "";
 const c=CLUBS26[i],keep=day11;day11=date;let url="";try{url=c[5]()}finally{day11=keep}
 return '<div class="club27">'+mini26(c[2])+'<span><b>'+E(c[1]+", "+["binnen","buiten","binnen en buiten"][c[2]])+'</b><small>'+E(c[3])+'</small></span></div><a class="site27" href="'+E(url)+'" target="_blank" rel="noopener noreferrer">Boek bij '+E(c[4]&&c[4]!=="PadelOS"?c[4]:"de club")+' ↗</a>'
}

function clubRow27(name,date){const i=clubAt27(name);return clubRow27Stap1(name,date).replace(/<svg class="mini26"[\s\S]*?<\/svg>/,()=>badge28(i))}

function clubPick27(cur){
 const names=CLUBS26.map(c=>c[0]),fav=names.filter(n=>(me()?.favoriteClubs||[]).includes(n)),from=PLACES26.get(plain26(near26.town)),km=n=>far26(from,PLACES26.get(plain26(CLUBS26[clubAt27(n)][1])));
 const rest=names.filter(n=>!fav.includes(n)).sort((a,b)=>from?km(a)-km(b):a.localeCompare(b)),other=!!cur&&!names.includes(cur)&&cur!=="Locatie flexibel",o=a=>a.map(n=>'<option '+(n===cur?"selected":"")+'>'+E(n)+'</option>').join(""),known=sources11.some(c=>c.name===cur);
 return '<select id="clubs18" name="club" aria-label="Club" required><option value="">Kies een club</option>'+(fav.length?'<optgroup label="Favorieten">'+o(fav)+'</optgroup>':"")+'<optgroup label="'+(from?"Dichtbij eerst":"Alle clubs")+'">'+o(rest)+'</optgroup><option value="other18" '+(other?"selected":"")+'>Andere club</option></select><input name="custom18" aria-label="Naam andere club" placeholder="Naam van de club" maxlength="150" value="'+E(other?cur:"")+'" '+(other?"":"hidden disabled")+'><div id="club27"></div><button type="button" id="star18" '+(known?"":"hidden")+'>'+(fav.includes(cur)?"★ Verwijder uit favorieten":"☆ Maak favoriet")+'</button><small id="favmsg18" role="status"></small>'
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
