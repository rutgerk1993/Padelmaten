"use strict";
/* Posters om in WhatsApp te delen, en het scherm waarop je met één tik antwoord geeft.
   De app maakt de poster op de telefoon zelf; er gaat niets naar een server. */

const KLEUR41={ink:"#2a1730",aub:"#4a2b52",lim:"#d9f56b",wit:"#fff",lila:"#eadff2"},TINT41=["#f9dccf","#e4d4fb","#fbe8b0","#d5eedd","#cfe5f2","#f9d2da"];
const TELW41=["Nul","Eén","Twee","Drie","Vier","Vijf","Zes","Zeven"];
const laad41=n=>pic28("assets/poster-"+n+".webp");
const dag41=d=>cap13(dt(d,{weekday:"long",day:"numeric",month:"long"}));

/* ---------- wat staat er op ---------- */
/* de avond met alles wat de poster nodig heeft */
function avond41(id){
 const m0=matches[id];if(!m0||m0.cancelled)return null;const m={...m0,id},r=roster(m),cap=seatCount24(m);
 return {m,r,cap,over:Math.max(0,cap-r.players.length),banen:bookingUnits(m).filter(b=>b.booker&&b.time),mij:r.players.some(p=>p.key===uid)}
}
/* welke posters passen er bij deze avond */
function soorten41(a){
 const s=[];if(a.over>0||!a.banen.length)s.push(["zoekt","Oproep"]);if(a.banen.length)s.push(["geboekt","Geboekt"]);return s
}
function link41(m){
 if(!online)return "";const p=new URLSearchParams({groep:group,antwoord:m.date});if(m.id!=="day-"+m.date)p.set("avond",m.id);
 return location.origin+location.pathname+"?"+p
}
/* de korte zin onder de poster */
function zin41(a,o){
 const {m,over,banen}=a,d="*"+dt(m.date)+"*",l=link41(m),met=t=>t+(l?"\n"+l:"");
 if(o.soort==="geboekt"){const b=banen.find(b=>b.n===o.n)||banen[0],nr=court28(b);return met("🎾 Geboekt: "+d+" om *"+b.time+"* bij "+b.club+(nr?", baan "+nr:"")+". Kun je toch niet? Laat het hier weten.")}
 if(!a.r.players.length)return met("🎾 Padel op "+d+"? Er staat nog niemand op de lijst. Wie begint?");
 return over>0?met("🎾 Op "+d+(banen[0]?" om "+banen[0].time:"")+" "+(over===1?"is er nog één plek":"zijn er nog "+TELW41[over]?.toLowerCase()+" plekken")+". Ben jij erbij?"):met("🎾 We zijn compleet voor "+d+". Nu nog een baan.")
}

