"use strict";
/* Scorebord, live meekijken, teams en uitslag */

function score13(id){
 const m=one13(id);if(!m||!matchFinished(m)||!bookedFor(m,uid))return;
 const x=counts131(m,uid);
 modal(head("Mijn rondes")+'<form id="roundForm131" data-id="'+E(id)+'"><strong>'+E(date13(m.date))+'</strong><p>Tel je eigen rondes, ook als je van partner wisselde. Een gelijkspel kun je overslaan.</p>'+["won","lost"].map((k,i)=>'<div class="step131"><label for="'+k+'">'+(i?"Verloren":"Gewonnen")+'</label><button type="button" class="outline" aria-label="Eén minder" data-action="minus13" data-id="'+k+'">−</button><input id="'+k+'" name="'+k+'" type="number" min="0" max="99" inputmode="numeric" required value="'+(x?.[k]||0)+'"><button type="button" class="outline" aria-label="Eén meer" data-action="plus13" data-id="'+k+'">+</button></div>').join("")+'<button class="wide">Opslaan</button><small>Je groep ziet je totale winst en verlies. Zet beide op 0 om deze telling te wissen.</small></form>')
}

async function submit13(form){
 const id=form.dataset.id,m=one13(id),key=id13(id,uid),won=Number(form.elements.won.value),lost=Number(form.elements.lost.value);
 if(!m||m.cancelled||!matchFinished(m)||!bookedFor(m,uid)||m.attendance?.[uid]===false)throw Error("Deze avond is niet meer beschikbaar.");
 if(![won,lost].every(v=>Number.isInteger(v)&&v>=0&&v<=99))throw Error("Kies 0 tot 99.");
 const x={actor:uid,match:id,won,lost};
 if(online){await groupRef.collection("rounds131").doc(key).set(x);totals131[key]=x;if(oudeRondes45[key]||m.date<vanafDag)oudeRondes45[key]=x;wisOud45(id)}else totals131[key]=x;
 $("modal").close();notice(won+lost?"Rondes opgeslagen":"Telling gewist")
}

function eligible16(b){return !!b?.booker&&personal()&&active()&&b.players.length===4&&!b.players.some(p=>p.old||p.guest)&&keys13(b).includes(uid)}

function open16(b){return eligible16(b)&&current23(b)&&phase23(b)==="Live"}

function courtBy16(key){let i=key.lastIndexOf("_"),id=key.slice(0,i);return matches[id]&&!matches[id].cancelled?by13(id,+key.slice(i+1)):null}

/* tellen kan vanaf een kwartier voor de begintijd; oude standen blijven gewoon geldig */
function valid16(b,s){return !!(s&&b&&b.booker&&(s.start===start16(b)||s.start===start16(b)-EARLY27)&&b.players.length===4&&Array.isArray(s.players)&&s.players.length===4&&keys13(b).every(u=>s.players.includes(u)))}

function read16(b){const k=id13(b.id,b.n),s=eligible16(b)?sessions16[k]:seen23[k];return valid16(b,s)?s:{match:b.id,n:b.n,players:viewOrder13(b),start:start16(b)-EARLY27,log:"",done:false}}

function tally16(s){
 const orders=[[0,1,2,3],[0,2,1,3],[0,3,1,2]],rounds=[];let a=0,b=0;
 const order=()=>orders[rounds.length%3].map(i=>s.players[i]);
 for(const x of s.log){if(x==="A")a++;else b++;if(a===3||b===3){rounds.push({a,b,p:order(),win:a===3?0:2});a=b=0}}
 return {a,b,rounds,p:order()}
}

function auto16(m,u){
 const b=bookingUnits(m).find(b=>keys13(b).includes(u));if(!b)return null;
 const s=sessions16[id13(m.id,b.n)];if(!valid16(b,s))return null;
 const {rounds}=tally16(s);if(!rounds.length)return null;
 const won=rounds.filter(z=>z.p.slice(z.win,z.win+2).includes(u)).length;return {won,lost:rounds.length-won}
}

function teamNames16(p){return p.map(k=>E(nameOf(k))).join(" &amp; ")}

