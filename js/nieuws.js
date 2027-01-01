"use strict";
/* Wat is er nieuw? Na een update één venster met alles wat je hebt gemist. Terug te lezen in je profiel.
   Zet hier alleen de grote dingen neer, geen kleine verbeteringen. Staat een versie er niet bij, dan komt er geen venster. */
const NIEUWS46=[
 {v:49,op:"2027-01-01T21:20:00+01:00",punten:[
  ["ball","Baan boeken in één scherm","Kies je club en je tijd, boek bij de club en leg de baan vast. Kosten en code mogen later."],
  ["cup","Je wedstrijden opnieuw","Elke avond met de stand per ronde. Tik op je stand voor je cijfers per maand en per teamgenoot.","games"]]},
 {v:48,op:"2027-01-01T17:00:00+01:00",punten:[
  ["down","Kosten in één oogopslag","Bovenaan zie je wat je betaalt en krijgt, en wat je nog moet doen.","#costs"],
  ["ball","Je wedstrijden onderin","Je volgende wedstrijd, je cijfers en al je uitslagen zitten nu in het menu.","games"],
  ["key","Code van de padelbaan","Staat bij de speelavond. Alleen wie meespeelt ziet de code en de kosten."]]},
 {v:47,op:"2026-12-31T15:00:00+01:00",punten:[
  ["ball","Jouw plek op de baan","Kies je kant en je speelstijl, en zie meteen waar je staat.","speel25"]]},
 {v:45,op:"2026-12-30T23:18:00+01:00",punten:[
  ["cal","Een vaste speeldag","Kun je elke week op dezelfde dag? Zet hem vast, dan sta je vanzelf op Ik kan.","vast45"]]},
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
 return naar?'<button class="punt46" data-action="'+(naar[0]==="#"?"tab":"profile")+'" data-id="'+naar.replace("#","")+'">'+h+ic28("go",18)+'</button>':'<div class="punt46">'+h+'</div>'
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

document.addEventListener("click",e=>{if(e.target.closest?.('#nieuw46 :is([data-action="profile"],[data-action="tab"])'))$("modal").close()},true);