/* ---------- de poster tekenen ---------- */
async function poster41(a,o){
 const {m,r,cap,over,banen}=a,W=1080,H=1350,K=KLEUR41,sans='"DM Sans",system-ui,sans-serif',tall='"Barlow Condensed","DM Sans",sans-serif';
 try{await Promise.all(['700 180px "Barlow Condensed"','700 40px "DM Sans"'].map(f=>document.fonts.load(f)))}catch{}
 const baan=o.soort==="geboekt"?banen.find(b=>b.n===o.n)||banen[0]:null,wie=(baan?baan.players:r.players);
 const [grond,bal,...foto]=await Promise.all([laad41({zoekt:"baan",geboekt:"studio"}[o.soort]),o.soort==="geboekt"?laad41("bal"):null,...wie.map(p=>pic28(people[p.key]?photo131(p.key):""))]);
 const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.imageSmoothingQuality="high";
 const maat=(t,f,n,max,min=30)=>{g.font="700 "+n+"px "+f;while(n>min&&g.measureText(t).width>max){n-=2;g.font="700 "+n+"px "+f}return n};
 const zet=(t,x,y,f,n,kl,al="left",sp=0)=>{g.font="700 "+n+"px "+f;if("letterSpacing"in g)g.letterSpacing=sp+"px";g.fillStyle=kl;g.textAlign=al;g.textBaseline="alphabetic";g.fillText(t,x,y);if("letterSpacing"in g)g.letterSpacing="0px"};
 const past=(t,x,y,f,n,kl,max,al="left",min=30)=>{const k=maat(t,f,n,max,min);if(g.measureText(t).width>max){while(t.length>3&&g.measureText(t+"…").width>max)t=t.slice(0,-1).trimEnd();t+="…"}zet(t,x,y,f,k,kl,al);return k};
 const merk=(x,y,n,kl,stip)=>{zet("PadelMaten",x,y,sans,n,kl);g.beginPath();g.arc(x+g.measureText("PadelMaten").width+n*.33,y-n*.13,n*.17,0,7);g.fillStyle=stip;g.fill()};
 const hoofd=(p,i,x,y,s,rand)=>{const im=foto[i],naam=p.name.trim();g.save();g.beginPath();g.arc(x,y,s,0,7);g.fillStyle="#fff";g.fill();g.beginPath();g.arc(x,y,s-rand,0,7);g.clip();if(im)g.drawImage(im,x-s+rand,y-s+rand,2*(s-rand),2*(s-rand));else{g.fillStyle=TINT41[tint28(p.key)];g.fill();zet(naam.slice(0,2).toUpperCase(),x,y+s*.24,sans,Math.round(s*.68),K.ink,"center")}g.restore()};
 if(grond)g.drawImage(grond,0,0,W,H);else{g.fillStyle=o.soort==="geboekt"?"#d9f56b":K.aub;g.fillRect(0,0,W,H);}
 const plek=m.club&&m.club!=="Locatie flexibel"?m.club:"";

 if(o.soort==="zoekt"){
  merk(68,95,38,K.wit,K.lim);
  const [a1,a2]=over===0?["WIJ ZIJN","COMPLEET!"]:!wie.length?["WIE","BEGINT?"]:over===1?(cap===4?["WIE WORDT","DE VIERDE?"]:["WIE MAAKT","HET AF?"]):["WIE DOET","ER MEE?"],n=Math.min(maat(a1,tall,240,948),maat(a2,tall,240,948));
  zet(a1,60,352,tall,n,K.wit,"left",-2.6);zet(a2,60,352+n*.84,tall,n,K.lim,"left",-2.6);
  const [d1,d2]=[cap13(dt(m.date,{weekday:"long"})),dt(m.date,{day:"numeric",month:"long"})],k=Math.min(maat(d1,tall,112,420),maat(d2,tall,112,420));
  zet(d1,66,842,tall,k,K.wit);zet(d2,66,842+k*.95,tall,k,K.wit);
  const b=banen[0];past(b?b.time+", "+b.club:over?plek||"Plek volgt":"Nu nog een baan",68,1012,sans,38,K.wit,430);
  /* wie er al staan, met een open plek voor jou */
  const max=over?3:4,toon=wie.length>max?wie.slice(0,max-1):wie,rest=wie.length-toon.length;let x=124;const y=1224;
  toon.forEach((p,i)=>{hoofd(p,i,x,y,58,7);x+=94});
  if(rest){g.beginPath();g.arc(x,y,58,0,7);g.fillStyle="#fff";g.fill();zet("+"+rest,x,y+15,sans,40,K.ink,"center");x+=94}
  if(over){if(wie.length)x+=34;g.beginPath();g.arc(x,y,55,0,7);g.fillStyle=K.ink;g.fill();g.setLineDash([15,10.2]);g.lineWidth=6;g.strokeStyle=K.lim;g.stroke();g.setLineDash([]);zet("JIJ?",x,y+12,sans,34,K.lim,"center")}
 }
 if(o.soort==="geboekt"){
  const kop=cap13(dt(m.date,{weekday:"long",day:"numeric",month:"long"}));past(kop,68,95,sans,38,K.ink,560);const dw=g.measureText(kop).width;past(baan.club,W-68,95,sans,38,K.ink,Math.max(260,W-136-dw-40),"right",26);
  const [u,mi]=baan.time.split(":"),f=n=>{g.font="700 "+n+"px "+tall;if("letterSpacing"in g)g.letterSpacing=-.03*n+"px";const w=[g.measureText(u).width,g.measureText(mi).width];if("letterSpacing"in g)g.letterSpacing="0px";return w};let n=520,w=f(n);while(w[0]+w[1]+n*.40>990&&n>200)w=f(n-=6);
  const onder=134+208+.35*n+26,x0=48,x1=x0+w[0]+n*.40,mid=x0+w[0]+n*.185;zet(u,x0,onder,tall,n,K.ink,"left",-.03*n);zet(mi,x1,onder,tall,n,K.ink,"left",-.03*n);
  const s=n*.4231,hy=onder-.7*n*.5;if(bal)for(const y of [hy-.17*n,hy+.17*n])g.drawImage(bal,mid-s*.459,y-s*.432,s,s);else{g.fillStyle=K.aub;for(const y of [hy-.17*n,hy+.17*n]){g.beginPath();g.arc(mid,y,n*.1,0,7);g.fill()}}
  const nr=court28(baan);past("Tot "+end28(baan,m)+(nr?", baan "+nr:""),68,654,sans,38,K.aub,560);
  const l=wie.slice(0,4);l.forEach((p,i)=>{const y=802+i*126;hoofd(p,i,120,y,52,6);const echt=!!people[p.key],x=echt?naam39(p.key):null,sub=!echt?(/Gast/.test(p.name)?"Gast":""):wacht39(profile29(p.key))?"":x.naam,naam=echt?kort37(p):p.name.replace(" · Gast","");past(naam,196,sub?y+8:y+20,tall,58,K.ink,400);if(sub)past(sub,196,y+42,sans,28,K.aub,400)});
  if(l.length<baan.seats){const y=802+l.length*126;if(l.length<4){g.beginPath();g.arc(120,y,49,0,7);g.setLineDash([13,9.2]);g.lineWidth=5;g.strokeStyle=K.aub;g.stroke();g.setLineDash([]);zet("+",120,y+17,sans,50,K.aub,"center");zet("Nog vrij",196,y+20,tall,58,K.aub)}}
  merk(68,1300,32,K.ink,K.aub)
 }
 return c
}

