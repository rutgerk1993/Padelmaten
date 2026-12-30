"use strict";
/* Spelregels van de planning: wie speelt mee, wie staat reserve, wat is geboekt */

/* een avond kan na middernacht nog bezig zijn */
function matchFinished(m){if(!m.date)return false;if(m.date<today()&&(!m.booker||m.date!==shift(today(),-1)))return true;const times=[m.booker?m.time:"",m.second?.booker?m.second.time:""].filter(Boolean);if(!times.length)return m.date<today();const start=new Date(start16({date:m.date,time:times.sort().at(-1)}));return isNaN(start)?m.date<today():start.getTime()+(Number(m.duration)||90)*60000<=Date.now()}

function roster(m){const legacy=(m.legacy||[]).map((name,i)=>({key:"legacy-"+i,name,old:true,at:0})), reserve=(m.legacyWait||[]).map((name,i)=>({key:"legacy-wait-"+i,name,old:true,at:0})),eligible=([u])=>matchFinished(m)||people[u]?.active!==false,order=(a,b)=>stamp(a[1])-stamp(b[1])||a[0].localeCompare(b[0]),sign=Object.entries(m.signups||{}).filter(eligible).sort(order).map(([key,t])=>({key,name:nameOf(key),old:false,at:stamp(t)})),may=Object.entries(m.maybeSignups||{}).filter(eligible).filter(([u])=>!Object.prototype.hasOwnProperty.call(m.signups||{},u)).sort(order).map(([key,t])=>({key,name:nameOf(key),old:false,maybe:true,at:stamp(t)}));let all=orderRoster25(m,[...legacy,...reserve,...sign]),capacity=m.capacity||4,firstPlayers=all.slice(0,capacity),secondPlayers=[],players=firstPlayers,confirmedWait=all.slice(capacity);
 if(!m.booker&&firstPlayers.length===capacity&&m.guests25?.[firstPlayers.at(-1)?.key]&&all[capacity]?.host===firstPlayers.at(-1).key){firstPlayers=firstPlayers.slice(0,-1);players=firstPlayers;confirmedWait=all.slice(firstPlayers.length)}
 if(m.booker&&Array.isArray(m.bookedRoster25)&&!m.second?.booker){const seeded=new Set(m.bookedRoster25.map(x=>x.key));firstPlayers=all.filter(p=>seeded.has(p.key)).slice(0,4);players=firstPlayers;confirmedWait=all.filter(p=>!players.includes(p))}
 if(m.second?.booker){let used=new Set;const fromSeeds=(seeds)=>Array.isArray(seeds)?seeds.map(seed=>all.find(p=>p.key===seed.key&&p.at===seed.at)).filter(p=>p&&!used.has(p.key)&&used.add(p.key)):[];firstPlayers=fromSeeds(m.second.firstSeeds);secondPlayers=fromSeeds(m.second.secondSeeds);let pool=all.filter(p=>!used.has(p.key));for(const [n,target] of [[1,firstPlayers],[2,secondPlayers]])while(target.length<4){const i=pool.findIndex(p=>!m.bookedRoster25);if(i<0)break;target.push(pool.splice(i,1)[0])}players=[...firstPlayers,...secondPlayers];confirmedWait=pool}
 if(matchFinished(m)&&m.historyRoster&&Array.isArray(m.historyRoster.first)&&Array.isArray(m.historyRoster.second)){const seen=new Set(),select=keys=>keys.map(k=>all.find(p=>p.key===k)).filter(p=>p&&!seen.has(p.key)&&seen.add(p.key));firstPlayers=select(m.historyRoster.first);secondPlayers=select(m.historyRoster.second);players=[...firstPlayers,...secondPlayers];confirmedWait=all.filter(p=>!seen.has(p.key))}
 const preferenceWait=sign.filter(p=>!all.some(x=>x.key===p.key)).flatMap(p=>[{...p,preference:true},...(m.guests25?.[p.key]?.name?[{...guestPlayer25(p.key,m.guests25[p.key]),preference:true}]:[])]);return {players,firstPlayers,secondPlayers,confirmedWait,preferenceWait,maybeWait:may,wait:[...confirmedWait,...may,...preferenceWait],all,maybe:may}}

