"use strict";
/* Het boekscherm: bovenaan een kaartje dat zich vult, daaronder club, tijd, kosten en baan op één scherm.
   Opslaan en controleren gebeurt in boeken.js */

const DUUR49=[60,90,120],TIJD49=["18:00","18:30","19:00","19:30","20:00"];
/* van: zo stond de boeking; naar: je bent naar de club; terug: de app vraagt of het gelukt is */
let scherm49=null,weg49=null;
const erbij49=(t,min)=>{if(!/^\d\d:\d\d$/.test(t||""))return "";const n=Number(t.slice(0,2))*60+Number(t.slice(3))+Number(min);return String(Math.floor(n/60)%24).padStart(2,"0")+":"+String(n%60).padStart(2,"0")};
const vink49=(n=14)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.500 4.500L19 7.500"/></svg>';
const teken49=(pad,n=20,w=2.4)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+pad+'"/></svg>';
const sluit49=()=>'<button type="button" class="x49" data-action="close" aria-label="Sluiten">'+teken49("M6 6l12 12M18 6 6 18")+'</button>';

/* ---------- het kaartje ---------- */
function kaartje49(ps){
 return '<div class="tk49" aria-hidden="true"><div class="ta49"><span class="lb49">Start</span><span class="lb49">Eind</span><b class="ur49" data-k49="start"></b><span class="lijn49"><em data-k49="duur"></em><i><u></u></i></span><b class="ur49" data-k49="eind"></b><span class="waar49">'+ic28("route",20)+'<b data-k49="club"></b></span></div><div class="tb49"><span class="wie49">'+ps.slice(0,4).map(p=>avatarMarkup(people[p.key]||{},p.name)).join("")+'</span><span class="pp49"><span class="lb49">Per speler</span><b data-k49="prijs"></b></span></div></div>'
}
/* cijfers rollen door naar de nieuwe tijd; de rest schuift op zijn plek */
function zet49(vak,naam,nieuw){
 const e=vak.querySelector('[data-k49="'+naam+'"]');if(!e)return;const oud=e.dataset.v||"";if(oud===nieuw&&e.dataset.v!==undefined)return;
 e.dataset.v=nieuw;e.classList.toggle("leeg49",!nieuw);e.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
 if(!nieuw){e.textContent="";return}
 if(calm26()||!scherm49?.klaar){e.textContent=nieuw;return}
 if(naam==="prijs"){/* telt af van de hele baan naar jouw deel */
  const g=x=>Number(x.replace(/[^\d,]/g,"").replace(",","."))||0,naar=g(nieuw),van=oud?g(oud):naar*4,t0=performance.now();
  const stap=()=>{if(e.dataset.v!==nieuw||!e.isConnected)return;const x=Math.min(1,(performance.now()-t0)/480),y=1-(1-x)**3;e.textContent=x<1?geld48(Math.round(van+(naar-van)*y)):nieuw;if(x<1)requestAnimationFrame(stap)};stap();setTimeout(()=>{if(e.dataset.v===nieuw)e.textContent=nieuw},700);return
 }
 if(oud&&e.classList.contains("ur49")&&oud.length===nieuw.length){
  e.innerHTML=[...nieuw].map((c,i)=>c===oud[i]?'<span>'+c+'</span>':'<span class="rol49"><i>'+oud[i]+'</i><i>'+c+'</i></span>').join("");
  const r=[...e.querySelectorAll(".rol49")];r.forEach((x,i)=>{const [a,b]=x.children;play26(a,[{transform:"none",opacity:1},{transform:"translateY(-100%)",opacity:0}],360,i*45,"cubic-bezier(.5,0,.2,1)","both");const q=play26(b,[{transform:"translateY(100%)",opacity:0},{transform:"none",opacity:1}],360,i*45,"cubic-bezier(.5,0,.2,1)","both");if(i===r.length-1)after29(q,()=>{if(e.dataset.v===nieuw)e.textContent=nieuw})});return
 }
 e.textContent=nieuw;play26(e,[{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],420,0,zacht38)
}
function vul49(vak,{start="",duur=90,club="",prijs=0}){
 const e=erbij49(start,duur),l=vak.querySelector(".lijn49"),had=l?.classList.contains("aan49");
 zet49(vak,"start",start);zet49(vak,"eind",e);zet49(vak,"club",club);zet49(vak,"duur",start?duur+" min":"");zet49(vak,"prijs",prijs>0?geld48(prijs):"");
 l?.classList.toggle("aan49",!!start);if(start&&!had&&scherm49?.klaar)play26(l.querySelector("u"),[{transform:"scaleX(0)"},{transform:"none"}],560,60,zacht38)
}

/* ---------- clubs: favorieten eerst, dan waar jullie vaker boekten, dan dichtbij; hooguit tien ---------- */
function rijClubs49(cur){
 const namen=CLUBS26.map(c=>c[0]),fav=namen.filter(n=>(me()?.favoriteClubs||[]).includes(n)),keer={};for(const m of Object.values(matches))for(const b of [m,m.second])if(b?.booker&&!m.cancelled)keer[b.club]=(keer[b.club]||0)+1;
 const vaak=namen.filter(n=>keer[n]).sort((a,b)=>keer[b]-keer[a]),eigen=PLACES26.get(plain26(near26.town)),plaats=n=>PLACES26.get(plain26(CLUBS26[clubAt27(n)][1])),van=eigen||vaak[0]&&plaats(vaak[0]),ver=(n,p)=>{const q=plaats(n);return q&&p?far26(p,q):999},rest=namen.filter(n=>!fav.includes(n)).sort((a,b)=>(keer[b]||0)-(keer[a]||0)||(van?ver(a,van)-ver(b,van):0)),alle=[...fav,...rest];
 const kort=alle.slice(0,10);if(cur&&!kort.includes(cur)){kort.unshift(cur);kort.length=Math.min(kort.length,10)}
 return {alle,kort,fav,km:eigen?n=>ver(n,eigen):null}
}
const chips49=cur=>{const {kort,fav}=rijClubs49(cur);return kort.map(n=>'<button type="button" class="chip49" data-club49="'+E(n)+'" aria-pressed="'+(n===cur)+'"><i>'+vink49(15)+'</i>'+E(n)+(fav.includes(n)?'<em aria-label="favoriet">★</em>':"")+'</button>').join("")};
function lijst49(cur){
 const {alle,fav,km}=rijClubs49(cur),eigen=cur&&!CLUBS26.some(c=>c[0]===cur)?cur:"";
 return '<div class="hd49"><button type="button" class="x49" data-doe49="dicht" aria-label="Terug">'+pijl31(true)+'</button><span><h2>Alle clubs</h2></span></div><div class="rol-in49"><div class="wit49">'+alle.map(n=>{const i=clubAt27(n),c=CLUBS26[i];return '<div class="crij49"><button type="button" data-club49="'+E(n)+'" aria-pressed="'+(n===cur)+'"><b>'+E(n)+'</b><small>'+E([c[1],["binnen","buiten","binnen en buiten"][c[2]],km?Math.round(km(n))+" km":""].filter(Boolean).join(", "))+'</small></button>'+'<button type="button" class="ster49" data-ster49="'+E(n)+'" aria-pressed="'+fav.includes(n)+'" aria-label="'+E(n)+' als favoriet">'+(fav.includes(n)?"★":"☆")+'</button>'+'</div>'}).join("")+'</div><label class="v49 los49"><small>Staat hij er niet bij?</small><input name="eigen49" maxlength="150" autocomplete="off" enterkeyhint="done" placeholder="Naam van de club" value="'+E(eigen)+'"></label><button type="button" class="vol49" data-doe49="eigen">Deze club gebruiken</button></div>'
}
async function ster49(n,knop){
 if(!active())return;const was=me()?.favoriteClubs||[],weg=was.includes(n);
 knop.disabled=true;
 try{
  if(online){const op=firebase.firestore.FieldValue;await memberRef().update({favoriteClubs:weg?op.arrayRemove(n):op.arrayUnion(n)})}
  me().favoriteClubs=weg?was.filter(x=>x!==n):[...was,n];knop.setAttribute("aria-pressed",String(!weg));knop.textContent=weg?"☆":"★";play26(knop,[{transform:"scale(.6)"},{transform:"scale(1.15)",offset:.6},{transform:"none"}],320);
  const f=$("bookform");if(f)$("chips49").innerHTML=chips49(f.elements.club.value)
 }catch(e){notice(e?.code==="permission-denied"&&!sources11.some(c=>c.name===n)?"Deze club als favoriet bewaren kan zodra de beheerder de nieuwe databaseregels heeft geplaatst.":"Favoriet opslaan is niet gelukt.",true)}finally{knop.disabled=false}
}

/* ---------- openen ---------- */
function book(key,{terug=false}={}){
 if(!requireName())return;
 const [id,part]=key.split("|"),n=Number(part)||1,m0=matches[id];if(!m0)return;
 const m={...m0,id},cur=n===2?m.second:m,had=!!cur?.booker,b=cur||{};
 if(had&&!canBook(m,n))return notice("Alleen "+unitName(b)+" kan deze boeking wijzigen.");
 if(!had){
  if(n===2&&!isSecond(m)&&(!m.booker||!secondReady(m)))return notice("Boek eerst baan 1. Voor een tweede baan zijn vier reserves nodig.");
  if(courtCandidates25(m,n).length<(n===2?4:m.capacity||4))return notice("Boeken kan zodra jullie met z'n vieren zijn.");
  if(!candidate25(m,uid,n))return notice("Een van de vier spelers vult de boeking in.");
  const l=lock12(m,n);if(l&&l.actor!==uid)return notice(nameOf(l.actor)+" regelt deze baan al, tot "+tot49(l)+".");
 }
 const d=had?{}:draft27.get(key)||{},spec=spec25(m,n),vast=!had&&spec.time!==WIN27,k=id13(id,n),ps=had?bookingUnit(m,n).players:courtCandidates25(m,n),
  time=had?b.time:vast?spec.time:d.time||"",club=d.club??(had||b.club&&b.club!=="Locatie flexibel"?b.club:""),duur=Number(d.duur||m.duration)||90,eind=String(d.deadline??b.deadline??""),code=d.code??(had?codes48[k]:"")??"",
  v=(k,x)=>E(d[k]??x??""),maat=n===1&&!isSecond(m)&&!(had&&hasPayment25(bookingUnit(m,1)));
 basis35[key]=had?{...velden35(b),duration:m.duration}:null;
 scherm49={key,had,stap:had||terug?"vast":"kies",vraag:terug,klaar:false,ps,club:"",geclaimd:false};
 modal('<div class="bk49"><div class="hd49"><span><h2>'+(had?"Boeking":"Baan boeken")+'</h2><p>'+E(cap13(dt(m.date)))+(n===2||isSecond(m)?", baan "+n:"")+'</p></span>'+sluit49()+'</div>'+
 '<form id="bookform" data-id="'+E(id+"|"+n)+'" novalidate><input type="hidden" name="booker" value="'+E(b.booker||uid)+'"><input type="hidden" name="ok27" value="1"><input type="hidden" name="stil49" value="1"><input type="hidden" name="club" value="'+E(club)+'"><input type="hidden" name="dur23" value="'+duur+'">'+
 '<div class="in49">'+kaartje49(ps)+'<p class="sr49" id="stand27" role="status"></p>'+
 '<section id="clubs49"><h3>Club<button type="button" data-doe49="clubs">Alle clubs</button></h3><div class="chips49" id="chips49" role="group" aria-label="Club">'+chips49(club)+'</div></section>'+
 '<section id="tijd49"><h3>Starttijd'+(vast?'<button type="button" data-action="time25" data-id="'+E(key)+'">Andere tijd</button>':'<button type="button" data-doe49="tijd" aria-expanded="false" id="ander49">Andere tijd</button>')+'</h3><div class="wit49 tijden49">'+
 (vast?'<p class="af49">Jullie hebben <b>'+E(time)+'</b> afgesproken.</p><input type="hidden" name="time" value="'+E(time)+'">':
  '<div class="seg49" role="group" aria-label="Starttijd"><i class="th49" hidden></i>'+TIJD49.map(t=>'<button type="button" data-t27="'+t+'" aria-pressed="false">'+t+'</button>').join("")+'</div><div class="vrij49" id="vrij49" hidden><label>Precieze tijd<input type="time" name="time" value="'+E(time)+'" '+(had?"":'min="18:00" max="20:00"')+'></label>'+(had?"":'<button type="button" data-action="time25" data-id="'+E(key)+'">Vroeger of later spelen? Stel een tijd voor</button>')+'</div>')+
 (maat?'<div class="duur49"><span>Speelduur</span><button type="button" data-duur49="-1" aria-label="Korter">'+teken49("M6 12h12",16,2.6)+'</button><b id="duur49" role="status"></b><button type="button" data-duur49="1" aria-label="Langer">'+teken49("M6 12h12M12 6v12",16,2.6)+'</button></div>':"")+'</div></section>'+
 '<section class="wit49 meer49">'+
 '<button type="button" class="kop49" data-vak49="kosten" aria-expanded="false" aria-controls="vkosten49">'+icon13("costs")+'<span>Kosten</span><small id="zkosten49"></small>'+ic28("go",18)+'</button><div class="vak49" id="vkosten49" hidden><div class="twee49 smal49"><label class="v49"><small>Baanhuur</small><span class="eur49"><input name="price" type="number" inputmode="decimal" enterkeyhint="next" aria-label="Baanhuur in euro" placeholder="0" min="0" max="10000" step=".01" value="'+v("price",Number(b.price)||"")+'"></span></label><label class="v49"><small>Betaalverzoek</small><input type="text" autocomplete="off" inputmode="url" autocapitalize="off" spellcheck="false" enterkeyhint="done" name="tikkie" placeholder="Plak de link" maxlength="2000" value="'+v("tikkie",b.tikkie)+'"></label></div><p class="herken49" id="check33" role="status"></p><div class="kopie49" id="helper33"></div></div>'+
 '<button type="button" class="kop49" data-vak49="baan" aria-expanded="false" aria-controls="vbaan49">'+ic28("key",22)+'<span>Baan</span><small id="zbaan49"></small>'+ic28("go",18)+'</button><div class="vak49" id="vbaan49" hidden><div class="twee49"><label class="v49"><small>Baannummer</small><input enterkeyhint="next" name="note" maxlength="300" autocomplete="off" placeholder="Baan 3" value="'+v("note",b.note)+'"></label><label class="v49"><small>Code</small><input name="code" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" placeholder="4821#" value="'+E(code)+'"></label></div><div class="twee49 tot49"><label class="v49"><small>Gratis annuleren tot</small><input name="annuleerdag" type="date" max="'+E(m.date)+'" value="'+E(eind.slice(0,10))+'"></label><label class="v49"><small>Tijd</small><input name="annuleertijd" type="time" value="'+E(eind.slice(11,16))+'"></label></div><label class="v49"><small>Link van je reservering</small><input enterkeyhint="done" name="link" type="url" inputmode="url" maxlength="1000" placeholder="https://" value="'+v("link",b.link)+'"></label><p class="wie-ziet49">Code en kosten zien alleen de spelers en de beheerder.</p></div></section>'+
 (had?'<button type="button" class="del27" id="del27">Boeking verwijderen</button>':"")+'</div>'+
 '<div class="ft49"><p class="vraag49" id="vraag49" hidden></p><div class="kn49" id="kn49"></div></div></form><div class="lijst49" id="lijst49" hidden></div></div>');
 const f=$("bookform");assist33(f);
 const c=f.querySelector('.chip49[aria-pressed="true"]');if(c&&c.offsetLeft+c.offsetWidth>$("chips49").clientWidth)$("chips49").scrollLeft=c.offsetLeft-20;
 if(had&&!b.tikkie&&!b.price)open49Vak("kosten",false);
 scherm49.klaar=true;
 if(!calm26())[...document.querySelectorAll(".bk49 .in49>*:not([hidden])")].forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],420,40+i*45,zacht38))
}
const tot49=l=>new Date(stamp(l.at)+900000).toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Amsterdam"});

