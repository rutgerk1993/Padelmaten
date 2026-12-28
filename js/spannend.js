"use strict";
/* Wat is er nieuw? Het nieuwsregeltje, spelers die op de kaart landen, en de geheime teams */

/* ---------- sinds je vorige bezoek ---------- */
let bezoek37Nu=null,rij37=[],klok37=0,stap37=false,weg37=0,gehaald37="",zonder37=0;
const BEZOEK37=600000,sleutel37=()=>"pm-bezoek37|"+uid;
/* wie staat waar op de lijst; alleen avonden die nog komen */
const wie37=()=>Object.fromEntries(allUpcoming().map(m=>[m.id,Object.keys(m.signups||{}).filter(u=>people[u]?.active!==false)]));
const nieuwe37=(was,nu)=>Object.entries(nu).flatMap(([id,a])=>a.filter(u=>u!==uid&&!(was[id]||[]).includes(u)).map(u=>({id,u})));
function bewaar37(){if(bezoek37Nu)try{localStorage.setItem(sleutel37(),JSON.stringify({at:Date.now(),wie:bezoek37Nu.wie,nieuw:bezoek37Nu.nieuw}))}catch{}}

/* vóór het tekenen: is er iets veranderd op de lijsten? */
function kijk37(){
 if(!loaded||booting30||!personal()||!active()||nogNiet36()||zonderNet)return;
 const wie=wie37();
 if(bezoek37Nu?.uid!==uid){
  let o=null;try{o=JSON.parse(localStorage.getItem(sleutel37())||"null")}catch{}
  const door=o&&Date.now()-o.at<BEZOEK37,nieuw=o?.wie?[...(door&&Array.isArray(o.nieuw)?o.nieuw:[]),...nieuwe37(o.wie,wie)]:[];
  bezoek37Nu={uid,wie,nieuw};
  const d=tab==="home"&&!focusMatch&&!all131&&!livePage16?select15(page15(),list20()):"",m=d&&selectMatch15(d);
  /* op de kaart die je ziet komen ze één voor één binnen */
  if(m&&!door&&!calm26())rij37=nieuw.filter(x=>x.id===m.id&&roster(m).players.some(p=>p.key===x.u)).slice(0,4);
  zonder37=performance.now()
 }else{
  const erbij=nieuwe37(bezoek37Nu.wie,wie);if(!erbij.length&&JSON.stringify(wie)===JSON.stringify(bezoek37Nu.wie))return;
  bezoek37Nu.nieuw.push(...erbij);bezoek37Nu.wie=wie
 }
 bezoek37Nu.nieuw=bezoek37Nu.nieuw.filter(x=>wie[x.id]?.includes(x.u));bewaar37()
}

/* de opstelling zoals hij nu op Home te zien is: wie nog moet landen, telt nog even niet mee */
function zicht37(m){
 const r=m&&roster(m);if(!r||!rij37.length)return r;
 return {...r,players:r.players.filter(p=>!rij37.some(x=>x.id===m.id&&x.u===p.key))}
}

/* na het tekenen: de volgende speler landt zodra de vorige beweging klaar is */
function na37(){
 stap37=false;if(tab!=="home"||livePage16)om37="";
 if(!rij37.length||klok37)return;
 klok37=setTimeout(()=>{
  klok37=0;if(!rij37.length)return;
  if(document.hidden||calm26()||tab!=="home"||focusMatch||all131||!$("card15")||performance.now()-zonder37>12000){rij37=[];render();return}
  if(performance.now()<hold26||$("modal").open){na37();return}
  rij37.shift();stap37=true;render()
 },Math.max(260,hold26-performance.now()+140))
}
/* wie zelf iets doet, hoeft niet te wachten */
document.addEventListener("pointerdown",()=>{if(rij37.length&&performance.now()-zonder37>400){clearTimeout(klok37);klok37=0;rij37=[];setTimeout(render,420)}},true);
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){weg37=Date.now();if(bezoek37Nu)bewaar37();return}
 if(weg37&&Date.now()-weg37>BEZOEK37&&bezoek37Nu){bezoek37Nu=null;rij37=[];zonder37=performance.now();if(loaded&&!booting30&&!$("modal").open)render()}
});

