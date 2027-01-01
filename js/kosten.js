"use strict";
/* Kosten verdelen, betaalverzoeken en betaald melden */

async function copy33(id){
 const f=$("bookform"),[mid,n]=f.dataset.id.split("|"),m=matches[mid],seats=+n===2||isSecond(m)?4:m.capacity;
 const text=id==="amount"?(split33(f.elements.price.value,seats).part/100).toFixed(2).replace(".",","):"Padel "+m.date.slice(8)+"-"+m.date.slice(5,7)+" baan "+n;
 try{await navigator.clipboard.writeText(text);$("check33").textContent="Gekopieerd · "+text}catch{window.prompt("Kopieer deze tekst",text)}
}

function remember33(x){
 const b=x.b;
 return JSON.stringify([x.k,b.date,b.booker,b.price,x.amount,b.tikkie])
}

function stateKey33(){return "pm-pay33:"+group+":"+uid}

function forget33(){
 pendingReturn33=null;
 try{sessionStorage.removeItem(stateKey33())}catch{}
}

function checkReturn33(){
 if(!online||!loaded||!root||!personal()||!active()||!mirrorReady.matches||document.hidden||document.hasFocus?.()===false||$("modal").open||busyc||booting30)return;
 let state=pendingReturn33;
 try{state=JSON.parse(sessionStorage.getItem(stateKey33()))||state}catch{}
 if(!state||state.k!==stateKey33())return;
 forget33();
 if(Date.now()-state.at>1800000)return;
 const x=playerPaymentData().owe.find(v=>!v.waiting&&!v.o&&remember33(v)===state.value);
 if(!x)return;
 modal(head("Is de betaling gelukt?")+'<section class="panel pay33"><h2>'+money(x.amount)+'</h2><p>Aan '+E(x.name)+' · '+E(x.club)+' · '+E(dt(x.b.date))+'</p>'+B("Ja, meld mijn betaling","report33",x.k)+B("Nee of nog niet zeker","close","","outline")+'</section><p>Controleer je bank. Alleen de boeker kan de ontvangst bevestigen.</p>');
 $("modal").dataset.expected33=state.value
}

function handle33(a,id){
 if(a==="quick33")return quick33(id);
 if(a==="copy33"){copy33(id);return}
 if(a==="report33")return actionWork(async()=>{
 const x=playerPaymentData().owe.find(v=>v.k===id&&!v.waiting&&!v.o&&remember33(v)===$("modal").dataset.expected33);
 if(!x)throw Error("Betaling gewijzigd. Controleer Kosten.");
 await pay12(x.b.id+"|"+uid+"|"+x.n,false,true);$("modal").close()
 });
 if(a==="verify33")return actionWork(async()=>{
 const x=playerPaymentData().receive.find(v=>v.k===id&&v.waiting&&!v.o);
 if(!x)throw Error("Melding gewijzigd. Open Kosten opnieuw.");
 await paid(x.b.id+"|"+x.key+"|"+x.n,x);notice("Betaling van "+x.name+" ontvangen ✓")
 })
}

