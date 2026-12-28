"use strict";
/* WhatsApp-berichten: de tekst, het voorbeeld en het aanpassen door de beheerder.
   Een woord tussen haken wordt ingevuld. Is er niets om in te vullen, dan valt de hele regel weg. */

const TEKST34={
 geboekt:`🎾 *Baan geboekt: [datum]*
🕖 *[tijd]*
📍 [club], [baan]
ℹ️ [opmerking]
👥 [spelers]
❗ [nog nodig]
💶 [kosten]
🔄 Reserve: [reserve]
🎒 Ballen mee: [ballen]
🚗 Kan rijden: [rijden]

*Kun je niet?* [afmelden]`,
 open:`🎾 *Padel, [datum]*
Tijd en baan volgen nog

👥 *[aantal]:* [spelers]
[nog nodig]
🔄 Reserve: [reserve]`,
 week:`🎾 *PADELMATEN · WEEKOVERZICHT*

[avonden]

Wie haakt er nog aan? 🎾`};
const SOORT34=[["geboekt","Geboekt"],["open","Geen baan"],["week","Week"]];
/* deze woorden verschillen per baan */
const PERBAAN34=["tijd","club","baan","opmerking","spelers","nog nodig","kosten","boeker"];
const WOORD34={geboekt:["datum","tijd","club","baan","opmerking","spelers","nog nodig","kosten","boeker","reserve","ballen","rijden","afmelden","afmelden tot"],open:["datum","aantal","spelers","nog nodig","reserve"],week:["avonden"]};
const MAX34=1500;
const tekst34=k=>root?.berichten?.[k]||TEKST34[k];

const naam33=p=>p.name.replace(" · Gast"," (gast)");

/* vult de woorden in en ruimt lege regels en losse komma's op */
function regels34(regels,w){
 const uit=[];
 for(const r of regels){
  let vol=0,leeg=0;
  const t=r.replace(/\[([^\[\]\n]{1,20})\]/g,(heel,x,plek)=>{const k=x.trim().toLowerCase();if(!Object.hasOwn(w,k))return heel;if(w[k]){vol++;return /\p{L}/u.test(r.slice(0,plek))?w[k]:cap13(w[k])}leeg++;return "\u0000"});
  if(leeg&&!vol)continue;
  uit.push(t.replace(/\s*[,·:;–-]?\s*\u0000/g,"").trimEnd())
 }
 return uit
}

const net34=regels=>regels.join("\n").replace(/\n{3,}/g,"\n\n").trim();

function baan33(b,m,res=[]){
 const nr=court28(b),over=b.seats-b.players.length;
 return {tijd:b.time+" tot "+end28(b,m),club:b.club,baan:nr?"baan "+nr:b.note?"":"baannummer volgt",opmerking:nr?"":(b.note||"").trim(),spelers:names26(b.players.map(naam33)),boeker:unitName(b),
  "nog nodig":over>0?"*Nog "+over+(over===1?" speler":" spelers")+" nodig.* "+(res.length?"Reserve? Neem de plek over in de app.":"Wie doet er mee?"):"",
  kosten:b.price>0?money(cents16(b)/100)+" p.p. aan "+unitName(b)+", Tikkie "+(b.tikkie?"staat in de app":"volgt"):"Geboekt door "+unitName(b)+", kosten volgen"}
}

function shareMessage(m,eigen){return bookingUnits(m).some(b=>b.booker)?bookedMessage33(m,eigen):openMessage33(m,eigen)}

function openMessage33(m,eigen){
 const r=roster(m),cap=seatCount24(m),n=r.players.length,left=cap-n;
 return net34(regels34((eigen??tekst34("open")).split("\n"),{datum:dt(m.date),aantal:n?n+" van "+cap:"",spelers:names26(r.players.map(naam33)),
  "nog nodig":!n?"Nog niemand aangemeld. Wie begint?":left>0?"Nog "+left+(left===1?" plek":" plekken")+". Wie doet er mee?":"We zijn compleet. Nu nog een baan boeken.",reserve:names26(r.confirmedWait.map(naam33))}))
}

