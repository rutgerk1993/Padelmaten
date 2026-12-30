"use strict";
/* Het startscherm met de speelavonden */

function nextAction34(m){
 if(!personal()||!m||!active())return "";
 const b=myCourt12(m),r=roster(m),mine=r.players.some(p=>p.key===uid);
 if(mine&&bookedFor(m,uid)&&b?.booker){
 if(open16(b))return B(read16(b).done?"Eindstand bekijken":"Live · start scorebord","live16",id13(m.id,b.n),"wide live34");
 if(start16(b)-Date.now()<=3600000&&start16(b)>Date.now())return routes13(b,m);
 }
 if(actionNeeded(m)&&m.signups?.[uid])return '<div class="ready34"><b>'+(secondReady(m)?"Twee groepen compleet":"Jullie zijn compleet")+'</b>'+lockUI12(m)+'</div>';
 return ""
}

function move34(by){
 const week=page15(),from=days().indexOf(select15(week,list20())),to=from+by;
 if(to<0||to>=horizon()){animate15('#card15',by*10);return}
 offset15=Math.floor(to/7);week13=days()[to];choice15="";lastSwipe15=Date.now();render();animate15("#card15",by*80);if(from%7+by<0||from%7+by>=7)animate15("#strip15",by*22)
}

function release34(){gesture34?.preview?.remove();gesture34?.card?.style.removeProperty?.("--ball21");gesture34?.card?.style.removeProperty?.("--mask21");gesture34?.card?.style.removeProperty?.("--sw21");if(gesture34?.card)gesture34.card.style.transform="";gesture34=null}

function act34(a,id){ if(["part34","dur34"].includes(a))status21="";
 if(a==="peak34")peak34=!peak34;else if(a==="sort34")sort34=id;else if(a==="pass34")return pass34(id);
 if(a==="give34")return actionWork(()=>give34(id));
 if(a==="part34"){window22=null;period34=parts34.indexOf(id);peak34=period34===2}
 else if(a==="dur34")duration11=parseInt(id);
 else if(a==="size34")courts34=parseInt(id);
 else if(a==="day34")return move34(+id);
 else if(a==="report34")return report34(+id);
 else if(a==="slot34")return slot34(id);
 else if(a==="fill34"){
 const [mid,n,c,t]=id.split("|");book(mid+"|"+n);
 const f=$("bookform");if(f&&f.dataset.id===mid+"|"+n){f.elements.club.value=sources11[c].name;f.elements.time.value=t;const quote=result34(+c,matchAt(day11)).prices[t];if(quote!=null&&!+f.elements.price.value)f.elements.price.value=quote;assist33(f);f.elements.price.focus()}return
 }else if(a==="scan34")return scan22();
 else if(a==="watch34")return actionWork(()=>changeWatch21(id));
 else if(a==="scope34")return actionWork(()=>preference34({mine:!prefs34[uid]?.mine}));
 else if(a==="style34")return actionWork(async()=>{
 if(!Object.hasOwn(roles27,id))return;
 if(online){const r=groupRef.collection('style20').doc(uid);if(id==='Ik ontdek het nog'){if(changes34[uid]?.style)await r.delete()}else await r.set({style:id})}
 saveStyle27(id);changes34[uid]={style:id};$("modal").close()
 });
 render()
}

function pass34(key){
 const [id,n]=key.split("|"),m=matches[id];if(!m||lock12({...m,id},n)?.actor!==uid)return;
 const eligible=roster(m).all.slice(+n===2?4:0,+n===2?8:4).filter(p=>!p.old&&p.key!==uid&&people[p.key]?.active);
 modal(head("Boeking overdragen")+'<p>Deel dit vooraf met je maat. Die krijgt 15 minuten om baan '+E(n)+' te regelen. Er wordt geen baan gereserveerd.</p>'+(eligible.map(p=>B(p.name,"give34",key+"|"+p.key,"outline wide")).join("")||"Geen andere spelers op deze baan."))
}

async function give34(key){
 const [id,num,u]=key.split("|"),n=+num,k=id+"_"+n;
 function change(l,m){
 if(!m||m.cancelled||!m.signups?.[uid]||!m.signups?.[u]||!people[u]?.active||l?.actor!==uid||stamp(l.at)<=Date.now()-900000||(n===1?m.booker:!m.booker||m.second?.booker))throw Error("Boeking gewijzigd of tijd verlopen.");
 return {actor:u,at:serverTime(),match:id,n}
 }
 if(online){const ref=groupRef.collection("arranging").doc(k);await db.runTransaction(async tx=>{const l=await tx.get(ref),m=await tx.get(matchRef(id));tx.set(ref,change(l.data(),m.data()))})}
 else claims12[k]=change(claims12[k],matches[id]);
 $("modal").close();notice(nameOf(u)+" regelt de baan.")
}