/* de eerste dag in deze week waar iemand nieuw is */
const nieuwDag37=week=>{const a=(bezoek37Nu?.nieuw||[]).map(x=>matches[x.id]).filter(m=>m&&!m.cancelled&&!matchFinished(m)&&week.includes(m.date)).map(m=>m.date).sort();return a[0]||""};

/* ---------- het nieuwsregeltje boven de week ---------- */
const dag37=d=>d===today()?"Vandaag":d===shift(today(),1)?"Morgen":cap13(dt(d,d<shift(today(),7)?{weekday:"long"}:{weekday:"long",day:"numeric",month:"long"}));
const plek37=n=>n===1?"nog één plek":"nog "+(["","","twee","drie","vier","vijf","zes","zeven","acht"][n]||n)+" plekken";
const week37=()=>Math.floor(dateObj(today())/6048e5);
const kies37=(a,n=0)=>a[(week37()+n)%a.length];
const vierde37=m=>seatCount24(m)===4?"een vierde":"nog één speler";

/* de laatste gespeelde avond, met de stand als die er is */
function laatste37(){
 const m=Object.entries(matches).map(([id,m])=>({...m,id})).filter(m=>m.booker&&!m.cancelled&&m.date>=shift(today(),-7)&&matchFinished(m)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))[0];if(!m)return null;
 const b=myCourt12(m),k=b&&id13(m.id,b.n);if(!b?.booker)return null;
 const s=game29(b,k);
 /* was ik er niet bij, dan haalt de app die ene stand één keer op */
 if(!s&&online&&groupRef&&!zonderNet&&!voorlopig36&&!(k in other29)&&gehaald37!==k&&!keys13(b).includes(uid)){gehaald37=k;groupRef.collection("games16").doc(k).get().then(d=>{other29[k]=d.data()||null;if(other29[k]&&tab==="home")render()},()=>{})}
 if(!s)return null;const n=tally16(s).rounds.length;return n?{m,n,w:wins28(s)}:null
}

/* één regel, altijd iets wat echt zo is: {wie, kop, sub, dag} */
/* alleen de voornaam, behalve als er twee zo heten */
const naam37=u=>kort37({key:u,name:nameOf(u)});
function kort37(p){const v=String(p.name).trim().split(/\s+/)[0]||p.name;return Object.entries(people).some(([k,x])=>k!==p.key&&x?.active!==false&&String(x?.name||"").trim().split(/\s+/)[0].toLowerCase()===v.toLowerCase())?p.name:v}

