"use strict";
/* De kalender */

function group16(){const units=allBookingUnits();return `<details class="panel"><summary>Groepsoverzicht</summary><p class="muted">Betalingen worden per baan geregistreerd. Er wordt geen geld verstuurd.</p>${units.length?units.map(b=>`<div class="listrow"><h3>${E(dt(b.date))} · Baan ${b.n}</h3><small>${E(b.club)} · ${money(b.price)} totaal · ${money(cents16(b)/100)} p.p. · ${E(unitName(b))}</small>${canBook(b.m,b.n)?B(b.tikkie?"Tikkie wijzigen":"Tikkie toevoegen","book",b.id+"|"+b.n,"outline"):""}${debtors25(b).map(p=>{let done=isPaid(b,p);return `<div class="row listrow"><span>${E(p.name)}</span>${p.key===b.booker?"<small>Boeker</small>":off16(b,p.key)?.state==="ask"?"Voorstel":done?"<small>✓ Betaald</small>":b.booker===uid?B("Markeer betaald","paid",b.id+"|"+p.key+"|"+b.n,"outline"):"<small>"+(done?"✓ Betaald":"Open")+"</small>"}</div>`}).join("")}</div>`).join(""):"<p class='muted'>Nog geen kosten geregistreerd.</p>"}</details>`}

function antwoord32(guest){return guest?"":'<div class="paint13">'+["yes","maybe"].map((x,i)=>'<button data-action="paint" data-id="'+x+'" aria-pressed="'+(x===paint)+'" class="'+x+'">'+(i?"Misschien":"Ik kan")+'</button>').join("")+'</div>'}

/* ---------- planning: alleen de weken die nog komen ---------- */
function month10(guest=false){
 const sel=(guest?guestDay:selectedDay)||today(),now=today(),dow=(dateObj(now).getDay()+6)%7,start=shift(now,-dow),last=shift(now,horizon()-1),n=Math.ceil((dow+horizon())/7)*7,mon=d=>dt(d,{month:"long"}),title=mon(now)===mon(last)?cap13(mon(now)):cap13(mon(now))+" en "+mon(last);
 let res=false;const cellen=Array.from({length:n},(_,i)=>{
  const d=shift(start,i),gone=d<now||d>last;if(gone)return '<span class="gone28"></span>';
  const m=matchAt(d),r=m?roster(m):null,cap=m&&seatCount24(m),k=guest?"":r?.wait.some(p=>p.key===uid&&!p.maybe)?"reserve":calendarKind(d),first=d.slice(8)==="01";
  if(k==="reserve")res=true;
  return '<button class="datebtn '+(d===now?"today14 ":"")+(r?.all.length||k?"":"leeg32 ")+E(k)+" "+(r&&r.players.length===cap?"complete25":r&&r.players.length===cap-1?"near13":"")+(sel===d?" dayselected":"")+'" aria-label="'+E(dt(d))+', '+(r?r.players.length+" van "+cap+" spelers, "+r.wait.length+" reserves":"geen inschrijvingen")+(k==="yes"?", ik kan":k==="maybe"?", misschien":k==="reserve"?", reserve":"")+'" data-action="'+(guest?"guestday":"availability")+'" data-id="'+d+'">'+(first?'<em>'+E(dt(d,{month:"short"}).replace(".",""))+'</em>':"")+'<b>'+Number(d.slice(8))+'</b>'+(r?.players.length?vol32(r.players.length,cap):"")+'</button>'}).join("");
 const uitleg=!guest&&paint!=="view"?'<span>Kies nu de dagen: tik of sleep.</span>':'<span>'+vol32(2,4)+'Spelers</span><span>'+vol32(4,4)+'Compleet</span>'+(res?'<span><i class="res"></i>Reserve</span>':"");
 return '<h1 class="titel31">'+E(title)+'</h1><section class="panel cal28"><div class="calendar10">'+["Ma","Di","Wo","Do","Vr","Za","Zo"].map(x=>'<div class="calendarhead">'+x+'</div>').join("")+cellen+'</div><p class="key28">'+uitleg+'</p>'+antwoord32(guest)+'</section>'
}

function menu10(items){return '<section class="panel profilemenu10">'+items.map(([t,d,a,id])=>`<button data-action="${E(a||"profile")}" data-id="${E(id||"")}"><span><strong>${E(t)}</strong>${d?"<small>"+E(d)+"</small>":""}</span><span class="arrow10">›</span></button>`).join("")+'</section>'}

function section10(html,title){const marker='<section class="panel"><h3>'+title+'</h3>',start=html.indexOf(marker);if(start<0)return "";const end=html.indexOf("</section>",start);return html.slice(start,end+10)}

function scheme34(s){
 const orders=[[0,1,2,3],[0,2,1,3],[0,3,1,2]],round=tally16(s).rounds.length;
 return '<details class="schedule34"><summary>Doorspeelschema · eerste tot 3</summary>'+[0,1,2].map(j=>{const p=orders[(round+j)%3].map(i=>s.players[i]);return '<p>Ronde '+(round+j+1)+'<br><b>'+teamNames16(p.slice(0,2))+' – '+teamNames16(p.slice(2))+'</b></p>'}).join("")+'</details>'
}

function routes13(b,m){return '<div class="tools13">'+(bookedFor(m,uid)?'<button data-action="agenda" data-id="'+E(m.id)+'">'+icon13("planning")+'Agenda</button>':'')+'<a href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(b.club+", Friesland, Nederland")+'" rel="noopener noreferrer" target="_blank">'+icon13("route")+'Route</a></div>'}

function calendar13(guest=false){
 const d=(guest?guestDay:selectedDay)||today(),m=matchAt(d),cal=month10(guest),kop=cal.indexOf("</h1>")+5;
 return cal.slice(0,kop)+'<div class="plan28">'+cal.slice(kop)+'<div class="planSide28">'+summary20(d,m)+(guest?B("Aanmelden om mee te doen","signin","","wide"):(legacyChoices().length?B("Oude keuzes omzetten","migratechoices","","quiet10"):""))+'</div></div>'
}

function planning(){return calendar13()}

function guestPlanning(){return calendar13(true)}

function addDay21(el){
 if(!drag21||!el||el.disabled||drag21.nodes.has(el.dataset.id))return;
 drag21.nodes.set(el.dataset.id,el);el.classList.add('ink21');fx21(el,[{scale:'.83'},{scale:'1'}],190)
}

function endDrag21(e){
 if(!drag21||drag21.id!==e.pointerId)return;
 const {v,nodes}=drag21;drag21=null;
 for(const el of nodes.values())el.classList.remove('ink21');
 if(nodes.size<2||tab!=='planning'||v!==paint||e.type==='pointercancel')return;
 blockClick21=Date.now()+450;
 const dates=[...nodes.keys()].filter(d=>!matchAt(d)?.booker&&calendarKind(d)!==v);
 const skip=nodes.size-dates.length;
 if(!dates.length)return notice('Al gekozen of al geboekt. Wijzig een boeking per dag.');
 actionWork(async()=>{
 let saved=0;
 try{for(const d of dates)if(await setAvailable(d,v,{absolute:true}))saved++}
 catch(e){throw Error(saved+' dagen opgeslagen. '+errtext(e))}
 notice(saved+' dagen bijgewerkt'+(skip?' · '+skip+' al gekozen of geboekt':''))
 })
}