function move14(change){
 const seats=()=>Array.from(document.querySelectorAll?.('[data-action="swap13"]')||[]);
 const prev=seats().map((el,i)=>[draft13[i],el.getBoundingClientRect()]);
 change();render();if(!motion14())return;
 seats().forEach((el,i)=>{const a=prev.find(x=>x[0]===draft13[i])?.[1],b=el.getBoundingClientRect();if(a)el.animate?.([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:"translate(0,0)"}],{duration:450,delay:35*i,easing:"cubic-bezier(.15,.83,.3,1)",fill:"backwards"})})
}

function page15(){
 offset15=Math.max(0,Math.min(offset15,Math.ceil(horizon()/7)-1));
 return days().slice(offset15*7,offset15*7+7)
}

function select15(week,list){
 if(week.includes(week13))return week13;
 const urgent=personal()&&list.find(m=>week.includes(m.date)&&bookedFor(m,uid)&&start16(myCourt12(m))-Date.now()<=3600000);
 if(urgent)return urgent.date;
 const nw=nieuwDag37(week);if(nw)return nw;
 const ms=list.filter(m=>week.includes(m.date));
 return (ms.find(m=>!m.signups?.[uid]&&roster(m).players.length===seatCount24(m)-1)||ms.find(m=>bookedFor(m,uid))||ms[0])?.date||week[0]
}

function selectMatch15(d){
 const m=choice15?one13(choice15):null;
 return m&&m.date===d&&!m.cancelled&&!matchFinished(m)?m:matchAt(d)
}

function weekRow15(week,d,licht=false){
 const end=week.at(-1),start=week[0],range=dt(start,{day:"numeric",...(start.slice(0,7)===end.slice(0,7)?{}:{month:"short"})})+" – "+dt(end,{day:"numeric",month:"short"});
 return '<section class="strip13" id="strip15" aria-label="Week kiezen"><div class="head15"><h3>Jouw week</h3><button data-action="prev15" aria-label="Vorige week" '+(!offset15?'disabled':'')+'>'+pijl31(true)+'</button><span>'+E(range)+'</span><button data-action="next15" aria-label="Volgende week" '+((offset15+1)*7>=horizon()?'disabled':'')+'>'+pijl31()+'</button></div><div class="week13 '+(licht?"licht38":"")+'"><i class="lus38 '+(d===week[0]?"eerst38":d===week.at(-1)?"laatst38":"")+'" style="--i:'+Math.max(0,week.indexOf(d))+'" aria-hidden="true"></i>'+week.map(x=>{
 const m=selectMatch15(x),r=m&&zicht37(m),n=r?.players.length||0,b=m&&myCourt12(m),cap=seatCount24(m),mine=m&&personal()&&m.signups?.[uid],maybe=m&&personal()&&m.maybeSignups?.[uid],status=mine?"Ik doe mee":maybe?"Misschien":n+" aangemeld";
 return '<button class="'+(n>=seatCount24(m)?"full25":"")+'" data-action="week13" data-id="'+x+'" aria-pressed="'+(x===d)+'" aria-label="'+E(dt(x)+", "+status)+'" '+(x===today()?'aria-current="date"':'')+'>'+E(dt(x,{weekday:"short"}).slice(0,2))+'<span class="dag42">'+(n?ring42(n,cap,mine,!!b?.booker&&n>=cap):"")+'<b>'+Number(x.slice(-2))+'</b></span><span class="woord42">'+E(woord42(m,b,n,cap))+'</span></button>'
 }).join("")+'</div></section>'
}

function activity15(){
 if(!personal()||!active())return "";
 const entries=Object.values(activityLog).filter(a=>{
 const m=matches[a.target],age=Date.now()-stamp(a.createdAt);
 return age>=0&&age<86400000*7&&people[a.actor]?.active&&m&&!m.cancelled&&m.date===a.date&&!matchFinished(m)&&((a.type==="join"&&m.signups?.[a.actor])||(a.type==="book"&&(m.booker===a.actor||m.second?.booker===a.actor)))
 }).sort((a,b)=>stamp(b.createdAt)-stamp(a.createdAt)).slice(0,4);
 if(!entries.length)return "";
 return '<h3>Groepsupdates</h3>'+entries.map(a=>{const min=Math.floor((Date.now()-stamp(a.createdAt))/60000),ago=min<1?"Zojuist":min<60?min+" min geleden":min<1440?Math.floor(min/60)+" uur geleden":dt(iso(new Date(stamp(a.createdAt))),{day:"numeric",month:"short"});
 const who=a.actor===uid?"Je":nameOf(a.actor);
 return '<button class="feed15" data-action="show" data-id="'+E(a.target)+'">'+avatarMarkup(people[a.actor])+'<span><strong>'+E(who)+'</strong> '+(a.type==="book"?(a.actor===uid?"hebt":"heeft")+" een baan geboekt voor ":(a.actor===uid?"bent":"is")+" aangemeld voor ")+E(date13(a.date).toLowerCase())+'<small>'+E(ago)+'</small></span></button>'}).join('')
}

