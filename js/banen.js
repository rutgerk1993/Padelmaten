"use strict";
/* Banenradar: clubs in de buurt en vrije banen */

function reportKey11(d=day11,c=club11,t=duration11){return [d,c,t].join("_")}

function fresh11(r){const age=Date.now()-stamp(r?.checked);return age>=0&&age<1800000}

function report11(){if(!requireName())return;modal(head("Controle delen")+`<form id="report11" data-key="${reportKey11()}"><strong>${E(sources11[club11].name)} · ${E(dt(day11))} · ${duration11} min</strong><p>Welke starttijden voor een dubbelbaan heb je op de clubsite gezien? Dit vervangt de vorige controle.</p><div class="slot11">${times11.map(t=>`<label><input type="checkbox" name="time" value="${t}"> ${t}</label>`).join("")}</div><label><input style="width:auto" type="checkbox" name="none"> Geen van deze tijden vrij</label><button class="wide dialogfoot">Delen met de groep</button></form>`)}

async function saveReport11(form){if(!requireName())return;let f=new FormData(form),times=f.getAll("time");if(Boolean(times.length)===f.has("none"))throw Error("Selecteer vrije tijden óf kies geen tijden vrij.");const key=form.dataset.key,[date,c,t]=key.split("_"),value={date,club:Number(c),duration:Number(t),times,actor:uid,checked:serverTime()};if(online)await groupRef.collection("courtReports").doc(key).set(value);else reports11[key]=value;$("modal").close();notice("Controle gedeeld.")}

function favorite121(i){return (me()?.favoriteClubs||[]).includes(sources11[i].name)}

function times34(p=period34){return Array.from({length:[8,10,10][p]},(_,i)=>String([8,12,17][p]+Math.floor(i/2)).padStart(2,"0")+":"+(i%2?"30":"00"))}

function key34(i){return [day11,i,duration11,period34,courts34].join("_")}

function past34(t){return day11<today()||day11===today()&&t<=new Date().toTimeString().slice(0,5)}

function directRadarUrl24(){
 try{
  const u=new URL((typeof window!=="undefined"&&window.PADEL_RADAR_CONFIG?.url)||RADAR_URL24);
  if(u.protocol==='https:'&&u.hostname.endsWith('.run.app')&&!u.port&&!u.username&&!u.password&&u.pathname==='/radar'&&!u.search&&!u.hash)return u.href
 }catch{}
 return ''
}

function radarKey24(date=day11,duration=duration11,courts=courts34,range=range22(),surface=surface121){
 return directRadarUrl24()?['r24',date,duration,courts,range[0],range[1],surface].join('_'):date+'_'+duration
}

function freshRadar24(r){
 if(!r)return false
 if(!directRadarUrl24())return fresh11({checked:Date.parse(r.checkedAt)})
 if(r.phase==='searching')return Number(r.busyUntil)>Date.now();
 const checked=Date.parse(r.checkedAt),age=Date.now()-checked;
 return Number.isFinite(age)&&age>=0&&age<120000
}