function nieuws37(){
 if(!personal()||!active())return null;
 const ik=u=>u===uid,lijst=allUpcoming().sort((a,b)=>a.date.localeCompare(b.date)).map(m=>{const r=zicht37(m),cap=seatCount24(m);return {m,r,p:r.players,cap,over:cap-r.players.length,mij:!!m.signups?.[uid],dag:dag37(m.date)}}),
  uit=(wie,kop,sub,m)=>({wie:wie.slice(0,3),kop,sub,dag:m?.date||""}),anderen=x=>x.p.filter(p=>!ik(p.key));
 /* 1. er is iemand bij gekomen */
 const nw=(bezoek37Nu?.nieuw||[]).filter(x=>!rij37.includes(x));
 for(const x of lijst){
  const a=x.p.filter(p=>nw.some(y=>y.id===x.m.id&&y.u===p.key));if(!a.length)continue;
  return uit(a.map(p=>p.key),a.length>3?a.length+" nieuwe spelers":names26(a.map(kort37))+(a.length>1?" doen mee":" doet mee"),x.dag+(x.over<=0?" is compleet"+(x.mij&&!x.m.booker?". Nu nog een baan":""):x.over===1&&!x.mij?", nog één plek. Pak jij hem?":", "+plek37(x.over)),x.m)
 }
 const net=laatste37(),vers=net&&net.m.date>=shift(today(),-2);
 const stand=()=>{
  const {m,n,w}=net,top=top28(w),laag=w.at(-1),r=n===1?" ronde":" rondes",jij=top.length===1&&ik(top[0].u);
  if(top.length===4)return uit(top.map(x=>x.u),"Alles gelijk na "+n+r,"Dat vraagt om een beslissing.",m);
  if(top.length>1)return uit(top.map(x=>x.u),names26(top.map(x=>ik(x.u)?"Jij":naam37(x.u)))+" wonnen het vaakst","Wie haalt ze van hun plek?",m);
  if(!jij&&laag.won===0&&!ik(laag.u)&&w.filter(x=>!x.won).length===1&&week37()%2)return uit([laag.u],naam37(laag.u)+" won geen enkele ronde",kies37(["Dat vraagt om revanche.","Tijd om iets recht te zetten."]),m);
  return uit([top[0].u],(jij?"Jij":naam37(top[0].u))+" won "+top[0].won+" van de "+n+r,jij?kies37(["De rest wil revanche.","Wie haalt jou van je plek?"]):kies37(["Wie houdt "+naam37(top[0].u)+" de volgende keer tegen?","Dat laat je toch niet gebeuren?","Tijd voor revanche."]),m)
 };
 if(vers)return stand();
 /* 2. er ontbreekt nog één speler */
 const een=lijst.find(x=>x.over===1&&!x.mij),mijn=lijst.find(x=>x.over===1&&x.mij);
 if(een){const a=anderen(een);return uit(a.map(p=>p.key),een.dag+" zoekt "+vierde37(een.m),een.cap===4?kies37(["Durf jij het op tegen "+names26(a.map(kort37))+"?",names26(a.map(kort37))+" staan al klaar.","Wie te laat is, kijkt toe."]):"Wie te laat is, kijkt toe.",een.m)}
 /* 3. jouw groep is compleet, de teams zijn nog geheim */
 const geheim=lijst.find(x=>x.mij&&geheim37(x.m));
 if(geheim)return uit(anderen(geheim).map(p=>p.key),geheim.dag+": de teams zijn geloot","Met wie begin jij op de baan?",geheim.m);
 if(mijn)return uit(anderen(mijn).map(p=>p.key),mijn.dag+" zoekt "+vierde37(mijn.m),kies37(["Wie durft het op te nemen tegen jullie?","Wie haal jij erbij?"]),mijn.m);
 if(net)return stand();
 /* 4. de allereerste keer */
 const eerste=lijst.find(x=>x.p.length>1);
 if(eerste&&!vanafDag&&!Object.values(matches).some(m=>m.booker&&!m.cancelled&&matchFinished(m)))return uit(anderen(eerste).map(p=>p.key),"De eerste match komt eraan",eerste.dag+(eerste.over>0?", "+plek37(eerste.over):". Wie pakt de eerste winst?"),eerste.m);
 /* 5. er staan al spelers klaar */
 const open=lijst.find(x=>x.over>0&&anderen(x).length);
 if(open){const a=anderen(open),n=names26(a.map(kort37));return uit(a.map(p=>p.key),a.length>1?n+" zoeken tegenstanders":"Wie durft het op tegen "+n+"?",open.dag+", "+plek37(open.over)+(open.mij?"":kies37([".",". Doe jij mee?"])),open.m)}
 const alleen=lijst.find(x=>x.over>0&&x.mij);if(alleen)return uit([uid],"Jij staat klaar. Nu de rest nog",alleen.dag+", "+plek37(alleen.over),alleen.m);
 if(lijst.some(x=>x.p.length))return null;
 return uit([],kies37(["Wie opent de week?","Wie durft als eerste?"]),"Nog niemand staat op de lijst.",null)
}

function regel37(){
 const x=nieuws37();if(!x)return "";
 const wie=x.wie.length?'<span class="wie37" aria-hidden="true">'+x.wie.map(u=>avatarMarkup(people[u]||{},nameOf(u))).join("")+'</span>':'<span class="wie37" aria-hidden="true"><span class="avatar bal37"><img src="'+IMG26.ball+'" alt=""></span></span>',t=wie+'<span><b>'+E(x.kop)+'</b><small>'+E(x.sub)+'</small></span>',nu=x.dag>=today();
 return nu?'<button class="nieuws37" id="nieuws37" data-action="nieuws37" data-id="'+E(x.dag)+'">'+t+'</button>':'<div class="nieuws37" id="nieuws37">'+t+'</div>'
}

/* tik op het nieuws: naar die dag, en staat die er al, dan de avond openen */
function naarNieuws37(d){
 const card=$("card15"),i=days().indexOf(d);if(i<0)return;
 if(card?.dataset.day===d){const k=card.querySelector(".open28")||document.querySelector('.ticketFoot16 [data-action="show"]');k?.click();return}
 if(page15().includes(d))return dayPick15(d);
 offset15=Math.floor(i/7);week13=d;choice15="";render()
}

