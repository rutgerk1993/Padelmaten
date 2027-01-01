"use strict";
/* Profiel, foto, voorkeuren, statistieken en spelerskaart */

function legacyDashboard(){const hist=historyMatches(),p=playerPaymentData(),up=allUpcoming().filter(m=>bookedFor(m,uid));return `<section class="panel"><div class="profilehero">${avatarMarkup(me()||{})}<div><h2>${E(me()?.name||"Jouw profiel")}</h2><p class="muted">${admin()?"Beheerder":"Speler"}</p></div></div><div class="profilemetrics"><div class="metric8"><b>${hist.length}</b><small>Gespeeld*</small></div><div class="metric8"><b>${up.length}</b><small>Gepland</small></div><div class="metric8"><b>${money(p.totalOwe)}</b><small>Te betalen</small></div></div><small>* Afgeleid van afgelopen geboekte speelavonden, geen aanwezigheidsbevestiging.</small></section><section class="panel"><h3>Gespeelde wedstrijden</h3>${hist.length?hist.map(m=>`<div class="historyrow"><strong>${E(dt(m.date))} · ${E(m.time)}</strong><small>${E(bookingUnits(m).find(b=>b.players.some(p=>p.key===uid))?.club||m.club)} · ${m.duration} min</small><small>${E(roster(m).players.map(p=>p.name).join(", "))}</small></div>`).join(""):"<p class='muted'>Nog geen afgelopen geboekte speelavonden op jouw naam.</p>"}</section>`}

function legacySettings(){const methods=authUser?.providerData?.map(p=>p.providerId)||[],hasGoogle=methods.includes("google.com"),hasPin=methods.includes("password");return `${legacyDashboard()}<section class="panel"><h3>Profiel & inloggen</h3>${B("Profielfoto wijzigen","photo13","","outline wide")}<div class="avataroptions">${avatarTypes.map(a=>`<button class="${(me()?.avatar||"initials")===a&&!me()?.photo?"selectedavatar":""}" data-action="avatar" data-id="${a}" aria-label="Kies avatar ${a}">${avatarMarkup({name:me()?.name,avatar:a})}</button>`).join("")}${hasGoogle&&googleAvatar()?B("Google-foto","avatar","google","outline"):""}</div><div class="actions">${B("Naam wijzigen","rename","","outline")}${online?B("Uitloggen","logout","","outline"):""}</div>${online?`<p><strong>${hasGoogle?"✓ Google gekoppeld":"Google niet gekoppeld"}</strong></p>${hasGoogle?"":B("Google koppelen","google","link","outline")}<p><strong>${E(status30())}</strong></p>${B("E-mail en pincode","profile","security29","outline wide")}<p class="muted">Gebruik op elk apparaat hetzelfde profiel.</p>`:""}<details><summary>Profiel-ID voor beheerherstel</summary><div class="kbd">${E(uid)}</div>${B("Kopieer ID","uid","","outline")}</details></section>${legacyNotificationPanel()}<section class="panel"><h3>Groep delen</h3><p>Deel alleen de volledige groepslink met vertrouwde vrienden.</p>${B("Kopieer groepslink","group","","wide")}</section>${admin()?`<section class="panel"><h3>Beheer · groepsinstellingen</h3><p>Alleen jouw beheerdersprofiel kan instellingen veranderen of spelers beheren.</p><form id="settingsform" class="formgrid"><label class="field">Vooruit plannen<select name="horizon">${[14,28,40].map(n=>`<option value="${n}" ${root.horizon===n?"selected":""}>${n} dagen</option>`).join("")}</select></label><label class="field">Standaardtijd bij boeking<input name="preferred" type="time" value="${E(root.preferred)}" required></label><label class="field full">Speelfrequentie<select name="cadence"><option value="7" ${root.cadence===7?"selected":""}>Iedere week</option><option value="14" ${root.cadence===14?"selected":""}>Om de week</option></select></label><button class="full">Opslaan</button></form></section><section class="panel"><h3>Spelers beheren</h3>${Object.entries(people).filter(([k,p])=>p.name).map(([k,p])=>`<div class="row listrow"><strong>${E(nameOf(k))}${k===uid?" (jij)":""}</strong>${k===uid?"":B(p.active?"Uitschakelen":"Activeren","toggleplayer",k,p.active?"danger":"outline")}</div>`).join("")||"<p class='muted'>Nog geen spelers.</p>"}<p class="muted">Uitschakelen blokkeert dit profiel en laat reserves doorschuiven. Iemand met de groepslink kan wel een nieuw profiel maken.</p></section><section class="panel"><h3>Gastplanning & back-up</h3><p class="muted">De gastplanning toont alleen informatie over speelavonden en spelersnamen. Betalingen, profielfoto’s en persoonlijke beschikbaarheid zijn niet in de gastgegevens opgenomen.</p>${B("Gastplanning bijwerken","mirror","","outline")}<p>Importeer de speelavonden uit PadelMaten 5.0. Oude namen blijven als oude inschrijvingen zichtbaar; alleen de beheerder kan die aanpassen.</p>${online?B("Oude planning importeren","import","","outline"):""} ${B("Back-up opslaan","backup","","outline")}</section>`:"<section class='panel'><small>Instellingen en oude inschrijvingen worden beheerd door de groepsbeheerder.</small></section>"}`}

/* ---------- profiel, meldingen en beheer ---------- */
function profileHead10(title){return '<div class="head28"><button data-action="profile" data-id="'+(["avonden","beheer13","players","archive","activity","fouten"].includes(profilePage)?"admin":profilePage==="notifications"?"feed":"main")+'" aria-label="Terug">'+ic28("go",20)+'</button><h2>'+E(title)+'</h2></div>'}

function profileDashboard(){let hist=historyMatches().filter(m=>m.attendance?.[uid]!==false),p=playerPaymentData(),up=allUpcoming().filter(m=>bookedFor(m,uid));return `<section class="panel"><div class="profilehero">${avatarMarkup(me()||{})}<div><h2>${E(me()?.name||"Mijn profiel")}</h2><p class="muted">${admin()?"Beheerder":"Speler"}</p></div></div><div class="profilemetrics"><div class="metric8"><b>${hist.length}</b><small>Gespeeld*</small></div><div class="metric8"><b>${up.length}</b><small>Gepland</small></div><div class="metric8"><b>${money(p.totalOwe)}</b><small>Te betalen</small></div></div><small>* Eerdere boekingen tellen mee totdat je aanwezigheid corrigeert.</small></section>`}