function pageChange15(dir){
 const old=offset15;offset15+=dir;page15();if(old===offset15)return;
 week13="";choice15="";render();animate15("#strip15 .week13",dir*20);animate15("#card15",dir*18)
}

function animate15Stap1(sel,x=0){
 if(motion14())document.querySelector?.(sel)?.animate?.([{opacity:.4,transform:"translate("+x+"px,5px)"},{opacity:1,transform:"none"}],{duration:210,easing:"ease-out"})
}

function animate15(sel,x){if(sel==="#card15")return;animate15Stap1(sel,x)}

/* tik op een dag in de weekbalk: dezelfde beweging als vegen */
function dayPick15(d){
 if(Date.now()-lastSwipe15<250)return;const day=$('card15')?.dataset.day;if(loopt38){if(loopt38.d!==d||loopt38.terug)loopt38.snel(d);return}
 if(day===d)return;
 if(!calm26()&&tab==="home"&&!flight26&&day&&page15().includes(d)){hold26=0;const w=maakWissel38(d,d>day?1:-1);if(w)return w.speel(1,0)}
 week13=d;choice15="";render()
}

function action15(a,d){
 if(a==="prev15"||a==="next15"){pageChange15(a==="next15"?1:-1);return}
 if(!["yes15","maybe15","clear15"].includes(a)||!page15().includes(d)||!requireName())return;
 const m=selectMatch15(d),old=signupKind(m),value=a==="yes15"?"yes":a==="maybe15"?"maybe":"";
 if(old==="yes"||(!value&&old!=="maybe"))return;
 week13=d;
 kiesWerk36(async()=>{
 if(await setAvailable(d,value,{matchId:m?.id,absolute:true})){
 
 }
 })
}

function vacancy131(){
 return '<span class="avatar empty space131" role="img" aria-label="Vrije plek"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>'
}

function mini13(m,highlight=false){
 const r=roster(m),b=myCourt12(m),own=!!m.signups?.[uid],maybe=!!m.maybeSignups?.[uid],left=seatCount24(m)-r.players.length,can=personal()&&!own&&left>0,near=highlight&&left===1&&can;
 const info=[near?date13(m.date):"",b.booker?b.time+" · "+b.club+(isSecond(m)?" · Baan "+b.n:""):near?"":"Tijd volgt",own?(r.players.some(p=>p.key===uid)?"Je doet mee":"Reserve"):maybe?"Misschien":"",r.wait.length?r.wait.length+" res.":""].filter(Boolean).join(" · ");
 return '<article class="panel mini13 '+(near?'mint13':'')+'"><button class="plain13" data-action="show" data-id="'+E(m.id)+'"><span class="row"><strong>'+E(near?"Nog 1 speler nodig":date13(m.date))+'</strong><b>'+r.players.length+'/'+m.capacity+'</b></span><small>'+E(info)+'</small><span class="faces13">'+Array.from({length:m.capacity},(_,i)=>{const p=r.players[i];return p?'<span class="face131" title="'+E(p.name)+'" aria-label="'+E(p.name)+'">'+avatarMarkup(personal()?people[p.key]||{}:{},p.name)+'</span>':vacancy131()}).join("")+'</span></button>'+(near?B("Ik doe mee","join",m.id,"wide"):'<button class="open131" data-action="show" data-id="'+E(m.id)+'">Bekijk speelavond →</button>')+'</article>'
}

function place20(m){
 if(!m)return "Locatie volgt"
 const b=myCourt12(m)
 return b?.booker?b.club:m.club&&m.club!=="Locatie flexibel"?m.club:"Locatie volgt"
}

function date20(d){return E(dt(d,{weekday:"short"}).slice(0,2).toUpperCase()+" "+Number(d.slice(-2)))}

function faces25(r,cap=4){return '<span class="facesList25">'+Array.from({length:Math.min(cap,4)},(_,i)=>{const p=r?.players[i];return p?'<span class="faceL25" title="'+E(p.name)+'">'+avatarMarkup(personal()?people[p.key]||{}:{},p.name)+'</span>':'<span class="emptyL25" aria-hidden="true">+</span>'}).join("")+'</span>'}

