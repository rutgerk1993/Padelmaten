"use strict";
/* Het scherm opbouwen: kiest wat er te zien is */

function renderStap1(){const frame=before21(),oldDetail=document.querySelector(".detailCard25"),oldSeats=new Set(Array.from(document.querySelectorAll(":is(.courtScene25,.wie43) [data-seat-who]"),x=>x.dataset.seatWho).filter(Boolean)),oldWidth=oldDetail?.querySelector(".progress25 i")?.style.width;renderBase21();after21(frame);if(motion14()){const detail=document.querySelector(".detailCard25");if(detail&&oldDetail&&lastDetail25!==focusMatch){fx21(detail,[{opacity:.15,translate:"0 12px"},{opacity:1,translate:"0 0"}],350);fx21(detail.querySelector(".courtScene25"),[{opacity:.4,scale:".98"},{opacity:1,scale:"1"}],550)}if(detail){const bar=detail.querySelector(".progress25 i");if(bar&&oldWidth!==bar.style.width)fx21(bar,[{width:oldWidth||"0%"},{width:bar.style.width}],500);for(const el of detail.querySelectorAll("[data-seat-who]"))if(oldDetail&&el.dataset.seatWho&&!oldSeats.has(el.dataset.seatWho))fx21(el,[{opacity:0,translate:"0 12px",scale:".6"},{opacity:1,translate:"0 0",scale:"1"}],400)} }lastDetail25=focusMatch;sync23()}

function renderStap2(){
 /* niet verspringen terwijl je scrolt */
 if(!booting30&&last26.tab===tab&&last26.focus===(focusMatch||"")&&scrolt36()){clearTimeout(pend26);pend26=setTimeout(render,180);return}
 if(calm26()){loopt38?.weg();renderStap1();if(loaded&&!booting30){art26(card26());bell26();agree26()}last26={tab,focus:focusMatch||"",day:""};return}
 /* zelfde scherm, midden in een beweging: ververs direct erna */
 const left=Math.max(hold26-performance.now(),deck26?.axis&&deck26.card.isConnected?300:0),same=last26.tab===tab&&last26.focus===(focusMatch||"");
 if(left>0&&same&&!booting30){clearTimeout(pend26);wait29=true;pend26=setTimeout(render,left+20);return}
 wait29=false;
 clearTimeout(pend26);loopt38?.weg();deck26=null;hold26=0;
 const c0=$("card15"),art0=document.querySelector(".detailCard25"),going=last26.focus!==(focusMatch||""),before={faces:going?faces26():new Map,cells:cells26(),shell:going?box26(document.querySelector("#view .tkt28")||document.querySelector(".courtScene25")||art0||c0?.querySelector(".ticket16")||c0):null,ball:box26(document.querySelector("#card15:not(.under26) .ball26"))||null,day:c0?.dataset.day||"",state:c0?.dataset.state,tone:c0?getComputedStyle(c0.querySelector(".ticket16")||c0).backgroundColor:"",mine:!!c0?.querySelector('[data-who="'+uid+'"]'),old:card26()?c0:null};
 if(going)before.oud=document.querySelector("#view .tkt28")||document.querySelector("#view .courtScene25")||c0;
 before.dag=!going&&last26.tab===tab&&tab==="home"?box26(document.querySelector("#strip15 [aria-pressed=true]")):null;before.racket=going?box26(document.querySelector("#card15:not(.under26) :is(.racket26,.racket31)")):null;const seen29=look29(),was29={...last26};
 renderStap1();next26={};if(!loaded||booting30)return;
 const card=card26(),now={tab,focus:focusMatch||"",day:$("card15")?.dataset.day||""},view=$("view"),seat=seat26();
 art26(card);bell26();agree26();
 if(last26.tab!==null){
  if(now.tab!==last26.tab){const a=TABS26.indexOf(last26.tab),b=TABS26.indexOf(now.tab),dir=a<0||b<0?0:Math.sign(b-a);tabs29(seen29,last26.tab,now.tab,dir)}
  else if(now.focus!==last26.focus){const opening=!!now.focus;busy26(820);if(!opening||!last26.focus)grow38(before,opening)}
  else if(c0&&before.day&&now.day&&before.day!==now.day)dagWissel38(c0,before.day,now.day);
  else if(card&&seat&&!before.mine&&before.day===now.day)serve26(before.ball||box26(document.querySelector(".headeravatar101")),now.day,golf37(before.state,card.dataset.state)?before.tone:"",before.state),oudeKnoppen38(c0,card);
  if(before.cells.size&&now.tab===last26.tab)for(const [id,cls] of cells26())if(before.cells.has(id)&&before.cells.get(id)!==cls)play26(document.querySelector('.calendar10 [data-id="'+id+'"]'),[{transform:"scale(.86)"},{transform:"scale(1.06)",offset:.55},{transform:"none"}],240)
 }
 if(before.dag&&before.day!==now.day)glij31(before.dag,document.querySelector("#strip15 [aria-pressed=true]"));
 if(was29.tab!==null)news29(seen29,was29,now,before);
 if(tab==="home"&&!focusMatch)ringen42(flight26?flight26.day||now.day:"");
 last26=now;prepare26()
}

