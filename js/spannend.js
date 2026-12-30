"use strict";
/* Wat is er nieuw? Het nieuwsregeltje, spelers die op de kaart landen, en de geheime teams */

/* ---------- sinds je vorige bezoek ---------- */
let bezoek37Nu=null,rij37=[],klok37=0,stap37=false,weg37=0,zonder37=0;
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

const plek37=n=>n===1?"nog één plek":"nog "+(["","","twee","drie","vier","vijf","zes","zeven","acht"][n]||n)+" plekken";
/* alleen de voornaam, behalve als er twee zo heten */
const naam37=u=>kort37({key:u,name:nameOf(u)});
function kort37(p){const v=String(p.name).trim().split(/\s+/)[0]||p.name;return Object.entries(people).some(([k,x])=>k!==p.key&&x?.active!==false&&String(x?.name||"").trim().split(/\s+/)[0].toLowerCase()===v.toLowerCase())?p.name:v}

/* ---------- de week: een ring om de dag, met een stukje per speler ---------- */
const GAT42=6.6;
/* n van cap spelers; geboekt is een dicht rondje */
function ring42(n,cap,mijn,boek){
 const L=100/cap,g=cap>4?4.6:GAT42,c='<circle cx="22" cy="22" r="19.6" pathLength="100"';
 return '<span class="ring42 '+(mijn?"mijn42 ":"")+(boek?"boek42":n>=cap?"vol43":"")+'" aria-hidden="true"><i class="schijf42"></i><svg viewBox="0 0 44 44"><g class="spoor42">'+c+' stroke-dasharray="'+(L-g)+' '+g+'" stroke-dashoffset="'+-g/2+'"/></g>'+Array.from({length:boek?cap:Math.min(n,cap)},(_,i)=>c+' class="deel42" stroke-dasharray="'+(L-g)+' 100" stroke-dashoffset="'+-(i*L+g/2)+'"/>').join("")+'</svg><u class="puls42"></u></span>'
}
/* alleen een woordje als er iets te doen of te weten is; hoeveel er nog bij moeten zie je aan de ring */
const woord42=(m,b,n,cap)=>n?b?.booker?b.time:n<cap?"":"boek":"";