/* ---------- alles op het scherm bijwerken na een keuze ---------- */
function assist33(f){
 if(!f?.isConnected||!scherm49)return;
 const [id,part]=f.dataset.id.split("|"),n=+part,m=matches[id];if(!m)return;
 const el=f.elements,seats=n===2||isSecond(m)?4:m.capacity,{part:pp}=split33(el.price.value,seats),link=el.tikkie.value.trim(),club=el.club.value.trim(),tijd=el.time.value,duur=Number(el.dur23.value)||90,vak=f.closest(".bk49");
 vul49(vak,{start:tijd,duur,club,prijs:pp>0?pp/100:0});
 /* clubs en tijd */
 for(const c of vak.querySelectorAll(".chip49")){const aan=c.dataset.club49===club;if(aan&&c.getAttribute("aria-pressed")!=="true"&&scherm49.klaar)play26(c.querySelector("i path"),[{strokeDasharray:"0 1"},{strokeDasharray:"1 1"}],320,90,"ease-out");c.setAttribute("aria-pressed",String(aan))}
 if(club&&![...vak.querySelectorAll(".chip49")].some(c=>c.dataset.club49===club)){$("chips49").innerHTML=chips49(club);$("chips49").scrollLeft=0}
 const th=vak.querySelector(".th49"),i=TIJD49.indexOf(tijd);
 if(th){
  const was=th.hidden?-1:Number(th.dataset.i);th.hidden=i<0;
  if(i>=0){th.dataset.i=i;th.style.setProperty("--i",i);if(was>=0&&was!==i&&scherm49.klaar)play26(th,[{transform:"translateX("+was*100+"%)"},{transform:"translateX("+(was+i)*50+"%) scaleX(1.2)",offset:.5},{transform:"translateX("+i*100+"%)"}],380,0,"cubic-bezier(.5,0,.2,1)");else if(was<0&&scherm49.klaar)play26(th,[{opacity:0},{opacity:1}],240)}
  for(const t of vak.querySelectorAll("[data-t27]"))t.setAttribute("aria-pressed",String(t.dataset.t27===tijd));
  const a=$("ander49");a.textContent=tijd&&i<0?tijd:"Andere tijd";a.classList.toggle("aan49",!!tijd&&i<0)
 }
 if($("duur49")){$("duur49").textContent=duur+" min";const j=DUUR49.indexOf(duur);for(const b of vak.querySelectorAll("[data-duur49]"))b.disabled=j>=0&&!DUUR49[j+Number(b.dataset.duur49)]}
 /* kosten en baan */
 const soort=link&&bank45(link);
 const c=$("check33");c.className="herken49"+(soort?" goed49":link?" mis49":"");c.innerHTML=soort?'<i>'+vink49(12)+'</i>'+E(soort)+" herkend. Klopt "+(pp>0?geld48(pp/100)+" per speler":"het bedrag")+"?":link?"Deze link herken ik niet. Plak het hele bericht van je bank.":"";
 $("helper33").innerHTML=pp>0&&!soort?'<span>Voor je verzoek</span>'+B("Kopieer "+geld48(pp/100),"copy33","amount")+B("Kopieer omschrijving","copy33","desc"):"";
 const som=Number(el.price.value)||0,nr=el.note.value.trim(),code=el.code.value.trim(),zet=(x,t)=>{const e=$(x);e.textContent=t||"Mag later";e.classList.toggle("ja49",!!t)};
 zet("zkosten49",[som>0&&geld48(som),soort].filter(Boolean).join(", "));zet("zbaan49",[nr&&(/^\d+$/.test(nr)?"Baan "+nr:nr),code].filter(Boolean).join(", ")||(el.annuleerdag.value||el.link.value?"Ingevuld":""));
 if(!scherm49.had)draft27.set(f.dataset.id,{club,time:tijd,duur,price:el.price.value,tikkie:el.tikkie.value,note:el.note.value,code:el.code.value,deadline:el.annuleerdag.value?el.annuleerdag.value+"T"+el.annuleertijd.value:"",link:el.link.value});
 knoppen49(f,club,tijd);stand27()
}