function line20(m){const r=roster(m),cap=seatCount24(m),n=r.players.length;return '<button class="evening20 quietEvening25 '+(n>=cap?'fullEvening25':'')+'" data-action="show" data-id="'+E(m.id)+'" aria-label="'+E(dt(m.date)+', '+n+' van '+cap+' spelers')+'"><strong>'+E(dateLabel25(m.date))+'</strong>'+faces25(r,cap)+'<span class="count25">'+n+' van '+cap+'</span></button>'}

function list20(){
 return allUpcoming().filter(m=>roster(m).all.length||roster(m).wait.length||m.booker||m.createdBy===uid||m.createdBy===root?.adminUid).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||"").localeCompare(b.time||""))
}

function short20(m){
 return filter==="mine"?personal()&&!!signupKind(m):filter==="need"?seatCount24(m)-roster(m).players.length===1:filter==="ready"?actionNeeded(m):filter==="booked"?!!m.booker:true
}

function home20(list,week,d,next,tasks){
 const m=selectMatch15(d),r=m&&zicht37(m),b=m&&myCourt12(m),n=r?.players.length||0,cap=seatCount24(m),kind=personal()?signupKind(m):"",more=list.filter(x=>x.date===d)
 const mine=personal()?list.filter(x=>signupKind(x)&&!x.booker).sort(listOrder25):[]
 const closed=!m&&(matches["day-"+d]?.cancelled||Object.values(matches).some(x=>x.date===d&&!x.cancelled&&matchFinished(x)))
 const act=closed?'<button disabled>Gesloten</button>':!personal()?B("Aanmelden","signin"):kind==="yes"?B("Afmelden","join",m.id,"joined21"):B(n===cap?"Op reserve":"Ik kan","yes15",d)
 const status=kind==="maybe"?"Misschien · reserve":kind==="yes"&&!r.players.some(p=>p.key===uid)?"Op reserve":cap-n===1?"Nog 1 plek":n+" van "+cap
 const faces=Array.from({length:cap},(_,i)=>{const p=r?.players[i];return p?'<span class="person21" data-who="'+E(p.key)+'">'+avatarMarkup(personal()?people[p.key]||{}:{},p.name)+'</span>':vacancy131()}).join("")
 const open=closed?"disabled":'data-action="'+(m?'show':'preview20')+'" data-id="'+E(m?.id||d)+'"'
 const vier=!closed&&n>=cap?mijnVier37(m):null,bijna=!closed&&m&&!(b&&open16(b))&&cap-n===1,laatst=vier&&r.players.slice().sort((x,y)=>x.at-y.at).at(-1)?.key===uid
 const zin=b?.booker?E(b.time):bijna?(cap===4?'Wie wordt de vierde?':'Wie maakt het af?'):vier?(laatst?'Jij bent de vierde!':'Jullie zijn compleet!'):'Tijd en plek volgen'
 const over38=cap-n,tag38=closed?"Gesloten":b?.booker&&over38<=0?status25(m):b?.booker&&over38>0?(over38===1?'Geboekt, wie sluit aan?':'Geboekt, '+plek37(over38)):bijna||vier?zin:!m||!n?'Wie durft als eerste?':over38>0?cap13(plek37(over38)):rij37.length?n+' van '+cap+' spelers':status25(m)
 const plek38=m&&(b?.booker||place20(m)!=="Locatie volgt")?place20(m):"",waar38=closed?"":[plek38||(b?.booker?"":"Tijd en plek volgen"),b?.booker?b.time:plek38?(over38<=0?"nog boeken":"tijd volgt"):""].filter(Boolean).join(", ")
 return weekRow15(week,d,!closed&&!!b?.booker)+'<div class="layout18"><div class="main18">'+(more.length>1?'<select id="choose15" aria-label="Speelavond kiezen">'+more.map((x,i)=>'<option value="'+E(x.id)+'" '+(m?.id===x.id?'selected':'')+'>Avond '+(i+1)+' · '+E(x.booker?x.club+' '+x.time:x.club||'Tijd volgt')+'</option>').join("")+'</select>':"")+
 (b?.booker&&personal()&&bookedFor(m,uid)?'<div id="card15" data-day="'+d+'" data-state="ticket">'+ticket16(m,b)+'</div>':`<section id="card15" data-day="${d}" class="match28" data-state="${b&&open16(b)?'live':bijna?'near':b?.booker?'booked':n===cap?'full':n?'going':'empty'}" aria-live="polite">
 <button class="open28" ${open} aria-label="Bekijk ${E(dt(d))}"><span>${pijl31()}</span></button>
 <div class="kop38"><span class="pill28">${tag38}</span>
 ${closed?"":'<div class="groot38 '+(cap>9?"":"")+'" aria-label="'+n+' van '+cap+' spelers"><b>'+n+'</b><small>/'+cap+'</small></div>'}
 <h2${(dt(d,{weekday:"long"})+dt(d,{day:"numeric",month:"short"})).length>14?' class="lang38"':""}>${E(cap13(dt(d,{weekday:"long"})))} ${E(dt(d,{day:"numeric",month:"short"}).replace(".",""))}</h2>
 <div class="location28">${E(waar38)}</div></div>
 <div class="team28"><div class="faces28">${faces}</div>${kind==="yes"&&r?.wait.some(p=>p.key===uid)?'<span class="reserve21" data-who="'+E(uid)+'">'+avatarMarkup(me())+' Reserve</span>':""}<b>${n} van ${cap} spelers${r?.wait.length?' · '+r.wait.length+' reserve':''}</b>${wacht36(d)}</div>
 <div class="ops28">${b?.booker&&current23(b)?follow29(b):""}${act}${!closed&&personal()&&kind!=="yes"?B(kind==="maybe"?"Misschien intrekken":"Misschien",kind==="maybe"?"clear15":"maybe15",d,"outline"):""}</div></section>`)+
 `</div><div class="side18">`+
 '<section class="mine25"><div class="mineHead25"><h2>'+ (personal()?'Jouw speelavonden':'Komende speelavonden')+'</h2>'+B("Alle speelavonden","all13","","quiet10")+'</div>'+
 ((personal()?mine:list).length?'<div class="mine18">'+(personal()?mine:list.slice().sort(listOrder25)).slice(0,4).map(line20).join('')+'</div>':B("Kies een speelavond","tab","planning","outline wide"))+'</section>'+
 groupBookings25(list,b?.booker&&personal()&&bookedFor(m,uid)&&d===today()?m.id:"")+(personal()?after34():"")+"</div></div>"
}