/* de ring loopt vol als er iemand bij komt, en tekent zichzelf als je een week voor het eerst ziet */
let vorig42={};
const knop42=d=>document.querySelector('#strip15 .week13>button[data-id="'+d+'"]');
function deel42(e,t,d=620){
 const a=e?.getAttribute("stroke-dasharray");if(!a)return;const l=Number(a.split(" ")[0]);
 play26(e,[{strokeDasharray:"0.01 100",opacity:0},{strokeDasharray:l*.06+" 100",opacity:1,offset:.06},{strokeDasharray:l+" 100",opacity:1}],d,t,"cubic-bezier(.3,0,.15,1)")
}
function woordOp42(k,t){play26(k?.querySelector(".woord42"),[{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"none"}],420,t,zacht38)}
function groei42(day,delay){
 const k=knop42(day),e=[...k?.querySelectorAll(".deel42")||[]].at(-1);if(!e)return;deel42(e,delay,560);woordOp42(k,delay+260);
 play26(k.querySelector(".puls42"),[{opacity:0,transform:"scale(.8)"},{opacity:.85,transform:"scale(1)",offset:.35},{opacity:0,transform:"scale(1.36)"}],820,delay+260,"ease-out")
}
/* geboekt: de ring draait dicht en wordt een vol rondje */
function dicht42(day,delay,kaart=false){
 const k=knop42(day),r=k?.querySelector(".ring42.boek42");if(!r||calm26())return;const svg=r.querySelector("svg"),d=[...r.querySelectorAll(".deel42")],L=100/d.length;
 play26(svg,[{opacity:1,transform:"rotate(-90deg)"},{opacity:1,transform:"rotate(0deg)",offset:.72},{opacity:0,transform:"rotate(0deg)"}],760,delay,"cubic-bezier(.45,0,.15,1)");
 for(const e of d)play26(e,[{},{strokeDasharray:L+.6+" 100",offset:.6},{strokeDasharray:L+.6+" 100"}],760,delay,"ease-in-out");
 play26(r.querySelector(".schijf42"),[{opacity:0,transform:"scale(.9)"},{opacity:1,transform:"scale(1.07)",offset:.6},{opacity:1,transform:"none"}],460,delay+(kaart?170:430),"ease-out");woordOp42(k,delay+(kaart?380:560))
}
function ringen42(overslaan){
 const rij=[...document.querySelectorAll("#strip15 .week13>button")];if(!rij.length)return;const nu={};
 rij.forEach((k,i)=>{
  const d=k.dataset.id,delen=[...k.querySelectorAll(".deel42")],boek=!!k.querySelector(".boek42"),n=boek?99:delen.length,was=vorig42[d];nu[d]=n;if(!n||was===n||d===overslaan)return;
  if(was>0){if(boek)dicht42(d,60);else if(n>was)groei42(d,60);return}
  if(boek){dicht42(d,180+i*60);play26(k.querySelector(".woord42"),[{opacity:0},{opacity:1}],380,700+i*60,"linear")}
  else{delen.forEach((e,j)=>deel42(e,180+i*60+j*110));play26(k.querySelector(".spoor42"),[{opacity:0},{opacity:1}],360,80+i*60,"linear");woordOp42(k,420+i*60)}
 });
 vorig42={...vorig42,...nu}
}
/* de baan is net geboekt terwijl je naar de kaart kijkt: eerst de ring, dan stroomt het groen over de kaart */
function geboekt42(before){
 const c=$("card15");if(calm26()||!c||!before.old||before.day!==c.dataset.day||!licht42(c.dataset.state)||licht42(before.state)||before.old===c)return false;
 for(const a of c.getAnimations({subtree:true}))if(!a.animationName)a.cancel();
 dagWissel38(before.old,before.day,before.day);dicht42(before.day,0,true);vorig42[before.day]=99;return true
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
 const oud=$("card15"),nieuw=open&&!wist37(b);if(oud)oud.dataset.h38=oud.offsetHeight;
 om37=open?id:"";hold26=0;clearTimeout(pend26);draai37=true;try{render()}finally{draai37=false}
 if(open)onthoud37(b);
 const c=$("card15");if(!c||calm26()){c?.querySelectorAll(".dicht37").forEach(e=>e.remove());return}
 const boven=box26(c).top-70,over=box26(c).bottom-innerHeight+96,dy=boven<0?boven:Math.max(0,Math.min(over,boven));if(open&&dy)window.scrollBy({top:dy,behavior:"smooth"});
 if(oud)dagWissel38(oud,open?0:1,open?1:0);busy26(nieuw?3000:820);
 if(!nieuw)return;
 c.querySelectorAll(".sp37").forEach((e,i)=>{
  const t=[880,1420,2060,2060][i],over=e.querySelector(".dicht37"),av=e.querySelector(".avatar");
  after29(play26(over,[{transform:"none"},{transform:"rotateY(90deg)"}],190,t,"ease-in","both"),()=>over.remove());
  play26(av,[{transform:"rotateY(-90deg)"},{transform:"scale(1.14)",offset:.55},{transform:"none"}],480,t+190,"ease-out");
  play26(e.querySelector("b"),[{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],360,t+300,zacht38);
  if(i<3)setTimeout(buzz14,t+190)
 })
}

/* op de speeldag zelf: de spelers lopen naar hun plek */
function toonBaan37(id){
 const b=mijnVier37(one13(id));if(!b)return;
 const van=new Map([...document.querySelectorAll(":is(.courtScene25,.wie43) [data-seat-who]")].map(e=>[e.dataset.seatWho,box26(e)]));
 onthoud37(b);buzz14();render();if(calm26())return;busy26(800);
 for(const e of document.querySelectorAll(":is(.courtScene25,.wie43) [data-seat-who]")){const a=van.get(e.dataset.seatWho),n=box26(e);if(a)play26(e,[{translate:(a.left-n.left)+"px "+(a.top-n.top)+"px",scale:"1.06"},{translate:"0 0",scale:"1"}],700,0,soft29)}
}

function doe37(a,id){
 if(a==="teams37")draaiTeams37(id,true);
 else if(a==="terug37")draaiTeams37(id,false);
 else if(a==="baan37")toonBaan37(id);
 else if(a==="namen37")namen39()
}

/* ---------- kleur van de kaart ---------- */
/* een andere kleur stroomt over de kaart */
/* limoen betekent: de baan is geboekt */
const licht42=s=>s==="ticket"||s==="booked"||s==="live";
const golf37=(was,nu)=>!!was&&was!==nu&&licht42(was)!==licht42(nu);
/* zolang de oude kleur er nog ligt, houdt de tekst de kleur die daarbij past */
function tekst37(card,was,ms){if(calm26()||!card||!golf37(was,card.dataset.state))return;const k=licht42(was)?"dag37":"nacht37";lus38(licht42(was)?"#d9f56b":"#361a3e",ms+90);card.classList.add(k);setTimeout(()=>card.classList.remove(k),ms)}
/* het grote cijfer schuift door naar de nieuwe stand */
function cijfer38(card,delay){
 const b=card?.querySelector(".groot38 b"),n=Number(b?.textContent);if(!n)return;b.textContent=n-1;
 const a=play26(b,[{transform:"none",opacity:1},{transform:"translateY(-46%)",opacity:0}],190,delay,"ease-in","both"),na=()=>{a?.cancel();b.textContent=n;play26(b,[{transform:"translateY(46%)",opacity:0},{transform:"translateY(-5%)",opacity:1,offset:.6},{transform:"none"}],430,0,"ease-out")};
 a?a.finished.then(na,()=>{b.textContent=n}):b.textContent=n
}
/* ---------- het kaartje van een geboekte avond ---------- */
const plaats38=()=>new Map([...document.querySelectorAll("#card15 [data-sp38]")].map(e=>[e.dataset.sp38,box26(e)]));
/* de kaart blijft liggen: het racket schuift weg, de baan komt op en de spelers lopen naar hun plek */
function draaiKaart38(id){
 const kaart=document.querySelector("#card15 .ticket16"),van=plaats38(),r=kaart?.querySelector(".racket31"),rust=r?getComputedStyle(r).transform.replace("none",""):"",h=kaart&&box26(kaart).height,voet0=box26(kaart?.querySelector(".ticketFoot16"));
 /* de oude tekst vervaagt, in plaats van te verdwijnen */
 const kant=kaart?.querySelector(".front16"),weg=kant&&!calm26()?kant.cloneNode(true):null;if(weg){weg.querySelectorAll(".racket31,.ticketFaces16").forEach(e=>e.classList.contains("racket31")?e.remove():e.style.visibility="hidden");weg.classList.add("oud38");weg.removeAttribute("data-action");weg.inert=true;const q=getComputedStyle(kaart);weg.style.cssText="left:"+q.paddingLeft+";right:"+q.paddingRight+";top:"+q.paddingTop+";width:auto!important"}
 const resten=kaart&&!kant&&!calm26()?[...kaart.querySelectorAll(".reverse16,.gameField16,.door31")].map(e=>{const g=e.cloneNode(true);g.classList.add("oud38");g.inert=true;g.removeAttribute("data-action");g.querySelectorAll(".seat13").forEach(x=>x.style.visibility="hidden");g.style.cssText="left:"+e.offsetLeft+"px;top:"+e.offsetTop+"px;width:"+e.offsetWidth+"px!important;height:"+e.offsetHeight+"px;margin:0!important;max-width:none!important;z-index:0!important";return g}):[]
 flip16=flip16===id?"":id;hold26=0;clearTimeout(pend26);draai37=true;try{render()}finally{draai37=false}
 const k=document.querySelector("#card15 .ticket16");if(!k||calm26())return;busy26(860);
 if(weg){k.append(weg);after29(play26(weg,[{opacity:1},{opacity:0}],220,0,"linear","both"),()=>weg.remove())}
 for(const g of resten){k.append(g);after29(play26(g,[{opacity:1},{opacity:0}],240,0,"linear","both"),()=>g.remove())}
 const zelf=[...k.querySelectorAll("[data-sp38]")].filter(e=>!e.closest(".oud38")),open=k.classList.contains("turned16");
 if(open&&r){const g=r.cloneNode();k.prepend(g);after29(play26(g,[{transform:rust||"none",opacity:1},{transform:"translate(210px,20px) "+rust+" rotate(28deg)",opacity:0}],520,0,"cubic-bezier(.5,0,.8,.6)","both"),()=>g.remove())}
 else if(!open){const g=k.querySelector(".racket31"),t=g?getComputedStyle(g).transform.replace("none",""):"";play26(g,[{transform:"translate(210px,20px) "+t+" rotate(28deg)",opacity:0},{transform:t||"none",opacity:1}],760,60,zacht38)}
 /* de kaart krijgt meteen zijn eindmaat; alleen de rand, de knop en alles eronder glijden ernaartoe */
 const h1=box26(k).height,d=h-h1,D=Math.abs(d),q=getComputedStyle(k),vast=document.createElement("div");vast.className="grond38";vast.style.cssText="bottom:auto;top:"+-D+"px;height:"+(h1+D)+"px;will-change:transform;background:"+q.background;vast.style.backgroundSize="100% "+h1+"px";vast.style.backgroundPosition="0 100%";vast.style.backgroundRepeat="no-repeat";vast.style.backgroundColor="#d9f56b";
 k.style.isolation="isolate";if(d>0){k.style.setProperty("height",h+"px","important");k.style.setProperty("margin-bottom",-d+"px","important")}k.prepend(vast);const huis=$("card15");huis.classList.add("open40");
 const glij=(e,y)=>e&&Math.abs(y)>1?play26(e,[{transform:"translateY("+y+"px)"},{transform:"none"}],560,0,zacht38):null,voet=k.querySelector(".ticketFoot16");if(voet0)glij(voet,voet0.top-box26(voet).top);glij(document.querySelector("#view .side18"),d);
 after29(play26(vast,[{transform:"translateY("+d+"px)"},{transform:"none"}],560,0,zacht38),()=>{vast.remove();k.style.isolation="";k.style.removeProperty("height");k.style.removeProperty("margin-bottom");huis.classList.remove("open40")});
 const veld=k.querySelector(".gameField16:not(.oud38)");if(veld){const w=document.createElement("i");w.className="wis38";veld.prepend(w);veld.classList.add("kaal38");after29(play26(w,[{opacity:0},{opacity:1}],420,60,"ease-out","both"),()=>{veld.classList.remove("kaal38");w.remove()})}
 for(const e of k.querySelectorAll(".reverse16,.door31,.zin31,.front16 strong,.plek31,.score31"))if(!e.closest(".oud38"))play26(e,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],460,160,zacht38);
 zelf.forEach((e,i)=>{const a=van.get(e.dataset.sp38),b=box26(e);if(!a||!b.width)return;play26(e,[{transformOrigin:"0 0",transform:"translate("+(a.left-b.left)+"px,"+(a.top-b.top)+"px) scale("+a.width/b.width+")"},{transformOrigin:"0 0",transform:"none"}],680,40+i*45,zacht38);play26(e.parentElement.querySelector(".tag13"),[{opacity:0,transform:"translateY(-6px)"},{opacity:1,transform:"none"}],320,520+i*45,zacht38)})
}