/* waar boek je deze club? Van een eigen club weten we dat niet */
function bij49(club,dag){
 const i=clubAt27(club);if(i<0)return null;const c=CLUBS26[i],was=day11;let url="";day11=dag;try{url=c[5]()}catch{}finally{day11=was}
 return /^https:\/\//.test(url)?{url,naam:c[4]&&c[4]!=="PadelOS"?c[4]:"de club"}:null
}
function knoppen49(f,club,tijd){
 const s=scherm49,m=matches[f.dataset.id.split("|")[0]];
 if(s.ander){/* een ander is je voor */
  if(s.knop!==s.ander){s.knop=s.ander;$("vraag49").hidden=false;$("vraag49").innerHTML='<i>!</i><span>'+E(s.ander)+'</span>';$("vraag49").classList.add("let49");$("kn49").innerHTML='<button type="button" class="vol49" data-action="close">Sluiten</button>'}return
 }
 $("vraag49").classList.remove("let49");
 const bij=!s.had&&club&&bij49(club,m.date),compleet=club&&tijd,stap=!club?"club":!tijd?"tijd":s.stap==="vast"||!bij?"vast":"naar",vraag=stap==="vast"&&s.vraag&&bij,sleutel=[stap,vraag?1:0,bij?.naam||""].join("|");
 $("vraag49").hidden=!vraag;if(vraag)$("vraag49").innerHTML='<i>'+vink49(13)+'</i><span>Gelukt bij '+E(bij.naam)+'?</span>';
 if(s.knop===sleutel){const a=$("naar49");if(a&&bij)a.href=bij.url;return}
 const eerst=!s.knop;s.knop=sleutel;
 $("kn49").innerHTML=stap==="club"||stap==="tijd"?'<button type="button" class="mist49" data-doe49="wijs">'+(stap==="club"?"Kies een club":"Kies nog een tijd")+'</button>':
  stap==="naar"?'<button type="button" class="dun49" data-doe49="al">Al gereserveerd</button><a class="vol49" id="naar49" href="'+E(bij.url)+'" target="_blank" rel="noopener noreferrer">Naar '+E(bij.naam)+' ↗</a>':
  (vraag?'<button type="button" class="dun49" data-doe49="nog">Nee, nog niet</button>':"")+'<button class="dialogfoot vol49">'+(s.had?"Opslaan":"Baan vastleggen")+'</button>';
 if(!eerst&&compleet!==undefined)[...$("kn49").children].forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"none"}],300,i*50,zacht38))
}
function stand27(){
 const f=$("bookform"),s=$("stand27");if(!f?.dataset?.id||!s)return;const [id,part]=f.dataset.id.split("|"),m=matches[id],b=+part===2?m?.second:m;if(!m)return;
 /* boekt een ander intussen, dan zie je dat meteen; zo boekt niemand dubbel */
 if(scherm49&&!scherm49.had){const l=lock12({...m,id},+part),x=b?.booker&&b.booker!==uid?unitName(b)+" heeft deze baan net geboekt.":!b?.booker&&l&&l.actor!==uid?nameOf(l.actor)+" is deze baan nu aan het boeken.":"";if(x!==(scherm49.ander||"")){scherm49.ander=x;knoppen49(f,f.elements.club.value.trim(),f.elements.time.value)}}
 const t=b?.booker?"Geboekt door "+(b.booker===uid?"jou":unitName(b)):"Jullie zijn compleet";if(s.textContent!==t)s.textContent=t
}

