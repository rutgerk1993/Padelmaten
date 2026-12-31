"use strict";
/* Wat is er nieuw? Na een update één venster met alles wat je hebt gemist. Terug te lezen in je profiel.
   Zet hier bij een nieuwe versie alleen neer wat spelers merken. Staat een versie er niet bij, dan komt er geen venster. */
const NIEUWS46=[
 {v:47,op:"2026-12-31T15:00:00+01:00",punten:[
  ["bell","Meldingen blijven aan","Eén keer aanzetten is genoeg, ook als je opnieuw inlogt op deze telefoon."],
  ["ball","Jouw plek op de baan","Kies je kant en je speelstijl, en zie meteen waar je staat.","speel25"],
  ["cal","Fijner op je computer en tablet","Het menu staat links en je ziet de avond naast de kalender."]]},
 {v:46,op:"2026-12-31T12:00:00+01:00",punten:[
  ["key","Na een week je pincode","Zeven dagen niet geopend? Dan meld je je één keer opnieuw aan. Je meldingen blijven komen."],
  ["book","Lees wat er nieuw is","Na een update zie je het hier. Teruglezen kan altijd in je profiel."]]},
 {v:45,op:"2026-12-30T23:18:00+01:00",punten:[
  ["cal","Een vaste speeldag","Kun je elke week op dezelfde dag? Zet hem vast, dan sta je vanzelf op Ik kan.","vast45"],
  ["bell","Sneller een invaller","Valt er iemand af? Dan krijgen de reserves als eerste een seintje."],
  ["link","Betaalverzoek van je eigen bank","Je kunt nu ook een verzoek uit de app van je bank gebruiken."],
  ["check","Meldingen opruimen","Zet alles in één keer op gelezen of haal alles weg.","feed"]]},
 {v:44,op:"2026-12-30T09:50:00+01:00",punten:[
  ["clock","Starttijd aantikken","Bij het boeken tik je de tijd aan in plaats van hem te typen."]]},
 {v:43,op:"2026-12-30T08:25:00+01:00",punten:[
  ["ball","Zie wie waar staat","Op de speeldag staan jullie met foto op de baan."],
  ["people","Je eigen spelerskaart","Bovenaan je profiel staan je naam, je cijfers en je speelstijl."]]},
 {v:41,op:"2026-12-29T16:46:00+01:00",punten:[
  ["up","Posters voor WhatsApp","Deel een speelavond als poster. Je maten antwoorden meteen via de link."]]},
 {v:39,op:"2026-12-29T11:15:00+01:00",punten:[
  ["cup","Iedereen een naam","Win je vaker, dan krijg je een andere padelnaam."]]}
];
const nieuwSleutel46=()=>"pm-gelezen46-"+uid;
let nieuwKlaar46=false,wieKlok46=0;

/* tot welke versie heb je het al gezien? Wie nieuw is, krijgt niet te horen wat er voor zijn komst veranderde */
function gelezen46(){
 let v=0;try{v=Number(localStorage.getItem(nieuwSleutel46()))||0}catch{return Infinity}
 if(v)return v;
 const sinds=Date.parse(authUser?.metadata?.creationTime||"")||0;
 return Math.max(44,...NIEUWS46.filter(x=>Date.parse(x.op)<=sinds).map(x=>x.v))
}
function zetGelezen46(){try{localStorage.setItem(nieuwSleutel46(),String(Math.max(Number(VERSIE)||0,NIEUWS46[0].v)))}catch{}}
const gemist46=()=>{const v=gelezen46();return NIEUWS46.filter(x=>x.v>v)};

function nieuwPunt46([icoon,kop,tekst,naar],los){
 const h='<i>'+ic28(icoon,24)+'</i><span><b>'+E(kop)+'</b><small>'+E(tekst)+'</small></span>';
 return naar?'<button class="punt46" data-action="profile" data-id="'+naar+'">'+h+ic28("go",18)+'</button>':'<div class="punt46">'+h+'</div>'
}

function nieuwVenster46(){
 const l=gemist46(),p=l.flatMap(x=>x.punten);if(!p.length)return false;
 zetGelezen46();
 modal('<div class="sheet28 nieuw46" id="nieuw46">'+head("Nieuw in PadelMaten")+(l.length>1?'<p class="lead46">Dit is er veranderd sinds je vorige bezoek.</p>':"")+'<div class="punten46">'+p.slice(0,5).map(x=>nieuwPunt46(x)).join("")+'</div>'+B("Duidelijk","close","","main28")+(p.length>5?B("Bekijk alles","profile","nieuw46","text28"):"")+'</div>');
 return true
}

function nieuwPagina46(){
 return profileHead10("Wat is er nieuw?")+NIEUWS46.map((x,i)=>'<section class="list28 lijst46"><h3>'+E(cap13(dt(x.op.slice(0,10),{day:"numeric",month:"long"})))+(i?"":' <em>Nieuwste</em>')+'</h3>'+x.punten.map(p=>nieuwPunt46(p)).join("")+'</section>').join("")
}

/* komt één keer langs, op Home en nooit onder je vingers */
function na46(){
 if(!online||!loaded||booting30||voorlopig36||zonderNet||!personal())return;
 if(!active()){if(mirrorReady.players&&!me())zetGelezen46();return}
 if(!mirrorReady.matches)return;
 if(!wieKlok46)wieKlok46=setTimeout(()=>{wieKlok46=0;onthoudWie46()},4000);
 if(nieuwKlaar46)return;nieuwKlaar46=true;
 if(!gemist46().length)return;
 setTimeout(function vraag(){
  if(rij37.length||performance.now()<hold26+900)return setTimeout(vraag,1000);
  if(Date.now()-touched28<2500)return setTimeout(vraag,1000);
  if(wacht41()||$("modal").open||startPM.open||tab!=="home"||focusMatch||livePage16||params.get("open"))return;
  nieuwVenster46()
 },900)
}

document.addEventListener("click",e=>{if(e.target.closest?.('#nieuw46 [data-action="profile"]'))$("modal").close()},true);