function field16(p){return '<div class="field13 gameField16">'+p.map(k=>'<div class="seat13" data-who="'+E(k)+'"><i class="sp38" data-sp38="'+E(k)+'">'+avatarMarkup(people[k]||{},nameOf(k))+'</i><span class="tag13">'+E(nameOf(k))+'</span></div>').join("")+'</div>'}

function ticket16(m,b){
 const key=id13(m.id,b.n),back=flip16===key;if(back&&mijnVier37(m))onthoud37(b);const p=eligible16(b)&&open16(b)?tally16(read16(b)).p:viewOrder13(b),can=eligible16(b),amount=cents16(b)/100,go=current23(b)?follow29(b):can&&!online?B("Demo, spring naar "+b.time,"simulate16",key,"go16 wide"):"";
 const route='<a href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(b.club+", Friesland, Nederland")+'" rel="noopener noreferrer" target="_blank">Route</a>';
 return '<section class="ticket16 '+(back?"turned16":"")+'">'+(back?
 '<button class="reverse16" data-action="flip16" data-id="'+E(key)+'" aria-label="Kaartje terugdraaien"><span class="row"><strong>Opstelling'+(isSecond(m)?", baan "+b.n:"")+'</strong><span>'+(amount?money(amount)+" per speler":"")+'</span></span></button>'+field16(p)+'<p class="door31">'+(b.booker===uid?"Jij hebt":E(unitName(b))+" heeft")+' geboekt</p>':
 '<button class="front16" data-action="flip16" data-id="'+E(key)+'" aria-label="'+E(cap13(dt(b.date))+", "+b.time+", "+b.club+". Draai om voor de opstelling")+'"><img class="racket31" src="'+IMG26.limoen+'" alt=""><span class="zin31" data-clock31="'+E(key)+'">'+E(tijdZin31(b))+'</span><strong>'+E(b.time)+'</strong><span class="plek31">'+E(b.club+(isSecond(m)?", baan "+b.n:""))+', <u>tot '+E(end28(b,m))+'</u></span><span class="ticketFaces16">'+b.players.map(p=>'<i class="sp38" data-sp38="'+E(p.key)+'">'+avatarMarkup(people[p.key]||{},p.name)+"</i>").join("")+'</span>'+ticketScore31(b)+'</button>')+
 '<div class="ticketFoot16">'+(go||B("Speelavond bekijken","show",m.id,"go16 wide"))+'<div class="links31"><button data-action="agenda" data-id="'+E(m.id)+'">Agenda</button>'+route+(go?B("Bekijken","show",m.id):"")+'</div></div></section>'
}

function countdown16(b){const now=clock16(b),to=start16(b),end=until23(b),up=ms=>Math.max(0,Math.ceil(ms/60000));
 if(now<to){const min=up(to-now);return min>=1440?"Over "+Math.floor(min/1440)+" d "+Math.floor(min%1440/60)+" u":min>=60?"Over "+Math.floor(min/60)+" u "+min%60+" min":"Over "+min+" min"}
 if(now<end)return up(end-now)+" min resterend";
 return open16(b)?"Uitloop, nog "+up(end+late27(read16(b))*60000-now)+" min":"Speeltijd voorbij"}

async function scoreChange16Stap1(a,x){
 const key=livePage16,b=courtBy16(key);if(!eligible16(b)||!current23(b)||!open16(b)&&!["end16","extend16"].includes(a))throw Error("De speeltijd is voorbij of je speelt niet mee op deze baan.");if(!keeper29(b))throw Error(tellerNaam(b)+" houdt de stand bij.");
 let old=read16(b),s={...old};if(old.done)return;
 if(a==="extend16"){if(open16(b))return;s.extra=15*(1+Math.floor((clock16(b)-until23(b))/900000))}
 else if(a==="undo16")s.log=s.log.slice(0,-1);
 else if(a==="end16"){if(!confirm("Uitslag definitief vastleggen? Aanpassen kan daarna niet meer. Alleen volledige rondes tellen mee."))return;s.done=true}
 else if(["A","B"].includes(x)&&s.log.length<240)s.log+=x;else return;
 if(online){
  const denied=e=>e?.code==="permission-denied";
  try{await putScore27(b,key,old,s)}catch(e){
   if(!denied(e))throw e;
   /* zolang de poort in de database nog de oude tijden heeft */
   const now=clock16(b);
   if(now<start16(b))throw Error("De score opslaan kan vanaf "+b.time+". De teams indelen kan nu al.");
   try{
    if(!old.log&&!old.extra){old={...old,start:start16(b)};s={...s,start:start16(b)}}
    if(now>=until23(b)&&(old.extra||0)<LATE27&&a!=="extend16"){const more={...old,extra:LATE27};await putScore27(b,key,old,more);old=more;s={...s,extra:LATE27}}
    await putScore27(b,key,old,s)
   }catch(e2){throw denied(e2)?Error("De score kan nog niet worden opgeslagen. Net geboekt? Dan werkt het binnen een half uur."):e2}
  }
 }else sessions16[key]=s;
 buzz14();if(a==="point16"&&tally16(s).rounds.length>tally16(old).rounds.length)round21(tally16(s).rounds.at(-1))
}