function quick33(k){
 const [id,n]=k.split("|"),b=by13(id,+n);
 if(!b||b.booker!==uid||!b.price||b.tikkie||locked25(b)||hasPayment25(b))return notice("Open Kosten opnieuw.");if(!online)return splitView21(b);
 modal(head("Betaalverzoek toevoegen")+'<form id="quick33"><p>'+E(b.club)+' · '+E(dt(b.date))+' · baan '+b.n+'</p><div class="guide33"><b>'+money(cents16(b)/100)+' per speler</b><small>Maak één deelbaar verzoek. Dat kan in Tikkie of in de app van je bank. Controleer het bedrag en de ontvanger.</small><div class="buttons33"><button type="button" class="outline" id="amount33">Kopieer bedrag</button></div></div><label class="field">Plak het bericht of de link<input name="link" required maxlength="2000" autocomplete="off" placeholder="Plak hier je betaalverzoek"></label><p id="status33" role="status">Groepsleden met toegang tot de boeking kunnen de link zien.</p><button class="wide">Koppel aan deze baan</button></form>');
 const f=$("quick33"),input=f.elements.link;
 $("amount33").onclick=async()=>{const text=(cents16(b)/100).toFixed(2).replace(".",",");try{await navigator.clipboard.writeText(text);$("amount33").textContent="Gekopieerd ✓"}catch{window.prompt("Kopieer bedrag",text)}};
 input.oninput=()=>{const l=extract33(input.value);if(l)input.value=l;$("status33").textContent=l?bank45(l)+" herkend. Controleer zelf het bedrag.":"Deze link herken ik niet. Plak het hele bericht van je bank."};
 f.onsubmit=e=>{e.preventDefault();actionWork(async()=>{
 const l=extract33(input.value);
 if(!l)throw Error(FOUTE_LINK45);
 if(allBookingUnits().some(y=>y.tikkie===l))throw Error("Deze link is al gekoppeld. Gebruik een nieuw verzoek.");
 if(!confirm("Verzoek van "+money(cents16(b)/100)+" per speler voor "+dt(b.date)+" koppelen?"))return;
 await db.runTransaction(async tx=>{
 const ref=matchRef(id),s=await tx.get(ref),m=s.data(),fresh=m&&bookingUnit({...m,id},+n);
 if(!fresh||m.cancelled||fresh.booker!==uid||locked25(fresh)||hasPayment25(fresh)||fresh.tikkie||fresh.date!==b.date||fresh.price!==b.price||fresh.seats!==b.seats)throw Error("Boeking gewijzigd. Open Kosten opnieuw.");
 tx.update(ref,+n===2?{"second.tikkie":l}:{tikkie:l})
 });
 if($("quick33")===f)$("modal").close();seintje45();notice("Betaalverzoek gekoppeld ✓")
 })}
}

async function paid(key,expected){let [id,player,part]=key.split("|"),n=Number(part)||1,m=matches[id];if(!m||bookingUnit({...m,id},n)?.booker!==uid)throw Error("Alleen de boeker mag ontvangst bevestigen.");const change=data=>{const b=bookingUnit({...data,id},n),p=debtors25(b).find(p=>p.key===player);if(data.cancelled)throw Error("Deze avond is verwijderd. De betaling is niet vastgelegd.");if(!b?.booker||b.booker!==uid)throw Error("Alleen de boeker mag ontvangst bevestigen.");if(!p||p.key===b.booker)throw Error("Deze speler doet niet meer mee. De betaling is niet vastgelegd.");if(raw16(b,p)||isPaid(b,p))throw Error("Deze ontvangst is definitief.");const original=bookingUnit({...m,id},n);if(!original||original.price!==b.price||original.booker!==b.booker||original.date!==b.date||raw16(original,p)!==raw16(b,p))throw Error("Betaling gewijzigd. Open Kosten opnieuw.");if(off16(b,player)?.state==="ask"||due16(b,player)<=0)throw Error("Controleer eerst de verrekening.");if(expected&&(raw16(b,p)||due16(b,player)!==expected.amount||b.booker!==uid))throw Error("Betaling gewijzigd. Controleer Kosten.");let field=p.old?"legacyPaid":"paid",val=p.old?p.name:player,list=b[field]||[],next=[...new Set([...list,val])];return n===2?{second:{...data.second,[field]:next}}:{[field]:next}};
 if(online){let ref=matchRef(id);await db.runTransaction(async tx=>{let d=(await tx.get(ref)).data(),u=change(d);if(u){const signal=groupRef.collection("paymentSignals").doc(id+"_"+n+"_"+player);const report=await tx.get(signal),reported=report.exists;if(expected&&(!reported||report.data().price!==expected.b.price||report.data().booker!==uid||report.data().date!==expected.b.date))throw Error("Melding gewijzigd.");if(reported)tx.delete(signal);tx.update(ref,u)}})}else{let u=change(m);if(u)Object.assign(m,u);delete pays12[id+"_"+n+"_"+player]}}