function banner20Stap1(d,m){
 let seq=list20().filter(x=>!all131||short20(x)),idx=m?seq.findIndex(x=>x.id===m.id):-1;
 let prev=idx>=0?seq[idx-1]:seq.filter(x=>x.date<d).pop(),next=idx>=0?seq[idx+1]:seq.find(x=>x.date>d);
 return `<div class="row"><button class="back20" data-action="detailback">${pijl31(true)}${all131?'Alle speelavonden':tab==='planning'?'Planning':tab==='me'&&profilePage==='feed'?'Meldingen':tab==='radar'?'Banenkalender':tab==='me'?'Profiel':tab==='costs'?'Kosten':'Home'}</button>${B('In de planning','plan20',d,'back20')}</div>
 <section class="hero20 glassDate25" data-prev25="${E(prev?.id||"")}" data-next25="${E(next?.id||"")}"><img class="dateRacket25" src="assets/racket25.webp" alt=""><div class="dateGlass25"><span>${E(cap13(dt(d,{weekday:"long"})))}</span><h2>${E(dt(d,{day:"numeric",month:"long"}))}</h2></div></section>`
}

function banner20Stap2(d,m){const html=banner20Stap1(d,m),cut=html.indexOf("<section"),tag=html.slice(cut,html.indexOf(">",cut)),val=k=>(tag.match(new RegExp(k+'="([^"]*)"'))||[])[1]||"";
 return html.slice(0,cut)+'<span class="nav26" hidden data-prev25="'+val("data-prev25")+'" data-next25="'+val("data-next25")+'"></span>'+(m?"":dateHead26(d))}

function banner20(d,m){const h=banner20Stap2(d,m);return m&&/<\/svg>Planning</.test(h)?h.replace(/<button[^>]*>\s*In de planning\s*<\/button>/,""):h}

function detail20(m){
 const d=m.date,kind=personal()&&signupKind(m)
 return '<div class="detail28">'+banner20(d,m)+(personal()?fullMatchCard(m):fullGuestCard(m))+'</div>' 
}

function vacant20(){
 const d=empty20,m=matchAt(d)
 if(m)return detail20(m)
 if(!days().includes(d)||matches['day-'+d]?.cancelled)return B('Terug','detailback')+'<p>Deze avond is gesloten.</p>'
 return banner20(d,null)+'<section class="panel detailCard25"><div class="progressHead25"><strong>0/4 spelers</strong></div><div class="progress25"><i style="width:0%"></i></div>'+courtScene25(Array.from({length:4},()=>'<button class="seat13" data-action="'+(personal()?'newyes20':'signin')+'" data-id="'+E(d)+'" aria-label="Ik doe mee">'+vrij31()+'<span class="tag13">Vrij</span></button>'))+
 (personal()?B('Ik doe mee','newyes20',d,'wide')+B('Misschien · op reserve','newmaybe20',d,'outline wide')+B('Baan zoeken','courts20',d,'outline wide'):B('Aanmelden','signin','','wide'))+'</section>'
}