function renderStap3(){const r=renderStap2.apply(this,arguments);stand27();return r}

function renderStap4(){const r=renderStap3.apply(this,arguments);sendLater27();return r}

/* ---------- opstarten ---------- */
function renderStap5(){const r=renderStap4.apply(this,arguments);if(!faceAsked28&&!wacht41()&&loaded&&personal()&&tab==="home"){faceAsked28=true;askFace28()}return r}

function render(){
 if(loaded&&personal()&&tab==="me"){haalOuder().catch(()=>{});if(["activity","feed"].includes(profilePage))volgActiviteit()}
 echt36();kijk37();const r=renderStap5.apply(this,arguments);houdSchermAan();bewaarStraks();if(loaded&&!booting30){if(!calm26()&&!intro29)open29();}na36();na37();antwoord41();na47();na46();na45();na48();na49();naWed49();return r}

function renderBase21(){if(!loaded)return;if(booting30&&!startupError&&root)return;const open47=focusMatch||naast47();if(!open47){edit13="";keep13=""}else if(edit13){const b=matches[open47]&&by13(open47,+edit13.slice(-1));if(!b||stamp13(b)!==draftStamp13){edit13="";pick13=-1}}setTimeout(tick13,0);const nav=$("nav"),view=$("view"),top=$("topactions"),ident=$("identity"),mode=$("mode"),headstatus=$("headstatus");nav.innerHTML=[["home","⌂","Home"],["planning","▦","Planning"],["costs","€","Kosten"]].map(([id,s,n])=>(id==="costs"&&personal()&&active()?'<button class="'+(wedstrijden48()?"active":"")+'" data-action="profile" data-id="games"><span class="symbol" aria-hidden="true">'+ic28("ball",24)+'</span>Wedstrijden</button>':"")+`<button class="${tab===id?"active":""}" data-action="tab" data-id="${id}"><span class="symbol" aria-hidden="true">${icon13(id)}</span>${n}</button>`).join("")+meer47();
 const pending32=voorlopig36?"":waiting32()
 if(pending32){
  ident.innerHTML="";nav.innerHTML="";mode.textContent="";if(top)top.innerHTML=""
  if(!loadFailure32&&(!geraamte36||performance.now()-geraamte36<8000)){if(!geraamte36)setTimeout(()=>{if(waiting32())render()},8100);view.innerHTML=geraamteHtml36();return}
  view.innerHTML='<section class="panel" role="status"><h3>'+E(pending32)+'</h3><p class="muted">'+(loadFailure32?'Controleer je verbinding en probeer het opnieuw. Blijft dit gebeuren? Vraag de beheerder om de toegangsrechten te controleren.':'Dit duurt wat langer dan normaal. Je hoeft je naam niet opnieuw in te vullen.')+'</p>'+B("Opnieuw laden","reload","", "outline")+'</section>'
  return
 }
 if(top)top.innerHTML=(personal()?`<button class="headericon101 bell101 ${tab==="me"&&profilePage==="feed"?"current101":""}" data-action="profile" data-id="feed" aria-label="Meldingen" title="Meldingen"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>${Object.values(feed).some(n=>!n.read)?'<span class="dot101"></span>':""}</button><button class="headeravatar101 ${tab==="me"&&profilePage!=="feed"&&!wedstrijden48()?"current101":""}" data-action="tab" data-id="me" aria-label="Mijn profiel" title="Mijn profiel">${photo131(uid)?'<img alt="" src="'+E(photo131(uid))+'">':E((me()?.name||authUser?.displayName||"Ik").trim().slice(0,2).toUpperCase())}</button>`:B("Aanmelden","signin"));
 if(!root&&startupError){mode.textContent="PadelMaten "+VERSIE;ident.innerHTML="";view.innerHTML='<section class="panel"><h2>De planning kon niet laden</h2><p>'+E(startupError)+'</p>'+B("Opnieuw proberen","reload")+'</section>';return}
 if(!root){mode.textContent="PadelMaten "+VERSIE+" · installatie";ident.innerHTML="";view.innerHTML=`<section class="panel"><h2>Groep nog niet geactiveerd</h2><p>De beheerder moet in Firebase eerst de groep koppelen. Gebruik dit apparaat-ID voor de installatie:</p><div class="kbd">${E(uid||"Nog geen apparaat-ID beschikbaar")}</div>${B("Kopieer apparaat-ID","uid","","outline")}<p class="muted">${E(startupError||"Maak de groepsinstellingen aan, vernieuw daarna de pagina.")}</p>${B("Opnieuw laden","reload","","outline")}</section>`;return}
 if(headstatus)headstatus.textContent=online&&personal()&&mirrorError?"Synchronisatie controleren":"";
mode.className="mode10";mode.textContent="";
 if(route12&&params.get("open")==="planning"){tab="planning";route12=false}
 if(route12&&params.get("open")==="radar20"){
 const [d,t,p,n]=(params.get("keuze")||"").split("_");const spec=params.get("zoek");
 if(days().includes(d)&&[60,90,120].includes(+t)&&[0,1,2].includes(+p)&&[1,2].includes(+n)){day11=d;duration11=+t;period34=+p;courts34=+n;peak34=false;if(spec&&/^[0-9]{12}$/.test(spec)){const x=decode21(spec);city34=x.city||"Alle";surface121=x.roof||"Alle";peak34=x.peak}tab="radar";route12=false}
 }
 if(route12&&params.get("open")==="kosten"){tab="costs";route12=false}
 if(route12&&selectedDay===params.get("dag")&&selectedDay&&Object.keys(matches).length){let found=matches[params.get("wedstrijd")]?.date===selectedDay?params.get("wedstrijd"):matchAt(selectedDay)?.id;if(found&&matches[found]&&!matches[found].cancelled){focusMatch=found;route12=false}}
 if(empty20&&matchAt(empty20)){focusMatch=matchAt(empty20).id;empty20=""}
 if(empty20&&(!personal()||active()&&!removedAccount101)){ident.innerHTML="";view.innerHTML=vacant20();return}
 if(!personal()){ident.innerHTML="";view.innerHTML=focusMatch&&matches[focusMatch]&&!matches[focusMatch].cancelled?detail10({...matches[focusMatch],id:focusMatch}):tab==="planning"?guestPlanning():tab==="radar"?radar():tab==="costs"||tab==="me"?`<section class="panel"><h2>${tab==="costs"?"Kosten":"Mijn profiel"}</h2><p>Meld je aan om jouw persoonlijke informatie te bekijken.</p>${B("Aanmelden","signin")}</section>`:home();return}
 if(removedAccount101){ident.innerHTML="";view.innerHTML='<section class="panel"><h2>Profiel verwijderd</h2><p>De beheerder heeft jouw profiel definitief uit deze groep verwijderd.</p>'+B("Uitloggen","logout","","outline")+'</section>';return}
 if(online&&!me()&&!admin()){ident.innerHTML="";nav.innerHTML="";if(top)top.innerHTML="";if(document.activeElement?.id!=="nameInput")view.innerHTML=wachtScherm45();return}
 if(!me()?.name){if(document.activeElement?.id!=="nameInput")ident.innerHTML=`<div class="panel namebox"><h3>Hoe heet je?</h3><form id="nameform"><input id="nameInput" name="name" maxlength="40" placeholder="Jouw naam of bijnaam" value="${E((authUser?.displayName||"").slice(0,40))}" required><button>Verder</button></form><small>Deze naam moet uniek zijn in de groep.</small>${profileError10()?'<p class="alert">'+E(profileError10())+'</p>':""}</div>`}
 else ident.innerHTML=!me().active?'<div class="alert">Je profiel is uitgeschakeld. Vraag de beheerder.</div>':admin()&&!root.nameClaimsReady&&tab==="home"?'<div class="panel namegate10"><strong>Beveilig de spelersnamen</strong><p>Controleer bestaande namen zodat niemand dubbel kan registreren.</p>'+B("Namen controleren","profile","players","outline")+'</div>':"";
 view.innerHTML=focusMatch&&matches[focusMatch]&&!matches[focusMatch].cancelled?detail10({...matches[focusMatch],id:focusMatch}):tab==="home"?home():tab==="planning"?planning():tab==="radar"?radar():tab==="costs"?costs():settings();if(online)setTimeout(checkReturn33,350);if(active()&&personal())animate34();
}