/* ---------- de week: vier blokjes per dag ---------- */
function blok37(n,cap,mijn){
 return '<span class="pp37 '+(cap>4?"dubbel37 ":"")+(n>=cap?"vol37 ":"")+(mijn?"mijn37":"")+'" aria-hidden="true">'+Array.from({length:cap},(_,i)=>'<u'+(i<n?' class="v37"':'')+'></u>').join("")+'</span>'
}

/* ---------- de teams: voor iedereen dezelfde loting, zonder dat er iets bewaard hoeft te worden ----------
   Uit de avond en de vier namen volgt altijd dezelfde uitkomst. Valt er iemand af of komt er
   een ander bij, dan zijn het andere namen en is er dus vanzelf opnieuw geloot. */
function loot37(id,n,spelers){
 if(spelers.length!==4||new Set(spelers).size!==4)return spelers;
 const p=[...spelers].sort();let h=2166136261;for(const c of id+"|"+n+"|"+p.join())h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 h=Math.imul(h^h>>>15,2246822507)>>>0;h=(h^h>>>13)>>>0;
 let o=[[0,1,2,3],[0,2,1,3],[0,3,1,2]][h%3];h=h>>>4;
 if(h&1)o=[o[2],o[3],o[0],o[1]];if(h&2)o=[o[1],o[0],o[2],o[3]];if(h&4)o=[o[0],o[1],o[3],o[2]];
 return o.map(i=>p[i])
}

let gezien37=[],om37="",draai37=false;
try{const x=JSON.parse(localStorage.getItem("pm-teams37")||"[]");if(Array.isArray(x))gezien37=x}catch{}
const teamSleutel37=b=>id13(b.id,b.n)+"|"+keys13(b).sort().join();
const wist37=b=>gezien37.includes(teamSleutel37(b));
function onthoud37(b){const k=teamSleutel37(b);if(gezien37.includes(k))return;gezien37=[...gezien37,k].slice(-40);try{localStorage.setItem("pm-teams37",JSON.stringify(gezien37))}catch{}}
/* mijn baan als die vol is */
function mijnVier37(m){if(!m||!personal())return null;const b=myCourt12(m);return b&&b.players.length===4&&keys13(b).includes(uid)?b:null}
const geheim37=m=>{const b=mijnVier37(m);return !!b&&!b.booker&&!wist37(b)};
/* zolang jij de teams nog niet hebt omgedraaid, verklapt de baan ze niet */
function volgorde37(b){return !b.booker&&b.players.length===4&&personal()&&keys13(b).includes(uid)&&!wist37(b)?keys13(b):viewOrder13(b)}

function teamKaart37(m,b,d){
 let p=viewOrder13(b);if(p.indexOf(uid)>1)p=[p[2],p[3],p[0],p[1]];if(p[1]===uid)p=[p[1],p[0],p[2],p[3]];
 const dicht=!wist37(b),naam=u=>kort37(b.players.find(x=>x.key===u)||{key:u,name:nameOf(u)}),
  een=u=>'<span class="sp37" data-sp37="'+E(u)+'"><span class="kop37">'+avatarMarkup(people[u]||{},naam(u))+(dicht?'<i class="dicht37">?</i>':"")+'</span><b>'+E(naam(u))+'</b></span>',paar=(x,y)=>'<div class="paar37">'+een(x)+een(y)+'</div>';
 return '<section id="card15" data-day="'+d+'" class="teams37" data-state="teams" aria-live="polite" aria-label="'+E("Jij begint met "+naam(p[1])+" tegen "+naam(p[2])+" en "+naam(p[3]))+'"><span class="pil37">'+E(cap13(dt(d,{weekday:"long"})))+': de teams zijn geloot</span>'+paar(p[0],p[1])+'<div class="tegen37"><span>tegen</span></div>'+paar(p[2],p[3])+'<p>Zo begin je. Daarna wissel je elke ronde van partner.</p><div class="ops28">'+(!m.booker&&canBook(m,1)?B("Zoek een baan","find11",m.id):"")+B("Terug","terug37",m.id,"outline")+'</div></section>'
}