function bookedMessage33(m,eigen){
 const r=roster(m),units=bookingUnits(m).filter(b=>b.booker),twee=units.length>1,res=r.confirmedWait.map(naam33);
 const wie=i=>names26(Object.values(signals13).filter(x=>x.match===m.id&&people[x.actor]?.active&&m.signups?.[x.actor]&&x.flags?.includes(i)).map(x=>nameOf(x.actor)));
 const tot=units.map(b=>b.deadline).filter(x=>x&&new Date(x)>Date.now()).sort()[0],wanneer=tot?dt(tot.slice(0,10))+" om "+tot.slice(11,16):"";
 const vast={datum:dt(m.date),reserve:names26(res),ballen:wie(5),rijden:wie(3),"afmelden tot":wanneer,
  afmelden:"Meld je "+(tot?"uiterlijk "+wanneer:"op tijd")+" af in de app"+(res.length?", dan kan "+(res.length>1?"een reserve":res[0])+" meedoen.":" en regel een vervanger. Er is nog geen reserve.")};
 const regels=(eigen??tekst34("geboekt")).split("\n");
 if(!twee)return net34(regels34(regels,{...vast,...baan33(units[0],m,res)}));
 /* twee banen: het stuk met tijd, club en spelers komt er twee keer in */
 const is=r=>PERBAAN34.some(k=>r.toLowerCase().includes("["+k+"]")),van=regels.findIndex(is),tm=regels.findLastIndex(is);
 if(van<0)return net34(regels34(regels,vast));
 return net34([...regels34(regels.slice(0,van),vast),...units.flatMap(b=>["","*"+(b.n===1?"Eerste":"Tweede")+" baan*",...regels34(regels.slice(van,tm+1),{...vast,...baan33(b,m)})]),"",...regels34(regels.slice(tm+1),vast)])
}

function weekMessage34(eigen){
 const end=shift(today(),7),ms=list20().filter(m=>m.date<end).sort((a,b)=>a.date.localeCompare(b.date));
 const avonden=ms.map(m=>{const r=roster(m),n=r.players.length,cap=seatCount24(m);return ["*"+cap13(dt(m.date))+"*",(m.booker?"✓ "+m.time+" · "+m.club:n===cap?"Compleet, nog boeken":(cap-n)+" plek"+(cap-n===1?"":"ken")+" vrij")+" · "+n+"/"+cap,r.players.length?r.players.map(p=>p.name).join(", "):"",r.wait.length?"Reserve: "+r.wait.map(p=>p.name).join(", "):""].filter(Boolean).join("\n")}).join("\n\n");
 return net34(regels34((eigen??tekst34("week")).split("\n"),{avonden:avonden||"Nog geen speelavonden gepland."}))
}

/* de boeker ziet wat er nog mist, zodat niemand er later naar hoeft te vragen */
function mist33(m){
 return bookingUnits(m).filter(b=>b.booker&&canBook(m,b.n)).map(b=>{const x=[!court28(b)&&!b.note&&"baannummer",!(b.price>0)&&"prijs",!b.deadline&&"annuleertijd"].filter(Boolean);return x.length?'<div class="mist33"><span><b>Nog niet ingevuld'+(isSecond(m)?" bij baan "+b.n:"")+'</b>'+E(cap13(names26(x)))+'</span>'+B("Invullen","book",m.id+"|"+b.n,"outline")+'</div>':""}).join("")
}

/* ---------- voorbeeld en versturen ---------- */
const vet34=t=>E(t).replace(/\*([^*\n]+)\*/g,"<b>$1</b>");

function whatsappPreview(t,title="Delen in WhatsApp",boven="",soort=""){lastWhatsApp=t;modal(head(title)+boven+'<div class="bubble26">'+vet34(t)+'</div><a class="biglink wa26" href="https://wa.me/?text='+encodeURIComponent(t)+'" target="_blank" rel="noopener noreferrer">Open WhatsApp</a><div class="actions9">'+B("Kopiëren","copywa","","outline")+B("Anders delen","nativewa","","outline")+'</div>'+(soort&&admin()?B("Tekst aanpassen","watekst",soort,"quiet10 pas34"):""))}

async function share(id){const m0=matches[id];if(!m0)return;const m={...m0,id};whatsappPreview(shareMessage(m),undefined,mist33(m),m.booker?"geboekt":"open")}

function weekShare(){whatsappPreview(weekMessage34(),"Weekoverzicht delen","","week")}

/* ---------- aanpassen door de beheerder ---------- */
let concept34={};

/* een echte avond als voorbeeld; is die er niet, dan een verzonnen avond */
function voorbeeld34(soort,tekst){
 if(soort==="week")return weekMessage34(tekst);
 const lijst=allUpcoming().sort((a,b)=>a.date.localeCompare(b.date)),m=lijst.find(m=>!!m.booker===(soort==="geboekt")&&(soort==="geboekt"||roster(m).players.length));
 if(m)return shareMessage(m,tekst);
 const w={datum:dt(shift(today(),3)),tijd:"19:00 tot 20:30",club:"Padelclub Lemmer",baan:"baan 3",opmerking:"",spelers:"Anna, Bram, Carla en Daan",boeker:"Anna","nog nodig":soort==="open"?"Nog 1 plek. Wie doet er mee?":"",aantal:"3 van 4",kosten:"€ 9,00 p.p. aan Anna, Tikkie volgt",reserve:"Eva",ballen:"",rijden:"",afmelden:"Meld je op tijd af in de app, dan kan Eva meedoen.","afmelden tot":dt(shift(today(),2))+" om 19:00"};
 if(soort==="open")w.spelers="Anna, Bram en Carla";
 return net34(regels34(tekst.split("\n"),w))
}