/* van Home naar de speeldag en terug, zelfde kleur: het is steeds dezelfde kaart. Hij schuift naar zijn plek, het racket,
   het grote cijfer en de spelers bewegen mee en de rest loopt in elkaar over. Er is nooit een lege kaart te zien. */
function vloei44(before,opening){
 const oud=before.oud,van=before.shell,nw=opening?document.querySelector("#view .tkt28"):$("card15"),dag=e=>e.matches(".tkt28");
 if(!oud||!van?.width||!nw||oud===nw||dag(oud)===opening)return false;
 const licht=(e,st)=>dag(e)?!e.matches(".open44"):licht42(st);if(licht(oud,before.state)!==licht(nw,nw.dataset.state))return false;
 for(const a of $("view").getAnimations({subtree:true}))if(!a.animationName)a.cancel();
 window.scrollTo(0,opening?0:back20||0);
 const naar=box26(nw);if(Math.abs(naar.width-van.width)>8)return false;
 const T=540,E44="cubic-bezier(.3,.05,.12,1)",dy=van.top-naar.top,s=document.createElement("div");s.className="spook38 spook44";s.inert=true;s.setAttribute("aria-hidden","true");
 s.style.cssText="left:"+van.left+"px;top:"+van.top+"px;width:"+van.width+"px;height:"+van.height+"px";oud.classList.add("spookkaart38");for(const e of oud.querySelectorAll(".avatar:not(.empty)"))e.style.visibility="hidden";s.append(oud);$("view").append(s);
 /* eerst alles meten, dan pas bewegen */
 const stukken=[[".zweef38,.racket31,.top28>img",1],[".groot38 b,.front16>strong,.top28 p b",0],[".location28,.plek31,.top28 h3",0]].map(([q,beeld])=>{const o=oud.querySelector(q),n=nw.querySelector(q);if(!o||!n)return null;const a=box26(o),b=box26(n);if(!a.width||!b.width)return null;return {o,n,a,b,k:beeld?a.height/b.height:parseFloat(getComputedStyle(o).fontSize)/parseFloat(getComputedStyle(n).fontSize),beeld}}).filter(Boolean);
 const mens=[];for(const el of document.querySelectorAll(opening?".wie43 [data-seat-who]":"#card15:not(.under26):not(.spookkaart38) :is(.faces28 [data-who],[data-sp38])")){const a=before.faces.get(el.dataset.seatWho||el.dataset.sp38||el.dataset.who),av=el.querySelector(".avatar")||el,b=box26(av);if(a?.width&&b?.width)mens.push([av,a,b,getComputedStyle(av)])}
 const weg=e=>()=>e.remove();
 after29(play26(s,[{transform:"none"},{transform:"translate3d(0,"+-dy+"px,0)"}],T,0,E44,"both"),weg(s));play26(s,[{opacity:1},{opacity:0}],230,30,"linear","both");
 play26(nw,[{transform:"translate3d(0,"+dy+"px,0)"},{transform:"none"}],T,0,E44);
 for(const {o,n,a,b,k,beeld} of stukken){
  /* plek binnen de kaart; tekst lijnt op het midden van de regel uit */
  const ax=a.left-van.left,bx=b.left-naar.left,ay=a.top-van.top+(beeld?0:a.height/2),by=b.top-naar.top+(beeld?0:b.height/2),oo=beeld?"0 0":"0 50%";
  play26(n,[{transformOrigin:oo,transform:"translate("+(ax-bx)+"px,"+(ay-by)+"px) scale("+k+")"},{transformOrigin:oo,transform:"none"}],T,0,E44);
  play26(o,[{transformOrigin:oo,transform:"none"},{transformOrigin:oo,transform:"translate("+(bx-ax)+"px,"+(by-ay)+"px) scale("+1/k+")"}],T,0,E44,"both")
 }
 for(const [av,a,b,c] of mens){
  const g=av.cloneNode(true);g.style.visibility="";Object.assign(g.style,{position:"fixed",left:0,top:0,width:b.width+"px",height:b.height+"px",margin:0,zIndex:17,transformOrigin:"0 0",display:"grid",placeItems:"center",overflow:"hidden",borderRadius:"50%",border:c.border,boxSizing:"border-box",background:c.background,color:c.color,font:c.font});document.body.append(g);
  play26(av,[{opacity:0},{opacity:0}],T);after29(play26(g,[{transform:"translate3d("+a.left+"px,"+a.top+"px,0) scale("+a.width/b.width+")"},{transform:"translate3d("+b.left+"px,"+b.top+"px,0)"}],T,0,E44,"both"),weg(g))
 }
 play26(nw.querySelector(".low28"),[{opacity:0,transform:"translateY(-22px)"},{opacity:1,transform:"none"}],380,90,zacht38);
 const rest=opening?[...document.querySelectorAll("#view .row:has(>.back20)"),...document.querySelectorAll(".day28>*")].filter(e=>e!==nw):[$("strip15"),...document.querySelectorAll("#view .side18>*")];
 rest.slice(0,9).forEach((e,i)=>play26(e,[{opacity:0},{opacity:1}],300,120+i*22,"linear"));return true
}