/* de kaart draait om; de eerste keer komen de spelers één voor één tevoorschijn */
function draaiTeams37(id,open){
 const m=one13(id),b=mijnVier37(m);if(open&&!b)return;
 const kaart=$("card15"),nieuw=open&&!wist37(b),klaar=()=>{
  const k=$("card15");om37=open?id:"";hold26=0;clearTimeout(pend26);
  k?.getAnimations?.().forEach(a=>a.cancel());draai37=true;try{render()}finally{draai37=false}
  if(open)onthoud37(b);
  const c=$("card15");if(!c||calm26()){c?.querySelectorAll(".dicht37").forEach(e=>e.remove());return}
  const boven=box26(c).top-70,over=box26(c).bottom-innerHeight+96,dy=boven<0?boven:Math.max(0,Math.min(over,boven));if(open&&dy)window.scrollBy({top:dy,behavior:"smooth"});
  busy26(nieuw?2700:420);play26(c,[{transform:"perspective(1100px) rotateY("+(open?90:-90)+"deg) scale(.96)"},{transform:"none"}],420,0,"cubic-bezier(.2,.8,.3,1)","both");
  if(!nieuw)return;
  c.querySelectorAll(".sp37").forEach((e,i)=>{
   const t=[560,1130,1800,1800][i],over=e.querySelector(".dicht37"),av=e.querySelector(".avatar");
   after29(play26(over,[{transform:"none"},{transform:"rotateY(90deg)"}],190,t,"ease-in","both"),()=>over.remove());
   play26(av,[{transform:"rotateY(-90deg)"},{transform:"scale(1.14)",offset:.55},{transform:"none"}],440,t+190,"ease-out");
   play26(e.querySelector("b"),[{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],320,t+300,out29);
   if(i<3)setTimeout(buzz14,t+190)
  })
 };
 if(calm26()||!kaart)return klaar();
 busy26(700);const a=play26(kaart,[{transform:"none"},{transform:"perspective(1100px) rotateY("+(open?-90:90)+"deg) scale(.96)"}],260,0,"ease-in","both");a?a.finished.then(klaar,klaar):klaar()
}

/* op de speeldag zelf: de spelers lopen naar hun plek */
function toonBaan37(id){
 const b=mijnVier37(one13(id));if(!b)return;
 const van=new Map([...document.querySelectorAll(".courtScene25 [data-seat-who]")].map(e=>[e.dataset.seatWho,box26(e)]));
 onthoud37(b);buzz14();render();if(calm26())return;busy26(800);
 for(const e of document.querySelectorAll(".courtScene25 [data-seat-who]")){const a=van.get(e.dataset.seatWho),n=box26(e);if(a)play26(e,[{translate:(a.left-n.left)+"px "+(a.top-n.top)+"px",scale:"1.06"},{translate:"0 0",scale:"1"}],700,0,soft29)}
}

function doe37(a,id){
 if(a==="nieuws37")naarNieuws37(id);
 else if(a==="teams37")draaiTeams37(id,true);
 else if(a==="terug37")draaiTeams37(id,false);
 else if(a==="baan37")toonBaan37(id)
}

/* ---------- kleur van de kaart ---------- */
/* bij drie of vier spelers stroomt de nieuwe kleur vanaf de laatste speler over de kaart */
const golf37=(was,nu)=>was&&was!==nu&&["near","full"].some(x=>x===was||x===nu);
/* zolang de oude kleur er nog ligt, houdt de tekst de kleur die daarbij past */
function tekst37(card,was,ms){if(calm26()||!card||was===card.dataset.state)return;const k=was==="near"?"nacht37":"dag37";card.classList.add(k);setTimeout(()=>card.classList.remove(k),ms)}
/* het blokje van de nieuwe speler licht op */
function blokje37(day,delay){
 const a=document.querySelectorAll('#strip15 [data-id="'+day+'"] .pp37 u.v37'),e=[...a].at(-1);
 play26(e,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.4)",opacity:1,offset:.55},{transform:"none",opacity:1}],480,delay,"ease-out");
 if(a.length&&e.parentElement.classList.contains("vol37"))a.forEach((x,i)=>x!==e&&play26(x,[{transform:"none"},{transform:"scale(1.3)"},{transform:"none"}],320,delay+380+(a.length-i)*70,"ease-in-out"))
}