function preferences10(){const aan=me()?.favoriteClubs||[],lijst=sources11.map(x=>x.name).sort((a,b)=>aan.includes(b)-aan.includes(a)||a.localeCompare(b));
 return profileHead10("Favoriete clubs")+'<p class="uitleg31">Je favorieten staan bovenaan als je een baan boekt.</p><form id="preferencesform" class="wit31">'+lijst.map(c=>'<label class="kies31"><input type="checkbox" name="club" value="'+E(c)+'" '+(aan.includes(c)?"checked":"")+'><span>'+E(c)+'</span><i aria-hidden="true"></i></label>').join("")+'</form>'
}

/* een tik is meteen bewaard */
async function savePersonalPreferences(clubs){if(!requireName())return;if(online)await memberRef().update({favoriteClubs:clubs});else me().favoriteClubs=clubs}

function oldSettings13(){if(["admin","players","archive"].includes(profilePage))return admin10();if(profilePage==="games")return myGames10();if(profilePage==="preferences")return preferences10();if(profilePage==="account")return profileHead10("Profiel & inloggen")+section10(legacySettings(),"Profiel & inloggen");if(profilePage==="notifications")return profileHead10("Meldingsinstellingen")+B(prefs34[uid]?.mine?"✓ Alleen mijn avonden · wijzig":"Alle speelavonden · wijzig","scope34","","wide outline")+'<p>Persoonlijke betalingen en zoekmeldingen blijven apart actief.</p>'+alertList21()+section10(legacyNotificationPanel(),"Pushmeldingen");if(profilePage==="feed")return profileHead10("Meldingen")+'<section class="panel">'+feedRows()+'</section>'+B("Meldingsinstellingen","profile","notifications","outline wide");if(profilePage==="activity")return profileHead10("Recente activiteit")+'<section class="panel">'+(Object.values(activityLog).sort((a,b)=>stamp(b.createdAt)-stamp(a.createdAt)).slice(0,40).map(x=>`<div class="listrow"><strong>${E(nameOf(x.actor))}</strong> · ${E(({join:"Ingeschreven",maybe:"Reserve",leave:"Keuze aangepast","player-delete":"Speler definitief verwijderd","player-archive":"Speler verwijderd","player-disable":"Speler uitgeschakeld","player-restore":"Speler hersteld","match-archive":"Speelavond gearchiveerd","match-restore":"Speelavond hersteld",book:"Baan geboekt",unbook:"Boeking verwijderd"})[x.type]||x.type)}<small>${x.date?E(dt(x.date)):""} · ${new Date(stamp(x.createdAt)).toLocaleString("nl-NL")}</small></div>`).join("")||'<p class="muted">Nog geen recente wijzigingen.</p>')+'</section>';return profileDashboard()+(admin()?'<section class="adminlink101"><button data-action="profile" data-id="admin"><span>Beheerder<small>Groepsinstellingen, spelers en speelavonden</small></span><span aria-hidden="true">›</span></button></section>':"")+menu10([["Mijn wedstrijden","Gepland en gespeeld","profile","games"],["Mijn kosten","Open en betaald","tab","costs"],["Profiel & inloggen","Naam, foto en inlogmethoden","profile","account"],["Favoriete clubs","Bovenaan in de banenkalender","profile","preferences"],["Meldingsinstellingen","Pushmeldingen en herinneringen","profile","notifications"],["Weekoverzicht delen","WhatsApp-bericht samenstellen","weekshare",""],["Groepslink delen","Vrienden uitnodigen","group",""],["Banenkalender","Beschikbaarheid controleren","tab","radar"]])+'<p class="muted" style="text-align:center">PadelMaten 25.0 · testversie</p>'}

function profileError10(){try{return sessionStorage.getItem("padel-profile-error")||""}catch{return ""}}

async function chooseAvatar(id){if(!requireName())return;let update;if(id==="google"){let photo=googleAvatar();if(!photo)throw Error("Er is geen Google-profielfoto beschikbaar.");update={photo,avatar:firebase.firestore.FieldValue.delete()};if(online)await memberRef().update(update)}else{if(!avatarTypes.includes(id))return;update={avatar:id,photo:""};if(online)await memberRef().update(update);else Object.assign(me(),update)}}

function partner34(u){
 let total=0;const partnerships=new Map;
 for(const id of Object.keys(matches)){
 const m=one13(id);if(m.cancelled||!matchFinished(m)||!bookedFor(m,u)||m.attendance?.[u]===false)continue;
 total++;
 const b=bookingUnits(m).find(b=>keys13(b).includes(u));if(!b)continue;const k=id13(id,b.n),s=sessions16[k],t=teams13[k];
 const pairs=valid16(b,s)?tally16(s).rounds.map(r=>r.p):t?.score&&t.players?.length===4&&t.players.every(x=>keys13(b).includes(x))?[t.players]:[];
 for(const pair of pairs){const i=pair.indexOf(u),v=pair[i^1];if(i>=0&&v&&people[v]&&m.attendance?.[v]!==false)partnerships.set(v,(partnerships.get(v)||0)+1)}
 }
 const top=Math.max(0,...partnerships.values()),names=[...partnerships].filter(x=>x[1]===top).map(x=>nameOf(x[0]));
 return {total,top,names}
}

/* ---------- profiel ---------- */
function playerCard34(u,own=false){
 const [w,l]=record13(u),n=w+l,pct=n?Math.round(w/n*100):0,partner=partner34(u),prefs=pref25(u),style=own?style27():changes34[u]?.style;
 const traits=[style||(own&&admin()?"Beheerder":"Speler"),{left:"linkshandig",right:"rechtshandig"}[prefs.hand],{left:"links op de baan",right:"rechts op de baan",both:"beide kanten"}[prefs.side]].filter(Boolean),photo=avatarMarkup(people[u]||{},nameOf(u));
 return '<section class="pro26 clubCard25"><div class="id26">'+(own?'<button class="photo26" data-action="photo13" aria-label="Profielfoto wijzigen">'+photo+'<i aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></i></button>':photo)+'<div><h2>'+E(nameOf(u))+'</h2><small>'+E(traits.join(", "))+'</small></div></div>'+
 '<div class="box26 stats26"><div><b>'+partner.total+'</b><small>avonden</small></div><div><b>'+w+'</b><small>gewonnen</small></div><div><b>'+l+'</b><small>verloren</small></div><div class="ringp26" style="--p:'+pct+'"><span><b>'+(n?pct+'%':'–')+'</b><small>winst</small></span></div>'+
 '<div class="mate26"><span>Meest gespeeld met</span><strong>'+E(partner.names.join(", ")||"Nog niemand")+'</strong></div></div></section>'
}