/* per ongeluk bevestigd: de boeker zet de betaling weer open */
async function onbetaald35(key){
 const [id,u,part]=key.split("|"),n=Number(part)||1,m=matches[id],b=m&&bookingUnit({...m,id},n);
 if(!b||b.booker!==uid)throw Error("Alleen de boeker kan dit terugzetten.");
 if(!confirm("Betaling van "+nameOf(u)+" ("+money(shareCents25(b,u)/100)+") weer openzetten? Doe dit alleen als je per ongeluk op Ontvangen tikte, of als je het geld hebt terugbetaald."))return;
 const maak=d=>{const c=n===2?d.second:d;if(!c||c.booker!==uid||d.cancelled||!c.paid?.includes(u))throw Error("Deze betaling staat niet meer als ontvangen.");const paid=c.paid.filter(x=>x!==u);return n===2?{second:{...d.second,paid}}:{paid}};
 if(online)await db.runTransaction(async tx=>{const ref=matchRef(id),d=(await tx.get(ref)).data();tx.update(ref,maak(d))}).catch(e=>{throw e?.code==="permission-denied"?Error("De database staat dit nog niet toe. Zet eerst de nieuwe databaseregels in Firebase."):e});
 else Object.assign(m,maak(m));
 expanded16="";notice("De betaling staat weer open.")
}

async function pay12(k,remove,confirmed=false){
 const [id,u,t]=k.split("|"),n=+t,b=bookingUnit({...matches[id],id},n),key=key12(b,n,u);
if(remove&&(!b||u!==uid&&b.booker!==uid||raw16(b,{key:u})||locked25(b)))throw Error("Deze ontvangst is definitief of niet van jou.");if(!remove&&off16(b,u)?.state==="ask")throw Error("Er loopt een voorstel."); if(!remove&&(!b||u!==uid||!b.booker||b.booker===uid||!keys13(b).includes(u)||b.paid?.includes(u)||b.m?.cancelled||matches[id].cancelled||due16(b,u)<=0))throw Error("Geen open betaling meer.");if(!remove&&!confirmed&&!confirm("Heb je "+money(due16(b,u))+" al aan "+unitName(b)+" betaald? Hiermee meld je de betaling aan de boeker."))return;
 const d={actor:u,booker:b.booker,match:id,n,date:b.date,price:b.price,at:serverTime()};
 if(online){const ref=groupRef.collection("paymentSignals").doc(key);if(remove)await ref.delete();else await db.runTransaction(async tx=>{
 const s=await tx.get(matchRef(id)),q=await tx.get(ref);
 if(!s.exists||(q.exists&&q.data().booker===b.booker&&q.data().price===b.price&&q.data().date===b.date))throw Error("Betaling is al gemeld of gewijzigd.");
 const m=s.data(),fresh=bookingUnit({...m,id},n);
 if(!fresh||m.cancelled||fresh.booker!==b.booker||fresh.date!==b.date||fresh.price!==b.price||fresh.tikkie!==b.tikkie||fresh.seats!==b.seats||shareCents25(fresh,u)!==shareCents25(b,u)||!keys13(fresh).includes(u)||fresh.paid?.includes(u))throw Error("Boeking gewijzigd. Controleer Kosten opnieuw.");
 const offset=(await tx.get(groupRef.collection("offsets16").doc(key))).data();
 if((offset?.state||"")!==(off16(b,u)?.state||"")||offset?.credit!==off16(b,u)?.credit)throw Error("Verrekening gewijzigd. Open Kosten opnieuw.");
 tx.set(ref,d)
 })}
 else pays12[key]=remove?null:d;
 if(online)seintje45();
 notice(remove?u===uid?"Melding ingetrokken":nameOf(u)+" ziet dat het nog openstaat.":"De boeker kan je betaling controleren.")
}

function off16(b,u){
 const k=key12(b,b.n,u),d=offsets16[k],r=offsets16[d?.other];
 return d&&d.price===b.price&&d.booker===b.booker&&r?.other===k&&r.state===d.state?d:null
}

function due16(b,u){const d=off16(b,u);return Math.max(0,(shareCents25(b,u)-(d?.state==="ok"?d.credit:0))/100)}

function isPaid(b,p){return raw16(b,p)||due16(b,p.key)<=0}

function playerPaymentData(){
 let owe=[],receive=[],history=[];
 for(const b of allBookingUnits())for(const p of debtors25(b)){
 const incoming=b.booker===uid;if(p.key===b.booker||!incoming&&p.key!==uid||b.booker===removedBooker101)continue;
 const x={b,m:b.m,n:b.n,key:p.key,name:incoming?p.name:unitName(b),club:b.club,amount:due16(b,p.key),person:incoming?p.key:b.booker,incoming,k:key12(b,b.n,p.key),o:off16(b,p.key),waiting:pending12(b,p.key),old:p.old};
 (isPaid(b,p)?history:incoming?receive:owe).push(x)
 }
 const total=a=>a.reduce((s,x)=>s+x.amount,0);
 return {owe,receive,history,totalOwe:total(owe),totalReceive:total(receive)}
}