/* van Home naar de speeldag en terug: de kaart groeit door, de spelers lopen mee, niets knippert */
function grow38(before,opening){
 if(vloei44(before,opening))return;
 for(const a of $("view").getAnimations({subtree:true}))if(!a.animationName)a.cancel();
 /* eerst naar de goede plek op de pagina, daarna pas meten */
 window.scrollTo(0,opening?0:back20||0);
 const kaart=$("card15"),doel=opening?document.querySelector("#view .tkt28")||document.querySelector(".courtScene25")||document.querySelector(".detailCard25"):document.querySelector("#card15 .ticket16")||kaart,van=before.shell,naar=box26(doel),duur=580;
 if(!doel||!naar)return;
 const LIMOEN="#d9f56b",AUB="#361a3e",was=opening?licht42(before.state)?LIMOEN:AUB:before.oud?.matches?.(".tkt28:not(.open44)")?LIMOEN:AUB,wordt=opening?doel.matches(".tkt28:not(.open44)")?LIMOEN:AUB:licht42(kaart?.dataset.state)?LIMOEN:AUB;
 /* de oude inhoud vervaagt op zijn plek */
 if(before.oud&&van){const s=document.createElement("div");s.className="spook38";s.inert=true;s.setAttribute("aria-hidden","true");s.style.cssText="left:"+van.left+"px;top:"+van.top+"px;width:"+van.width+"px;height:"+van.height+"px";before.oud.classList.add("spookkaart38");for(const e of before.oud.querySelectorAll(".avatar"))e.style.visibility="hidden";s.append(before.oud);$("view").append(s);after29(play26(s,[{opacity:1},{opacity:0}],170,0,"linear","both"),()=>s.remove())}
 if(van?.width){
  const g=document.createElement("i");g.className="grow26";const vh=Math.min(van.height,innerHeight*1.1),nh=Math.min(naar.height,innerHeight*1.1);
  g.style.cssText="left:0;top:0;width:"+naar.width+"px;height:"+nh+"px;transform-origin:0 0;border-radius:24px;overflow:hidden;opacity:1;background:"+was;document.body.append(g);
  /* andere kleur: die vloeit erin, zonder moddertint ertussen */
  if(was!==wordt){const w=document.createElement("i"),R=Math.hypot(naar.width,nh);w.style.cssText="position:absolute;left:50%;top:50%;width:"+2*R+"px;height:"+2*R+"px;margin:"+-R+"px;border-radius:50%;background:"+wordt;g.append(w);play26(w,[{transform:"scale(0)"},{transform:"scale(.55)"}],300,40,"cubic-bezier(.4,0,.5,1)","both")}
  const op="translate3d("+naar.left+"px,"+naar.top+"px,0)";
  after29(play26(g,[{transform:"translate3d("+van.left+"px,"+van.top+"px,0) scale("+van.width/naar.width+","+vh/nh+")",opacity:1,easing:"cubic-bezier(.3,.1,.15,1)"},{transform:op,opacity:1,offset:.5,easing:"linear"},{transform:op,opacity:0}],duur,0,"linear","both"),()=>g.remove())
 }
 const rest=opening?[...document.querySelectorAll("#view .row:has(>.back20)"),...document.querySelectorAll(".day28>*"),...doel.parentElement.matches(".day28")?[]:[...doel.parentElement.children]]:[$("strip15"),...document.querySelectorAll("#view .side18>*")];
 rest.filter(e=>e&&e!==doel&&!e.contains(doel)).slice(0,10).forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY("+(opening?18:-8)+"px)"},{opacity:1,transform:"none"}],420,90+i*40,zacht38));
 const naarSp=document.querySelectorAll(opening?":is(.courtScene25,.wie43) [data-seat-who]":"#card15:not(.under26):not(.spookkaart38) :is(.faces28 [data-who],[data-sp38])");let i=0;
 for(const el of naarSp){
  const who=el.dataset.seatWho||el.dataset.sp38||el.dataset.who,a=before.faces.get(who),av=el.querySelector(".avatar")||el;if(!who||!a)continue;
  for(const x of [el,...document.querySelectorAll(".courtScene25")])x.getAnimations().forEach(y=>y.animationName||y.cancel());
  const b=box26(av),c=getComputedStyle(av);if(!b?.width)continue;const t=30+i++*35,g=av.cloneNode(true);g.style.visibility="";
  /* onder de balk onderin door, niet eroverheen */
  Object.assign(g.style,{position:"fixed",left:0,top:0,width:b.width+"px",height:b.height+"px",margin:0,zIndex:17,transformOrigin:"0 0",display:"grid",placeItems:"center",borderRadius:"50%",border:c.border,boxSizing:"border-box",background:c.background,color:c.color,font:c.font});document.body.append(g);
  play26(av,[{opacity:0},{opacity:0}],600+t);
  after29(play26(g,[{transform:"translate3d("+a.left+"px,"+a.top+"px,0) scale("+a.width/b.width+")"},{transform:"translate3d("+b.left+"px,"+b.top+"px,0)"}],600,t,"cubic-bezier(.35,0,.15,1)","both"),()=>g.remove())
 }
 play26(doel,[{opacity:0},{opacity:1}],1,Math.round(duur*.46),"linear")
}