function result34(i,m){
 const c=sources11[i];
 const direct=!!directRadarUrl24(),range=direct?range22():[],cache=personal()&&(direct||courts34===1)&&rad23[direct?radarKey24():day11+'_'+duration11];
 const candidate=cache&&freshRadar24(cache)?cache:!direct&&m&&checkedSlots(m),live=freshRadar24(candidate)?candidate:null;
 const matches=live?.date===day11&&live?.duration===duration11&&live?.courts===courts34&&(!direct||live.from===range[0]&&live.to===range[1]&&live.surface===surface121);
 const source=Array.isArray(live?.slots)&&live?.state==='verified'&&matches?live:null;
 const found=(source?.slots||[]).filter(s=>identify21(s.club)===i&&within22(s.start)&&!past34(s.start));
 const slots=[...new Set(found.map(x=>x.start))].sort()
 const row=matches&&Array.isArray(live?.sourceStates)?live.sourceStates.find(x=>identify21(x.club)===i):null;
 const label=(direct&&!row&&!found.length&&![1,8,9].includes(i))||i===4||row?.status==='manual'?'Kijken bij club':found.length?(row?.status==='partial'?'Deels gecontroleerd · vrije tijden bevestigd':found[0].indicative?'Indicatieve starttijd · controleer bij club':'Broncontrole'):row?.status==='pending'?'Wordt gecontroleerd…':row?.status==='partial'?'Deels gecontroleerd · nog geen passend tijdstip bevestigd':row?.status==='permission'?'Kijken bij club · koppeling wacht op toestemming':row?.status==='outside_window'?'Datum nog niet boekbaar of niet zichtbaar':row?.status==='error'?'Niet geverifieerd · controleer bij club':row?.status==='manual'?'Kijken bij club':row?.status==='unsupported'?'Deze combinatie niet automatisch ondersteund':row?.status==='no_slots'?'Geen vrije tijd in dit filter':source?.sources?.some(n=>identify21(n)===i)?'Geen tijd in dit filter':live?.state==='error'?'Bron niet bereikbaar':live?.state==='verified'&&!source?'Geen actuele controle voor deze keuze':'Zelf controleren'
 const ts=found.length?Date.parse(source.checkedAt):0
 const diff=t=>Math.abs(+t.slice(0,2)*60+(+t.slice(3))-[600,870,1140][period34]);
 const price=t=>found.find(x=>x.start===t)?.price??null;
 const best=slots.slice().sort((a,b)=>(sort34==="Prijs"?(price(a)??Infinity)-(price(b)??Infinity):0)||diff(a)-diff(b))[0];
 return {i,slots,label,ts,best,indicative:!!found[0]?.indicative,none:false,prices:Object.fromEntries(slots.map(t=>[t,price(t)])),counts:Object.fromEntries(slots.map(t=>[t,found.find(x=>x.start===t)?.count||null])),countExact:Object.fromEntries(slots.map(t=>[t,found.find(x=>x.start===t)?.countExact===true])),price:price(best),rank:best?diff(best):999}
}

function report34(i){
 if(!requireName())return;
 modal(head("Vrije tijden delen")+'<form id="times34"><b>'+E(sources11[i].name)+'</b><p>'+E(dt(day11))+' · '+duration11+' min · '+courts34+' '+(courts34===2?'dubbelbanen tegelijk':'dubbelbaan')+'</p><p>Kies alleen starttijden die je zojuist bij de club hebt gezien. Deze controle vervangt de vorige voor dit dagdeel.</p><div class="slots34">'+times34().filter(t=>!past34(t)).map(t=>'<label><input type="checkbox" name="time" value="'+t+'">'+t+'</label>').join("")+'</div><label><input type="checkbox" style="width:auto" name="none"> Geen van deze tijden beschikbaar</label><button class="wide">Delen voor 30 minuten</button></form>');
 const key=key34(i);
 const picks=$("times34").querySelectorAll('input[name="time"]');
 if(picks.length){
 const extra=document.createElement('details');extra.innerHTML='<summary>Vrije tijden plakken</summary><p>Kopieer alleen de losse starttijden van de club voor dit dagdeel, deze duur en dit aantal banen. Controleer de selectie voor je deelt.</p><textarea maxlength="500" placeholder="18:00  19:30" aria-label="Vrije tijden"></textarea><p aria-live="polite"></p>';
 $("times34").querySelector(".slots34").before(extra);
 extra.querySelector('textarea').oninput=e=>{
 const values=e.target.value.trim().split(/[ ,;|·\n\t]+/).filter(Boolean).map(t=>t.replace(".",":").padStart(5,"0"));
 const list=[...picks].map(el=>el.value),valid=values.every(t=>list.includes(t)&&/^\d{2}:\d{2}$/.test(t));
 picks.forEach(el=>el.checked=valid&&values.includes(el.value));$("times34").elements.none.checked=false;
 extra.lastElementChild.textContent=valid?new Set(values).size+" tijden geselecteerd":"Gebruik alleen losse starttijden uit de lijst hieronder."
 };
 }
 $("times34").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);actionWork(async()=>{
 const times=f.getAll("time");
 if(key!==key34(i)||Boolean(times.length)===f.has('none')||times.some(past34))throw Error("Controleer de gekozen tijden of kies ‘Geen’.");
 const value={date:day11,club:i,duration:duration11,period:period34,courts:courts34,times,actor:uid,checked:serverTime()};
 if(online)await groupRef.collection("slots20").doc(key).set(value);else recent34[key]=value;
 $("modal").close();notice("Controle gedeeld ✓")
 })}
}