function ready16(x){return !x.o&&!x.waiting&&!x.old&&shareCents25(x.b,x.key)===cents16(x.b)}

function pair16(x,rows){return ready16(x)&&rows.find(y=>y.person===x.person&&ready16(y)&&x.incoming!==y.incoming)}

/* ---------- Kosten: eerst wat je moet doen, daarna per avond wie er betaald heeft ---------- */
let open48="",alles48=false;
const geld48=n=>Math.round(n*100)%100?money(n):money(n).replace(/,00$/,"");
const dag48=b=>cap13(dt(b.date));
const namen48=a=>names26(a.map(u=>String(u).trim().split(/\s+/)[0]));

function kaart48(k,{gezicht,titel,sub,bedrag,knop="",meer="",cls=""}){
 return '<section class="krt48 '+cls+'" data-k48="'+E(k)+'"><div class="kop48">'+(gezicht||"")+'<span><b>'+E(titel)+'</b><small>'+E(sub)+'</small></span>'+(bedrag?'<strong>'+geld48(bedrag)+'</strong>':"")+'</div>'+(knop?'<div class="kn48">'+knop+'</div>':"")+(meer?'<div class="meer48">'+meer+'</div>':"")+'</section>'
}

/* per baan die jij boekte: iedereen die jou iets betaalt */
function avonden48({receive,history}){
 const uit=new Map;
 for(const x of receive.concat(history)){
  if(!x.incoming)continue;const k=x.b.id+"|"+x.n;
  if(!uit.has(k))uit.set(k,{k,b:x.b,rijen:[],open:0});
  const a=uit.get(k),klaar=history.includes(x);a.rijen.push({...x,klaar});if(!klaar)a.open+=x.amount
 }
 for(const a of uit.values()){const plek=x=>a.b.players.findIndex(p=>payer25(p)===x.key);a.rijen.sort((x,y)=>plek(x)-plek(y))}
 return [...uit.values()]
}
const stand48=x=>x.klaar?x.o?.state==="ok"?"Verrekend":"Betaald":x.waiting?"Gemeld":x.o?.state==="ask"?"Voorstel":"Nog niet";

function gezichten48(a){
 return '<div class="mens48">'+a.rijen.map(x=>'<div class="'+(x.klaar?"ok48":"")+'">'+avatarMarkup(people[x.person]||{},x.name)+'<b>'+E(String(x.name).split(" ")[0])+'</b><small>'+stand48(x)+'</small></div>').join("")+'</div>'
}

/* achter "Details": per speler iets aanpassen */
function details48(a){
 const {b,k}=a,rij=x=>{
  const id=b.id+"|"+x.key+"|"+x.n,knop=x.klaar?b.paid?.includes(x.key)?B("Toch niet ontvangen","onbetaald35",id,"soft28"):"":x.o?.state==="ask"?"":B("Ontvangen","paid",id,"soft28");
  return '<div class="rij48"><span><b>'+E(x.name)+'</b><small>'+geld48(x.klaar?shareCents25(b,x.key)/100:x.amount)+', '+stand48(x).toLowerCase()+(x.o?.state==="ok"&&!x.klaar?", "+geld48(x.o.credit/100)+" verrekend":"")+'</small></span>'+knop+'</div>'};
 return '<div class="details48">'+a.rijen.map(rij).join("")+'<div class="links48">'+B("Hoe is dit verdeeld?","split21",k,"quiet10")+(locked25(b)||hasPayment25(b)?"":B(b.tikkie?"Betaalverzoek wijzigen":"Prijs of verzoek wijzigen","book",k,"quiet10"))+'</div></div>'
}

