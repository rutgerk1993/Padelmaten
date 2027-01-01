"use strict";
/* Algemene hulpjes: meldingen op het scherm, vensters, delen, weergave */

/* geen fout, maar ook niet iets dat gelukt is: dan hoort er geen vinkje bij */
const LET48=/niet meer beschikbaar|^(Vul|Kies|Alleen|Geen|Nog (niet|geen)|Al gekozen|Boek eerst|Boeken kan zodra|Open Kosten|Draai je|Dit is de lokale)\b|^Een van de vier|regelt deze baan al|kon niet|lukt niet|is nog geen|nog niet|internet|verbinding|uitgeschakeld\. Vraag|uit deze groep verwijderd|klok van je telefoon|opnieuw\.$|iets ingevuld/i;
function notice(t,mis){const el=$("toast"),bad=mis===true||/mislukt|fout|niet gelukt|kan niet|ongeldig|verlopen|geen recht|geweigerd|niet bereikbaar|probeer opnieuw/i.test(t);const let48=!bad&&LET48.test(t);el.className="status toast25 "+(bad?"error25":let48?"let48":"");el.innerHTML='<span class="toastMark25" aria-hidden="true">'+(bad||let48?"!":"✓")+'</span><span>'+E(String(t).replace(/^✓\s*/,''))+'</span>';el.style.display="flex";clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display="none",4000)}

/* fouttekst voor op het scherm: nooit technische taal */
function errtextStap1(e){if(["TypeError","ReferenceError","RangeError"].includes(e?.name))return "Er ging iets mis in de app. Probeer het nog eens.";return (e?.code?e.code+" — ":"")+(e?.message||String(e))}

function errtext(e){return e?.code==="permission-denied"?"De database staat dit nu niet toe. Misschien is er net iets gewijzigd. Bekijk de avond opnieuw. Blijft het zo, vraag dan de beheerder.":["aborted","failed-precondition"].includes(e?.code)?"Iemand anders was net bezig met deze avond. Probeer het nog eens.":["unavailable","deadline-exceeded"].includes(e?.code)?"Geen verbinding. Probeer het zo nog eens.":errtextStap1(e)}

const TRAAG35="Dit duurt lang, je verbinding is slecht. Kijk zo of je wijziging er staat. Zo niet, probeer het dan opnieuw.";

/* wacht hooguit zo lang; het werk zelf loopt door en wordt alsnog opgeslagen als de verbinding terug is.
   Telt in stapjes, zodat nadenken bij een vraagvenster niet meetelt. Grote klussen krijgen meer tijd. */
let lang35=0;
function hooguit35(p,sec=10){let t,n=0;return Promise.race([p,new Promise((ok,no)=>{t=setInterval(()=>{if(++n>=(lang35?90:sec))no(Error(TRAAG35))},1000)})]).finally(()=>clearInterval(t))}
async function klus35(fn){lang35++;try{return await fn()}finally{lang35--}}

async function actionWork(fn){if(busyc)return;if(geenNet()){notice(GEEN_NET);return}busyc++;try{const werk=wachtEcht36().then(()=>wens36.size?row27:0).then(fn);werk.catch(()=>{});await hooguit35(werk);render()}catch(e){notice(errtext(e),true);const dialog=$("modal");if(dialog?.open){let error=dialog.querySelector(".dialogerror");if(!error){error=document.createElement("p");error.className="dialogerror alert";error.setAttribute("role","alert");dialog.prepend(error)}error.textContent=errtext(e)}console.error(e);meldFout(e,"knop")}finally{busyc--}}

function requireName(){if(waiting32()&&!voorlopig36){notice(waiting32());return false}if(removedAccount101){notice("Je profiel is definitief uit deze groep verwijderd.");return false}if(!personal()){showAuth();return false}if(!me()?.name){notice("Vul eerst je naam in.");$("nameInput")?.focus();window.scrollTo({top:0,behavior:"smooth"});return false}if(!active()){notice("Je profiel is uitgeschakeld. Vraag de beheerder.");return false}return true}

function photoSafe(v){if(!v)return "";try{let u=new URL(v);return u.protocol==="https:"&&/^lh[0-9]+[.]googleusercontent[.]com$/.test(u.hostname)&&!u.username&&!u.password?u.href:""}catch{return ""}}

function googleAvatar(){const p=authUser?.providerData?.find(x=>x.providerId==="google.com");return photoSafe(p?.photoURL||authUser?.photoURL||"")}

function avatarMarkupStap1(p={},fallback="",sizeClass=""){const a=avatarTypes.includes(p.avatar)?p.avatar:"initials",pic=photo131(Object.keys(people).find(k=>people[k]===p))||(!p.avatar?photoSafe(p.photo):""),emoji={ball:"🎾",star:"⭐"}[a];return '<span class="avatar '+a+" "+sizeClass+'">'+(pic?'<img src="'+E(pic)+'" alt="" referrerpolicy="no-referrer" loading="lazy">':a==="racket"?'<img src="pm200-192.png" alt="Padelracket">':E(emoji||(p.name||fallback||"?").slice(0,2).toUpperCase()))+'</span>'}