function code21(d,t,p,n,c,s,h){return d.slice(2).replaceAll("-","")+[t/30,p,n,cities21.indexOf(c),surfaces21.indexOf(s),+(p===2&&h)].join("")}

function decode21(k){return {date:"20"+k.slice(0,2)+"-"+k.slice(2,4)+"-"+k.slice(4,6),duration:+k[6]*30,period:+k[7],courts:+k[8],city:cities21[k[9]],roof:surfaces21[k[10]],peak:k[11]==="1"}}

function watches21(pref){
 const raw=String(pref?.watch||"");if(!raw)return [];
 if(raw.includes("_")){const [d,t,p,n,c]=raw.split("_");return [{k:code21(d,+t,+p,+n,c,"Alle",false),since:stamp(pref.watched)}]}
 return raw.split(".").filter(x=>/^\d{6}[234][012][12][0-4][012][01][a-z0-9]{7}$/.test(x)).map(x=>({k:x.slice(0,12),since:parseInt(x.slice(12),36)*1000}))
}

function pack21(a){return a.map(({k,since})=>k+Math.floor(since/1000).toString(36).padStart(7,"0")).join(".")}

function identify21(name){
 const key=String(name).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
 return [['padelhaljoure'],['tvjoure','tennisverenigingjoure'],['padelclublemmer','padelclubnederlandlemmer'],['plazapadelsneek'],['sportstadheerenveen'],['playpdlheerenveen'],['padelclubsneek','padelclubnederlandsneek'],['alliedsportsclubsneek','alliedsportsclub'],['devliegendebalsneek','devliegendebal'],['readyagainlemmer','readyagain']].findIndex(x=>x.includes(key))
}

function locations34(i){
 const path={2:'padelclub-lemmer',3:'plaza-padel-sneek',6:'padelclub-sneek',7:'allied-sportsclub'}[i];
 return path?'https://playtomic.com/clubs/'+path:i===9?"https://meetandplay.nl/club/07807?sport=padel":i===5?'https://player.padelos.co/club/216900?date='+day11+'&courtSize=Double':i===0?padel:sources11[i].url
}

function filterMatches24(i){
 return (city34==="Alle"||towns34[i]===city34)&&(surface121==="Alle"||type121[i]===surface121||type121[i]==='Binnen en buiten')
}

function openSearch24(date,m){
 if(!days().includes(date)&&!m)return notice("Kies een dag in de planning.");
 return11={id:focusMatch,empty:empty20,tab:tab==="radar"?"planning":tab,scroll:window.scrollY};
 day11=date;duration11=Number(m?.duration??90);clubMode21=false;status21="";focusMatch=empty20="";tab="radar";route12=false;render();window.scrollTo(0,0)
}

function watchKey34(){return code21(day11,duration11,period34,courts34,city34,surface121,peak34)}

function alerts21(){return watches21(prefs34[uid]).filter(x=>decode21(x.k).date>=today())}

function alertList21(){return alerts21().map(({k})=>{const x=decode21(k);return '<div class="watchLine21">'+B('×','watch34',k,'outline')+E([dt(x.date),x.peak?'18–20 uur':parts34[x.period],x.duration+' min',x.courts+'×',x.city==='Alle'?'alle plaatsen':x.city,x.roof==='Alle'?'binnen/buiten':x.roof].join(' · '))+'</div>'}).join('')}

async function changeWatch21(id){
 let a=alerts21();if(a.some(x=>x.k===id))a=a.filter(x=>x.k!==id);
 else{if(a.length>=3)throw Error('Je bewaakt al drie zoekopdrachten. Verwijder er eerst één.');if(id!==watchKey34())return;a.push({k:id,since:Date.now()})}
 await preference34({watch:pack21(a),watched:serverTime()})
}