function avondKaart48(a,extra=""){
 const {k,b}=a,n=a.rijen.filter(x=>x.klaar).length,wacht=a.rijen.filter(x=>!x.klaar&&!x.waiting&&!x.o&&!x.old),uit=open48===k;
 return '<section class="krt48" data-k48="'+E(k)+'"><div class="kop48"><span><b>'+E(dag48(b))+'</b><small>'+E(b.club+(isSecond(b.m)?", baan "+b.n:""))+'</small></span><strong>'+geld48(a.open)+'</strong></div>'+gezichten48(a)+
 '<div class="kn48">'+extra+(!extra&&validPay(b.tikkie)&&wacht.length&&matchFinished(b.m)?B("Herinner "+(wacht.length>2?"ze":namen48(wacht.map(x=>x.name)))+" via WhatsApp","app48geld",k,"rustig48"):"")+'<button class="rustig48 smal48" data-action="avond48" data-id="'+E(k)+'" aria-expanded="'+uit+'">'+(uit?"Sluiten":"Details")+'</button></div>'+(uit?details48(a):"")+'</section>'
}

function appGeld48(k){
 const a=avonden48(playerPaymentData()).find(x=>x.k===k);if(!a)return;
 const wie=a.rijen.filter(x=>!x.klaar&&!x.waiting&&!x.o&&!x.old);if(!wie.length)return;
 return shareText("Hoi "+namen48(wie.map(x=>x.name))+"! Wil je "+geld48(cents16(a.b)/100)+" betalen voor padel op "+dt(a.b.date)+"? "+a.b.tikkie)
}

/* een bedrag dat jij moet betalen */
function betaal48(x,rows,eerst){
 const b=x.b,gewoon=!x.o&&shareCents25(b,uid)===cents16(b)&&validPay(b.tikkie),ruil=pair16(x,rows);
 return kaart48(x.k,{cls:eerst?"doe48":"",gezicht:avatarMarkup(people[x.person]||{},x.name),titel:"Betaal "+x.name,sub:dag48(b)+(isSecond(b.m)?", baan "+b.n:""),bedrag:x.amount,
  knop:(gewoon?online?'<a data-tik="'+E(x.k)+'" class="pay11 vol48" target="_blank" rel="noopener noreferrer" href="'+E(b.tikkie)+'">Betaal via '+E(bank45(b.tikkie))+' ↗</a>':'<small class="vol48">Demo, geen echte betaling</small>':"")+B("Al betaald","pay12",b.id+"|"+uid+"|"+x.n,"rustig48"),
  meer:(gewoon?"":'<p>'+(x.o?"Een deel is al verrekend. Maak de rest zelf over, het oude betaalverzoek klopt niet meer.":"Dit is ook voor je gast of een afronding. Maak het bedrag zelf over.")+'</p>')+(ruil?B("Verreken "+geld48(Math.min(x.amount,ruil.amount))+" met "+x.name,"ask16",x.k,"quiet10"):"")})
}