/* het lipje houdt de oude kleur tot de nieuwe kleur er is */
function lus38(oud,na){const e=document.querySelector("#strip15 .lus38");if(!e)return;const nu=getComputedStyle(e).color,rij=e.parentElement,k=oud==="#361a3e"?"nog-donker38":"nog-licht38",t=Math.max(0,na),T=t+50;if(!calm26()&&t>0){rij.classList.add(k);setTimeout(()=>rij.classList.remove(k),t+20)}play26(e,[{color:oud},{color:oud,offset:t/T},{color:nu}],T,0,"linear")}
/* andere dag gekozen: de kaart zelf blijft staan, de inhoud schuift door */
function dagWissel38(oud,was,nu){
 const c=$("card15"),nw=c?.querySelector(".ticket16")||c;if(!c||!oud||calm26())return;busy26(620);
 const dir=nu>was?1:-1,stuk=e=>[...(e.querySelector(".ticket16")||e).querySelectorAll(".pill28,.groot38,h2,.location28,.faces28,.ops28,.zin31,.front16>strong,.plek31,.ticketFaces16,.ticketFoot16,.reverse16,.gameField16,.door31,.pil37,.paar37,.tegen37,:scope>p")];
 const g=document.createElement("div");g.className="vorig38";g.inert=true;g.setAttribute("aria-hidden","true");oud.removeAttribute("id");oud.classList.add("oudekaart38");for(const e of oud.querySelectorAll("[id]"))e.removeAttribute("id");
 const hoog=Number(oud.dataset.h38)||0,dh=hoog?hoog-c.offsetHeight:0;if(Math.abs(dh)>2)play26(document.querySelector("#view .side18"),[{transform:"translateY("+dh+"px)"},{transform:"none"}],620,0,zacht38);const doos=box26(c),wie=box26(c.parentElement);g.style.cssText="top:"+(doos.top-wie.top)+"px;height:"+doos.height+"px";const schil=oud.cloneNode(true);schil.id="card15";schil.style.setProperty("height","100%","important");g.append(schil);c.parentElement.style.position="relative";c.after(g);
 stuk(schil).forEach((e,i)=>play26(e,[{opacity:1,transform:"none"},{opacity:0,transform:"translateX("+-dir*46+"px)"}],210,i*12,"ease-in","both"));
 const licht=e=>licht42((e.closest?.("[data-state]")||e).dataset?.state),anders=licht(oud)!==licht(c);
 if(anders){
  /* andere kleur: die stroomt vanuit het lipje over de kaart */
  const l=box26(document.querySelector("#strip15 .lus38")),x=l?l.left+l.width/2-doos.left:doos.width/2,R=Math.hypot(Math.max(x,doos.width-x),doos.height)+10;g.style.zIndex=0;c.style.position="relative";c.style.zIndex=2;
  const huis=c.querySelector(".ticket16")||c,v=vloei40(huis,x,Math.ceil(R),licht(c)),[cirkel,vlak]=v.children,gl=c.querySelector(".gloed38"),rk=c.querySelector(".zweef38,.racket31");
  after29(play26(cirkel,[0,.1,.25,.45,.7,.88,1].map(p=>({offset:p,transform:"scale("+Math.max(.001,p**1.35).toFixed(4)+")"})),560,110,"linear","both"),()=>{for(const e of [gl,rk,vlak])e?.getAnimations().forEach(a=>a.animationName||a.cancel());c.classList.remove("open40");huis.style.isolation="";v.remove();g.remove()});
  play26(vlak,[{opacity:0},{opacity:0,offset:.8},{opacity:1}],760,0,"linear","both");play26(gl,[{opacity:0},{opacity:0,offset:.62},{opacity:1}],660,0,"linear","both");play26(rk,[{opacity:0},{opacity:0,offset:.4},{opacity:1,offset:.7},{opacity:1}],660,0,"linear","both");
  lus38(licht(oud)?"#d9f56b":"#361a3e",190)
 }else after29(play26(g,[{opacity:1},{opacity:1,offset:.3},{opacity:0}],380,0,"linear","both"),()=>g.remove());
 stuk(c).forEach((e,i)=>play26(e,[{opacity:0,transform:"translateX("+dir*64+"px)"},{opacity:1,transform:"none"}],480,(anders?290:130)+i*(anders?38:30),zacht38));
 if(!anders)play26(c.querySelector(".racket26,.racket31"),[{transform:"none"},{transform:"rotate("+-dir*5+"deg)",offset:.35},{transform:"none"}],760,0,"ease-in-out");
 play26(c.querySelector(".ball26"),[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],360,360,"ease-out")
}