/* één vak tegelijk open */
function open49Vak(naam,beweeg=true){
 const f=$("bookform");if(!f)return;
 for(const k of f.querySelectorAll("[data-vak49]")){
  const v=$("v"+k.dataset.vak49+"49"),open=k.dataset.vak49===naam&&v.hidden,was=!v.hidden;if(open===was)continue;
  k.setAttribute("aria-expanded",String(open));
  if(open){v.hidden=false;if(beweeg&&!calm26()){const h=v.offsetHeight;v.style.overflow="hidden";after29(play26(v,[{height:0,opacity:0},{height:h+"px",opacity:1}],300,0,zacht38),()=>{v.style.overflow="";v.scrollIntoView({block:"nearest",behavior:"smooth"})})}else v.scrollIntoView?.({block:"nearest"})}
  else if(beweeg&&!calm26()){const h=v.offsetHeight;v.style.overflow="hidden";const af=()=>{v.hidden=true;v.style.overflow=""};after29(play26(v,[{height:h+"px",opacity:1},{height:0,opacity:0}],240,0,zacht38,"both"),()=>{af();v.getAnimations?.().forEach(a=>a.cancel())})}else v.hidden=true
 }
}
function wijs49(waar){
 const e=$(waar);if(!e)return;e.scrollIntoView({block:"nearest",behavior:motion14()?"smooth":"auto"});
 for(const x of e.querySelectorAll(waar==="clubs49"?".chip49":"[data-t27]"))play26(x,[{transform:"none"},{transform:"translateY(-4px)",offset:.4},{transform:"none"}],380,80*[...x.parentElement.children].indexOf(x)/2,"ease-in-out")
}
function kiesClub49(n){
 const f=$("bookform");if(!f)return;n=String(n||"").trim();if(!n)return notice("Vul de naam van de club in.");
 if(f.elements.club.value!==n){f.elements.club.value=n;if(!scherm49.had){scherm49.stap="kies";scherm49.vraag=false}}
 dichtLijst49();assist33(f);f.querySelector('.chip49[aria-pressed="true"]')?.scrollIntoView({block:"nearest",inline:"nearest",behavior:motion14()?"smooth":"auto"})
}
function dichtLijst49(){const l=$("lijst49");if(!l||l.hidden)return;if(calm26()){l.hidden=true;return}after29(play26(l,[{transform:"none"},{transform:"translateX(100%)"}],260,0,"cubic-bezier(.5,0,.8,.4)","both"),()=>{l.hidden=true;l.getAnimations?.().forEach(a=>a.cancel())})}