function costs(){
 const data=playerPaymentData(),{owe,receive,history}=data,rows=owe.concat(receive),klaar=x=>matchFinished(x.m||x.b.m),vraagt=x=>x.o?.state==="ask",
  avonden=avonden48(data),mijn=(u,n)=>avatarMarkup(people[u]||{},n),kanBetalen=x=>!!x.o||validPay(x.b.tikkie)||shareCents25(x.b,uid)!==cents16(x.b),
  som=a=>a.reduce((s,x)=>s+x.amount,0),datum=(a,b)=>(a.b||a).date.localeCompare((b.b||b).date);
 const betaal=owe.filter(x=>klaar(x)&&!x.waiting&&!vraagt(x)&&kanBetalen(x)).sort(datum),
  controleer=receive.filter(x=>x.waiting&&!vraagt(x)).sort(datum),
  ruil=owe.filter(x=>vraagt(x)&&(x.o.from!==uid||!online)),
  verzoek=avonden.filter(a=>klaar(a)&&a.open>0&&!a.b.tikkie&&!hasPayment25(a.b)&&!locked25(a.b)&&a.rijen.some(x=>!x.klaar&&!x.waiting&&!x.o)),
  prijs=prijsMist35(),open=avonden.filter(a=>klaar(a)&&a.open>0).sort(datum);
 const doen=[...betaal.map((x,i)=>betaal48(x,rows,!i)),
  ...controleer.map(x=>kaart48(x.k,{gezicht:mijn(x.person,x.name),titel:x.name+" heeft betaald",sub:dag48(x.b)+". Staat het op je rekening?",bedrag:x.amount,knop:B("Ja, ontvangen",x.o?"paid":"verify33",x.o?x.b.id+"|"+x.key+"|"+x.n:x.k,"vol48")+B("Nog niet","unpay12",x.b.id+"|"+x.key+"|"+x.n,"rustig48")})),
  ...ruil.map(x=>kaart48(x.k,{gezicht:mijn(x.person,x.name),titel:x.name+" wil verrekenen",sub:"Jullie strepen "+geld48(x.o.credit/100)+" tegen elkaar weg. Er gaat geen geld over.",bedrag:0,knop:B(online?"Akkoord":"Demo, ander gaat akkoord","agree16",x.k,"vol48")+B(x.o.from===uid?"Intrekken":"Afwijzen","reject16",x.k,"rustig48")})),
  ...prijs.map(b=>kaart48("prijs|"+b.id+"|"+b.n,{titel:"Vul de prijs in",sub:dag48(b)+", "+b.club,bedrag:0,knop:B("Prijs invullen","book",b.id+"|"+b.n,"vol48")})),
  ...verzoek.map(a=>kaart48("vraag|"+a.k,{titel:"Zet je betaalverzoek klaar",sub:dag48(a.b)+". Je maten kunnen dan betalen.",bedrag:0,knop:B("Betaalverzoek toevoegen","quick33",a.k,"vol48")}))];
 const wacht=[...owe.filter(x=>x.waiting&&!vraagt(x)).map(x=>kaart48(x.k,{gezicht:mijn(x.person,x.name),titel:x.name+" controleert je betaling",sub:dag48(x.b)+". Je hoeft niets te doen.",bedrag:x.amount,meer:B("Toch niet betaald","unpay12",x.b.id+"|"+uid+"|"+x.n,"quiet10")})),
  ...owe.filter(x=>klaar(x)&&!x.waiting&&!vraagt(x)&&!kanBetalen(x)).map(x=>{const r=pair16(x,rows);return kaart48(x.k,{gezicht:mijn(x.person,x.name),titel:x.name+" maakt nog een betaalverzoek",sub:dag48(x.b),bedrag:x.amount,meer:B("Al betaald","pay12",x.b.id+"|"+uid+"|"+x.n,"quiet10")+(r?B("Verreken "+geld48(Math.min(x.amount,r.amount)),"ask16",x.k,"quiet10"):"")})}),
  ...(online?owe.filter(x=>vraagt(x)&&x.o.from===uid):[]).map(x=>kaart48(x.k,{gezicht:mijn(x.person,x.name),titel:x.name+" bekijkt je voorstel",sub:geld48(x.o.credit/100)+" verrekenen",bedrag:0,meer:B("Intrekken","reject16",x.k,"quiet10")}))];
 const straks=[...avonden.filter(a=>!klaar(a)).map(a=>({b:a.b,h:avondKaart48(a,!a.b.tikkie&&!hasPayment25(a.b)?B("Betaalverzoek klaarzetten","quick33",a.k,"rustig48"):"")})),
  ...owe.filter(x=>!klaar(x)&&!x.waiting&&!vraagt(x)).map(x=>({b:x.b,h:kaart48(x.k,{gezicht:mijn(x.person,x.name),titel:dag48(x.b),sub:"Aan "+x.name+", na het spelen",bedrag:x.amount,knop:!x.o&&online&&validPay(x.b.tikkie)&&shareCents25(x.b,uid)===cents16(x.b)?'<a data-tik="'+E(x.k)+'" class="pay11 rustig48" target="_blank" rel="noopener noreferrer" href="'+E(x.b.tikkie)+'">Alvast betalen ↗</a>'+B("Al betaald","pay12",x.b.id+"|"+uid+"|"+x.n,"rustig48"):""})}))].sort((a,b)=>datum(a,b)).map(x=>x.h);
 const af=[...avonden.filter(a=>klaar(a)&&!(a.open>0)).map(a=>({b:a.b,a,t:a.rijen.length>1?"Van iedereen ontvangen":"Van "+(a.rijen[0]?.name||"")+" ontvangen",n:a.rijen.reduce((s,x)=>s+shareCents25(a.b,x.key),0)/100})),
  ...history.filter(x=>!x.incoming).map(x=>({b:x.b,t:(x.o?.state==="ok"?"Verrekend met ":"Betaald aan ")+x.name,n:shareCents25(x.b,x.key)/100}))].sort((a,b)=>datum(b,a));
 const afRij=x=>{const uit=x.a&&open48==="af|"+x.a.k,t='<span><b>'+E(dag48(x.b))+'</b><small>'+E(x.t)+'</small></span><strong>'+geld48(x.n)+'</strong><em aria-hidden="true">✓</em>';return x.a?'<button class="rij48" data-action="avond48" data-id="af|'+E(x.a.k)+'" aria-expanded="'+!!uit+'">'+t+'</button>'+(uit?details48(x.a):""):'<div class="rij48">'+t+'</div>'};
 const blok=(t,l,klein="")=>l.length?'<section class="blok48"><h2>'+t+(klein?'<small>'+klein+'</small>':"")+'</h2>'+l.join("")+'</section>':"",rust=!doen.length&&!wacht.length&&!open.length,
  totaal=[["Je betaalt nog",som(owe.filter(x=>klaar(x)&&!x.waiting))],["Je krijgt nog",som(receive.filter(klaar))]];
 return '<h1 class="titel31">Kosten</h1><div class="twee48">'+totaal.map(([t,n])=>'<div class="'+(n>0?"":"nul48")+'"><small>'+t+'</small><b>'+geld48(n)+'</b></div>').join("")+'</div><div class="kol48"><div>'+
 blok("Nu doen",doen)+(controleer.filter(x=>!x.o).length>1?B("Ze staan allemaal op mijn rekening","batch16","","rustig48 wide"):"")+
 (rust?'<section class="krt48 goed48"><i aria-hidden="true">✓</i><b>'+(af.length||straks.length?"Alles is betaald":"Nog geen kosten")+'</b><small>'+(af.length||straks.length?"Je hoeft niets te doen.":"Hier zie je straks wat je betaalt en krijgt.")+'</small></section>':"")+
 blok("Je krijgt nog",open.map(a=>avondKaart48(a)),"van "+open.length+(open.length===1?" avond":" avonden"))+'</div><div>'+blok("Wacht op een ander",wacht)+blok("Nog te spelen",straks)+
 (af.length?'<section class="blok48"><h2>Afgerond'+(af.length>3?B(alles48?"Minder":"Alles bekijken","alles48","","quiet10"):"")+'</h2><div class="krt48">'+(alles48?af:af.slice(0,3)).map(afRij).join("")+'</div></section>':"")+'</div></div>'
}