function openRules121(){
 modal(head("Spelregels padel")+`<div class="rulebook121"><input id="findRule121" type="search" aria-label="Zoek een spelregel" placeholder="Zoek op glas, hek, 40–40…" autocomplete="off"><p class="muted">Nederlandse uitleg voor dubbelspel</p><div id="results121"></div><p><a href="https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel.pdf" target="_blank" rel="noopener noreferrer">Volledig FIP-reglement · Engels (pdf) ↗</a></p><a href="https://www.nlpadel.nl/alles-over-padel/ontdek-padel/wat-is-padel/spelregels" target="_blank" rel="noopener noreferrer">Speluitleg van NLpadel ↗</a></div>`);
 const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
 function show(q){const search=norm(q);$("results121").innerHTML=rules121.filter(row=>norm(row.join(" ")).includes(search)).map(([t,...ps])=>`<details ${search?"open":""}><summary>${E(t)}</summary>${ps.map(p=>"<p>"+E(p)+"</p>").join("")}</details>`).join("")||"Geen regel gevonden. Probeer een korter woord of open het reglement."}
 show("");$("findRule121").oninput=e=>show(e.target.value);$("modal").scrollTop=0
}

/* de hoofdpagina: jij, je cijfers en een korte lijst */
function dashboard13(){
 return '<div class="dashboard25">'+(kaart39()||'<h1 class="titel31">'+E(nameOf(uid))+'</h1>')+
 group13([["Mijn wedstrijden","ball","profile","games"],["Meldingen","bell","profile","feed"],["Profiel en inloggen","edit","profile","account"],["Vaste speeldagen","cal","profile","vast45"],["Speelstijl en voorkeuren","people","profile","speel25"],...(admin()?[["Beheer","gear","profile","admin"]]:[])])+
 group13([["Banenradar","find","tab","radar"],["Favoriete clubs","route","profile","preferences"],["Spelregels","book","rules121",""],["Weekoverzicht delen","up","weekshare",""],["Groepslink delen","link","group",""],["Zet alles in je agenda","cal","agenda18",""],["Wat is er nieuw?","talk","profile","nieuw46"]])+
 B("Uitloggen","logout","","tekst31 uit31")+'<p class="version13">PadelMaten '+VERSIE+'</p></div>'
}

function settingsStap1(){
 if(profilePage==="account")return oldSettings13();if(profilePage==="speel25")return profileHead10("Speelstijl en voorkeuren")+prefsForm25();if(profilePage==="security29")return security29();
 if(profilePage==="main")return dashboard13();
 if(profilePage==="feed")return '<div class="row"><h2>Meldingen</h2>'+B("Instellingen","profile","notifications","quiet10")+'</div>'+feedRows()+activity15()
 if(admin()&&profilePage==="admin")return profileHead10("Beheer")+B("＋ Speelavond toevoegen","new","","wide")+group13([["Spelers beheren","person","profile","players"],["Speelavonden","planning","profile","avonden"],["Archief","more","profile","archive"],["Groepsinstellingen","gear","profile","beheer13"],["Recente activiteit","clock","profile","activity"]])
 if(admin()&&profilePage==="beheer13")return profileHead10("Groepsinstellingen")+section10(legacySettings(),"Beheer · groepsinstellingen")+section10(legacySettings(),"Gastplanning & back-up")
 if(admin()&&profilePage==="avonden")return profileHead10("Speelavonden")+sorted().map(m=>mini13(m)).join("")
 if(profilePage==="games")return myGames10();
 return oldSettings13()
}

function settingsStap2(){const html=settingsStap1();if(!admin()||profilePage!=="admin")return html;const ids=notificationStatus?.noPush,list=Array.isArray(ids)?ids.filter(u=>people[u]&&people[u].active!==false).map(nameOf):null;
 return html+'<section class="box26 who26"><h3>Wie heeft meldingen uit?</h3><p>'+(list?list.length?E(names26(list)):"Iedereen heeft ze aan.":"Zichtbaar na de eerstvolgende controle, meestal binnen een half uur.")+'</p></section>'}

function settings(){
 if(!personal())return settingsStap2();
 if(profilePage==="account")return account28();
 if(profilePage==="vast45")return vastPagina45();
 if(profilePage==="nieuw46")return nieuwPagina46();
 if(profilePage==="notifications")return notify28();
 if(profilePage==="feed")return '<div class="head28"><button data-action="profile" data-id="main" aria-label="Terug">'+ic28("go",20)+'</button><h2>Meldingen</h2><button class="end28" data-action="profile" data-id="notifications" aria-label="Meldingen instellen">'+ic28("gear")+'</button></div><div class="feed28">'+meldKop45()+(Object.keys(feed).length?feedRows():meldLeeg45())+activity15()+'</div>';
 if(!admin())return settingsStap2();
 if(profilePage==="admin")return admin28();
 if(profilePage==="fouten")return foutenPagina();
 if(profilePage==="beheer13")return group28();
 if(profilePage==="players")return players28();
 if(profilePage==="avonden")return profileHead10("Speelavonden")+(sorted().length?list28(sorted().sort((a,b)=>a.date.localeCompare(b.date)).map(m=>row28("cal",cap13(dt(m.date)),(m.booker?m.time+", "+m.club+", ":"")+roster(m).players.length+" van "+seatCount24(m)+" spelers","show",m.id))):'<p class="hint28">Er zijn nog geen speelavonden.</p>');
 if(profilePage==="archive"){const a=Object.entries(matches).filter(([k,m])=>m.cancelled).sort((x,y)=>y[1].date.localeCompare(x[1].date));return profileHead10("Archief")+(a.length?list28(a.map(([k,m])=>'<div class="row28">'+ic28("box")+'<span><b>'+E(cap13(dt(m.date)))+'</b>'+(m.club?'<small>'+E(m.club)+'</small>':"")+'</span>'+B("Terugzetten","restorematch",k,"text28")+'</div>')):'<p class="hint28">Hier komen verwijderde speelavonden.</p>')}
 return settingsStap2()
}

function counts131(m,u){
 if(m.cancelled||!matchFinished(m)||!bookedFor(m,u)||m.attendance?.[u]===false)return null;
 const x=totals131[id13(m.id,u)];if(x&&x.actor===u&&x.match===m.id)return x;const auto=auto16(m,u);if(auto)return auto;
 const b=bookingUnits(m).find(b=>keys13(b).includes(u)),old=b&&teams13[id13(m.id,b.n)];
 if(!old?.score||JSON.stringify(viewOrder13(b))!==JSON.stringify(old.players))return null;
 const [a,c]=old.score.split("-").map(Number);if(a===c)return null;
 const win=(old.players.indexOf(u)<2)===(a>c);return {won:+win,lost:+!win}
}

function record13(u){
 let w=0,l=0;for(const id of Object.keys(matches)){const x=counts131(one13(id),u);if(x){w+=x.won;l+=x.lost}}return [w,l]
}

function stats131(u){
 const [w,l]=record13(u),n=w+l;return '<div class="cijfers31"><span><b>'+w+'</b>gewonnen</span><span><b>'+l+'</b>verloren</span><span><b>'+(n?Math.round(w/n*100)+"%":"–")+'</b>winst</span></div>'
}