/* ---------- naar de club en weer terug ---------- */
const WEG49="pm-boek49";
const wis49=()=>{weg49=null;try{localStorage.removeItem(WEG49)}catch{}};
function naarClub49(){
 const f=$("bookform");if(!f||!scherm49)return;const key=f.dataset.id;
 weg49={key,uid,at:Date.now(),d:draft27.get(key)};try{localStorage.setItem(WEG49,JSON.stringify(weg49))}catch{}
 /* je maten zien dat jij aan het boeken bent, zonder aparte knop */
 const s=scherm49;stil49(key,false).then(ok=>{s.geclaimd=ok});
 setTimeout(()=>{if(scherm49!==s||!$("bookform"))return;s.stap="vast";s.vraag=true;assist33($("bookform"))},700)
}
async function stil49(key,vrij){
 const [id,t]=key.split("|"),n=+t,k=id+"_"+n,l=claims12[k];
 try{
  if(!online){if(vrij)delete claims12[k];else claims12[k]={actor:uid,at:Date.now(),match:id,n};return true}
  if(geenNet())return false;const ref=groupRef.collection("arranging").doc(k);
  if(vrij){if(l&&l.actor!==uid)return false;await ref.delete()}else await ref.set({actor:uid,match:id,n,at:serverTime()});return true
 }catch{return false}
}
function vrij49(){const s=scherm49;if(s?.geclaimd){s.geclaimd=false;stil49(s.key,true)}}