/* ---------- het deelvenster ---------- */
let deel41=null;
async function share(id){
 const a=avond41(id);if(!a)return;const s=soorten41(a);if(!s.length)return tekst41(id);
 deel41={id,soort:s[0][0],n:a.banen.find(b=>b.players.some(p=>p.key===uid))?.n||a.banen[0]?.n||1,beurt:0,file:null};
 modal('<div class="sheet28 deel41">'+head("Delen in WhatsApp")+mist33(a.m)+'<div id="kies41"></div><div class="shot28" id="beeld41"><p>Poster maken…</p></div><button class="main28 wa28" id="stuur41" disabled>Deel in WhatsApp</button><p class="lead28" id="tip41">De zin met de link gaat mee en wordt ook gekopieerd. Staat hij er niet bij? Plak hem dan onder de poster.</p><button class="text28" data-action="tekst41" data-id="'+E(id)+'">Alleen tekst sturen</button></div>');
 maak41()
}
function kies41(a){
 const o=deel41,s=soorten41(a);if(!s.some(x=>x[0]===o.soort))o.soort=s[0]?.[0]||"zoekt";
 return (s.length>1?'<div class="seg34" role="group" aria-label="Welke poster">'+s.map(([k,t])=>'<button type="button" data-action="soort41" data-id="'+k+'" aria-pressed="'+(k===o.soort)+'">'+t+'</button>').join("")+'</div>':"")+
  (o.soort==="geboekt"&&a.banen.length>1?'<div class="seg34" role="group" aria-label="Welke baan">'+a.banen.map(b=>'<button type="button" data-action="baan41" data-id="'+b.n+'" aria-pressed="'+(b.n===o.n)+'">'+(b.n===1?"Eerste baan":"Tweede baan")+'</button>').join("")+'</div>':"")
}
async function maak41(){
 const o=deel41,a=o&&avond41(o.id);if(!a)return;const beurt=++o.beurt,k=$("kies41"),knop=$("stuur41");
 if(k)k.innerHTML=kies41(a);
 o.file=null;if(knop)knop.disabled=true;$("beeld41")?.classList.add("bezig41");
 /* namen op basis van uitslagen: heel even wachten als die nog opgehaald moeten worden */
 if(o.soort==="geboekt")await Promise.race([compleet39((a.banen.find(b=>b.n===o.n)||a.banen[0]).players.map(p=>p.key).filter(u=>people[u])).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
 const geldig=()=>deel41===o&&o.beurt===beurt&&!!$("beeld41");if(!geldig())return;
 let c;try{c=await poster41(a,o)}catch(e){if(geldig())$("beeld41").innerHTML="<p>De poster lukt nu niet. Stuur alleen de tekst.</p>";meldFout?.(e,"poster");return}
 const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.92));if(!blob||!geldig())return;
 o.file=new File([blob],"padel-"+a.m.date+".jpg",{type:"image/jpeg"});o.tekst=zin41(a,o);
 const img=new Image,u=URL.createObjectURL(blob),el=$("beeld41"),eerst=!el.querySelector("img");img.alt="Poster: "+o.tekst.replace(/[*🎾]|https?:\S+/gu,"").trim();img.onload=()=>setTimeout(()=>URL.revokeObjectURL(u),500);img.src=u;try{await img.decode()}catch{}
 if(!geldig())return;el.replaceChildren(img);el.classList.remove("bezig41");if($("stuur41"))$("stuur41").disabled=false;
 play26(img,[{opacity:eerst?0:.35,transform:eerst?"translateY(22px) scale(.97)":"none"},{opacity:1,transform:"none"}],eerst?420:240,0,zacht38)
}
/* de telefoon laat zelf WhatsApp en de groep kiezen; de zin staat ook op het klembord */
async function stuur41(){
 const o=deel41;if(!o?.file)return;try{navigator.clipboard?.writeText(o.tekst).catch(()=>{})}catch{}
 if(navigator.canShare?.({files:[o.file]}))try{await navigator.share({files:[o.file],text:o.tekst});return}catch(x){if(x.name==="AbortError")return}
 try{const u=URL.createObjectURL(o.file),a=document.createElement("a");a.href=u;a.download=o.file.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),9000)}catch{}
 const t=$("tip41");if(t)t.textContent="Delen kan hier niet rechtstreeks. De poster is bewaard en de zin met de link is gekopieerd."
}
function tekst41(id){const m0=matches[id];if(!m0)return;const m={...m0,id};whatsappPreview(shareMessage(m),undefined,mist33(m),m.booker?"geboekt":"open")}