function radar(){
 if(!days().includes(day11)&&!matchAt(day11))day11=today();
 return '<div class="near26"><div class="top26"><h1 class="titel31">Banenradar</h1>'+(return11?B("Terug","back11","","quiet10"):"")+'</div><section class="find26"><div class="zoek31">'+ic28("route",20)+'<input class="town26" id="town26" list="towns26" autocomplete="address-level2" enterkeyhint="search" aria-label="Vanuit welke plaats?" placeholder="Vanuit welke plaats?" value="'+E(near26.town)+'"><button type="button" data-filter31 aria-expanded="'+filter31+'" aria-controls="filter31" aria-label="Afstand en soort baan"><output id="kmout26">'+near26.km+' km</output>'+pijl31()+'</button></div><datalist id="towns26">'+[...PLACES26.values()].map(p=>'<option value="'+E(p.n)+'">').join("")+'</datalist><p class="err26" id="err26" role="alert" '+(bad26?"":"hidden")+'>'+E(bad26)+'</p><div id="filter31" class="wit31" '+(filter31?"":"hidden")+'><label for="km26">Hoe ver mag het zijn?</label><input type="range" id="km26" min="5" max="50" step="5" value="'+near26.km+'" style="--v:'+(near26.km-5)/45*100+'%"><div class="seg26" role="radiogroup" aria-label="Soort baan">'+[["2","Allebei"],["0","Binnen"],["1","Buiten"]].map(([v,t])=>'<label><input type="radio" name="kind26" value="'+v+'" '+(near26.kind===v?"checked":"")+'><span>'+t+'</span></label>').join("")+'</div></div></section><div class="days26" role="group" aria-label="Dag kiezen">'+days().slice(0,28).map(d=>'<button data-day26="'+d+'" aria-pressed="'+(d===day11)+'">'+E(dt(d,{weekday:"short"}).slice(0,2))+'<b>'+Number(d.slice(-2))+'</b></button>').join("")+'</div><div id="clubs26">'+clubs26()+'</div><p class="muted">Afstand is hemelsbreed. Vrije tijden zie je op de boekingspagina van de club.</p></div>'
}

function extra21(a,id){
 if(a==="split21"){const [mid,n]=id.split("|"),b=by13(mid,+n);if(!b)return;return splitView21(b)}
 if(a==='date21')day11=id;
 if(a==='mode21')clubMode21=id==='clubs';
 status21='';render()
}

function time22(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}

function range22(){return window22|| (peak34&&period34===2?[1080,1200]:presets22[period34])}

function within22(t){const [lo,hi]=range22();return /^([01]\d|2[0-3]):[0-5]\d$/.test(t)&&t>=time22(lo)&&t<=time22(hi)}

function slot34(id){
 const [v,t]=id.split("|"),i=+v,m=matchAt(day11);
 const info=result34(i,m),price=info.prices[t];if(!info.slots.includes(t)){notice("Controle verlopen. Bekijk de club.");render();return}
 const n=m?.booker?2:1,can=m&&personal()&&(!m.booker||secondReady(m))&&m.duration===duration11&&canBook(m,n)&&(n===1||secondReady(m));
 modal(head(t+" · "+sources11[i].name)+(price!=null?'<div class="price21">'+money(price)+(courts34===2?' voor 2 banen':' per baan')+'</div>':"")+'<p>'+E(dt(day11))+" · "+duration11+" min · "+courts34+" × dubbelspel</p><p>Reserveer eerst bij de club. Controleer daar de actuele prijs en vrije tijden.</p><div class=links11><a href='"+E(locations34(i))+"' target='_blank' rel='noopener noreferrer'>Controleer bij club ↗</a></div>"+(can?B("Al geboekt? Vul baan "+n+" in","fill34",m.id+"|"+n+"|"+i+"|"+t,"wide"):"<p>Registreer de boeking bij de bijbehorende speelavond.</p>"))
}