function seatCount24(m){return m?.second?.booker?8:(m?.capacity||4)}

function isSecond(m){return !!m.second?.booker}

function secondReady(m){return !isSecond(m)&&m.capacity===4&&readyCourt25(m,2)}

function firstReady(m){return !m.booker&&readyCourt25(m,1)}

function actionNeeded(m){return firstReady(m)||secondReady(m)}

function allUpcoming(){let end=shift(today(),horizon());return Object.entries(matches).map(([id,m])=>({...m,id})).filter(m=>!m.cancelled&&m.date>=today()&&m.date<end&&!matchFinished(m))}

function matchAt(d){const a=allUpcoming().filter(m=>m.date===d);return a.find(m=>m.signups?.[uid]||m.maybeSignups?.[uid])||a.find(m=>m.booker)||a.find(m=>m.id==="day-"+d)||a[0]}

function rank(m){let r=roster(m),left=seatCount24(m)-r.players.length;if(left===1)return 0;if(secondReady(m))return 1;if(firstReady(m))return 1;if(!m.booker&&left===0)return 2;if(left>0)return 4+(left-1)/10;return 9}

function sorted(){return allUpcoming().sort((a,b)=>rank(a)-rank(b)||a.date.localeCompare(b.date)||(a.time||"").localeCompare(b.time||""))}

function canBook(m,n=1){if(!personal()||!active())return false;const b=bookingUnit({...m,id:m.id||matchId25(m)},n);const owner=n===2?m.second?.booker:m.booker;if(owner)return owner===uid&&!locked25(b);return readyCourt25(m,n)&&courtCandidates25(m,n).some(p=>payer25(p)===uid)}

function urgency(m){const left=seatCount24(m)-roster(m).players.length;return !!(left>0&&[m,m.second].some(b=>b?.booker&&b.deadline&&nlTijd35(b.deadline)-Date.now()<86400000))}

function status(m){let left=seatCount24(m)-roster(m).players.length;if(secondReady(m))return [m.booker?"Tweede baan nodig":"2 banen mogelijk","second"];if(left===1)return ["Nog 1 speler nodig",m.booker?"hot":"warn"];if(left===0)return m.booker?[isSecond(m)?"2 banen geboekt · compleet":"Geboekt · compleet","good"]:[readyCourt25(m,1)?"Compleet · nog boeken":"Compleet · nog boeken","good"];return [left+" plekken vrij",""]}

function bookedFor(m,u){const r=roster(m);return r.firstPlayers.some(p=>p.key===u)&&!!m.booker||r.secondPlayers.some(p=>p.key===u)&&!!m.second?.booker}

function bookingUnits(m){const r=roster(m),split=isSecond(m);let a={...m,n:1,players:r.firstPlayers,seats:split?4:m.capacity};return split?[a,{...m.second,date:m.date,id:m.id,duration:m.duration,n:2,players:r.secondPlayers,seats:4}]:[a]}

function bookingUnit(m,n){return bookingUnits(m).find(b=>b.n===n)}

function unitName(b){return b.bookerLabel||nameOf(b.booker)}

function progress25(m,r){const n=r.players.length,cap=seatCount24(m),full=n>=cap;
 return dateHead26(m.date,'<b>'+n+'/'+cap+'</b> spelers aanwezig',full?"full26":"")+(m.booker?'<p class="when26">'+E(m.time+" · "+m.club)+'</p>':"")+
 '<div class="progress25 '+(full?'fullProgress25':'')+'" role="progressbar" aria-label="Spelers aanwezig" aria-valuenow="'+n+'" aria-valuemax="'+cap+'" aria-valuemin="0"><i style="width:'+Math.min(100,n/cap*100)+'%"></i></div>'}

// home replaced in v10
function signupKind(m,u=uid){return m?.signups?.[u]?"yes":m?.maybeSignups?.[u]?"maybe":""}

