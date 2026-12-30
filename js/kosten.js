"use strict";
/* Kosten verdelen, betaalverzoeken en betaald melden */

async function copy33(id){
 const f=$("bookform"),[mid,n]=f.dataset.id.split("|"),m=matches[mid],seats=+n===2||isSecond(m)?4:m.capacity;
 const text=id==="amount"?(split33(f.elements.price.value,seats).part/100).toFixed(2).replace(".",","):"Padel "+m.date.slice(8)+"-"+m.date.slice(5,7)+" baan "+n;
 try{await navigator.clipboard.writeText(text);$("check33").textContent="Gekopieerd · "+text}catch{window.prompt("Kopieer deze tekst",text)}
}

/* ---------- Kosten: het blok bovenaan in dezelfde stijl, met de spelers die al betaald hebben ---------- */
function focus33(homeOnly=false){
 if(!personal()||!active())return"";
 const {owe,receive,history}=playerPaymentData(),out=owe.filter(x=>!x.waiting&&!x.o&&validPay(x.b.tikkie)),check=receive.filter(x=>x.waiting&&!x.o),list=[...check,...out,...receive.filter(x=>!x.o&&!x.waiting&&!x.old)],shown=new Set,parts=[];
 for(const x of list){
  const b=x.b,key=b.id+"|"+b.n;if(shown.has(key))continue;shown.add(key);
  const own=x.incoming,items=[...receive,...history].filter(y=>y.incoming&&y.b.id===b.id&&y.n===b.n),paid=y=>history.includes(y),done=items.filter(paid).length,todo=check.filter(y=>y.b.id===b.id&&y.n===b.n);
  if(homeOnly&&own&&!todo.length&&(b.tikkie||b.date<shift(today(),-8)))continue;
  const button=!online&&own&&!b.tikkie&&!todo.length?"":!own?pay11(b):todo.length?B("Controleer "+todo[0].name+" · "+money(todo[0].amount),"verify33",todo[0].k):B(b.tikkie?"Bekijk open bedragen":"Betaalverzoek toevoegen",b.tikkie?"bill16":"quick33",b.tikkie?x.k:key);
  parts.push('<section class="panel pay33 pot29"><div class="top29b"><small>'+(own?"Je krijgt nog":"Je betaalt aan "+E(x.name))+'</small><h2>'+money(own?items.filter(y=>receive.includes(y)).reduce((n,y)=>n+y.amount,0):x.amount)+'</h2><p><b>'+E(b.club+(isSecond(b.m)?", baan "+b.n:""))+'</b>'+E(cap13(dt(b.date)))+'</p></div>'+
   (own?'<div class="crew29"><div>'+items.map(y=>'<span class="'+(paid(y)?"ok29":y.waiting?"wait29b":"")+'" title="'+E(y.name+(paid(y)?", betaald":y.waiting?", heeft betaling gemeld":", nog open"))+'">'+avatarMarkup(people[y.person]||{},y.name)+(paid(y)?'<i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.500 4.500L19 7.500"/></svg></i>':"")+'</span>').join("")+'</div><span>'+done+' van '+items.length+' betaald</span></div>':"")+
   button+(own?B("Hoe is dit verdeeld?","split21",key,"quiet10"):'<small class="tip29">Controleer daar de naam en het bedrag.</small>')+'</section>');
  if(homeOnly)break
 }
 return parts.length?parts[0]+(parts.length>1?'<details class="panel more29"><summary>Meer betaalkaarten ('+(parts.length-1)+')</summary>'+parts.slice(1).join("")+'</details>':""):""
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
 if(!confirm("Staat "+money(x.amount)+" van "+x.name+" op je rekening voor "+dt(x.b.date)+"?"))return;
 await paid(x.b.id+"|"+x.key+"|"+x.n,x);notice("Ontvangst bevestigd ✓")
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

function payActions12(x,incoming){
 const b=bookingUnit(x.m,x.n),u=incoming?x.key:uid,k=x.m.id+"|"+u+"|"+x.n,waiting=pending12(b,u);if(off16(b,u)?.state==="ask")return "<small>Verrekening voorgesteld · zie Kosten</small>";
 if(incoming)return (waiting?'<small>Te controleren</small>':"")+B("Ontvangen","paid",k,"outline")+(waiting?B("Niet ontvangen","unpay12",k,"quiet10"):"");
 return waiting?'<small>Gemeld · wacht op boeker</small>'+B("Intrekken","unpay12",k,"quiet10"):(off16(b,u)?"":online?pay11(b):"<small>Demo · geen echte betaling</small>")+B("Ik heb betaald","pay12",k,"outline");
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
 notice(remove?"Melding ingetrokken":"De boeker kan je betaling controleren.")
}

function personalPayments(){
 const p=playerPaymentData();
 return (p.owe.length>1?"<h3>Totaal open · "+money(p.totalOwe)+"</h3>":"")+(p.owe.map(x=>`<section class="panel owing13"><strong>Nog te betalen</strong><h2>${money(x.amount)}</h2><p>${E(x.club)} · ${E(dt(x.m.date))} · Baan ${x.n}<br>Aan ${E(x.name)}</p>${payActions12(x,false)}</section>`).join("")||'<section class="panel owing13">Geen betalingen open ✓</section>')+
 '<details class="panel" '+(p.receive.some(x=>pending12(bookingUnit(x.m,x.n),x.key))?"open":"")+'><summary>Te ontvangen · '+money(p.totalReceive)+'</summary>'+p.receive.map(x=>`<div class="row historyrow"><div><strong>${E(x.name)}</strong><small>${E(dt(x.m.date))} · Baan ${x.n} · ${money(x.amount)}</small></div><div>${payActions12(x,true)}</div></div>`).join("")+'</details><small>Controleer de ontvanger en het bedrag. De boeker bevestigt de ontvangst.</small>'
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

function costs(){
 const {owe,receive,history,totalReceive,totalOwe}=playerPaymentData(),rows=owe.concat(receive);
 function row(x,paid=false){
 const {b,k,person,o,incoming,waiting}=x,ask=o?.state==="ask",other=!incoming&&pair16(x,rows);
 const state=paid?"Afgerond":ask?"Voorstel":waiting?incoming?"Controleer je bank":"Gemeld":incoming?"Open":o?"Restbedrag":b.tikkie?"Betaalverzoek klaar":"Open";
 return '<div class="bill16"><button class="billHead16" data-action="bill16" data-id="'+E(k)+'">'+avatarMarkup(people[person]||{},x.name)+'<span>'+E(x.name)+'<small>'+E(b.club)+(isSecond(b.m)?', baan '+b.n:'')+'</small></span><span>'+money(paid?shareCents25(b,x.key)/100:x.amount)+'<small>'+state+' '+(expanded16===k?"▴":"▾")+'</small></span></button>'+
 (expanded16===k?'<div class="body16"><p>Baan '+b.n+' · '+money(b.price)+' / '+b.seats+' spelers</p>'+
 (o?'<p>'+money(o.credit/100)+(ask?" voorgesteld":" verrekend")+' met '+E(x.name)+' · '+E(dt(matches[offsets16[o.other].match]?.date||b.date))+'</p>':"")+
 (paid?(incoming?"Ontvangst verwerkt"+(b.paid?.includes(x.key)?B("Toch niet ontvangen","onbetaald35",b.id+"|"+x.key+"|"+b.n,"quiet10"):""):"Betaling verwerkt"):ask?
 ((o.from!==uid||!online?B(online?"Akkoord":"Demo · ander gaat akkoord","agree16",k):"")+B(o.from===uid?"Intrekken":"Afwijzen","reject16",k,"outline")):
 (o?"<p>Maak alleen het restbedrag onderling over. Het oude betaalverzoek geldt hier niet meer.</p>":"")+
 payActions12(x,incoming)+(incoming?B(b.tikkie?"Betaalverzoek wijzigen":"Betaalverzoek toevoegen","book",b.id+"|"+b.n,"quiet10"):"")+
 (other?B("Verreken "+money(Math.min(x.amount,other.amount))+" met "+x.name,"ask16",k,"light"):""))+'</div>':"")+'</div>'
 }
 const grouped24=(items,paid=false)=>[...new Set(items.map(x=>x.b.id))].map(id=>{const group=items.filter(x=>x.b.id===id);return '<div class="billGroup24"><h4>'+E(cap13(dt(group[0].b.date)))+'</h4>'+group.map(x=>row(x,paid)).join("")+'</div>'}).join("");
 const block=(name,items)=>items.length?'<section class="panel"><h3>'+name+'</h3>'+grouped24(items)+'</section>':"";
 const eerst=focus33(),kant=kant31||(receive.length&&(!owe.length||eerst.includes("Je krijgt nog")&&eerst.indexOf("Je krijgt nog")<(eerst.indexOf("Je betaalt aan")+1||1e9))?"in":"uit");
 return '<h1 class="titel31">Kosten</h1>'+eerst+(rows.length?'<div class="wit31 kosten31"><div class="totals16 seg31" role="group" aria-label="Welke bedragen">'+[["in","Ontvangen",totalReceive],["uit","Betalen",totalOwe]].map(([k,t,n])=>'<button data-kant31="'+k+'" aria-pressed="'+(kant===k)+'">'+t+' <b data-geld="'+k+'">'+money(n)+'</b></button>').join("")+'</div>'+
 (rows.some(x=>x.o?.state==="ask")?"<p>Open een voorstel om de verrekening te bekijken.</p>":owe.some(x=>pair16(x,rows))?"<p>Jullie hebben nog geld van elkaar tegoed. Open de betaling om te verrekenen.</p>":"")+
 '<div class="bills28" data-kant="'+kant+'">'+(kant==="uit"?block("Te betalen",owe):block("Te ontvangen",receive))+((kant==="uit"?owe:receive).length?"":'<p class="leeg31">'+(kant==="uit"?"Je hoeft niets te betalen.":"Je krijgt van niemand geld.")+'</p>')+'</div></div>':"")+(receive.filter(x=>x.waiting).length>1?B("Gemelde ontvangsten bevestigen","batch16","","wide"):"")+
 prijsMist35()+(!rows.length&&!prijsMist35()?'<p class="settled28">'+'<i class="vink32">'+'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'+'</i>'+'Alles is afgehandeld.</p>':"")+
 (history.length?'<details class="panel"><summary>Afgerond · '+history.length+'</summary>'+grouped24(history,true)+'</details>':"")
}

/* gespeeld maar nog geen prijs: dan kan er ook niets verdeeld worden */
function prijsMist35(){
 const l=Object.entries(matches).filter(([id,m])=>!m.cancelled&&m.booker&&m.date>=shift(today(),-14)&&matchFinished(m)).flatMap(([id,m])=>bookingUnits({...m,id})).filter(b=>b.booker===uid&&!(b.price>0));
 return l.length?'<section class="wit31 prijs35"><h3>Nog geen prijs ingevuld</h3>'+l.map(b=>'<div class="mist33"><span><b>'+E(cap13(dt(b.date)))+'</b>'+E(b.club)+'</span>'+B("Invullen","book",b.id+"|"+b.n,"outline")+'</div>').join("")+'</section>':""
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
 if(a==="bill16")expanded16=expanded16===id?"":id;
 else if(a==="batch16")return actionWork(async()=>{
 const items=playerPaymentData().receive.filter(x=>x.waiting&&!x.old);
 if(confirm("Heb je deze bedragen allemaal op je rekening gecontroleerd?\n"+items.map(x=>x.name+" · "+dt(x.b.date)+" · "+money(x.amount)).join("\n")))for(const x of items)await paid(x.b.id+"|"+x.key+"|"+x.n,x)
 });
 else if(["ask16","agree16","reject16"].includes(a))return actionWork(()=>settle16(a,id));
 else if(a==="flip16"){draaiKaart38(id);return}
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

function money29(o){
 if(!o.groups||o.kant!==document.querySelector(".bills28")?.dataset.kant)return;
 for(const b of document.querySelectorAll(".billHead16")){const was=o.state29.get(b.dataset.id),now=b.querySelector("span:last-child small")?.textContent.replace(/[▴▾\s]+$/,"");if(was&&was!==now&&now==="Gemeld"){busy26(900);strike29(b,60,900)}}
 const left=new Set([...document.querySelectorAll(".bills28 .billGroup24")].map(g=>g.querySelector("[data-id]")?.dataset.id));
 for(const [id,g] of o.groups){if(left.has(id)||g.r.bottom<0||g.r.top>innerHeight)continue;
  busy26(980);const e=g.el;e.inert=true;e.classList.add("weg29");e.setAttribute("aria-hidden","true");Object.assign(e.style,{position:"fixed",left:g.r.left+"px",top:g.r.top+"px",width:g.r.width+"px",margin:0,zIndex:6});$("view").append(e);const row=e.querySelector(".billHead16");if(row)strike29(row,0,660);
  after29(play26(e,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],680,0,"linear","both"),()=>e.remove());
  const p=[...document.querySelectorAll(".bills28>.panel")].find(x=>x.querySelector("h3")?.textContent===g.name)||document.querySelector(".bills28");play26(document.querySelector(".bills28 .leeg31"),[{opacity:0},{opacity:1}],300,760);
  if(p){const h=box26(p).height;p.style.overflow="hidden";after29(play26(p,[{height:Math.max(g.h,g.r.bottom-box26(p).top)+"px"},{height:h+"px"}],420,520,soft29),()=>{p.style.overflow=""});for(const q of p.querySelectorAll(".billGroup24")){const a=o.groups.get(q.querySelector("[data-id]")?.dataset.id)?.r,b=box26(q);if(a&&Math.abs(a.top-b.top)>2)play26(q,[{transform:"translateY("+(a.top-b.top)+"px)"},{transform:"none"}],420,520,soft29)}}
  break}
}