async function directScan24(endpoint,date,duration,key,courts,range,surface){
 const owner=authUser,groupId=groupRef.id,requested=Date.now();
 const seq=++scanSeq21;
 const same=()=>seq===scanSeq21&&authUser?.uid===owner?.uid&&groupRef?.id===groupId;
 const current=()=>same()&&tab==='radar'&&day11===date&&duration11===duration&&courts34===courts&&radarKey24()===key;
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),85000);
 requested23={[key]:requested};
 scan21=key;status21='';delete rad23[key];render();revealRadar24();
 try{
  const token=await owner.getIdToken();
  if(!same())throw Error('Groep gewijzigd');
  const body=JSON.stringify({group:groupId,date,duration,courts,from:range[0],to:range[1],surface});
  const headers={'Content-Type':'application/json','Authorization':'Bearer '+token,'Accept':'application/x-ndjson'};
  const call=url=>fetch(url,{method:'POST',mode:'cors',redirect:'error',headers,body,signal:controller.signal});
  const apply=data=>{
   if(!same())return;
   if(data?.error)throw Error(String(data.error).slice(0,200));
   const result=data?.result;
   if(!result&&data?.status==='busy')return;
   if(result?.date!==date||result.duration!==duration||result.courts!==courts||result.from!==range[0]||result.to!==range[1]||result.surface!==surface||!Array.isArray(result.slots)||!Array.isArray(result.sources)||!Array.isArray(result.sourceStates)||!Number.isFinite(Date.parse(result.checkedAt))||!['searching','complete'].includes(result.phase)){
    throw Error('Geen geldig antwoord voor deze zoekopdracht. Controleer bij de club.')
   }
   if(!rad23[key]||Date.parse(result.checkedAt)>=Date.parse(rad23[key].checkedAt)){rad23[key]=result;if(current())render()}
  };
  const response=await call(endpoint);
  if(response.ok&&response.headers.get('content-type')?.includes('application/x-ndjson')&&response.body){
   const reader=response.body.getReader(),decoder=new TextDecoder();let rest='',complete=false;
   const consume=line=>{
    if(!line.trim())return;
    const data=JSON.parse(line);apply(data);if(data.status==='complete')complete=true
   };
   try{
    while(true){
     const {done,value}=await reader.read();
     rest+=decoder.decode(value,{stream:!done});
     if(rest.length>500000)throw Error('Ongeldig antwoord');
     const lines=rest.split('\n');rest=lines.pop();
     for(const line of lines)consume(line);
     if(done){consume(rest);break}
    }
    if(!complete)throw Error('Controle onderbroken. Bevestig de getoonde tijden bij de club.')
   }finally{reader.releaseLock()}
  }else{
   let data=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(typeof data.error==='string'?data.error.slice(0,200):'Zoekdienst tijdelijk niet bereikbaar.');
   apply(data);
   // A concurrent identical request reads the in-progress/cached snapshot;
   // never launches a new calendar scan.
   if(data.status==='busy'){
    for(let i=0;i<20&&same()&&data.status==='busy';i++){
     await new Promise(resolve=>setTimeout(resolve,2000));
     const r=await call(endpoint+'/status');data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||'Controle niet bereikbaar.');apply(data);
    }
    if(current()&&data.status!=='cached')status21='Controle niet afgerond. Bekijk de clubkalenders.';
   }
  }
  if(current()&&rad23[key]?.phase!=='complete'&&!status21)throw Error('Controle onderbroken. Controleer bij de club.')
 }catch(e){
  if(current())status21=e.name==='AbortError'?'De zoekdienst reageert te laat. Controleer bij de club.':e instanceof TypeError||e instanceof SyntaxError?'Geen verbinding met de zoekdienst. Probeer opnieuw of controleer bij de club.':(e.message||'Zoekdienst tijdelijk niet bereikbaar.')
 }finally{
  clearTimeout(timer);
  if(same()){
   delete requested23[key];scan21='';
   if(rad23[key]?.phase==='searching'){
    const partial=rad23[key];
    rad23[key]={...partial,phase:'interrupted',sourceStates:partial.sourceStates.map(x=>x.status==='pending'?{...x,status:'error'}:x)};
   }
   if(tab==='radar')render()
  }
 }
}

function revealRadar24(){
 $('radarFeedback24')?.scrollIntoView?.({block:'center',behavior:'instant'})
}