async function scoreChange16(a,x){const k=livePage16;await scoreChange16Stap1(a,x);if(a==="end16"&&sessions16[k]?.done&&tally16(sessions16[k]).rounds.length)setTimeout(()=>result28(k),350)}

function clockCheck16(){
 if(!loaded||!root||document.hidden||$("modal").open||!personal())return;
 const el=document.getElementById("time16"),b=el?.dataset?.key&&courtBy16(el.dataset.key);
 if(b)el.textContent=countdown16(b);

 const state=boards23().map(b=>b.id+b.n+phase23(b)+(livePage16?Math.ceil((until23(b)-clock16(b))/60000):'')).join('|')+';'+(livePage16?String(open16(courtBy16(livePage16))):allUpcoming().filter(m=>bookedFor(m,uid)).map(m=>m.id+open16(myCourt12(m))+(start16(myCourt12(m))+m.duration*60000>Date.now())).join(","));
 if(state!==lastClock16){lastClock16=state;if(tab==="home"&&!all131&&!busyc)render()}
}

function round21(z){notice('Gewonnen · '+z.p.slice(z.win,z.win+2).map(nameOf).join(' & ')+' · 3–'+Math.min(z.a,z.b)+' · Wissel van partner')}

function results21(s,rounds){if(!rounds.length)return '<section class="end28"><h2>Geen volledige ronde</h2><p>Alleen rondes tot 3 tellen mee.</p></section>';const w=wins28(s),best=top28(w);
 return '<section class="end28"><small>'+(best.length===1?"Winnaar":best.length>3?"Gelijkspel":"Winnaars")+'</small><div class="podium28">'+best.map(x=>avatarMarkup(people[x.u]||{},nameOf(x.u))).join("")+'</div><h2>'+E(names26(best.map(x=>nameOf(x.u))))+'</h2><ol>'+w.map(x=>'<li>'+avatarMarkup(people[x.u]||{},nameOf(x.u))+'<b>'+E(nameOf(x.u))+'</b><span>'+x.won+(x.won===1?" ronde":" rondes")+'</span></li>').join("")+'</ol><button class="main28 wa28" data-result28="'+E(s.match+"_"+s.n)+'">Deel de uitslag</button></section>'
}

function canSee23(b){return !!b?.booker&&personal()&&active()&&b.players.length===4&&!b.players.some(p=>p.old||p.guest)&&clock16(b)>=start16(b)-EARLY27}

function boards23(){return Object.entries(matches).filter(([id,m])=>m.booker&&!m.cancelled).flatMap(([id,m])=>bookingUnits({...m,id})).filter(current23)}

function phase23(b,s=read16(b)){return s.done||!current23(b)?"Eindstand":clock16(b)>=until23(b)+late27(s)*60000?"Tijd voorbij":"Live"}