/* ---------- antwoord geven via de link ---------- */
let vraag41=(()=>{const d=params.get("antwoord")||"";return /^\d{4}-\d{2}-\d{2}$/.test(d)?{d,id:params.get("avond")||""}:null})(),stand41="";
const wacht41=()=>!!vraag41;
/* na het openen: zodra alles geladen is en je bent ingelogd, komt de vraag in beeld */
function antwoord41(){
 if(!vraag41||!loaded||booting30||voorlopig36||!personal()||!active()||!me()?.name||!mirrorReady.matches&&online||startPM.open)return;
 if($("antwoord41")?.open)return teken41();
 if(!dateValid(vraag41.d)){klaar41();vraag41=null;return}
 if($("modal").open)$("modal").close();
 let d=$("antwoord41");if(!d){d=document.createElement("dialog");d.id="antwoord41";d.setAttribute("aria-label","Doe je mee?");document.body.append(d);d.addEventListener("cancel",e=>{e.preventDefault();sluit41()})}
 stand41="";d.html41="";teken41(true);d.showModal();d.tabIndex=-1;d.focus({preventScroll:true});
 if(!calm26()){play26(d,[{opacity:0},{opacity:1}],260,0,"ease-out");play26(d.querySelector(".foto41"),[{transform:"scale(1.09)"},{transform:"none"}],1500,0,zacht38);[...d.querySelectorAll(".tekst41>*")].forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}],560,120+i*60,zacht38))}
}
const zoek41=()=>{const v=vraag41,m=v.id&&matches[v.id]?{...matches[v.id],id:v.id}:matchAt(v.d);return m&&!m.cancelled?m:null};
const gezichten41=l=>l.length?'<div class="wie37x">'+l.slice(0,8).map(p=>avatarMarkup(people[p.key]||{},p.name)).join("")+'</div>':"";
function teken41(forceer=false){
 const el=$("antwoord41"),v=vraag41;if(!el||!v)return;const m=zoek41(),d=m?.date||v.d,r=m?roster(m):{players:[],wait:[]},cap=m?seatCount24(m):4,n=r.players.length,over=cap-n,soort=signupKind(m),b=m&&myCourt12(m),
  waar=dag41(d)+(b?.booker?", "+b.time+", "+b.club:m&&place20(m)!=="Locatie volgt"?", "+place20(m):""),K=(t,a,cls="")=>'<button type="button" class="'+cls+'" data-action="'+a+'">'+t+'</button>',app=K("Naar de app","app41","stil41");
 let kop,knop,gez=r.players,licht=false,sub="";
 const weg=matches["day-"+d]?.cancelled&&!m,voorbij=d<today()||m&&matchFinished(m);
 if(stand41==="nee"){kop="Jammer!<br>Volgende keer.";knop=app;gez=[]}
 else if(voorbij||weg||d>=shift(today(),horizon())){kop=voorbij?"Deze avond<br>is geweest":weg?"Deze avond<br>gaat niet door":"Deze dag is<br>nog niet open";knop=K("Naar de app","app41","ja41");gez=[]}
 else if(stand41==="wacht"){licht=true;kop="Je antwoord<br>is bewaard";sub="Hij wordt verstuurd zodra je weer internet hebt.";knop=K("Naar de app","app41","ja41");gez=[]}
 else if(soort==="yes"){
  licht=true;const mee=r.players.some(p=>p.key===uid),t=mee?over<=0?stand41==="ja"&&cap===4&&!b?.booker?"Jij bent<br>de vierde!":"Jullie zijn<br>compleet!":"Je doet<br>mee!":"Je staat<br>reserve";kop=t;
  if(!mee&&b?.booker&&over>0)sub="Er is een plek vrij.";
  const tekst="🎾 "+(mee?"Ik ben erbij op *"+dt(d)+"*. "+(over<=0?"We zijn compleet!":over===1?"Nog één plek!":"Nog "+TELW41[over]?.toLowerCase()+" plekken!"):"Ik sta reserve voor *"+dt(d)+"*.")+(mee&&over>0?"\n"+link41(m):"");
  knop=(sub?K("Ik neem de vrije plek","ja41","ja41"):'<a class="ja41" href="https://wa.me/?text='+encodeURIComponent(tekst)+'" target="_blank" rel="noopener noreferrer">Laat het de groep weten</a>')+'<div class="rij41">'+app+K("Ik kan toch niet","af41","stil41")+'</div>'
 }else if(soort==="maybe"&&stand41){licht=true;kop="Je staat op<br>misschien";sub="Weet je het zeker? Laat het dan hier weten.";knop=K("Ik kan toch","ja41","ja41")+app;}
 else{
  kop=over<=0?"De avond<br>is vol":!n?"Nog niemand.<br>Begin jij?":n===1?"Eén staat klaar.<br>Kun jij?":(TELW41[n]||n)+" wachten.<br>Kun jij?";
  if(over<=0)sub="Je kunt nog wel op de reservelijst. Valt er iemand af, dan hoor je het.";
  knop=K(over>0?"Ik kan":"Zet me op reserve","ja41","ja41")+(over>0?K(soort==="maybe"?"Je staat op misschien":"Misschien","mis41","half41"):"")+K("Ik kan niet","nee41","stil41")
 }
 const html='<div class="vel41"><img class="foto41" src="assets/poster-'+(licht?"duo":"baan")+'.webp" alt=""><div class="tekst41"><p class="dag41">'+E(waar)+'</p><h2>'+kop+'</h2>'+(sub?'<p class="sub41">'+E(sub)+'</p>':"")+gezichten41(gez)+'<p class="fout41" id="fout41" role="alert"></p><div class="knop41">'+knop+'</div></div></div>';
 /* een ander antwoordt terwijl jij kijkt: alleen opnieuw tekenen als er echt iets verandert */
 if(html===el.html41&&el.firstChild||el.dataset.bezig&&!forceer)return;el.html41=html;el.className=licht?"licht41":"";el.innerHTML=html
}
async function geef41(v,b){
 const el=$("antwoord41"),m=zoek41(),d=m?.date||vraag41.d;if(el.dataset.bezig)return;if(!requireName()){sluit41();return}
 const oud=b.innerHTML;el.dataset.bezig=1;b.innerHTML="Even doorgeven…";$("fout41").textContent="";
 try{
  const ok=await setAvailable(d,v,{absolute:true,matchId:m?.id});
  if(!ok){b.innerHTML=oud;return}
  /* geboekte baan met een open plek: "Ik kan" is genoeg om hem te krijgen. Was iemand net eerder, dan blijf je reserve */
  if(v==="yes"&&!wens36.get(d)?.wacht){const nu=zoek41();if(nu?.booker&&vrijeBaan35(nu)&&!roster(nu).players.some(p=>p.key===uid))await replace25(nu.id,true).catch(()=>{})}
  stand41=wens36.get(d)?.wacht?"wacht":v==="yes"?"ja":v==="maybe"?"mis":"nee";klaar41();const p=box26(b);
  if(v==="yes"&&!calm26()&&p){
   const R=Math.hypot(Math.max(p.left+p.width/2,innerWidth-p.left-p.width/2),Math.max(p.top+p.height/2,innerHeight-p.top-p.height/2))+20,i=document.createElement("i");i.className="golf41";i.style.cssText="left:"+(p.left+p.width/2-R)+"px;top:"+(p.top+p.height/2-R)+"px;width:"+2*R+"px;height:"+2*R+"px";el.append(i);
   await play26(i,[{transform:"scale(.05)"},{transform:"none"}],480,0,"cubic-bezier(.5,0,.3,1)","both").finished.catch(()=>{});if(!el.open)return
  }
  el.html41="";teken41(true);if(!calm26()){play26(el.querySelector(".foto41"),[{opacity:0,transform:"translateY(-60px) rotate(-7deg)"},{opacity:1,transform:"none"}],700,0,zacht38);[...el.querySelectorAll(".tekst41>*")].forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}],520,60+i*60,zacht38));el.querySelectorAll(".wie37x>*").forEach((e,i)=>play26(e,[{transform:"none"},{transform:"translateY(-12px)"},{transform:"none"}],420,460+i*80,"ease-in-out"))}
 }catch(e){b.innerHTML=oud;const f=$("fout41");if(f)f.textContent=errtext(e)}finally{delete el.dataset.bezig}
}
/* het antwoord is gegeven: bij herladen niet nog een keer vragen */
function klaar41(){try{const u=new URL(location.href);for(const k of ["antwoord","avond"])u.searchParams.delete(k);history.replaceState(history.state,"",u.pathname+u.search+u.hash)}catch{}}
function sluit41(){
 const el=$("antwoord41"),m=vraag41&&zoek41(),d=m?.date||vraag41?.d;klaar41();vraag41=null;if(!el)return;
 const dicht=()=>{el.close();el.innerHTML=""};if(d&&days().includes(d)){tab="home";focusMatch="";week13=d;offset15=Math.floor(days().indexOf(d)/7);profilePage="main"}render();
 calm26()?dicht():after29(play26(el,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(40px)"}],240,0,"ease-in","both"),dicht)
}

function doe41(a,id,b){
 if(a==="tekst41")return tekst41(id);
 if(["soort41","baan41"].includes(a)){if(!deel41)return;if(a==="soort41")deel41.soort=id;else deel41.n=+id;return maak41()}
 if(!vraag41)return;
 if(a==="ja41")geef41("yes",b);else if(a==="mis41")geef41("maybe",b);
 else if(a==="nee41"){if(signupKind(zoek41()))geef41("no",b);else{stand41="nee";klaar41();teken41()}}
 else if(a==="af41")geef41("no",b);else if(a==="app41")sluit41()
}
document.addEventListener("click",e=>{if(e.target.id==="stuur41")stuur41()});
window.addEventListener("popstate",()=>{if($("antwoord41")?.open)sluit41()});
