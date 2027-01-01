"use strict";
/* Grote schermen: het menu staat links en schermen gebruiken twee kolommen. Vanaf 1000 beeldpunten breed; daaronder verandert er niets */

const breedVraag47=window.matchMedia?.("(min-width:1000px)");
const breed47=()=>!!breedVraag47?.matches;
/* vanaf een tablet staat de gekozen avond er helemaal bij: rechtop onder de kalender, breder ernaast */
const tabletVraag47=window.matchMedia?.("(min-width:700px)"),tablet47=()=>!!tabletVraag47?.matches;
for(const v of [breedVraag47,tabletVraag47])v?.addEventListener?.("change",()=>{if(loaded&&!booting30)render()});

/* extra knoppen in het menu; op een telefoon staan ze niet in beeld */
function meer47(){
 const knop=(aan,actie,id,icoon,naam,extra="",cl="")=>'<button class="b47 '+cl+(aan?" active":"")+'" data-action="'+actie+'" data-id="'+id+'">'+(icoon?'<span class="symbol" aria-hidden="true">'+icoon+'</span>':"")+naam+extra+'</button>',radar=knop(tab==="radar","tab","radar",ic28("find",24),"Banen");
 if(!personal())return radar+knop(false,"signin","","","Aanmelden","","meld47");
 if(!active())return "";
 const nieuw=Object.values(feed).filter(f=>!f.read).length,foto=photo131(uid);
 return radar+knop(tab==="me"&&profilePage==="feed","profile","feed",ic28("bell",24),"Meldingen",nieuw?'<em aria-label="'+nieuw+' ongelezen">'+(nieuw>9?"9+":nieuw)+'</em>':"")+
 knop(tab==="me"&&profilePage!=="feed"&&!wedstrijden48(),"tab","me",foto?'<img src="'+E(foto)+'" alt="">':'<i>'+E((nameOf(uid)||"Ik").trim().slice(0,1).toUpperCase())+'</i>','<span class="wie47"><b>'+E(nameOf(uid))+'</b><small>'+E(naam39(uid,profile29(uid)).naam)+'</small></span>',"","ik47")
}

/* in de kalender staat per dag wie er meedoet */
function dagWie47(m,r,cap){
 if(!breed47()||!r.all.length)return "";const b=m.booker?myCourt12(m).time:r.players.length+" van "+cap;
 return '<span class="x47" aria-hidden="true"><b>'+E(b)+'</b><i>'+r.players.slice(0,4).map(p=>avatarMarkup(people[p.key]||{},p.name)).join("")+'</i></span>'
}

/* bij de kalender staat de gekozen avond helemaal, zonder door te klikken */
const naast47=()=>{if(!tablet47()||tab!=="planning"||focusMatch||!personal())return "";const m=matchAt(selectedDay||today());return m&&!m.cancelled?m.id:""};
function naastHtml47(d,m,guest){
 if(!tablet47()||!m||m.cancelled||!days().includes(d))return "";
 return '<div class="naast47 detail28">'+(guest?fullGuestCard({...m}):fullMatchCard({...m}))+'</div>'
}