function sync23(){
 const box=$('score23')
 const next=box?.querySelector('.pair23')?.innerText
 point29(box)
 lastPair23=next
 if(!online||!loaded||zonderNet)return
 const owner=personal()&&active()?uid:''
 if(listenerUid23!==owner){
 for(const off of viewers23.values())off()
 viewers23.clear();for(const k of Object.keys(seen23))delete seen23[k]
 scanSeq21++;listenerUid23=owner;requested23={};scan21='';status21=''
 for(const k of Object.keys(rad23))delete rad23[k]
 }
 const keys=owner&&tab==='home'?boards23().filter(b=>!eligible16(b)).map(b=>id13(b.id,b.n)):[]
 for(const [k,off] of viewers23)if(!keys.includes(k)){off();viewers23.delete(k);delete seen23[k]}
 for(const k of keys)if(!viewers23.has(k)){
 const set=v=>{if(owner===listenerUid23&&viewers23.has(k)){seen23[k]=v;render()}}
 viewers23.set(k,groupRef.collection('games16').doc(k).onSnapshot(d=>set(d.data()||null),()=>set(false)))
 }

}

function liveUI16Stap1(b){
 const s=read16(b),k=livePage16,{a,b:y,p,rounds}=tally16(s),mine=eligible16(b),mode=phase23(b,s),ended=mode==='Eindstand',extra=s.extra||0
 const playing=mode==='Live',keep=mine&&keeper29(b),edit=playing&&keep&&s.log.length<240
 const top='<div class="bar23">'+'<button data-action="exit16" data-id="">'+pijl31(true)+'Home</button>'+'<strong>'+E(b.club)+(b.n>1||b.m?.second?.booker?', baan '+b.n:'')+'</strong>'+(document.fullscreenEnabled?B('Heel scherm','screen16'):'')+'</div>'
 const wrap=x=>'<section id="score23"><div class="inside23">'+top+x+'</div></section>'
 if(!mine&&(!Object.hasOwn(seen23,k)||seen23[k]===false))return wrap('<h2>'+(seen23[k]===false?'Stand niet bereikbaar':'Stand ophalen…')+'</h2>')
 const last=rounds.at(-1),z=!playing&&last&&!a&&!y?last:{p,a,b:y}
 const faces=xs=>'<span class="faces23" aria-hidden="true">'+xs.map(u=>avatarMarkup(people[u]||{},nameOf(u))).join('')+'</span>'
 const side=(n,t)=>'<button class="side23 '+(t>(n?z.a:z.b)?"voor31":"")+'" '+(edit?'data-action="point16" data-id="'+(n?'B':'A')+'"':'disabled')+'><span>'+faces(z.p.slice(n,n+2))+teamNames16(z.p.slice(n,n+2))+'</span><strong>'+t+'</strong><small>'+(edit?'Tik voor een game':ended?'Eindstand':'Team '+(n?'B':'A'))+'</small></button>'
 const remaining=Math.ceil((until23(b)+extra*60000-clock16(b))/60000)
 return wrap('<div class="net23"><i style="width:'+Math.min(100,Math.max(0,100*remaining/(Number(b.duration)+extra)))+'%"></i></div><div class="line23">'+(playing?'<i></i> ':'')+mode+' · Ronde '+(rounds.length+(z===last?0:1))+(playing?' · '+remaining+' min over':'')+'</div>'+
 (!playing&&!ended&&keep?'<div class="ask23">Spelen jullie nog? '+(extra<60?B('Tot '+new Date(until23(b)+900000*(1+Math.floor((clock16(b)-until23(b))/900000))).toLocaleTimeString('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'}),'extend16'):'')+B('Uitslag vastleggen','end16')+'<small>Alleen de scoretijd wordt verlengd.</small></div>':'')+
 '<div class="pair23 '+(ended?"klaar31":"")+'" aria-live="polite">'+side(0,z.a)+side(2,z.b)+'</div>'+
 '<div class="bar23">'+(keep&&playing?(s.log?B('Terugdraaien','undo16'):'')+B('Afronden','end16'):'')+'<span>'+(ended?'Alleen volledige rondes tellen mee.':!playing?'Wachten op de eindstand':!keep?E(tellerNaam(b))+' houdt de stand bij':s.log.length>=240?'Limiet bereikt · rond af':last&&!a&&!y?'Wissel van partner · '+last.a+' – '+last.b:'Eerste tot 3 · daarna wisselen')+'</span></div>'+
 (!mine&&!s.log&&!ended?'<p>Nog geen games ingevoerd.</p>':'')+
 (ended?results21(s,rounds):mine?scheme34(s):'')+
 rounds.slice().reverse().map((r,i)=>'<div class="bar23"><span>R'+(rounds.length-i)+' · '+teamNames16(r.p.slice(0,2))+'</span><b>'+r.a+' – '+r.b+'</b><span>'+teamNames16(r.p.slice(2))+'</span></div>').join(''))
}