function calendarKind(d){const m=matchAt(d);return signupKind(m)||me()?.availability?.[d]||""}

function legacyChoices(){return Object.entries(me()?.availability||{}).filter(([d,v])=>d>=today()&&d<shift(today(),horizon())&&["yes","maybe"].includes(v)&&!signupKind(matchAt(d))).map(([d,v])=>({d,v}))}

// planning replaced in v10
function raw16(b,p){const u=payer25(p);return u===b.booker||(p.old?(b.legacyPaid||[]).includes(p.name):(b.paid||[]).includes(u))}

function allBookingUnits(){return Object.entries(matches).map(([id,m])=>({...m,id})).filter(m=>!m.cancelled).flatMap(m=>bookingUnits(m).filter(b=>b.booker&&b.price>0).map(b=>({...b,date:m.date,id:m.id,m}))).sort((a,b)=>b.date.localeCompare(a.date)||a.n-b.n)}

function historyMatches(){return Object.entries(matches).map(([id,m])=>({...m,id})).filter(m=>m.booker&&!m.cancelled&&matchFinished(m)&&bookedFor(m,uid)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))}

/* dezelfde lijst als in de databaseregels: alleen adressen van de bank zelf */
const BANKEN45=[[/^https:\/\/(www[.])?tikkie[.]me\/pay\/[A-Za-z0-9_-]+$/,()=>"Tikkie"],
 [/^https:\/\/([a-z0-9-]+[.])*(ing|rabobank|asnbank|sns|snsbank|regiobank|abnamro|knab|triodos)[.]nl\/[A-Za-z0-9/?=&%._~#+:,;@!-]+$/,m=>({ing:"ING",rabobank:"Rabobank",asnbank:"ASN Bank",sns:"ASN Bank",snsbank:"ASN Bank",regiobank:"RegioBank",abnamro:"ABN AMRO",knab:"Knab",triodos:"Triodos"})[m[2]]],
 [/^https:\/\/(bunq[.]me|revolut[.]me|paypal[.]me|pay[.]ideal[.]nl)\/[A-Za-z0-9/?=&%._~#+:,;@!-]+$/,m=>({"bunq.me":"bunq","revolut.me":"Revolut","paypal.me":"PayPal","pay.ideal.nl":"iDEAL"})[m[1]]]];
function bank45(x){if(typeof x==="string"&&x.length<=500)for(const [re,naam] of BANKEN45){const m=re.exec(x);if(m)return naam(m)}return ""}
function validPay(x){return !!bank45(x)}

function pay11(b){if(shareCents25(b,uid)!==cents16(b))return "<small>Je betaalt meerdere aandelen of een afrondingsverschil. Maak "+money(due16(b,uid))+" rechtstreeks over aan de boeker; gebruik niet het gewone betaalverzoek.</small>";return validPay(b?.tikkie)?`<a data-tik="${E(key12(b,b.n,uid))}" class="pay11" target="_blank" rel="noopener noreferrer" href="${E(b.tikkie)}">Betaal ${money(due16(b,uid))} via ${E(bank45(b.tikkie))} ↗</a>`:'<small>Nog geen betaalverzoek</small>'}

const FOUTE_LINK45="Deze link herken ik niet als betaalverzoek van een Nederlandse bank. Plak het hele bericht uit je bankapp of Tikkie.";
function validateBooking(f){let tikkie=(f.tikkie||"").trim();if(tikkie&&(!validPay(tikkie)||!(Number(f.price)>0)))throw Error(validPay(tikkie)?"Vul ook de baanhuur in, dan weet iedereen wat hij betaalt.":FOUTE_LINK45);const price=Number(f.price)||0;if(!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(f.time)||price<0||price>10000||!f.club?.trim()||!Number.isFinite(price)||!Number.isFinite(f.price))throw Error("Controleer tijd, club en prijs.");return {tikkie,time:f.time,club:f.club.trim().slice(0,150),price,deadline:f.deadline||"",link:safeLink(f.link).slice(0,1000),note:f.note||""}}

function availabilityTarget(m){return {phase:m.booker?"second":"first",courts:m.booker?1:(secondReady(m)?2:m.capacity/4)}}

function checkedSlots(m){const c=checks[m.id],target=availabilityTarget(m);if(!c||c.date!==m.date||c.duration!==m.duration||c.courts!==target.courts||c.phase!==target.phase)return null;return c}

/* ---------- Jouw speelavonden: de belangrijkste avond bovenaan, niet de eerstvolgende ----------
   compleet maar nog boeken, dan nog één speler nodig (ook als er al geboekt is), dan geboekt, dan wie de meeste spelers heeft */
function priority25(m){const n=roster(m).players.length,c=seatCount24(m);return n>=c?(m.booker?2:0):c-n===1||m.booker?1:3+(c-n)/10}

function listOrder25(a,b){return priority25(a)-priority25(b)||a.date.localeCompare(b.date)}

function start16(b){const key=b.date+"T"+b.time;let v=start16memo.get(key);if(v===undefined){v=start16raw(b);start16memo.set(key,v)}return v}

/* "2027-01-05T20:00" als Nederlandse tijd, waar de telefoon ook is */
function nlTijd35(s){return start16({date:String(s).slice(0,10),time:String(s).slice(11,16)})}

function start16raw(b){const base=Date.parse(b.date+"T"+b.time+":00Z");if(!Number.isFinite(base))return NaN;const hh=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Amsterdam",hour:"2-digit",hourCycle:"h23"}).format(base));return base-((hh-new Date(base).getUTCHours()+24)%24)*3600000}

function clock16(b){return !online&&demoCourt16===id13(b.id,b.n)?start16(b)+3000:Date.now()}

function until23(b){return start16(b)+Number(b.duration)*60000}

function current23(b){return canSee23(b)&&clock16(b)<until23(b)+3600000}

// PadelMaten 25.0 - availability is not a reservation.
// All writes still go through existing group-scoped Firestore paths.
function matchId25(m){return m?.id||Object.keys(matches).find(id=>matches[id]===m)||"day-"+m?.date}

function payer25(p){return p?.host||p?.key}

function pref25(u){const p=people[u]?.playPrefs25||{};return {max:[1,2,3,4,5,6,7].includes(p.max)?p.max:7,rest:p.rest===true,hand:p.hand||"",side:p.side||""}}

function week25(d){const x=dateObj(d);return shift(d,-((x.getDay()+6)%7))}

function spec25(m,n=1){const t=m?.proposal25?.[n];return t?.time?{time:t.time,duration:t.duration||m.duration}:{time:"18:00–20:00",duration:m?.duration||90}}

function specKey25(m,n=1){const t=spec25(m,n);return t.time+"/"+t.duration}

function validConfirm25(m,u,n=1){return !!m?.signups?.[u]&&m.confirmed25?.[u]?.[n]===specKey25(m,n)}

/* alleen avonden in de buurt tellen mee: zelfde dag, dag ernaast of dezelfde week */
function countsAs25(m,u){const id=matchId25(m),van=shift(m.date,-8),tot=shift(m.date,8);return Object.entries(matches).filter(([k,x])=>k!==id&&x.date>=van&&x.date<=tot&&!x.cancelled&&((x.booker&&bookedFor({...x,id:k},u))||validConfirm25(x,u,1)||validConfirm25(x,u,2))).map(([k,x])=>({id:k,date:x.date}))}

function fits25(m,u,prefs=pref25(u),existing=countsAs25(m,u)){const d=m.date,w=week25(d);return !existing.some(x=>x.date===d||(prefs.rest&&Math.abs((dateObj(x.date)-dateObj(d))/86400000)<=1.05))&&existing.filter(x=>week25(x.date)===w).length<prefs.max}

function guestPlayer25(u,g){return {key:"guest25-"+u,host:u,guest:true,name:g.name+" (Gast)",at:stamp(g.at),old:false}}

function orderRoster25(m,all){
 // Existing reservations keep their ordering. New ones have an explicit frozen roster;
 // reserve promotion after booking requires a new commitment, not an availability click.
 const original=all.slice(),withGuests=[];
 for(const a of original){withGuests.push(a);const g=m.guests25?.[a.key];if(g?.name)withGuests.push(guestPlayer25(a.key,g))}
 if(m.booker){
  if(!Array.isArray(m.bookedRoster25))return withGuests;
  const seed=new Map(m.bookedRoster25.map((p,i)=>[p.key,i]));
  const first=withGuests.filter(p=>seed.has(p.key)).sort((a,b)=>seed.get(a.key)-seed.get(b.key));
  const remain=withGuests.filter(p=>!seed.has(p.key));
  // Previously booked roster is kept intact; do not make a new player a debtor
  // solely because he clicked "available".
  const replacements=[];
  const ordered=[...first,...replacements,...remain.filter(p=>!replacements.includes(p))];
  return ordered;
 }
 if(!personal())return withGuests.sort((a,b)=>Number(validConfirm25(m,payer25(b),1))-Number(validConfirm25(m,payer25(a),1))); // public projection does not disclose player preferences
 const eligible=original.filter(p=>p.old||validConfirm25(m,p.key,1)||fits25(m,p.key));
 /* wie het eerst "Ik kan" zei, houdt zijn plek; een latere aanmelding schuift nooit iemand uit het veld */
 const sorted=eligible.sort((a,b)=>a.at-b.at||a.key.localeCompare(b.key));
 const proposed=[],pending=[];
 // A host and guest stay together. Never silently split them over two courts.
 for(const p of sorted){const g=m.guests25?.[p.key],bundle=g?.name?[p,guestPlayer25(p.key,g)]:[p];if(bundle.length===2&&proposed.length%4===3)pending.push(...bundle);else proposed.push(...bundle);if(proposed.length%4===0&&pending.length)proposed.push(...pending.splice(0))}
 return proposed.concat(pending);
}

function courtCandidates25(m,n){const r=roster(m);if(n===2&&m.booker)return r.confirmedWait.slice(0,4);return n===2?r.all.slice(4,8):r.firstPlayers}

function candidate25(m,u,n=1){return courtCandidates25(m,n).some(p=>payer25(p)===u)}

function readyCourt25(m,n){const p=courtCandidates25(m,n),seats=n===2?4:(m.capacity||4);return p.length===seats&&p.every(x=>!x.old&&validConfirm25(m,payer25(x),n))&&p.every(x=>x.guest?p.some(y=>y.key===x.host):!m.guests25?.[x.key]||p.some(y=>y.host===x.key))}

function timeApproved25(m,n,t,duration){const spec=spec25(m,n);return duration===spec.duration&&(spec.time==="18:00–20:00"?t>="18:00"&&t<="20:00":t===spec.time)}

function status25(m){const n=roster(m).players.length,c=seatCount24(m);return m.booker?n>=c?"Geboekt, compleet":"Geboekt":n>=c?"Compleet, nog boeken":n+" van "+c+" spelers"}

function debtors25(b){if(!b)return [];const out=new Map;for(const p of b.players||[]){const k=payer25(p);if(!out.has(k))out.set(k,{...p,key:k,name:p.guest?nameOf(k):p.name,old:p.guest?false:p.old,shares25:0});const q=out.get(k);q.shares25++;if(q.shares25>1)q.name=nameOf(k)+" + gast"}return [...out.values()]}

function shareCents25(b,u){if(!b)return 0;const p=debtors25(b).find(p=>p.key===u);if(!p)return 0;const base=cents16(b),remainder=Math.round(b.price*100)-base*b.seats;const responsible=b.players.some(p=>payer25(p)===b.booker)?b.booker:debtors25(b)[0]?.key;return base*p.shares25+(u===responsible?remainder:0)}

function hasPayment25(b){return !!b?.booker&&(!!b.paid?.length||!!b.legacyPaid?.length||debtors25(b).some(p=>p.key!==b.booker&&off16(b,p.key)?.state==="ok"))}

function locked25(b){return !!b?.booker&&(Number(b.price)>0&&b.players.length===b.seats&&debtors25(b).every(p=>isPaid(b,p)))}
