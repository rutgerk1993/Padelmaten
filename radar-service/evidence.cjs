'use strict';
const {inRange,millis}=require('./core.cjs');
const timePattern=/^([01]\d|2[0-3]):[0-5]\d$/;
function euro(value) {
 const s=String(value??'').trim();
 if(!/^€\s*\d+(?:[,.]\d{2})?$/.test(s))return null;
 const n=Number(s.replace(/[^\d.,]/g,'').replace(',','.'));
 return Number.isFinite(n)&&n>=0&&n<10000?n:null;
}
function endMatches(start,end,duration){
 return timePattern.test(start)&&(timePattern.test(end)||end==='24:00')&&
 (millis(end)-millis(start)+1440)%1440===duration;
}
function groupCourts(records,spec){
 // All records must identify an actual court. Two duplicate DOM elements,
 // different durations or mobile/desktop duplicates never form two courts.
 const byTime=new Map();
 for(const r of records){
  if(!r||(spec.surface&&spec.surface!=='Alle'&&r.surface!==spec.surface)||!inRange(r.start,spec)||r.duration!==spec.duration||typeof r.court!=='string'||!r.court.trim())continue;
  if(!byTime.has(r.start))byTime.set(r.start,new Map());
  const byCourt=byTime.get(r.start);
  const old=byCourt.get(r.court);
  if(!old)byCourt.set(r.court,r);
  else if(old.price!==r.price||old.surface!==r.surface)byCourt.set(r.court,{...old,price:null,surface:null});
 }
 const out=[];
 for(const [start,distinct] of byTime){
  if(distinct.size<spec.courts)continue;
  const courts=[...distinct.values()];
  const ranked=courts.slice().sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
  // Price means total of the requested number of courts; null rather than a
  // guessed value if any court price is unavailable.
  const selected=ranked.slice(0,spec.courts);
  const price=selected.every(x=>Number.isFinite(x.price))?selected.reduce((sum,x)=>sum+x.price,0):null;
  const surface=courts.every(x=>x.surface==='Binnen')?'Binnen':courts.every(x=>x.surface==='Buiten')?'Buiten':courts.every(x=>['Binnen','Buiten'].includes(x.surface))?'Gemengd':null;
  out.push({start,count:distinct.size,countExact:true,price,surface});
 }
 return out.sort((a,b)=>a.start.localeCompare(b.start));
}
function playtomicRecords(rows,spec){
 const dayFmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'});
 const timeFmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const out=[];
 for(const row of rows){
  if(!/\bDouble\b|\bDoble\b|\bDubbel\b/i.test(row.type)||/\bSingle\b|Fitness/i.test(row.type))continue;
  for(const slot of row.slots||[]){
   if(slot.sport!=='PADEL')continue;
   const m=String(slot.id||'').match(/^([a-f0-9-]{36})-(\d{4}-\d{2}-\d{2}T\d{2})-(\d{2})Z-(\d+)$/i);
   if(!m)throw Error('Onbekend formaat openbaar tijdslot');
   const duration=Number(m[4]), when=new Date(m[2]+':'+m[3]+':00Z');
   if(!Number.isFinite(+when)||Number(slot.duration)!==duration)throw Error('Onzekere duur of datum');
   if(dayFmt.format(when)!==spec.date)throw Error('Verkeerde datum in bron');
   if(duration!==spec.duration)continue;
   out.push({court:m[1],start:timeFmt.format(when),duration,price:null,surface:/\bIndoor\b|\bBinnen\b/i.test(row.type)?'Binnen':/\bOutdoor\b|\bBuiten\b/i.test(row.type)?'Buiten':null});
  }
 }
 return out;
}
function meetRecords(cards,spec,time) {
 const out=[];
 for(const c of cards){
  if(!/Dubbelspel/i.test(c.type||'')||/Enkelspel/i.test(c.type||'')||!c.add||Number(c.persons)!==4)continue;
  const m=String(c.time||'').match(/^(\d\d:\d\d)\s*[-–]\s*(\d\d:\d\d)\s+(\d+)\s+minuten$/);
  if(!m||m[1]!==time||Number(m[3])!==spec.duration||!endMatches(m[1],m[2],spec.duration))continue;
  if(!c.court?.trim())throw Error('Baanidentiteit ontbreekt');
  if(Number(c.day)!==Number(spec.date.slice(-2)))throw Error('Datum van baan wijkt af');
  // The chosen date is independently verified in the calendar control.
  out.push({court:c.court.trim(),start:m[1],duration:spec.duration,price:euro(c.price),surface:/Buiten/i.test(c.type)?'Buiten':/Binnen|Overkapt/i.test(c.type)?'Binnen':null});
 }
 return out;
}
module.exports={euro,endMatches,groupCourts,playtomicRecords,meetRecords};