const k31=b=>id13(b.id,b.n);

function liveUI16Stap2(b){
 let html=liveUI16Stap1(b);const s=read16(b),now=clock16(b),box=teams27(b);
 if(phase23(b,s)==="Live"){
  const text=countdown16(b).replace("Over ","start over ").replace("min resterend","min over").replace("Uitloop","uitloop");
  html=html.replace(/ · -?\d+ min over<\/div>/," · "+text+"</div>").replace(/<i style="width:[^"]*%"><\/i>/,'<i style="width:'+(now<start16(b)?100:now>=until23(b)?0:Math.round(100*(until23(b)-now)/(until23(b)-start16(b))))+'%"></i>')
 }
 if(box&&geteld31[k31(b)])html=html.replace(/<div class="bar23">(?=<button[^>]*data-action="end16")/,'<div class="bar23"><button data-teams31="'+E(k31(b))+'">Teams wijzigen</button>');
 return box&&!geteld31[k31(b)]?html.replace(/<div class="pair23 ?"[\s\S]*$/,()=>box+'</div></section>'):html}

/* kan de boeker het niet doen, dan neemt een ander het over op zijn eigen telefoon */
function liveUI16(b){
 const html=liveUI16Stap2(b),k=id13(b.id,b.n);if(!eligible16(b)||!keys13(b).includes(b.booker)||phase23(b)==="Eindstand")return html;
 const t=tellerVan(b),mine=t===uid,own=b.booker===uid;if(own&&mine)return html;
 const who=E(tellerNaam(b)),boeker=E(unitName(b));
 const box=mine?'<p>Jij houdt nu de stand bij.</p><button data-take29="back">Teruggeven aan '+boeker+'</button>':asking29===k?'<p>Neem het alleen over als '+who+' het niet kan doen.</p><div><button data-take29="yes" class="yes29">Ja, ik doe het</button><button data-take29="no">Annuleren</button></div>':'<p>'+who+' houdt de stand bij.</p><button data-take29="'+(own?"back":"ask")+'">'+(own?"Terugnemen":"Overnemen")+'</button>';
 return html.replace("<span>"+who+" houdt de stand bij</span>","").replace("<span>Wachten op de eindstand</span>",mine?"":"<span>Wachten op de eindstand</span>").replace(/<details class="schedule34"|<\/div><\/section>$/,x=>'<div class="take29">'+box+'</div>'+x)}

async function putScore27(b,key,old,s){
 const ref=groupRef.collection("games16").doc(key);
 await db.runTransaction(async tx=>{
  const t=tellersAan?(await tx.get(groupRef.collection("tellers").doc(key))).data()?.uid:"";
  if(t&&t!==uid&&keys13(b).includes(t))throw Error(nameOf(t)+" houdt nu de stand bij.");
  const d=(await tx.get(matchRef(b.id))).data(),prev=(await tx.get(ref)).data(),court=d&&!d.cancelled&&bookingUnit({...d,id:b.id},b.n);
  if(!eligible16(court)||!current23(court)||!valid16(court,s)||prev&&((prev.extra||0)!==(old.extra||0)||!valid16(court,prev)||prev.log!==old.log||prev.done!==old.done||prev.players.join()!==old.players.join())||!prev&&(old.log||old.extra))throw Error("De stand is net gewijzigd. Kijk even en tik opnieuw.");
  tx.set(ref,s)
 })
}

function teams27(b){
 const k=id13(b.id,b.n);if(!eligible16(b)||!keeper29(b)||!open16(b)||valid16(b,sessions16[k]))return "";
 const p=viewOrder13(b);
 return '<section class="teams27"><h3>Wie speelt met wie?</h3><div class="pairs27">'+[0,2].map(n=>'<div><small>Team '+(n?"B":"A")+'</small>'+p.slice(n,n+2).map((u,i)=>'<button data-who29="'+E(u)+'" data-swap27="'+(n+i)+'" aria-pressed="'+(pick27===n+i)+'">'+avatarMarkup(people[u]||{},nameOf(u))+'<b>'+E(nameOf(u))+'</b></button>').join("")+'</div>').join('<i aria-hidden="true">vs</i>')+'</div><p>'+(pick27<0?"Tik twee spelers aan om ze te wisselen.":"Tik nu de speler aan met wie "+E(nameOf(p[pick27]))+" wisselt.")+'</p><button data-draw27>Loot de teams</button><button class="start31" data-start31="'+E(k)+'">Begin met tellen</button></section>'
}