function player13(u){
 if(!people[u])return;modal(card29(u));const box=document.querySelector("#modal .card29");if(!box)return;box.tabIndex=-1;box.style.outline="none";box.focus({preventScroll:true});
 if(!calm26()){play26(box.querySelector(".face29,.bat29"),box.querySelector(".bat29")?[{opacity:0,transform:"translateX(150px) rotate(58deg)"},{opacity:1,transform:"rotate(18deg)"}]:[{opacity:0,transform:"scale(1.09)"},{opacity:1,transform:"none"}],760,60,out29);
  play26(box.querySelector(".hero29>div"),[{opacity:0,transform:"translateX(-34px)"},{opacity:1,transform:"none"}],560,120,out29);const on=box.querySelector(".on29"),pct=on?.getAttribute("stroke-dasharray");if(on)play26(on,[{strokeDasharray:"0 100"},{strokeDasharray:pct}],900,240,out29);
  box.querySelectorAll(".trio29 b,.ring29 b").forEach((e,i)=>roll29(e,240+i*70,760));box.querySelectorAll(".form29 i").forEach((e,i)=>play26(e,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"none"}],320,420+i*45,out29));box.querySelectorAll("dl>div").forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],420,360+i*50,out29))}
 /* ontbrekende standen ophalen; mag dat niet, dan blijft de kaart zoals hij is */
 if(!ouderKlaar&&online)haalOuder().then(()=>{const open=document.querySelector("#modal[open] .card29");if(open===box&&Object.keys(oudereAvonden).length)player13(u)}).catch(()=>{});
 const miss=online&&groupRef&&!zonderNet?profile29(u).missing.slice(-40):[];if(!miss.length)return;
 haalStanden39(miss).then(()=>{const now=document.querySelector("#modal[open] .card29");if(now===box){const t=document.createElement("template");t.innerHTML=card29(u);box.replaceWith(t.content)}})
}

/* één regel per avond; vol is gewonnen, leeg is verloren */
function ballen31(m,u){
 const b=bookingUnits(m).find(b=>keys13(b).includes(u)),s=b&&sessions16[id13(m.id,b.n)],x=counts131(m,u);if(!x||!(x.won+x.lost))return "";
 const auto=valid16(b,s)?tally16(s).rounds.map(r=>r.p.slice(r.win,r.win+2).includes(u)):[],rij=auto.length===x.won+x.lost&&auto.filter(Boolean).length===x.won?auto:[...Array(x.won).fill(true),...Array(x.lost).fill(false)];
 return '<span class="ballen31" role="img" aria-label="'+x.won+" gewonnen, "+x.lost+' verloren">'+rij.slice(-8).map(w=>'<i class="punt32'+(w?' winst32':'')+'"></i>').join("")+'</span>'
}

const wedstrijden48=()=>tab==="me"&&profilePage==="games";

/* eerst je volgende wedstrijd, dan je cijfers, dan wat er gespeeld is */
function myGames10(){
 const hist=historyMatches(),up=allUpcoming().filter(m=>bookedFor(m,uid)).sort((a,b)=>(a.date+myCourt12(a).time).localeCompare(b.date+myCourt12(b).time)),eerst=up[0];
 const wie=b=>'<span class="wie48">'+b.players.map(p=>avatarMarkup(people[p.key]||{},p.name)).join("")+'</span>';
 const uitslag=m=>{
  const x=counts131(m,uid),skip=m.attendance?.[uid]===false,b=myCourt12(m),k=id13(m.id,b.n),s=sessions16[k],kaart=valid16(b,s)&&tally16(s).rounds.length,stand=x&&x.won+x.lost,hoe=!stand?"":x.won>x.lost?"Gewonnen":x.won<x.lost?"Verloren":"Gelijk";
  return '<article class="krt48 uit48'+(hoe==="Gewonnen"?" win48":"")+'"><div class="kop48"><span><b>'+E(cap13(dt(m.date)))+'</b><small>'+E(b.club+(skip?", niet gespeeld":stand?"":", nog geen stand"))+'</small></span>'+(stand&&!skip?'<strong aria-label="'+x.won+" gewonnen, "+x.lost+' verloren">'+x.won+" – "+x.lost+'</strong>':"")+'</div><div class="onder48">'+wie(b)+(skip?"":stand?'<em>'+hoe+'</em>':B("Stand invullen","score13",m.id,"vol48"))+'</div>'+
  '<details class="meer48"><summary>Meer</summary><div>'+(kaart?'<button class="soft28" data-result28="'+E(k)+'">Uitslagkaart</button>':"")+(stand&&!skip?B("Stand aanpassen","score13",m.id,"soft28"):"")+B(skip?"Toch gespeeld":"Niet gespeeld","attendance",m.id+(skip?"|yes":"|no"),"soft28")+'</div></details></article>'};
 const b=eerst&&myCourt12(eerst);
 return '<h1 class="titel31">Mijn wedstrijden</h1>'+(eerst?'<button class="krt48 straks48" data-action="show" data-id="'+E(eerst.id)+'"><small data-clock31="'+E(id13(eerst.id,b.n))+'">'+E(tijdZin31(b))+'</small><b>'+E(b.time)+'</b><span>'+E(b.club+(isSecond(eerst)?", baan "+b.n:""))+'</span>'+wie(b)+ic28("go",22)+'</button>':'<section class="krt48 geen48"><b>Nog geen wedstrijd geboekt</b><small>Kies je dagen. Met vier spelers kan er een baan geboekt worden.</small>'+B("Naar de planning","tab","planning","soft28")+'</section>')+
  (up.length>1?list28(up.slice(1).map(m=>{const b=myCourt12(m);return row28("cal",cap13(dt(m.date)),b.time+", "+b.club,"show",m.id)}),"Daarna"):"")+
  stats131(uid)+(hist.length?'<section class="blok48"><h2>Gespeeld</h2><div class="rooster48">'+hist.map(uitslag).join("")+'</div></section>':'<p class="leeg31">Hier komen je gespeelde avonden.</p>')
}

function photo131Stap1(u){const v=personal()&&cards13[u]?.image;return typeof v==="string"&&v.length<=60000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(v)?v:""}

function photo131(u){const v=cards13[u]?.image;if(!v||!personal())return "";const c=okPic28.get(u);if(c&&c.v===v)return c.ok;const ok=photo131Stap1(u);okPic28.set(u,{v,ok});return ok}