function handle20(a,id){
 if(a==="brand20"){
 tab="home";profilePage="main";all131=route12=false;tabPlek36={};paint="view";offset15=0;
 selectedDay=focusMatch=empty20=livePage16=expanded16=week13=choice15="";return11=null;
 render();window.scrollTo(0,0);replay20();return}
 if(a==="courts20")return openSearch24(id,matchAt(id))
 if(a==="preview20"){
  back20=window.scrollY;empty20=id;focusMatch="";render();window.scrollTo(0,0);animate15(".hero20");return
 }
 if(a==="plan20"){paint="view";
  tab="planning";empty20=focusMatch=livePage16="";route12=false;all131=false;selectedDay=guestDay=id;monthCursor=id.slice(0,7);render();window.scrollTo(0,0);return
 }
 if(a==="newyes20"||a==="newmaybe20"){
  kiesWerk36(async()=>{if(await setAvailable(id,a==="newyes20"?"yes":"maybe",{absolute:true})){
   if(empty20===id){week13=id;const found=matchAt(id);if(found){empty20="";focusMatch=found.id}}
  }});return
 }
 if(a==="maybe20"||a==="unmaybe20"){
  const m=matches[id];if(m)kiesWerk36(()=>setAvailable(m.date,a==="maybe20"?"maybe":"",{matchId:id,absolute:true}))
 }
}

function home(){if(livePage16){const b=courtBy16(livePage16);if(current23(b)||eligible16(b))return liveUI16(b);livePage16=""}
 const list=list20();
 if(all131){
 const visible=list.filter(short20).sort(listOrder25);
 return '<div class="head28"><button data-action="tab" data-id="home" aria-label="Terug">'+ic28("go",20)+'</button><h2>Alle speelavonden</h2></div><div class="filters25" role="group" aria-label="Filter speelavonden">'+[["all","Alle"],...(personal()?[["mine","Mijn dagen"]]:[]),["need","Nog 1 nodig"],["ready","Te boeken"],["booked","Geboekt"]].map(([x,t])=>'<button data-action="filter" data-id="'+x+'" aria-pressed="'+(x===filter)+'">'+t+'</button>').join("")+'</div><div class="list25">'+(visible.map(line20).join("")||'<p class="muted">Geen speelavonden voor deze keuze.</p>')+'</div>' 
 }
 const week=page15(),d=select15(week,list),next=personal()?nextBooking31(list):null,tasks="";
 return robotBalk()+home20(list,week,d,next,tasks)
}

function summary20(d,m){if(!days().includes(d))return "";const r=m&&roster(m),b=m&&myCourt12(m),cap=seatCount24(m);return '<button class="day20 selectedDay25" data-action="'+(m?'show':'preview20')+'" data-id="'+E(m?.id||d)+'"><span><strong>'+E(cap13(dt(d)))+'</strong>'+(b?.booker?'<small>'+E(b.time+' · '+b.club)+'</small>':"")+'</span><span>'+faces25(r,cap)+'<small>'+(r?.players.length||0)+' van '+cap+'</small></span></button>'}

function nextBooking31(list){
 return list.filter(m=>bookedFor(m,uid)).map(m=>({m,b:myCourt12(m)})).filter(({b})=>start16(b)+Number(b.duration)*60000>clock16(b)).sort((a,b)=>start16(a.b)-start16(b.b))[0]?.m
}

function ticketScore31(b){
 if(!open16(b))return ''
 const s=read16(b),{a,b:y,rounds}=tally16(s)
 if(!s.log)return ''
 return '<span class="score31">'+(s.done?'Afgerond, '+rounds.length+(rounds.length===1?' ronde':' rondes'):'Ronde '+(rounds.length+1)+', '+a+' – '+y)+'</span>'
}

function tick31(){
 if(document.hidden||booting30)return
 for(const el of document.querySelectorAll('[data-clock31]')){
  const b=courtBy16(el.dataset.clock31)
  if(!b)continue
  const txt=tijdZin31(b)
  if(el.textContent!==txt)el.textContent=txt
 }
}