async function scan22(){
 const date=day11,duration=duration11,key=radarKey24(),endpoint=directRadarUrl24();
 const explain=message=>{status21=message;render();revealRadar24()};
 if(scan21){render();revealRadar24();return}
 if(!online||!personal()||!active())return explain('Meld je aan als actief groepslid om te zoeken.');
 if(!endpoint)return explain('Banenradar is niet geladen. Open de clubkalenders hieronder of vernieuw de pagina.');
 if(![60,90,120].includes(duration)||![1,2].includes(courts34))return explain('Kies 60, 90 of 120 minuten en één of twee banen.');
 if(![...automatic24].some(filterMatches24))return explain('Voor deze keuze zijn alleen clubkalenders beschikbaar.');
 if(navigator.onLine===false)return explain('Je bent offline. Maak verbinding en probeer opnieuw.');
 if(day11===today()&&past34(time22(range22()[1])))return explain('De gekozen starttijden zijn voorbij. Kies een later tijdstip of een andere dag.');
 const previous=rad23[key];
 if(previous?.phase==='complete'&&previous.state==='verified'&&freshRadar24(previous)&&previous.verifiedCount===previous.total){
  status21='';render();$('out21')?.scrollIntoView?.({block:'start'});return
 }
 return directScan24(endpoint,date,duration,key,courts34,range22().slice(),surface121)
}

function plain26(x){return String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/^st\.? /,"sint ").replace(/[^a-z0-9]/g,"")}

function far26(a,b){const r=Math.PI/180,h=Math.sin((b.a-a.a)*r/2)**2+Math.cos(a.a*r)*Math.cos(b.a*r)*Math.sin((b.b-a.b)*r/2)**2;return 12742*Math.asin(Math.sqrt(h))}

function clubs26Stap1(){
 const from=PLACES26.get(plain26(near26.town)),m=matchAt(day11),can=m&&personal()&&!m.booker&&candidate25(m,uid,1)&&courtCandidates25(m,1).length===m.capacity;
 const list=CLUBS26.map((c,i)=>({c,i,km:from?far26(from,PLACES26.get(plain26(c[1]))):null})).filter(x=>(near26.kind==="2"||x.c[2]===2||String(x.c[2])===near26.kind)&&(!from||x.km<=near26.km)).sort((a,b)=>from?a.km-b.km||a.c[0].localeCompare(b.c[0]):a.c[0].localeCompare(b.c[0]));
 return '<div class="kop31"><h2>'+(list.length===1?"1 club":list.length+" clubs")+(from?" binnen "+near26.km+" km":"")+'</h2><button type="button" data-filter31>'+["Binnen","Buiten","Binnen en buiten"][+near26.kind]+'</button></div><div class="wit31">'+(list.map(({c,i,km},n)=>'<article class="club26 '+(c[2]===1?"buiten26 ":"")+(open26===i?"open26":"")+'" style="--i:'+Math.min(n,8)+'"><button data-club26="'+i+'" aria-expanded="'+(open26===i)+'">'+mini26(c[2])+'<span><h3>'+E(c[0])+'</h3><small>'+E(c[1]+", "+["binnen","buiten","binnen en buiten"][c[2]])+'</small></span><span class="dist26">'+(km===null?"":km<1?"in de plaats":Math.round(km)+" km")+'</span>'+pijl31()+'</button><div class="more26"><div>'+shot26(i,open26===i)+'<p>'+E(c[3]+(c[4]?". Je boekt via "+c[4]+".":". Je boekt bij de club zelf."))+'</p><div class="go26"><a href="'+E(c[5]())+'" target="_blank" rel="noopener noreferrer">Bekijk tijden voor '+E(dt(day11,{weekday:"short",day:"numeric",month:"short"}))+' ↗</a>'+(can?'<button data-fill26="'+i+'">Geboekt? Vul de baan in</button>':"")+'</div></div></div></article>').join("")||'<p class="leeg31">Geen clubs gevonden. Maak de afstand groter of kies binnen en buiten.</p>')+'</div>'
}

function clubs26(){return clubs26Stap1().replace(/(data-club26="(\d+)"[^>]*>)<svg class="mini26"[\s\S]*?<\/svg>/g,(x,a,i)=>a+badge28(+i))}

function town26(v){
 const k=plain26(v);if(!k){near26.town="";bad26=""}
 else{const hit=PLACES26.get(k)||(k.length>2&&[...PLACES26].find(([q])=>q.startsWith(k))?.[1]);if(hit){near26.town=hit.n;bad26="";const f=$("town26");if(f)f.value=hit.n}else bad26="Deze plaats kennen we niet. Probeer een grotere plaats in de buurt."}
 const e=$("err26");if(e){e.textContent=bad26;e.hidden=!bad26}keep26();if(!bad26)list26()
}