async function setTeams27(b,order){
 const k=id13(b.id,b.n);draftStamp13=stamp13(b);draft13=order;edit13=k;
 try{await saveTeam13(b.id,b.n)}finally{edit13="";pick27=-1}
}

function draw28(){const c=crop28;if(!c)return;const s=c.base*c.zoom,w=c.img.naturalWidth*s,h=c.img.naturalHeight*s;c.x=Math.min(0,Math.max(320-w,c.x));c.y=Math.min(0,Math.max(320-h,c.y));const g=c.cv.getContext("2d");g.setTransform(2,0,0,2,0,0);g.fillStyle="#fff";g.fillRect(0,0,320,320);g.imageSmoothingQuality="high";g.drawImage(c.img,c.x,c.y,w,h)}

async function result28(key){
 const b=courtBy16(key);if(!b||!tally16(read16(b)).rounds.length)return notice("Er is nog geen volledige ronde gespeeld.");
 modal('<div class="sheet28 win28">'+head("De uitslag")+'<div class="shot28" id="shot28"><p>Kaart maken…</p></div><button class="main28 wa28" id="share28" disabled>Deel in WhatsApp</button><p class="lead28" id="tip28"></p>'+na39(b)+'</div>');
 const {c,line}=await card28(key),el=$("shot28");if(!el)return;
 const img=new Image;img.alt="Uitslagkaart: "+line;img.src=c.toDataURL("image/png");el.replaceChildren(img);reveal29(img,wins28(read16(b)).length);vulNa39(b);
 c.toBlob(x=>{blob28={file:new File([x],"padel-uitslag.png",{type:"image/png"}),line};const s=$("share28");if(s)s.disabled=false},"image/png")
}

/* wie de stand bijhoudt staat in de database, zodat alle vier de telefoons hetzelfde zien */
function tellerVan(b){const k=id13(b.id,b.n),t=tellers[k]?.uid;if(t&&keys13(b).includes(t))return t;if(!tellersAan&&taken29[k]===uid)return uid;return keys13(b).includes(b.booker)?b.booker:""}

function tellerNaam(b){const t=tellerVan(b);return t?nameOf(t):unitName(b)}

function keeper29(b){if(!b)return false;const t=tellerVan(b);return !t||t===uid}

async function neemTellen(b,over){
 const k=id13(b.id,b.n);
 if(online)try{
  const ref=groupRef.collection("tellers").doc(k);
  if(over)await ref.set({uid,at:serverTime()});else await ref.delete();
  tellersAan=true;if(over)tellers[k]={uid,at:Date.now()};else delete tellers[k];
  notice(over||b.booker===uid?"Jij houdt vanaf nu de stand bij.":unitName(b)+" houdt de stand weer bij.");return
 }catch(e){if(e?.code!=="permission-denied")throw e;if(tellersAan)throw Error("Overnemen lukt nog niet. Net geboekt? Dan werkt het binnen een half uur.")}
 /* zolang de nieuwe databaseregels nog niet aan staan: alleen op deze telefoon */
 if(over)taken29[k]=uid;else delete taken29[k];try{localStorage.setItem("pm-keep29",JSON.stringify(taken29))}catch{}
 notice(over?"Jij houdt vanaf nu de stand bij. Spreek dit even af met de rest.":unitName(b)+" houdt de stand weer bij.")
}

function follow29(b,cls="go16 wide"){
 const s=read16(b),mode=phase23(b,s),mine=eligible16(b)&&keeper29(b);
 return B(mode==="Eindstand"?"Bekijk uitslag":mine?mode==="Live"?"Stand bijhouden":"Uitslag vastleggen":"Stand volgen","live16",id13(b.id,b.n),cls)
}