/* ---------- Home: geboekte avonden als kaartjes; ze staan niet meer ook in de lijst erboven ---------- */
function groupBookings25(list,al=""){
 const all=list.filter(m=>m.booker&&m.id!==al).flatMap(m=>bookingUnits(m).filter(b=>b.booker).map(b=>({m,b}))).slice(0,4);if(!all.length)return"";
 const gap=({m,b})=>b.seats-b.players.length,open=all.some(x=>gap(x)>0);
 return '<section class="tix29" '+(open?"data-gap":"")+'><h2>Geboekt</h2>'+all.map(x=>{const {m,b}=x,g=gap(x),mine=personal()&&b.players.some(p=>payer25(p)===uid),now=m.date===today(),soon=m.date===shift(today(),1),d=o=>E(dt(m.date,o).replace(".",""));
  return '<article class="tik29 '+(now?"now29 ":"")+(mine||!personal()?"mijn43":"")+'"><button data-action="show" data-id="'+E(m.id)+'" aria-label="'+E(cap13(dt(m.date))+", "+b.time+", "+b.club+", "+b.players.length+" van "+b.seats+" spelers")+'"><span class="stub29"><small>'+(now?"vandaag":soon?"morgen":d({weekday:"short"}))+'</small><b>'+d({day:"numeric"})+'</b><small>'+d({month:"short"})+'</small></span><span class="info29"><span><b>'+E(b.time)+'</b> tot '+E(end28(b,m))+'</span><strong>'+E(b.club)+(isSecond(m)?', baan '+b.n:'')+'</strong><span class="who29">'+b.players.map(p=>avatarMarkup(personal()?people[p.key]||{}:{},p.name)).join("")+(g>0?'<em>Nog '+g+' nodig</em>':!mine&&personal()?'<em class="not29">Zonder jou</em>':"")+'</span></span></button>'+(mine?'<button class="cal29" data-action="agenda" data-id="'+E(m.id)+'" aria-label="Zet in je agenda">'+ic28("cal",21)+'</button>':"")+'</article>'}).join("")+'</section>'
}

/* onder: reserves, afspreken en afmelden horen bij je eigen baan */
function ticket28(b,m,onder){
 const mine=bookedFor(m,uid)&&keys13(b).includes(uid),nr=court28(b),live=current23(b),k=id13(m.id,b.n),s=sessions16[k],done=valid16(b,s)&&tally16(s).rounds.length&&(s.done||phase23(b,s)!=="Live"),pay=playerPaymentData().owe.find(x=>x.m.id===m.id&&x.n===b.n),two=isSecond(m),over28=matchFinished(m);
 const dagen=Math.round((Date.parse(m.date)-Date.parse(today()))/864e5),wanneer=dagen===0?"Vandaag":dagen===1?"Morgen":dagen>1&&dagen<15?"Over "+dagen+" dagen":"";
 const facts=[nr?["Baan",nr]:two?["Baan",b.n]:null,b.price?["Per speler",money(cents16(b)/100)]:null,["Geboekt door",b.booker===uid?"Jij":unitName(b)]].filter(Boolean);
 return '<section class="tkt28"><div class="top28"><img src="'+IMG26.limoen+'" alt=""><small>'+'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>'+(done||over28?"Gespeeld":"Geboekt")+'</small><p><b>'+E(b.time)+'</b></p><h3>'+E(b.club)+'</h3><em>'+(wanneer&&!over28?wanneer+", tot ":"Tot ")+E(end28(b,m))+'</em>'+wie43(b,m)+'</div><div class="low28"><dl style="--n:'+facts.length+'">'+facts.map(([a,v])=>'<div><dt>'+a+'</dt><dd>'+E(v)+'</dd></div>').join("")+'</dl>'+
 (done?'<button class="main28" data-result28="'+E(k)+'">'+ic28("cup")+'Bekijk de uitslag</button>':live?follow29(b,"main28"):"")+
 (pay?'<button class="owe28" data-action="tab" data-id="costs"><span>'+(pay.waiting?"Betaling gemeld":"Nog te betalen")+'<b>'+money(pay.amount)+'</b></span>'+ic28("go",18)+'</button>':"")+
 '<div class="acts28">'+(over28?"":'<button data-action="share" data-id="'+E(m.id)+'">'+ic28("up")+'Delen</button>')+(mine?'<button data-action="agenda" data-id="'+E(m.id)+'">'+ic28("cal")+'Agenda</button>':"")+'<a href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(b.club+", Friesland, Nederland")+'" rel="noopener noreferrer" target="_blank">'+ic28("route")+'Route</a>'+(canBook(m,b.n)?'<button data-action="book" data-id="'+E(m.id+"|"+b.n)+'">'+ic28("edit")+'Wijzigen</button>':"")+(onder?.praat?praatKnop43(m):"")+'</div>'+(onder?.praat&&keep13===m.id?praat43(m):"")+
 (b.note&&!nr||b.deadline||b.link&&safeLink(b.link)||onder?.wacht?'<div class="extra28">'+(b.note&&!nr?'<p>'+E(b.note)+'</p>':"")+(b.deadline&&!over28?'<p>Gratis annuleren tot '+E(dt(b.deadline.slice(0,10),{weekday:"short",day:"numeric",month:"short"}).replace(/\./g,"")+", "+b.deadline.slice(11,16))+'</p>':"")+(onder?.wacht||"")+(b.link&&safeLink(b.link)?'<a href="'+E(safeLink(b.link))+'" target="_blank" rel="noopener noreferrer">Bekijk je reservering ↗</a>':"")+'</div>':"")+(onder?.af||"")+'</div></section>'
}