/* de telefoon kan de app hebben afgesloten terwijl je bij de club was */
let hervat49=false;
function na49(){
 if(hervat49||booting30||!loaded||voorlopig36||zonderNet||!personal()||!active()||online&&!mirrorReady.matches)return;hervat49=true;
 let x=null;try{x=JSON.parse(localStorage.getItem(WEG49)||"null")}catch{}if(!x)return;
 const [id,t]=String(x.key||"").split("|"),n=+t,m=matches[id]&&{...matches[id],id};
 if(x.uid!==uid||Date.now()-x.at>25*60000||!m||m.cancelled||(n===2?m.second?.booker:m.booker)||!candidate25(m,uid,n))return wis49();
 /* staat er nog een ander venster open, dan komt dit daarna */
 let keer=0;const klok=setInterval(()=>{if(++keer>40)return clearInterval(klok);if($("modal").open||startPM.open||livePage16)return;clearInterval(klok);if(x.d)draft27.set(x.key,x.d);book(x.key,{terug:true});if(scherm49)scherm49.geclaimd=claims12[id+"_"+n]?.actor===uid},700)
}

/* de knop wordt een rondje zolang het opslaan duurt */
function bezig49(aan){
 const k=document.querySelector("#kn49 .dialogfoot");if(!k||k.classList.contains("bezig49")===aan)return;
 const van=box26(k).width;k.classList.toggle("bezig49",aan);k.setAttribute("aria-busy",String(aan));for(const x of k.parentElement.children)if(x!==k)x.hidden=aan;
 const naar=box26(k).width;play26(k,[{width:van+"px"},{width:naar+"px"}],300,0,"cubic-bezier(.5,0,.2,1)")
}
document.addEventListener("submit",e=>{if(e.target.id!=="bookform")return;setTimeout(()=>{
 if(!busyc)return;bezig49(true);const klok=setInterval(()=>{if(busyc)return;clearInterval(klok);bezig49(false)},80)},0)});