/* ---------- van dag naar dag: één wissel die je kunt afspelen én met je vinger kunt sturen ---------- */
let loopt38=null;
const DEEL38=[[".groot38",1],[".front16>strong",1],["h2",.86],[".location28",.74],[".plek31",.74],[".pill28",.6],[".zin31",.6],[".faces28",.66],[".ticketFaces16",.66],[".reverse16",.6],[".gameField16",.9],[".door31",.6],[".pil37",.6],[".paar37",.9],[".tegen37",.7],[".teams37>p",.6],[".ops28",0],[".ticketFoot16",0],[".open28 span",0],[".ball26",.5]];
const licht38=c=>licht42(c.dataset.state);
/* voorste rand loopt voor, achterste rand komt na: zo rekt het lipje even uit */
const voor38=p=>1-(1-p)**2.3,na38=p=>p**2.1;

/* een nieuwe kleur die vanuit één punt over de kaart groeit. Alleen schalen en vervagen: dat kan elke telefoon vloeiend */
function vloei40(huis,x,R,limoen){
 const q=getComputedStyle(huis),g=document.createElement("div"),c=document.createElement("i");g.className="grond38";g.setAttribute("aria-hidden","true");
 c.className="cirkel40";c.style.cssText="left:"+(x-R)+"px;top:"+(-8-R)+"px;width:"+2*R+"px;height:"+2*R+"px;background:"+(limoen?"#d9f56b":"#361a3e");g.append(c);
 if(q.backgroundImage!=="none"){const v=document.createElement("i");v.style.cssText="position:absolute;inset:0;background:"+q.background;g.append(v)}
 huis.style.isolation="isolate";huis.prepend(g);huis.closest("#card15").classList.add("open40");return g
}

