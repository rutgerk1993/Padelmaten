"use strict";
// Pure planner/notification model. No Firestore, network or clock side effects.
const stamp=t=>typeof t==="number"?t:t?.toMillis?.()??(t?.seconds||0)*1000;
const payer=p=>p.host||p.key;
const dayMs=d=>Date.parse(d+"T12:00:00Z");
const week=d=>Math.floor((dayMs(d)-((new Date(dayMs(d)).getUTCDay()+6)%7)*86400000)/86400000);
function specKey(m,n=1){const p=m.proposal25?.[n];return (p?.time||"18:00–20:00")+"/"+(p?.duration||m.duration||90)}
function validConfirm(m,u,n=1){return !!m.signups?.[u]&&m.confirmed25?.[u]?.[n]===specKey(m,n)}
function pref(people,u){const p=people[u]?.playPrefs25||{};return {max:[1,2,3,4,5,6,7].includes(p.max)?p.max:7,rest:p.rest===true}}
function eligible(m,u,people,today,allMatches){
 const p=pref(people,u),existing=Object.entries(allMatches).filter(([id,o])=>id!==m.id&&!o.cancelled&&(validConfirm(o,u)||validConfirm(o,u,2)||o.booker&&rosters({...o,id},people,today,{}).players.some(a=>payer(a)===u))).map(([,o])=>o.date);
 return !existing.some(d=>d===m.date||p.rest&&Math.abs(dayMs(d)-dayMs(m.date))===86400000)&&existing.filter(d=>week(d)===week(m.date)).length<p.max
}
function rosters(m,people,today,allMatches={}){
 const historical=m.date<today,allowed=([u])=>historical||people[u]?.active!==false,order=(a,b)=>stamp(a[1])-stamp(b[1])||a[0].localeCompare(b[0]);
 const legacy=(m.legacy||[]).map((name,i)=>({key:"legacy-"+i,name,old:true,at:0})),legacyWait=(m.legacyWait||[]).map((name,i)=>({key:"legacy-wait-"+i,name,old:true,at:0}));
 const available=[...legacy,...legacyWait,...Object.entries(m.signups||{}).filter(allowed).sort(order).map(([key,t])=>({key,name:people[key]?.name||"Speler",at:stamp(t)}))];
 const maybe=Object.entries(m.maybeSignups||{}).filter(allowed).filter(([u])=>!(u in (m.signups||{}))).sort(order).map(([key])=>({key,name:people[key]?.name||"Speler"}));
 const guest=p=>({key:"guest25-"+p.key,host:p.key,guest:true,name:m.guests25[p.key].name+" (Gast)",at:stamp(m.guests25[p.key].at)});
 const bundle=p=>m.guests25?.[p.key]?.name?[p,guest(p)]:[p];
 let all=available.flatMap(bundle);
 if(m.booker&&Array.isArray(m.bookedRoster25)){
  const seeds=new Map(m.bookedRoster25.map((p,i)=>[p.key,i]));
  const first=all.filter(p=>seeds.has(p.key)).sort((a,b)=>seeds.get(a.key)-seeds.get(b.key)),rest=all.filter(p=>!seeds.has(p.key)),promoted=[];
  all=[...first,...promoted,...rest.filter(p=>!promoted.includes(p))]
 }else if(!m.booker){
  const scarcity=u=>Object.entries(allMatches).filter(([id,o])=>!o.cancelled&&!o.booker&&o.date>=today&&o.signups?.[u]&&eligible({...o,id},u,people,today,allMatches)).length;
  const selected=available.filter(p=>p.old||validConfirm(m,p.key)||eligible(m,p.key,people,today,allMatches)).sort((a,b)=>Number(validConfirm(m,b.key))-Number(validConfirm(m,a.key))||scarcity(a.key)-scarcity(b.key)||a.at-b.at||a.key.localeCompare(b.key));
  all=[];let pending=[];for(const p of selected){const next=bundle(p);if(next.length===2&&all.length%4===3)pending.push(...next);else all.push(...next);if(all.length%4===0&&pending.length)all.push(...pending.splice(0))}all.push(...pending)
 }
 const capacity=m.capacity||4;
 let first=all.slice(0,capacity),second=[],players=first,reserves=all.slice(capacity);
 if(!m.booker&&first.length===capacity&&m.guests25?.[first.at(-1)?.key]&&all[capacity]?.host===first.at(-1).key){first=first.slice(0,-1);players=first;reserves=all.slice(first.length)}
 if(m.booker&&Array.isArray(m.bookedRoster25)&&!m.second?.booker){
  const seeds=new Set(m.bookedRoster25.map(p=>p.key));first=all.filter(p=>seeds.has(p.key)).slice(0,4);players=first;reserves=all.filter(p=>!players.includes(p))
 }
 if(m.second?.booker){
  const used=new Set,seeded=seeds=>Array.isArray(seeds)?seeds.map(seed=>all.find(p=>p.key===seed.key&&p.at===seed.at)).filter(p=>p&&!used.has(p.key)&&used.add(p.key)):[];
  first=seeded(m.second.firstSeeds);second=seeded(m.second.secondSeeds);const pool=all.filter(p=>!used.has(p.key));
  for(const [n,target] of [[1,first],[2,second]])while(target.length<4){const i=pool.findIndex(p=>!m.bookedRoster25);if(i<0)break;target.push(pool.splice(i,1)[0])}
  players=[...first,...second];reserves=pool
 }
 if(historical&&m.historyRoster&&Array.isArray(m.historyRoster.first)&&Array.isArray(m.historyRoster.second)){
  const seen=new Set(),select=keys=>keys.map(k=>all.find(p=>p.key===k)).filter(p=>p&&!seen.has(p.key)&&seen.add(p.key));first=select(m.historyRoster.first);second=select(m.historyRoster.second);players=[...first,...second];reserves=all.filter(p=>!seen.has(p.key))
 }
 return {all,players,first,second,reserves,maybe}
}
function candidates(m,r,n=1){return n===2?(m.booker?r.reserves.slice(0,4):r.all.slice(4,8)):r.first}
function ready(m,r,n=1){const a=candidates(m,r,n),seats=n===2?4:(m.capacity||4);return a.length===seats&&a.every(p=>!p.old&&validConfirm(m,payer(p),n)&&(p.guest?a.some(x=>x.key===p.host):!m.guests25?.[p.key]||a.some(x=>x.host===p.key)))}
function confirmationPlan(m,r,n=1){const a=candidates(m,r,n),seats=n===2?4:(m.capacity||4);if(a.length!==seats||a.some(p=>p.old||(p.guest?!a.some(x=>x.key===p.host):!!m.guests25?.[p.key]&&!a.some(x=>x.host===p.key)))||(n===1?m.booker:m.second?.booker))return null;
 const recipients=[...new Set(a.map(payer))],pending=recipients.filter(u=>!validConfirm(m,u,n));return {n,recipients,pending,ready:pending.length===0,spec:specKey(m,n),key:specKey(m,n)+"|"+a.map(p=>p.key).join(",")}
}
function debtors(b){const out=new Map;for(const p of b.players||[]){const k=payer(p);if(!out.has(k))out.set(k,{...p,key:k,old:p.guest?false:p.old,shares25:0});out.get(k).shares25++}return [...out.values()]}
function cents(b,u){const ds=debtors(b),p=ds.find(x=>x.key===u);if(!p)return 0;const total=Math.round(Number(b.price)*100),base=Math.floor(total/b.seats),responsible=ds.some(x=>x.key===b.booker)?b.booker:ds[0]?.key;return base*p.shares25+(u===responsible?total-base*b.seats:0)}
/* Wie "Ik kan" zei en nog niet is meegeteld. Een zelf ingestelde limiet blijft gelden. */
function autoConfirms(matches,people,today){
 const all=Object.fromEntries(Object.entries(matches).map(([id,m])=>[id,{...m}])),out=[],todo=[];
 for(const [id,m] of Object.entries(all))if(!m.cancelled&&m.date>=today&&!(m.paid||[]).length&&!(m.legacyPaid||[]).length)for(const [u,t] of Object.entries(m.signups||{}))if(people[u]?.active===true&&!(validConfirm(m,u,1)&&validConfirm(m,u,2)))todo.push({id,u,t:stamp(t)});
 for(const {id,u} of todo.sort((a,b)=>a.t-b.t||a.id.localeCompare(b.id))){const m=all[id];if(!eligible({...m,id},u,people,today,all))continue;m.confirmed25={...(m.confirmed25||{}),[u]:{1:specKey(m,1),2:specKey(m,2)}};out.push({id,u})}
 return out
}
module.exports={autoConfirms,rosters,payer,validConfirm,specKey,candidates,ready,confirmationPlan,debtors,cents};