/* ---------- klaar ---------- */
async function klaar49(key,f){
 const knop=document.querySelector("#kn49 .dialogfoot");
 if(knop&&!calm26()){bezig49(true);await pause27(320);knop.classList.add("goed49b");knop.innerHTML=vink49(28);play26(knop.querySelector("path"),[{strokeDasharray:"0 1"},{strokeDasharray:"1 1"}],300,40,"ease-out");await pause27(460);if(!knop.isConnected)return}

 const s=scherm49,[id,part]=key.split("|"),m=matches[id],vak=document.querySelector(".bk49");wis49();draft27.delete(key);if(s)s.geclaimd=false;
 if(!vak||!m)return $("modal").close();
 const maten=(s?.ps||[]).filter(p=>p.key!==uid&&!p.guest&&!p.old),mist=[!f.code?.trim()&&"Code",!(f.tikkie||"").trim()&&"betaalverzoek"].filter(Boolean),pp=Number(f.price)>0?cents16({price:Number(f.price),seats:4})/100:0,uit=vak.querySelector(".tk49"),van=box26(uit);
 vak.classList.add("vast49");vak.innerHTML='<div class="hd49"><span></span>'+sluit49()+'</div><div class="in49">'+kaartje49(s?.ps||[])+'<div class="klaar49" role="status"><h2>De baan staat vast</h2><p>'+(maten.length?"Je maten krijgen een seintje.":"Veel plezier op de baan.")+'</p><div class="maten49">'+maten.map(p=>'<div><span>'+avatarMarkup(people[p.key]||{},p.name)+'<em>'+vink49(13)+'</em></span><b>'+E(String(p.name).split(" ")[0])+'</b></div>').join("")+'</div></div>'+(mist.length?'<button type="button" class="nog49" data-action="book" data-id="'+E(key)+'">'+ic28(mist[0]==="Code"?"key":"link",22)+'<span><b>'+E(cap13(mist.join(" en ")))+'</b><small>Kun je nu of later toevoegen</small></span>'+ic28("go",18)+'</button>':"")+'</div><div class="ft49"><div class="kn49"><button type="button" class="dun49" data-action="agenda" data-id="'+E(id)+'">'+ic28("cal",20)+'In je agenda</button><button type="button" class="vol49" data-action="share" data-id="'+E(id)+'">'+ic28("up",20)+'Delen</button></div></div>';
 if(scherm49)scherm49.klaar=false;vul49(vak,{start:f.time,duur:Number(f.dur23)||m.duration,club:f.club,prijs:pp});if(calm26())return;
 const nu=vak.querySelector(".tk49"),b=box26(nu);if(van&&b)play26(nu,[{transform:"translateY("+(van.top-b.top)+"px)"},{transform:"none"}],480,0,zacht38);
 play26(nu.querySelector(".tb49"),[{transform:"none"},{transform:"translateY(8px)",offset:.55},{transform:"none"}],760,380,"ease-in-out");buzz14();
 play26(vak.querySelector(".klaar49 h2"),[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],420,220,zacht38);play26(vak.querySelector(".klaar49 p"),[{opacity:0},{opacity:1}],380,320);
 vak.querySelectorAll(".maten49>div").forEach((e,i)=>{play26(e,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],380,420+i*110,zacht38);play26(e.querySelector("em"),[{transform:"scale(0)"},{transform:"scale(1.2)",offset:.6},{transform:"none"}],360,720+i*130,"ease-out");play26(e.querySelector("em path"),[{strokeDasharray:"0 1"},{strokeDasharray:"1 1"}],300,860+i*130,"ease-out")});
 play26(vak.querySelector(".nog49"),[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],420,900,zacht38);play26(vak.querySelector(".ft49"),[{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"none"}],420,980,zacht38)
}