/* gespeeld maar nog geen prijs: dan kan er ook niets verdeeld worden */
function prijsMist35(){
 return Object.entries(matches).filter(([id,m])=>!m.cancelled&&m.booker&&m.date>=shift(today(),-14)&&matchFinished(m)).flatMap(([id,m])=>bookingUnits({...m,id})).filter(b=>b.booker===uid&&!(b.price>0))
}

async function settle16(a,key){
 const {owe,receive}=playerPaymentData(),rows=owe.concat(receive),x=rows.find(y=>y.k===key),ask=a==="ask16",del=a==="reject16",y=ask?pair16(x,rows):rows.find(r=>r.k===x.o?.other);
 if(!y||(!ask&&x.o?.state!=="ask")||(!ask&&!del&&online&&x.o.from===uid))throw Error("Controleer de actuele status.");
 const credit=Math.min(cents16(x.b),cents16(y.b));
 if(!del&&!confirm((ask?"Voorstel sturen":"Verrekening bevestigen")+" voor "+money(credit/100)+" met "+x.name+"? Er wordt geen geld overgemaakt."))return;
 const build=(z,r)=>({match:z.b.id,n:z.n,payer:z.key,booker:z.b.booker,price:z.b.price,credit,other:r.k,from:ask?uid:z.o.from,state:ask?"ask":"ok"});
 const updates=[[x,build(x,y)],[y,build(y,x)]];
 if(online)await db.runTransaction(async tx=>{
 const ref=z=>groupRef.collection("offsets16").doc(z.k);
 for(const [z,d] of updates){
 const old=(await tx.get(ref(z))).data();
 if(ask?old:old?.state!=="ask"||old.other!==d.other||old.from!==d.from)throw Error("Voorstel gewijzigd.");
 if(!del){
 const m=(await tx.get(matchRef(d.match))).data(),b=m&&bookingUnit({...m,id:d.match},d.n);
 if(!b||m.cancelled||b.price!==d.price||b.booker!==d.booker||!keys13(b).includes(d.payer)||b.paid?.includes(d.payer)||cents16(b)!==cents16(z.b)||(await tx.get(groupRef.collection("paymentSignals").doc(z.k))).exists)throw Error("Betaling gewijzigd.")
 }}
 for(const [z,d] of updates)if(del)tx.delete(ref(z));else tx.set(ref(z),d)
 });else for(const [z,d] of updates)if(del)delete offsets16[z.k];else offsets16[z.k]=d;
 notice(del?"Voorstel verwijderd":ask?"Voorstel klaar":"Verrekening verwerkt")
}