function avatarMarkup(p={},fallback="",size=""){
 const who=Object.keys(people).find(k=>people[k]===p),face=who&&photo131(who);
 if(face)return '<span class="avatar pic28 '+size+'"><img src="'+short28(who,face)+'" alt="" decoding="sync"></span>';
 const html=avatarMarkupStap1(p,fallback,size);
 if(/<img src="(?!pm200)/.test(html))return html.replace('class="avatar','class="avatar pic28');
 if(p.avatar==="ball")return '<span class="avatar ball '+size+'"><img src="'+IMG26.ball+'" alt="Padelbal"></span>';
 return html.replace('class="avatar initials','class="avatar initials tint28 t'+tint28(who||p.name||fallback))}

function nameOf(id){return people[id]?.name||"Oud-speler"}

function stamp(t){return typeof t==="number"?t:t?.toMillis?.()??(t?.seconds||0)*1000}

function safeLink(u){try{let x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:""}catch{return ""}}

function waiting32(){
 if(!online||!root||!personal()||removedAccount101)return ''
 if(loadFailure32)return loadFailure32
 if(!mirrorReady.players)return 'Je profiel ophalen…'
 if(active()&&!mirrorReady.matches)return 'Je speelavonden ophalen…'
 return ''
}

function failed32(label,e){
 loadFailure32=label+' laden lukt niet.'
 console.error(e);render()
}

function modal(markup){const wissel=$("modal").open;$("modal").classList.toggle("wissel40",wissel);if(wissel)$("modal").close();$("modal").innerHTML=markup;$("modal").style.transform="";vuil36=false;$("modal").showModal();/* niet meteen een ring om het kruisje */$("modal").tabIndex=-1;if(document.activeElement?.dataset?.action==="close")$("modal").focus({preventScroll:true})}

function head(title){return `<div class="row dialoghead"><h2>${E(title)}</h2>${B("×","close","","light")}</div>`}

function escICS(t){return String(t).replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;")}

function timeICS(d,t){return d.replace(/-/g,"")+"T"+t.replace(":","")+"00"}

function file(name,content,type){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}

function release(id){let m=matches[id],n=Number($("lead-"+id).value),t=$("release-"+id).value;if(!Number.isInteger(n)||n<1||n>60||!t)return notice("Vul een termijn en tijd in.");let d=shift(m.date,-n);if(d<today())return notice("Deze verwachte termijn is al open. Bekijk de clubsite.");agendaFile([{uid:id+"-release",start:timeICS(d,t),duration:10,title:"Padelbaan zoeken: "+m.date,desc:"Verwachte vrijgave: "+sources11[club11].url,alarm:5}],"boekingsalarm-"+m.date)}

async function copy(t){try{await navigator.clipboard.writeText(t);notice("Gekopieerd")}catch{prompt("Kopieer de tekst:",t)}}

function loadScript(src){return new Promise((res,rej)=>{let el=document.createElement("script");el.src=src;el.onload=res;el.onerror=()=>rej(Error("Firebase kan niet worden geladen."));document.head.appendChild(el)})}

async function shareText(t){if(navigator.share){try{await navigator.share({text:t});return}catch(e){if(e.name==="AbortError")return}}awaitShareText=t;await copy(t);notice("Bericht gekopieerd. Open WhatsApp en plak in jullie groep.")}

function mode14(){return "light"}

function theme13(){
 const dark=mode14()==="dark";
 document.documentElement?.setAttribute("data-theme",dark?"dark":"light");
 document.querySelector?.('meta[name="theme-color"]')?.setAttribute('content',dark?"#1e1721":"#f7f3f0");
 const btn=$("toggle14");if(typeof logo20Ready!=="undefined"&&logo20Ready)logo20(3);if(btn)btn.textContent=dark?"Lichte modus":"Donkere modus"
}

function motion14(){return !kalm36&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches}

function buzz14(){if(motion14())try{window.navigator?.vibrate?.(12)}catch{}}

function tick13(){const el=$("timer13");if(!el?.dataset?.start)return;const minutes=Math.ceil((Date.parse(el.dataset.start)-Date.now())/60000);el.textContent=minutes>0?"Over "+(minutes>=1440?Math.floor(minutes/1440)+" d ":"")+Math.floor(minutes%1440/60)+" u "+minutes%60+" min":"Nu bezig"}

function dateLabel25(d){return cap13(dt(d,{weekday:"long",day:"numeric",month:"short"})).replace(/\./g,"")}

/* ---------- 31: de bal uit het logo betekent overal iets goeds: compleet, gewonnen, gekozen ---------- */
let filter31=false,geteld31={};
/* één streepje: hoe vol is de avond */
const vol32=(n,cap,cls="")=>'<i class="vol32 '+(n>=cap?"heel32 ":"")+cls+'" style="--n:'+Math.round(Math.min(1,n/cap)*100)+'%" aria-hidden="true"></i>';
const pijl31=(terug=false)=>'<svg class="pijl31" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(terug?"M15 5l-7 7 7 7":"M9 5l7 7-7 7")+'"/></svg>';

/* zin boven het kaartje op Home; telt vanzelf door */
function tijdZin31(b){
 const now=clock16(b),to=start16(b),end=to+Number(b.duration)*60000,min=Math.ceil((to-now)/60000);
 if(!Number.isFinite(to))return "Geboekt";
 if(now>=end)return "Afgelopen";
 if(now>=to)return "Nu bezig, nog "+Math.ceil((end-now)/60000)+" min";
 if(b.date===today())return "Vandaag, over "+(min<60?min+(min===1?" minuut":" minuten"):Math.floor(min/60)+" uur"+(min%60?" en "+min%60+" min":""));
 return b.date===shift(today(),1)?"Morgen":cap13(dt(b.date))
}

function group13(rows){return '<section class="links13">'+rows.map(([t,i,a,id])=>`<button data-action="${a}" data-id="${E(id)}">${ic28(i,24)}<span>${E(t)}</span>${pijl31()}</button>`).join("")+'</section>'}

function short28(u,d){const c=urlPic28.get(u);if(c?.d===d)return c.url;try{const b=atob(d.slice(d.indexOf(",")+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);const url=URL.createObjectURL(new Blob([a],{type:"image/jpeg"}));urlPic28.set(u,{d,url});return url}catch{return d}}