function tekstVenster34(soort="geboekt"){
 if(!admin())return;
 if(!TEKST34[soort])soort="geboekt";
 modal(head("WhatsApp-tekst")+'<form id="form34" data-soort="'+soort+'"><div class="seg34" role="group" aria-label="Welk bericht">'+SOORT34.map(([k,t])=>'<button type="button" data-soort34="'+k+'" aria-pressed="'+(k===soort)+'">'+t+'</button>').join("")+'</div>'+
 '<label class="veld34"><span>Jouw tekst</span><textarea id="tekst34" maxlength="'+MAX34+'" rows="'+(soort==="geboekt"?13:7)+'" spellcheck="true"></textarea></label>'+
 '<p class="uitleg34">Wat tussen [haken] staat, vult de app zelf in. Tekst tussen *sterretjes* wordt vet. Tik om iets toe te voegen:</p><div class="woorden34">'+WOORD34[soort].map(w=>'<button type="button" data-woord34="'+w+'">'+cap13(w)+'</button>').join("")+'</div>'+
 '<p class="fout34" id="fout34" role="status"></p><h3>Zo komt het in WhatsApp</h3><div class="bubble26" id="beeld34"></div>'+
 '<div class="foot34"><button class="main28">Opslaan voor de groep</button><button type="button" class="quiet10" id="terug34">Standaardtekst terugzetten</button></div></form>');
 $("tekst34").value=concept34[soort]??tekst34(soort);beeld34();$("modal").scrollTop=0
}

function beeld34(){
 const f=$("form34");if(!f)return;
 const k=f.dataset.soort,t=$("tekst34").value,vreemd=[...t.matchAll(/\[([^\[\]\n]*)\]/g)].map(x=>x[1]).filter(x=>!WOORD34[k].includes(x.trim().toLowerCase()));
 if(t===tekst34(k))delete concept34[k];else concept34[k]=t;
 $("beeld34").innerHTML=vet34(voorbeeld34(k,t))||"Het bericht is leeg.";
 $("fout34").textContent=!t.trim()?"Vul eerst een tekst in.":vreemd.length?"Dit kent de app niet: ["+vreemd[0]+"]. Het komt zo in het bericht te staan.":"";
 f.querySelector(".main28").disabled=!t.trim()||t===tekst34(k);
 $("terug34").hidden=t.trim()===TEKST34[k]
}

function woord34(w){
 const t=$("tekst34"),a=t.selectionStart,b=t.selectionEnd,s="["+w+"]";
 if(t.value.length-(b-a)+s.length>MAX34)return;
 t.setRangeText(s,a,b,"end");t.focus();beeld34()
}

async function bewaar34(){
 if(!admin())throw Error("Alleen de beheerder kan dit doen.");
 const k=$("form34").dataset.soort,t=$("tekst34").value.replace(/\r/g,"").trim().slice(0,MAX34);if(!t)throw Error("Vul eerst een tekst in.");
 const nieuw={...(root.berichten||{})};if(t===TEKST34[k])delete nieuw[k];else nieuw[k]=t;
 if(online)try{await groupRef.update({berichten:nieuw})}catch(e){if(String(e?.code||"").endsWith("permission-denied"))throw Error("De database staat dit nog niet toe. Zet eerst de nieuwe databaseregels in Firebase.");throw e}
 root.berichten=nieuw;delete concept34[k];$("modal").close();notice("Bericht opgeslagen voor de hele groep.")
}

document.addEventListener("input",e=>{if(e.target.id==="tekst34")beeld34()});
/* het toetsenbord blijft open als je een woord toevoegt */
document.addEventListener("pointerdown",e=>{if(e.target.closest?.("[data-woord34]"))e.preventDefault()});
document.addEventListener("click",e=>{
 const s=e.target.closest?.("[data-soort34]"),w=e.target.closest?.("[data-woord34]");
 if(s)tekstVenster34(s.dataset.soort34);else if(w)woord34(w.dataset.woord34);
 else if(e.target.id==="terug34"){$("tekst34").value=TEKST34[$("form34").dataset.soort];beeld34()}
});
document.addEventListener("submit",e=>{if(e.target.id!=="form34")return;e.preventDefault();actionWork(bewaar34)});