function action16(a,id){
 if(a==="batch16")return actionWork(async()=>{
 const items=playerPaymentData().receive.filter(x=>x.waiting&&!x.old);
 if(confirm("Heb je deze bedragen allemaal op je rekening gecontroleerd?\n"+items.map(x=>x.name+" · "+dt(x.b.date)+" · "+money(x.amount)).join("\n")))for(const x of items)await paid(x.b.id+"|"+x.key+"|"+x.n,x)
 });
 else if(["ask16","agree16","reject16"].includes(a))return actionWork(()=>settle16(a,id));
 else if(a==="screen16"){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>notice("Draai je telefoon voor breedbeeld."));return}
 else if(a==="exit16"){livePage16="";if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
 else if(a==="simulate16"||a==="live16"){
 if(!online&&a==="simulate16"){demoCourt16=id;delete sessions16[id]}
 if(!current23(courtBy16(id)))return notice("Nog niet beschikbaar");
 tab="home";focusMatch="";all131=false;livePage16=id
 }else return actionWork(()=>scoreChange16(a,id));
 render();if(/^(simulate|live|exit)/.test(a))window.scrollTo(0,0)
}

function splitView21(b){
 const {total,part,own}=split33(b.price,b.seats),full=b.players.length===b.seats;
 modal(head("Verdeling baanhuur")+'<section class="summary21"><small>'+E(b.club)+' · '+E(date13(b.date))+'</small><h2>'+money(total/100)+'</h2><p>'+ (b.seats-1)+' × '+money(part/100)+' voor de andere spelers</p><p>Eigen deel boeker · '+money(own/100)+'</p></section><p>Bij een volle baan gaan de resterende centen naar het eigen deel van de boeker. Controleer het bedrag van een eerder aangemaakt betaalverzoek.</p>'+(!full?'<p>Er zijn nog vrije plekken. Spreek eerst de verdeling af.</p>':''))
}

function setAngle28(input){
 const btn=input.parentElement.previousElementSibling,field=btn.previousElementSibling;
 const angle=Number(input.value);
 field.style.transform="perspective(850px) rotateX("+angle+"deg) scale("+(1-angle/400)+")";
 field.classList.toggle("tilted18",angle>0);
 btn.setAttribute("aria-pressed",String(angle>0));
 btn.textContent=angle?"Recht van boven":"Schuin van boven";
 input.nextElementSibling.textContent=angle+"°"
}

/* een kaart die klaar is vervaagt op zijn plek, de rest schuift rustig aan */
function money29(o){
 if(!o.groups||calm26())return;const nu=new Map([...document.querySelectorAll("#view [data-k48]")].map(e=>[e.dataset.k48,e]));let weg=false;
 for(const [k,g] of o.groups){if(nu.has(k)||g.r.bottom<0||g.r.top>innerHeight)continue;weg=true;
  const e=g.el;e.inert=true;e.removeAttribute("data-k48");e.setAttribute("aria-hidden","true");Object.assign(e.style,{position:"fixed",left:g.r.left+"px",top:g.r.top+"px",width:g.r.width+"px",margin:0,zIndex:6,pointerEvents:"none"});$("view").append(e);
  after29(play26(e,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.96)"}],260,0,"ease-out","both"),()=>e.remove())}
 if(weg)busy26(520);
 for(const [k,e] of nu){const a=o.groups.get(k)?.r,b=box26(e);if(a&&Math.abs(a.top-b.top)>2&&Math.abs(a.top-b.top)<innerHeight)play26(e,[{transform:"translateY("+(a.top-b.top)+"px)"},{transform:"none"}],360,weg?90:0,soft29)}
 if(weg)play26(document.querySelector(".goed48>i"),[{transform:"scale(.4)",opacity:0},{transform:"scale(1.12)",opacity:1,offset:.6},{transform:"none"}],520,200,"ease-out")
}