function maakWissel38(d,dir){
 const oud=$("card15"),main=oud?.parentElement;if(!oud||loopt38||!oud.dataset.day)return null;
 let n=[1,-1].map(k=>next26[k]).find(x=>x?.d===d&&x.card.isConnected);if(!n){n=screen26(d);if(!n)return null}
 const nw=n.card,anders=licht38(oud)!==licht38(nw),W=oud.offsetWidth*.8,lijst=[],T=1000;
 nw.classList.remove("under26","wait26");nw.classList.add("boven38");const soort=c=>c.querySelector(".turned16")?"baan":c.querySelector(".ticket16")?"kaartje":c.classList.contains("teams37")?"teams":"kaart",zelfde38=soort(oud)===soort(nw);let grond=null;
 nw.inert=true;nw.setAttribute("aria-hidden","true");nw.style.minHeight="";nw.style.top=oud.offsetTop+"px";oud.after(nw);main.classList.add("wisselt38");
 if(!anders){if(!zelfde38){const huis=nw.querySelector(".ticket16")||nw,q=getComputedStyle(huis);grond=document.createElement("div");grond.className="grond38";grond.setAttribute("aria-hidden","true");grond.style.background=q.background;const k=huis.querySelector(".art26")||huis.querySelector(".racket31");if(k){const x=k.cloneNode(true);x.querySelectorAll?.(".ball26").forEach(e=>e.remove());grond.append(x)}huis.style.isolation="isolate";huis.prepend(grond)}nw.classList.add("glas38")}
 else{const huis=nw.querySelector(".ticket16")||nw,k1=document.querySelector('#strip15 .week13>button[data-id="'+d+'"]')||document.querySelector('#strip15 .week13>button[data-id="'+oud.dataset.day+'"]'),x=k1?k1.offsetLeft+k1.offsetWidth/2:nw.offsetWidth/2;
  grond=vloei40(huis,x,Math.ceil(Math.hypot(Math.max(x,nw.offsetWidth-x),Math.max(oud.offsetHeight,nw.offsetHeight)))+14,licht38(nw))}
 const voeg=(e,f,o={})=>{const a=e?.animate?.(f,{duration:T,fill:"both",easing:"linear",...o});if(a){a.pause();lijst.push(a)}return a};
 const oudR=oud.querySelector(".zweef38,.racket31"),gelijk=!anders&&!!oud.querySelector(".ops28")&&oud.querySelector(".ops28").textContent===nw.querySelector(".ops28")?.textContent;
 for(const [sel,f] of DEEL38){
  if(gelijk&&sel===".ops28"){for(const e of nw.querySelectorAll(sel))voeg(e,[{opacity:0},{opacity:0}]);continue}
  for(const e of oud.querySelectorAll(sel))voeg(e,f?[{transform:"translate3d(0,0,0)",opacity:1},{opacity:.9,offset:.22},{opacity:0,offset:.62},{transform:"translate3d("+-dir*W*f+"px,0,0)",opacity:0}]:[{opacity:1},{opacity:0,offset:.5},{opacity:0}]);
  for(const e of nw.querySelectorAll(sel))voeg(e,f?[{transform:"translate3d("+dir*W*f+"px,0,0)",opacity:0},{opacity:0,offset:anders?(f<.8?.55:.42):.3},{opacity:.92,offset:anders?.88:.8},{transform:"translate3d(0,0,0)",opacity:1}]:[{opacity:0},{opacity:0,offset:anders?.6:.4},{opacity:1,offset:.95},{opacity:1}])
 }
 for(const r of [oudR,anders?nw.querySelector(".zweef38,.racket31"):null])voeg(r,[0,.25,.5,.75,1].map(p=>({offset:p,transform:"translate3d("+(-dir*16*Math.sin(Math.PI*p)).toFixed(1)+"px,0,0) rotate("+(-dir*5*Math.sin(Math.PI*p)).toFixed(2)+"deg)"})));
 if(!anders){const a=oud.querySelector(".gloed38"),b=nw.querySelector(".gloed38"),g=e=>e?Number(getComputedStyle(e.closest("#card15")).getPropertyValue("--gl"))||1:1;if(a&&b)voeg(a,[{opacity:g(a)},{opacity:g(b)}])}
 if(grond&&!anders)voeg(grond,[{opacity:0},{opacity:0,offset:.08},{opacity:1,offset:.8},{opacity:1}]);
 /* het lipje */
 const rij=document.querySelector("#strip15 .week13"),knop=x=>rij?.querySelector('button[data-id="'+x+'"]'),k0=knop(oud.dataset.day),k1=knop(d),lus=rij?.querySelector(".lus38");let om=false;
 if(k0&&k1&&lus){
  const a=k0.offsetLeft,b=k1.offsetLeft,w=k0.offsetWidth,f=[],rek=Math.min(1,w*1.05/(Math.abs(b-a)*.5));for(let i=0;i<=20;i++){const p=i/20,m=(voor38(p)+na38(p))/2,v=m+(voor38(p)-m)*rek,z=m+(na38(p)-m)*rek,l=a+(b-a)*(b>a?z:v),r=a+w+(b-a)*(b>a?v:z);f.push({offset:p,left:l+"px",width:r-l+"px"})}voeg(lus,f);
  lus.classList.remove("eerst38","laatst38");
  if(anders)voeg(lus,licht38(nw)?[{color:"#361a3e"},{color:"#361a3e",offset:.2},{color:"#d9f56b",offset:.24},{color:"#d9f56b"}]:[{color:"#d9f56b"},{color:"#d9f56b",offset:.2},{color:"#361a3e",offset:.24},{color:"#361a3e"}])
 }
 if(anders){const [c,v]=grond.children;voeg(c,[0,.12,.3,.5,.7,.88,1].map(p=>({offset:p,transform:"scale("+Math.max(.001,Math.max(0,(p-.12)/.88)**1.25).toFixed(4)+")"})));if(v)voeg(v,[{opacity:0},{opacity:0,offset:.86},{opacity:1}]);
  const g=nw.querySelector(".gloed38"),r=nw.querySelector(".zweef38,.racket31");if(g)voeg(g,[{opacity:0},{opacity:0,offset:.62},{opacity:Number(getComputedStyle(nw).getPropertyValue("--gl"))||1}]);if(r)voeg(r,[{opacity:0},{opacity:0,offset:.34},{opacity:1,offset:.6},{opacity:1}])}
 /* hoogte loopt mee, zodat wat eronder staat niet verspringt */
 const h0=oud.offsetHeight,h1=nw.offsetHeight;if(Math.abs(h0-h1)>2)voeg(oud,[{height:h0+"px",minHeight:0},{height:h1+"px",minHeight:0}]);
 let p=0,klaar=false,raf=0;const w={d,
  zet(x){p=Math.max(0,Math.min(1,x));for(const a of lijst)a.currentTime=p*T;const over=p>.5;if(over!==om&&k0&&k1){om=over;k0.setAttribute("aria-pressed",String(!over));k1.setAttribute("aria-pressed",String(over));}if(anders&&rij)rij.classList.toggle("licht38",p>.22?licht38(nw):licht38(oud))},
  stop(){if(klaar)return;klaar=true;cancelAnimationFrame(raf);w.zet(0);for(const a of lijst)a.cancel();opruim(false)},
  af(){if(klaar)return;klaar=true;cancelAnimationFrame(raf);for(const a of lijst)a.cancel();opruim(true)},
  speel(doel,v=0){
   busy26(4000);w.terug=!doel;let t0=performance.now();v=Math.max(-7,Math.min(9,doel?v:v));const veer=doel?12.5:15;
   const stap=()=>{if(klaar)return;const t=performance.now();let dt=Math.min(.05,(t-t0)/1000);t0=t;
    while(dt>0){const h=Math.min(dt,.004);v+=(-veer*veer*(p2-doel)-2*veer*.96*v)*h;p2+=v*h;dt-=h}
    if(Math.abs(p2-doel)<.0025&&Math.abs(v)<.05)return doel?w.af():w.stop();w.zet(p2);raf=requestAnimationFrame(stap)};
   let p2=p;raf=requestAnimationFrame(stap)},
  snel(naar){w.terug?w.stop():w.af();lastSwipe15=0;dayPick15(naar)},
  /* het hele scherm wordt opnieuw getekend: meteen loslaten */
  weg(){if(klaar)return;klaar=true;cancelAnimationFrame(raf);for(const a of lijst)a.cancel();loopt38=null;stil40(60);main.classList.remove("wisselt38");nw.remove()}};
 function opruim(door){
  loopt38=null;main.classList.remove("wisselt38");nw.classList.remove("boven38","glas38","open40");stil40(60);if(grond){grond.parentElement.style.isolation="";grond.remove()}hold26=0;
  if(door){const zelfde=!!k1;const veeg=lastSwipe15;swap26(oud,n);lastSwipe15=veeg;if(!zelfde)play26(document.querySelector("#strip15 .week13"),[{opacity:0,transform:"translateX("+dir*30+"px)"},{opacity:1,transform:"none"}],360,0,zacht38);for(const e of [...$("card15").parentElement.children])if(e!==$("card15")&&!e.matches("#strip15,.boven38"))play26(e,[{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],320,0,zacht38)}
  else{nw.remove();next26={};if(k0&&lus){const i=[...rij.querySelectorAll("button")].indexOf(k0);lus.classList.toggle("eerst38",i===0);lus.classList.toggle("laatst38",i===6)}prepare26()}
  if(wait29){clearTimeout(pend26);render()}
 }
 w.zet(0);loopt38=w;return w
}

/* nog een veeg terwijl de vorige dag nog binnenkomt: maak die af en ga meteen door */
function door38(e){
 const t=e.touches[0],el=e.target,blok=el.closest?.("#view .main18");if(e.touches.length!==1||!blok||el.closest("#strip15,.ops28")||t.clientX<24||t.clientX>innerWidth-20)return;
 el.addEventListener("touchend",v=>{
  const q=v.changedTouches[0],dx=q.clientX-t.clientX,dy=q.clientY-t.clientY;if(Math.abs(dx)<42||Math.abs(dx)<1.4*Math.abs(dy)||tab!=="home"||focusMatch||$("modal").open)return;
  loopt38&&(loopt38.terug?loopt38.stop():loopt38.af());const by=dx<0?1:-1,d=shift($("card15").dataset.day,by);suppress34=lastSwipe15=Date.now();suppress34+=380;maakWissel38(d,by)?.speel(1,3)
 },{once:true,passive:true})
}

/* ---------- aanmelden ---------- */
/* de knop waar je op tikte vervaagt rustig, in plaats van meteen te verdwijnen */
function oudeKnoppen38(oud,card){const o=oud?.querySelector(".ops28"),n=card?.querySelector(".ops28");if(!o||!n||calm26())return;const g=o.cloneNode(true);g.inert=true;g.setAttribute("aria-hidden","true");g.classList.add("spookknop38");if(!licht42(oud.dataset.state))g.classList.add("donker40");g.querySelectorAll("[data-action]").forEach(e=>e.removeAttribute("data-action"));g.style.cssText="left:"+n.offsetLeft+"px;top:"+n.offsetTop+"px;width:"+n.offsetWidth+"px";card.append(g);after29(play26(g,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.97)"}],240,0,"ease-out","both"),()=>g.remove())}
/* de nieuwe knoppen komen op als de speler geland is */
function knoppen38(card,t){card?.querySelectorAll(".ops28>*").forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],460,Math.max(0,t)+i*60,zacht38))}
/* vier van vier: de spelers springen één voor één op */
function hup38(card,t){card?.querySelectorAll(".faces28>*").forEach((e,i)=>play26(e,[{transform:"none"},{transform:"translateY(-11px) scale(1.06)",easing:"cubic-bezier(.5,0,.8,.5)"},{transform:"translateY(0) scale(1)",easing:"cubic-bezier(.2,.6,.4,1)"},{transform:"translateY(-3px)"},{transform:"none"}],520,t+i*85,"cubic-bezier(.2,.6,.3,1)"));glans38(card,t+120)}
/* licht dat één keer over het racket strijkt */
function glans38(card,t){const g=card?.querySelector(".glans38");if(!g||calm26())return;setTimeout(()=>g.classList.add("aan40"),t-30);setTimeout(()=>g.classList.remove("aan40"),t+1200);play26(g.firstChild,[{transform:"translateX(-130%) rotate(22deg)"},{transform:"translateX(330%) rotate(22deg)"}],1150,t,"cubic-bezier(.4,0,.3,1)","none")}