/* wie er speelt, in twee teams zolang er vier spelers zijn */
function wie43(b,m){
 const rij=viewOrder13(b),namen=u=>b.players.find(p=>p.key===u),een=u=>{const p=namen(u),n=p?p.name:"Vrije plek",a=p?(p.old?"":p.guest?"guestInfo25":"who13"):!personal()?"signin":matchFinished(m)?"":m.signups?.[uid]?(vrijeBaan35(m)&&roster(m).confirmedWait.some(p=>p.key===uid)?"replace25":""):"join";
  return '<button data-seat-who="'+E(p?.key||"")+'" '+(a?'data-action="'+a+'" data-id="'+E(p?u:m.id)+'"':"disabled")+' aria-label="'+E(n)+'">'+(p?avatarMarkup(personal()?people[u]||{}:{},n):vacancy131())+'<span>'+E(p?(u===uid?"Jij":n.replace(" · Gast","").split(" ")[0]):"Vrij")+'</span></button>'};
 const l=Array.from({length:Math.max(b.seats,rij.length)},(_,i)=>rij[i]),vier=l.length===4;
 return '<div class="wie43'+(vier?"":" veel43")+'">'+(vier?'<span>'+l.slice(0,2).map(een).join("")+'</span><i>tegen</i><span>'+l.slice(2).map(een).join("")+'</span>':l.map(een).join(""))+'</div>'
}

/* wie rijdt, wie neemt ballen mee */
const praters43=m=>Object.values(signals13).filter(x=>x.match===m.id&&x.flags?.length&&people[x.actor]?.active&&m.signups?.[x.actor]);
function praatKnop43(m){
 const n=praters43(m).length;
 return '<button data-action="praat13" data-id="'+E(m.id)+'" aria-expanded="'+(keep13===m.id)+'"'+(n?' aria-label="Afspreken, '+n+(n===1?" reactie":" reacties")+'"':"")+'>'+ic28("talk")+(n?'<u>'+n+'</u>':"")+'Afspreken</button>'
}
function praat43(m){
 const s=praters43(m),own=s.find(x=>x.actor===uid)?.flags||[],said=reactions13.map((t,i)=>{const a=s.filter(x=>x.flags.includes(i)).map(x=>x.actor===uid?"jij":nameOf(x.actor));return a.length?'<li><b>'+E(t)+'</b> '+E(names26(a))+'</li>':""}).join("");
 return '<div id="friends13" class="praat43"><div class="chips28">'+reactions13.map((t,i)=>'<button data-action="flag13" data-id="'+E(m.id+"|"+i)+'" aria-pressed="'+own.includes(i)+'">'+E(t)+'</button>').join("")+'</div>'+(said?'<ul>'+said+'</ul>':"")+'</div>'
}
function quick28(m){
 const s=Object.values(signals13).filter(x=>x.match===m.id&&people[x.actor]?.active&&m.signups?.[x.actor]),own=s.find(x=>x.actor===uid)?.flags||[],said=reactions13.map((t,i)=>{const a=s.filter(x=>x.flags.includes(i)).map(x=>x.actor===uid?"jij":nameOf(x.actor));return a.length?'<li><b>'+E(t)+'</b> '+E(names26(a))+'</li>':""}).join("");
 return '<details id="friends13" class="talk28" '+(keep13===m.id?"open":"")+'><summary>'+ic28("talk")+'<span><b>Afspreken</b><small>'+(s.length?E(names26(s.map(x=>x.actor===uid?"jij":nameOf(x.actor))))+" "+(s.length>1||s[0].actor===uid?"hebben":"heeft")+" iets laten weten":"Wie rijdt, wie neemt ballen mee?")+'</small></span></summary>'+(said?'<ul>'+said+'</ul>':"")+'<div class="chips28">'+reactions13.map((t,i)=>'<button data-action="flag13" data-id="'+E(m.id+"|"+i)+'" aria-pressed="'+own.includes(i)+'">'+E(t)+'</button>').join("")+'</div></details>'
}
