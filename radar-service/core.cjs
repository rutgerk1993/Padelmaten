'use strict';
const { randomUUID } = require('node:crypto');

const CLUBS = Object.freeze([
  { name: 'Padelhal Joure', url: 'https://padelhaljoure.bookaball.com/nl/bookings/create?club=103', provider: 'bookaball' },
  { name: 'T.V. Joure', url: 'https://meetandplay.nl/club/07450?sport=padel', provider: 'meet' },
  { name: 'Padelclub Lemmer', url: 'https://playtomic.com/clubs/padelclub-lemmer', provider: 'playtomic' },
  { name: 'Plaza Padel Sneek', url: 'https://playtomic.com/clubs/plaza-padel-sneek', provider: 'playtomic' },
  { name: 'Sportstad Heerenveen', url: 'https://www.sportstad.nl/padel-reserveren/', provider: 'manual' },
  { name: 'PlayPDL Heerenveen', url: 'https://player.padelos.co/club/216900?courtSize=Double', provider: 'pdl' },
  { name: 'Padelclub Sneek', url: 'https://playtomic.com/clubs/padelclub-sneek', provider: 'playtomic' },
  { name: 'Allied Sports Club Sneek', url: 'https://playtomic.com/clubs/allied-sportsclub', provider: 'playtomic' },
  { name: 'De Vliegende Bal Sneek', url: 'https://meetandplay.nl/club/08706?sport=padel', provider: 'meet' },
  { name: 'Ready Again Lemmer', url: 'https://meetandplay.nl/club/07807?sport=padel', provider: 'meet' }
].map(Object.freeze));
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const millis = t=>Number(t.slice(0,2))*60+Number(t.slice(3));
function nlDate(now = Date.now()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
function inputSpec(body, now = Date.now()) {
  if (!body || Object.keys(body).some(k => !['group','date','duration','courts','from','to','surface'].includes(k))) throw Error('Ongeldige aanvraag');
  const { group, date, duration, courts, from=1080, to=1200, surface='Alle' } = body;
  if (typeof group !== 'string' || !/^[a-f0-9]{32,64}$/.test(group)) throw Error('Ongeldige groep');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('Ongeldige datum');
  const ms = Date.parse(date + 'T12:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== date || date < nlDate(now) || ms - Date.parse(nlDate(now)+'T12:00:00Z') >= 32*86400000) throw Error('Datum buiten zoekperiode');
  if (![60,90,120].includes(duration) || ![1,2].includes(courts)) throw Error('Kies één of twee dubbelbanen voor 60, 90 of 120 minuten');
  if (![from,to].every(v=>Number.isInteger(v)&&v>=360&&v<=1440&&v%30===0)||from>=to) throw Error('Ongeldige starttijd');
  if(!['Alle','Binnen','Buiten'].includes(surface))throw Error('Ongeldig baantype');
  return { group, date, duration, courts, from, to, surface, key:['r24',date,duration,courts,from,to,surface].join('_') };
}
const inRange=(time,spec)=>TIME.test(time)&&millis(time)>=spec.from&&millis(time)<=spec.to;
const initial = club => ({ club: club.name, url: club.url, status: club.provider==='manual' ? 'manual' : 'pending', slots: [] });
const SUCCESS=new Set(['verified','indicative','no_slots']);
const STATUS=new Set([...SUCCESS,'partial','error','unsupported','permission','outside_window']);
function normalize(club, value, spec) {
  if (!value || !Array.isArray(value.slots) || !STATUS.has(value.status)) return { ...initial(club), status:'error' };
  const perTime = new Map();
  for (const slot of value.slots) {
    if (!slot || typeof slot.start !== 'string' || !inRange(slot.start,spec)) continue;
    const known=Number.isInteger(slot.count)&&slot.count>=1&&slot.count<=100;
    // At least the requested number must be established, not inferred from a
    // repeated start time or aggregate daily slot count.
    if(!known||slot.count<spec.courts)continue;
    if(spec.courts===2&&value.status==='indicative')continue;
    const price = typeof slot.price==='number' && Number.isFinite(slot.price) && slot.price>=0 && slot.price<10000 ? slot.price : null;
    const n={ club:club.name, start:slot.start, price, count:slot.count, countExact:slot.countExact===true, url:club.provider==='pdl'?club.url+'&date='+spec.date+'&duration='+spec.duration:club.url, indicative:value.status==='indicative', surface: ['Binnen','Buiten','Gemengd'].includes(slot.surface)?slot.surface:null };
    const previous=perTime.get(n.start);
    if(!previous||n.count>previous.count)perTime.set(n.start,n);
  }
  const slots=[...perTime.values()].sort((a,b)=>a.start.localeCompare(b.start));
  let status=value.status;
  // A positive source with malformed evidence must fail closed, not look sold out.
  if (status==='verified' && !slots.length) status=value.slots.length?'error':'no_slots';
  if (status==='indicative' && !slots.length) status='error';
  if (['error','unsupported','permission','no_slots','outside_window'].includes(status)) slots.length=0;
  return { club:club.name, url:club.url, status, slots, ...(slots.length&&["confirmed","not_confirmed","skipped"].includes(value.aiStatus)?{aiStatus:value.aiStatus}:{}) };
}
function aggregate(spec, rows, requestId, started, phase, now) {
  const sources = rows.filter(r=>SUCCESS.has(r.status)||(r.status==='partial'&&r.slots.length)).map(r=>r.club);
  const completed = rows.filter(r=>r.status!=='manual'&&r.status!=='pending'&&r.status!=='partial').length;
  const total = rows.filter(r=>r.status!=='manual').length;
  return {
    date:spec.date,duration:spec.duration,courts:spec.courts,from:spec.from,to:spec.to,surface:spec.surface,requestId,
    requestedAt:new Date(started).toISOString(),checkedAt:new Date(now).toISOString(),
    phase, state:sources.length?'verified':phase==='searching'?'checking':'error',
    sources, slots:rows.flatMap(r=>r.slots), sourceStates:rows.map(({club,url,status,aiStatus})=>({club,url,status,...(aiStatus?{aiStatus}:{})})),
    completed:phase==='complete'?total:completed,total,
    verifiedCount:rows.filter(r=>['verified','no_slots'].includes(r.status)).length,
    busyUntil:phase==='searching'?started+120000:0
  };
}
async function scanProgressive({spec, adapters, publish, requestId=randomUUID(), now=Date.now, timeoutMs=35000,automaticProviders}) {
  const start = now(), rows = CLUBS.map(c=>automaticProviders&&!automaticProviders.has(c.provider)?{...initial(c),status:"manual"}:initial(c));
  let chain=Promise.resolve(), closed=false;
  function emit(phase) {
    const snapshot=aggregate(spec,rows,requestId,start,phase,now());
    chain=chain.then(()=>publish(snapshot));
    return chain;
  }
  await emit('searching');
  const jobs=CLUBS.map(async(club,i)=>{
    if(rows[i].status!=='pending')return;
    const controller=new AbortController();
    let timer,finished=false;
    const progress=value=>{
      if(closed||finished||controller.signal.aborted)return;
      const row=normalize(club,{status:'partial',slots:value},spec);
      if(!row.slots.length)return;
      rows[i]=row;
      // The serialized chain preserves the order of every source update.
      return emit('searching');
    };
    try {
      const adapter=adapters[club.provider];
      if(typeof adapter!=='function')throw Error('Missing adapter');
      const value=await Promise.race([
        Promise.resolve().then(()=>adapter(club,spec,controller.signal,progress)),
        new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('timeout'));},timeoutMs);})
      ]);
      if(!closed)rows[i]=normalize(club,value,spec);
    }catch{
      if(!closed&&rows[i].status!=='partial')rows[i]={...initial(club),status:'error'};
    } finally {finished=true;clearTimeout(timer);controller.abort();}
    if(!closed)await emit('searching');
  });
  const result=await Promise.allSettled(jobs);
  closed=true;
  const error=result.find(x=>x.status==='rejected');
  if(error)throw error.reason;
  await emit('complete');
  return aggregate(spec,rows,requestId,start,'complete',now());
}
module.exports={CLUBS,inputSpec,scanProgressive,aggregate,nlDate,inRange,millis,normalize};