/* ---------- tikken ---------- */
document.addEventListener("click",e=>{
 const f=$("bookform"),t=e.target.closest?.("[data-club49],[data-ster49],[data-doe49],[data-vak49],[data-duur49],#naar49,#bookform [data-action=time25]");if(!t||!f)return;
 if(t.id==="naar49"){naarClub49();return}
 if(t.dataset.action==="time25"){if(scherm49)terug49=f.dataset.id;return}
 if(t.dataset.ster49)return ster49(t.dataset.ster49,t);
 if(t.dataset.club49)return kiesClub49(t.dataset.club49);
 if(t.dataset.vak49)return open49Vak(t.dataset.vak49);
 if(t.dataset.duur49){const d=f.elements.dur23,i=DUUR49.indexOf(Number(d.value)),n=DUUR49[(i<0?1:i)+Number(t.dataset.duur49)];if(n){d.value=n;assist33(f)}return}
 const a=t.dataset.doe49;
 if(a==="clubs"){const l=$("lijst49");l.innerHTML=lijst49(f.elements.club.value);l.hidden=false;l.querySelector(".x49").focus({preventScroll:true});play26(l,[{transform:"translateX(100%)"},{transform:"none"}],320,0,zacht38)}
 else if(a==="dicht")dichtLijst49();
 else if(a==="eigen")kiesClub49($("lijst49").querySelector("input").value);
 else if(a==="tijd"){const v=$("vrij49"),open=v.hidden;v.hidden=!open;t.setAttribute("aria-expanded",String(open));if(open){play26(v,[{opacity:0,transform:"translateY(-8px)"},{opacity:1,transform:"none"}],260,0,zacht38);v.querySelector("input").focus()}}
 else if(a==="wijs")wijs49(f.elements.club.value?"tijd49":"clubs49");
 else if(a==="al"){scherm49.stap="vast";scherm49.vraag=false;assist33(f)}
 else if(a==="nog"){scherm49.stap="kies";scherm49.vraag=false;vrij49();wis49();assist33(f)}
});
/* een andere tijd voorstellen gaat via een eigen venster; daarna ben je weer terug bij het boeken */
let terug49="";
function naTijd49(){const k=terug49;terug49="";if(k)setTimeout(()=>{if(!$("modal").open)book(k)},250)}
$("modal").addEventListener("close",()=>setTimeout(()=>{if($("modal").open)return;if(terug49&&!busyc)terug49="";if(!$("bookform")&&!document.querySelector(".bk49"))return;const bezet=busyc;if(!bezet){vrij49();if(scherm49&&!scherm49.had)wis49()}$("modal").innerHTML="";scherm49=null},80));
/* een link die niet klopt zit misschien in een dicht vak: dat gaat dan open */
document.addEventListener("submit",e=>{const f=e.target;if(f.id!=="bookform")return;const l=f.elements.tikkie.value.trim();if(l&&!extract33(l)&&$("vkosten49").hidden)open49Vak("kosten")},true);