function photoMenu131(){const v=hasFace28(uid);crop28=null;
 modal('<div class="sheet28 face28">'+head("Jouw foto")+'<div class="stage28" id="preview131">'+avatarMarkup(me()||{})+'</div><p class="lead28" id="lead28">Zo herkent iedereen je op de baan en het scorebord. Alleen jullie groep ziet je foto.</p><label class="zoom28" hidden id="zoom28"><span>Inzoomen</span><input type="range" min="100" max="400" value="100" aria-label="Inzoomen"></label><input id="file131" type="file" accept="image/*" hidden><p id="fileState131" role="status"></p><button class="main28" hidden id="savePhoto131" data-action="savePhoto13">Foto opslaan</button><button class="main28" id="pick28" data-action="file13">'+ic28("cam")+(v?"Andere foto kiezen":"Foto kiezen")+'</button>'+(photo131(uid)?B("Foto verwijderen","removePhoto13","","text28"):"")+'</div>')
}

async function prepare131(input){
 const f=input.files[0];if(!f)return;const msg=$("fileState131"),save=$("savePhoto131"),stage=$("preview131");
 msg.textContent="Foto laden…";input.disabled=true;
 try{
  if(f.size>25000000)throw Error();const img=new Image(),src=URL.createObjectURL(f);
  try{img.src=src;await img.decode()}finally{setTimeout(()=>URL.revokeObjectURL(src),4000)}
  const cv=document.createElement("canvas");cv.width=cv.height=640;cv.setAttribute("role","img");cv.setAttribute("aria-label","Voorbeeld van je foto. Sleep om te verschuiven.");
  const base=320/Math.min(img.naturalWidth,img.naturalHeight);crop28={img,cv,base,zoom:1,x:(320-img.naturalWidth*base)/2,y:(320-img.naturalHeight*base)/2.6};
  draw28();stage.replaceChildren(cv);stage.classList.add("crop28");$("zoom28").hidden=false;$("lead28").textContent="Sleep en zoom tot je gezicht goed in de cirkel staat.";
  save.dataset.photo="x";save.hidden=false;$("pick28").className="text28";$("pick28").textContent="Andere foto kiezen";msg.textContent="";
  const at=new Map;let gap=0;const spread=()=>{const [a,b]=[...at.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  cv.onpointerdown=e=>{cv.setPointerCapture?.(e.pointerId);at.set(e.pointerId,{x:e.clientX,y:e.clientY});if(at.size===2)gap=spread()};
  cv.onpointermove=e=>{const p=at.get(e.pointerId);if(!p||!crop28)return;const k=320/cv.getBoundingClientRect().width;if(at.size===1){crop28.x+=(e.clientX-p.x)*k;crop28.y+=(e.clientY-p.y)*k;draw28()}at.set(e.pointerId,{x:e.clientX,y:e.clientY});if(at.size===2){const n=spread();if(gap)zoomTo28(crop28.zoom*n/gap);gap=n}};
  cv.onpointerup=cv.onpointercancel=e=>{at.delete(e.pointerId);gap=0}
 }catch{msg.textContent="Deze foto kan ik niet openen. Kies een JPG of PNG."}finally{input.value="";input.disabled=false}
}

async function savePhoto131Stap1(image){
 if(!requireName())return;
 if(online)await groupRef.collection("cards13").doc(uid).set({image},{merge:true});
 else cards13[uid]={...cards13[uid],image};
 if($("modal").open)$("modal").close();notice(image?"Foto opgeslagen":"Foto verwijderd")
}

async function savePhoto131(v){if(v==="x"&&!(v=bake28()))throw Error("Deze foto lukt niet. Kies een andere.");await savePhoto131Stap1(v);crop28=null}

function prefsForm25(){
 const p=pref25(uid),st=style27()||"Ik ontdek het nog",radio=(name,v,t,on,cls="")=>'<label class="'+cls+'"><input type="radio" name="'+name+'" value="'+E(v)+'" '+(String(v)===String(on)?"checked":"")+'><span>'+t+'</span></label>',seg=(name,a,on)=>'<div class="seg26">'+a.map(([v,t,c])=>radio(name,v,t,on,c)).join("")+'</div>';
 return '<form id="prefsForm25" class="pref26">'+
 '<fieldset class="box26"><legend>Jouw plek op de baan</legend><div class="baan47" id="plekbaan47"></div><p>Aan welke kant sta je het liefst?</p>'+seg("side",[["left","Links"],["both","Beide"],["right","Rechts"],["","Geen voorkeur","wide26"]],p.side)+'</fieldset>'+
 '<fieldset class="box26"><legend>Speelstijl</legend><p>Zo zien je maten je op je spelerskaart.</p><div class="roles26">'+Object.entries(roles27).map(([k,t])=>radio("style",k,E(stijlNaam48(k))+'<small>'+E(t)+'</small>',st)).join("")+'</div></fieldset>'+
 '<fieldset class="box26"><legend>Avonden per week</legend><p>Hoe vaak wil je hooguit spelen? Daarboven kom je op de reservelijst.</p>'+seg("max",[[7,"Onbeperkt","wide26"],...[1,2,3,4,5].map(n=>[n,n]),...(p.max===6?[[6,6]]:[])],p.max)+
 '<label class="sw26"><input type="checkbox" name="rest" '+(p.rest?"checked":"")+'><b>Rustdag ertussen<small>Niet twee dagen achter elkaar spelen</small></b><i></i></label></fieldset>'+
 '<fieldset class="box26"><legend>Speelhand</legend><p>Handig bij het indelen van de teams.</p>'+seg("hand",[["left","Links"],["","Geen voorkeur","wide26"],["right","Rechts"]],p.hand)+'</fieldset>'+
  '<button class="wide">Voorkeuren opslaan</button></form>'
}

function zoomTo28(z){const c=crop28;if(!c)return;const old=c.zoom;c.zoom=Math.min(4,Math.max(1,z));const r=c.zoom/old;c.x=160-(160-c.x)*r;c.y=160-(160-c.y)*r;draw28();const i=$("zoom28")?.querySelector("input");if(i)i.value=c.zoom*100}

function bake28(){const c=crop28;if(!c)return "";for(const [size,q] of [[360,.84],[320,.8],[280,.78],[224,.8],[224,.6],[180,.6]]){const o=document.createElement("canvas");o.width=o.height=size;const g=o.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(c.cv,0,0,size,size);const v=o.toDataURL("image/jpeg",q);if(v.length<=60000&&v.startsWith("data:image/jpeg;base64,"))return v}return ""}

function askFace28(){
 if(!online||!personal()||!active()||!loaded||hasFace28(uid))return;
 /* eerst de meldingen, de foto pas bij een volgend bezoek */
 if(off26()){let p='';try{p=localStorage.getItem('pm-push26')||''}catch{}if(p!==today())return}

 let x={n:0,d:""};try{x=JSON.parse(localStorage.getItem("pm-face28")||"null")||x}catch{}
 if(x.n>=3||x.d&&x.d>shift(today(),-4))return;
 const from=Date.now();setTimeout(function vraag(){if(rij37.length||performance.now()<hold26+900)return setTimeout(vraag,1500);if(touched28>=from||hasFace28(uid)||$("modal").open||startPM.open||tab!=="home"||focusMatch||livePage16)return;try{localStorage.setItem("pm-face28",JSON.stringify({n:x.n+1,d:today()}))}catch{}faceSheet28()},2600)
}

function faceSheet28(){
 const mates=Object.keys(people).filter(u=>u!==uid&&people[u].active&&people[u].name).sort((a,b)=>hasFace28(b)-hasFace28(a)).slice(0,3);
 modal('<div class="sheet28 ask28">'+head("Laat je gezicht zien")+'<div class="crew28" aria-hidden="true">'+[mates[0],uid,...mates.slice(1)].filter(Boolean).map(u=>u===uid?'<span class="you28">'+ic28("cam",30)+'</span>':avatarMarkup(people[u],nameOf(u))).join("")+'</div><p class="lead28">Met een foto ziet iedereen meteen wie er op de baan staat. Alleen jullie groep ziet hem.</p><button class="main28" data-action="photo13">'+ic28("cam")+'Foto kiezen</button>'+B("Nu niet","close","","text28")+'</div>')
}

function account28(){
 const p=me()||{},face=hasFace28(uid),kinds=["initials","forest","blue","orange","purple","ball","racket"],ids=authUser?.providerData?.map(x=>x.providerId)||[],google=ids.includes("google.com");
 return profileHead10("Profiel en inloggen")+'<section class="me28"><button data-action="photo13" aria-label="Profielfoto wijzigen">'+avatarMarkup(p)+'<i>'+ic28("cam",18)+'</i></button><h3>'+E(p.name||"")+'</h3><button class="soft28" data-action="photo13">'+(face?"Foto wijzigen":"Foto toevoegen")+'</button></section>'+
 (face?"":'<section class="list28 pad28"><h3>Of kies een kleur</h3><div class="dots28">'+kinds.map(a=>'<button data-action="avatar" data-id="'+a+'" aria-label="'+({initials:"Jouw kleur",forest:"Groen",blue:"Blauw",orange:"Oranje",purple:"Paars",ball:"Bal",racket:"Racket"})[a]+'" aria-pressed="'+((p.avatar||"initials")===a)+'">'+(a===(p.avatar||"initials")?avatarMarkup(p):a==="initials"?'<span class="avatar initials tint28 t'+tint28(uid)+'">'+E((p.name||"?").slice(0,2).toUpperCase())+'</span>':avatarMarkup({name:p.name,avatar:a}))+'</button>').join("")+'</div></section>')+
 list28([row28("name","Naam",p.name,"rename"),google&&googleAvatar()&&!photo131(uid)?row28("google","Google-foto gebruiken","","avatar","google"):"",""])+
 (online?list28([row28("mail",mail29()?"E-mail en pincode":"E-mailadres koppelen",status30(),"profile","security29"),google?'<div class="row28">'+ic28("google")+'<span><b>Google</b><small>Gekoppeld aan dit profiel</small></span></div>':row28("google","Google koppelen","Inloggen met één tik","google","link")],"Inloggen"):"")+
 (online&&!admin()?'<p class="stil48">De beheerder ziet wanneer je de app voor het laatst opende.</p>':"")+'<details class="fold28"><summary>Hulp van de beheerder nodig?</summary><p>Geef deze code door als je niet meer in je profiel komt.</p><code>'+E(uid)+'</code>'+B("Code kopiëren","uid","","soft28")+'</details>'+(online?B("Account verwijderen","weg45","","text28 weg45"):"")
}

function profile29(u,voor){
 const o={nights:0,known:0,won:0,lost:0,plus:0,min:0,last:[],alle39:[],gat39:0,mates:new Map,withMe:[0,0],against:[0,0],missing:[]};
 const list=Object.keys(matches).map(id=>one13(id)).filter(m=>!m.cancelled&&matchFinished(m)&&bookedFor(m,u)&&m.attendance?.[u]!==false&&(!voor||m.date+m.time<voor.date+voor.time)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 for(const m of list){
  o.nights++;o.latest=m;const b=bookingUnits(m).find(b=>keys13(b).includes(u));if(!b)continue;const k=id13(m.id,b.n),s=game29(b,k),manual=totals131[id13(m.id,u)];
  if(!s&&!(k in other29)&&!keys13(b).includes(uid)){o.missing.push(k);o.gat39=o.alle39.length}
  if(s&&tally16(s).rounds.length){o.known++;
   for(const r of tally16(s).rounds){const i=r.p.indexOf(u);if(i<0)continue;const side=i<2?0:2,win=r.win===side,v=r.p[i^1],me=r.p.indexOf(uid);
    win?o.won++:o.lost++;o.plus+=side?r.b:r.a;o.min+=side?r.a:r.b;o.last.push(win);o.alle39.push(win);const x=o.mates.get(v)||[0,0];x[0]++;if(win)x[1]++;o.mates.set(v,x);
    if(u!==uid&&me>=0){const t=(me<2?0:2)===side?o.withMe:o.against;t[0]++;if(win)t[1]++}}
   if(manual&&manual.actor===u&&manual.match===m.id&&(manual.won+manual.lost)!==tally16(s).rounds.length){const c=counts131(m,u);if(c){const w=tally16(s).rounds.filter(r=>r.p.slice(r.win,r.win+2).includes(u)).length;o.won+=c.won-w;o.lost+=c.lost-(tally16(s).rounds.length-w)}}
  }else{const c=counts131(m,u);if(c&&c.won+c.lost){o.known++;o.won+=c.won;o.lost+=c.lost;o.alle39.push(...Array(c.lost).fill(false),...Array(c.won).fill(true))}}
 }
 const pals=[...o.mates].filter(([v])=>people[v]).map(([v,[n,w]])=>({v,n,w}));
 o.most=pals.slice().sort((a,b)=>b.n-a.n||b.w-a.w)[0];o.best=pals.filter(x=>x.n>1&&x.w).sort((a,b)=>b.w/b.n-a.w/a.n||b.n-a.n)[0];
 let run=0;for(let i=o.last.length-1;i>=0&&o.last[i];i--)run++;o.run=run;
 o.next=allUpcoming().filter(m=>roster(m).players.some(p=>p.key===u)).sort((a,b)=>a.date.localeCompare(b.date))[0];return o
}

function card29(u){
 const o=profile29(u),name=nameOf(u),p=pref25(u),own=u===uid,style=own?style27():changes34[u]?.style,pic=photo131(u),n=o.won+o.lost,pct=naam39(u,o).pct,first=name.split(" ")[0],
  size=Math.max(40,Math.min(82,Math.round(430/Math.max(4,first.length)))),day=m=>cap13(dt(m.date,{weekday:"long",day:"numeric",month:"long"})),mate=x=>avatarMarkup(people[x.v]||{},nameOf(x.v)),
  row=(t,v,pre="")=>'<div><dt>'+t+'</dt><dd>'+pre+'<span>'+v+'</span></dd></div>',rounds=k=>k===1?"1 ronde":k+" rondes",
  facts=[["Speelhand",{left:"Links",right:"Rechts"}[p.hand]],["Kant op de baan",{left:"Links",right:"Rechts",both:"Beide kanten"}[p.side]]].filter(x=>x[1]);if(style&&style!=="Ik ontdek het nog")facts.unshift(["Speelstijl",E(style)]);
 return '<div class="card29"><div class="hero29 '+(pic?"pic29":"")+'">'+(pic?'<img class="face29" src="'+E(pic)+'" alt="Foto van '+E(name)+'">':'<img class="bat29" src="'+IMG26.racket+'" alt="">')+'<button class="light x29" data-action="close" aria-label="Sluiten">×</button><div>'+'<small>'+(wacht39(o)?'…':E(naam39(u,o).naam))+'</small><h2 style="font-size:'+size+'px">'+E(first)+'</h2><p class="zin39">'+(wacht39(o)?'':E(cap13(naam39(u,o).zin)))+'</p>'+'</div></div>'+
 '<div class="body29">'+(n?'<section class="nums29"><div class="ring29" style="--p:'+pct+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="on29" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="'+pct+' 100"/></svg><span><b>'+pct+'%</b>'+'winst'+'</span></div><div class="trio29"><div><b>'+o.nights+'</b>'+(o.nights===1?"avond":"avonden")+'</div><div><b>'+o.won+'</b>gewonnen</div><div><b>'+o.lost+'</b>verloren</div></div></section>':
  '<section class="none29"><b>'+(own?"Je kaart is nog leeg":first+" heeft nog geen uitslagen")+'</b>'+(o.nights?"Er zijn wel "+o.nights+" avonden gespeeld, maar zonder stand.":"Na de eerste speelavond met een stand vullen de cijfers zich vanzelf.")+'</section>')+
 (o.last.length?'<section class="form29"><h3>Laatste tien rondes'+(o.run>1?'<em>'+o.run+' op rij gewonnen</em>':"")+'</h3><div>'+o.last.slice(-10).map(w=>'<i class="'+(w?"w29":"")+'" title="'+(w?"Gewonnen":"Verloren")+'"><span class="sr29">'+(w?"Gewonnen":"Verloren")+'</span>'+(w?'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>':"")+'</i>').join("")+'</div></section>':"")+
 '<dl>'+(o.best?row("Sterkste duo",E(nameOf(o.best.v))+'<small>'+o.best.w+' van '+rounds(o.best.n)+' gewonnen</small>',mate(o.best)):"")+(o.most&&o.most.v!==o.best?.v?row("Meest gespeeld met",E(nameOf(o.most.v))+'<small>'+rounds(o.most.n)+' samen</small>',mate(o.most)):"")+
  (o.withMe[0]&&o.best?.v!==uid?row("Samen met jou",o.withMe[1]+" van "+rounds(o.withMe[0])+" gewonnen"):"")+(o.against[0]?row("Tegen jou",E(first)+" won "+o.against[1]+" van "+rounds(o.against[0])):"")+
  (o.plus+o.min?row("Games voor en tegen",o.plus+" – "+o.min):"")+facts.map(x=>row(...x)).join("")+(o.latest?row("Laatst gespeeld",E(day(o.latest))):"")+(o.next?row("Speelt weer op",E(day(o.next))):"")+'</dl>'+
 (n&&o.known<o.nights?'<p class="foot29">Van '+o.known+' van de '+o.nights+' avonden is de stand bekend.</p>':"")+(own?'<button class="main28" data-card29="me">Naar mijn profiel</button>':"")+'</div></div>'
}

/* ---------- 39: iedereen een naam, op basis van het winstpercentage over al je rondes ---------- */
const NAMEN39=[["De Bankzitter","warmt de bank op"],["De Luchtschepper","mooie zwaai, geen bal"],["De Hekkenknaller","de bal was in, zegt hij"],["De Waterdrager","loopt veel, wint weinig"],["De Praatjesmaker","grote mond, kleine backhand"],["De Houthakker","raakt alles, soms de bal"],["De Kuitenbijter","laat nooit los"],["Het Kanon","slaat eerst, kijkt daarna waarheen"],["Legend","heeft het er volgend jaar nog over"],["THE GOAT","geeft na afloop handtekeningen"]];
/* iedereen begint als De Bankzitter. Vanaf 30% ga je een trede omhoog, daarna elke 5%, tot 70%.
   Je klimt hooguit één trede per gewonnen ronde: met één gelukje ben je nog geen THE GOAT. */
const trede39=(w,n)=>n?Math.max(0,Math.min(9,w,Math.floor((100*w/n-25)/5+1e-9))):0;
function uit39(alle){
 const n=alle.length,w=alle.filter(Boolean).length,pct=n?Math.round(100*w/n):0,i=trede39(w,n);
 let op=0;if(i<9)while(op<6){op++;if(trede39(w+op,n+op)>i)break}
 return {i,n,w,pct,op:i<9&&trede39(w+op,n+op)>i?op:0,naam:NAMEN39[i][0],zin:NAMEN39[i][1]}
}
function naam39(u,o=profile29(u)){
 const x=uit39(o.alle39);if(o.latest&&o.latest.date<shift(today(),-28))return {...x,spook:true,naam:"De Spookspeler",zin:"al vier weken niet gezien"};return x
}
const TEL39=["","de volgende ronde","er twee op rij","er drie op rij","er vier op rij","er vijf op rij"];
function kaart39(){
 if(!personal())return "";if(kan39()&&!ouderKlaar&&!ouderBezig)haalOuder().catch(()=>{});
 const o=profile29(uid),x=naam39(uid,o),hoog=!x.spook&&x.i<9?NAMEN39[x.i+1][0]:"",cijfer=(n,t)=>'<span><b>'+n+'</b>'+t+'</span>';
 const doel=x.spook?"Speel weer mee en je krijgt je naam terug":!hoog?"Hoger kan niet. Nu nog zo blijven":x.op?"Win "+(TEL39[x.op]||"er "+x.op+" op rij"):"Vanaf "+(30+5*x.i)+"% gewonnen";
 const vorm=o.alle39.slice(-16),p=me()||{},foto=hasFace28(uid);
 return '<section class="naam39 acc43 '+(x.i===9&&!x.spook?"goat39":"")+'" aria-label="Jouw cijfers"><div class="kop43"><button class="foto43" data-action="photo13" aria-label="Profielfoto '+(foto?"wijzigen":"toevoegen")+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47"/>'+(x.pct?'<circle class="aan39" cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="'+x.pct+' 100"/>':"")+'</svg>'+avatarMarkup(p,nameOf(uid))+'<i>'+ic28("cam",16)+'</i></button>'+
 '<div><h1>'+E(nameOf(uid))+'</h1><strong>'+E(x.naam)+'</strong><em>'+E(cap13(x.zin))+'</em></div></div>'+
 '<button class="cijfers42" data-action="who13" data-id="'+E(uid)+'" aria-label="Bekijk je spelerskaart, '+x.pct+' procent gewonnen"><span class="pct43"><b>'+x.pct+'<u>%</u></b>winst</span>'+cijfer(o.nights,o.nights===1?"avond":"avonden")+cijfer(x.w,"gewonnen")+cijfer(x.n-x.w,"verloren")+'</button>'+
 (vorm.length?'<div class="vorm43" role="img" aria-label="Laatste '+vorm.length+' rondes: '+vorm.filter(Boolean).length+' gewonnen"><span>'+vorm.map(w=>'<i'+(w?' class="w43"':"")+'></i>').join("")+'</span><small>Laatste '+vorm.length+(vorm.length===1?" ronde":" rondes")+'</small></div>':"")+
 '<button class="klim39" data-action="namen37" aria-label="'+E(x.naam+", bekijk alle namen")+'"><span class="hierna43">'+(hoog?'<small>Hierna</small><b>'+E(hoog)+'</b>':"")+'<span>'+E(doel)+'</span></span>'+pijl31()+'<span class="trap39" aria-hidden="true">'+NAMEN39.map((_,i)=>'<i'+(i<=x.i&&!x.spook?' class="w39"':"")+'></i>').join("")+'</span></button></section>'
}
/* standen van avonden waar je zelf niet bij was: één keer ophalen, daarna onthouden */
const spelSleutel45=()=>group+"|spel45";let spelKast45=null;
async function haalStanden39(l){
 spelKast45??=kluis("readonly",s=>s.get(spelSleutel45())).then(c=>c?.uid===uid?c.s:{},()=>({}));const kast=await spelKast45;let nieuw=false;
 await Promise.all(l.map(async k=>{
  if(kast[k]){other29[k]=kast[k];return}
  try{const x=(await groupRef.collection("games16").doc(k).get()).data()||null;other29[k]=x;if(x&&Date.now()-Number(x.start)>7*86400000){kast[k]=x;nieuw=true}}catch{other29[k]=null}
 }));
 if(nieuw)kluis("readwrite",s=>s.put(platteStand({uid,s:kast}),spelSleutel45())).catch(()=>{})
}
const kan39=()=>online&&!!groupRef&&!zonderNet;
/* ontbreekt er nog een stand? Het percentage gaat over alle rondes, dus dan nog even wachten */
const wacht39=o=>kan39()&&o.missing.length>0;
async function compleet39(spelers){
 if(!kan39())return;
 if(!ouderKlaar)await haalOuder().catch(()=>{});
 for(let i=0;i<40;i++){const l=[...new Set(spelers.flatMap(u=>profile29(u).missing.slice(-12)))];if(!l.length)return;await haalStanden39(l)}
}
/* de hele ladder, met wie waar staat */
const wie39=()=>Object.keys(people).filter(u=>people[u]?.active!==false&&people[u]?.name);
function ladder39(){
 const laden=[],ik=wie39().map(u=>{const o=profile29(u);if(wacht39(o))laden.push(u);return {u,x:naam39(u,o)}}).filter(z=>!laden.includes(z.u)),rij=(k,naam,zin,a,mij)=>'<li class="'+(mij?"mij39 ":"")+(a.length?"":"leeg39 ")+(k===10?"goat39":"")+'"><b>'+k+'</b><span><strong>'+E(naam)+'</strong><small>'+E(cap13(zin))+'</small></span>'+(a.length?'<span class="wie39">':"")+a.sort((p,q)=>q.x.pct-p.x.pct).map(z=>'<button data-action="who13" data-id="'+E(z.u)+'" aria-label="'+E(nameOf(z.u))+'">'+avatarMarkup(people[z.u],nameOf(z.u))+'<span>'+E(z.u===uid?"Jij":nameOf(z.u).split(" ")[0])+'</span></button>').join("")+(a.length?'</span>':"")+'</li>';
 const rest=ik.filter(z=>z.x.spook);
 return '<ol class="ladder39">'+NAMEN39.map(([naam,zin],i)=>{const a=ik.filter(z=>z.x.i===i&&!z.x.spook);return rij(i+1,naam,zin,a,a.some(z=>z.u===uid))}).reverse().join("")+'</ol>'+(laden.length?'<p class="lead28 rest39">Uitslagen ophalen…</p>':"")+(rest.length?'<p class="lead28 rest39">'+E(rest.map(z=>nameOf(z.u)+" is De Spookspeler").join(", "))+'.</p>':"")
}
function namen39(){
 modal('<div class="sheet28 namen39">'+head("Wie is wie")+'<p class="lead28">Iedereen begint als De Bankzitter. Hoe meer procent van je rondes je wint, hoe hoger je klimt.</p><div id="ladder39">'+ladder39()+'</div></div>');
 const e=$("ladder39");compleet39(wie39()).then(()=>{if(e.isConnected)e.innerHTML=ladder39()})
}
/* na de uitslag: wie heet er nu anders */
function na39(b){
 const s=read16(b),{rounds}=tally16(s),m=matches[b.id];if(!m||phase23(b,s)!=="Eindstand"||!rounds.length||!personal())return "";
 return '<ul class="na39">'+s.players.filter(u=>people[u]).map(u=>{const o=profile29(u,{date:m.date,time:m.time}),was=uit39(o.alle39),nu=uit39([...o.alle39,...rounds.map(r=>r.p.slice(r.win,r.win+2).includes(u))]);return {u,nu,was,k:nu.i-was.i,weg:wacht39(o)}}).sort((p,q)=>q.k-p.k||q.nu.i-p.nu.i).map(({u,nu,was,k,weg})=>'<li class="'+(weg?"":k>0?"op39":k<0?"neer39":"")+'">'+avatarMarkup(people[u],nameOf(u))+'<span><b>'+E(naam37(u))+(weg?"":k?" is nu "+E(nu.naam):" blijft "+E(nu.naam))+'</b><small>'+(weg?"Uitslagen ophalen…":k?"Was "+E(was.naam):E(cap13(nu.zin)))+'</small></span>'+(weg?"":'<i>'+nu.pct+'%</i>')+'</li>').join("")+'</ul>'
}
function vulNa39(b){const e=document.querySelector("#modal .na39");if(e)compleet39(read16(b).players.filter(u=>people[u])).then(()=>{if(e.isConnected)e.outerHTML=na39(b)})}
