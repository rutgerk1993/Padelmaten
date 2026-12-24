'use strict';
// Strict separation: production Firebase is read via THE MEMBER'S ID token,
// never the Cloud Run service account. Only public calendar snapshots and
// hashed rate-limit IDs live in the separate radar project.
const {createHash,randomUUID}=require('node:crypto');
const {RadarError}=require('./store.cjs');
const {nlDate}=require('./core.cjs');
const hash=s=>createHash('sha256').update(s).digest('hex');
const PROD_PROJECT='padelmaten',RADAR_PROJECT='padelmaten-radar-test',DB='radar-quota24';
function makeMemberCheck({fetchFn=fetch}={}){
 return async(group,uid,token)=>{
  if(!/^[a-f0-9]{32,64}$/.test(group)||typeof uid!=='string'||!uid||uid.length>128||uid.includes('/'))throw new RadarError(403,'Geen toegang');
  const url=new URL('https://firestore.googleapis.com/v1/projects/'+PROD_PROJECT+'/databases/(default)/documents/padelV6/'+group+'/players/'+encodeURIComponent(uid));
  url.searchParams.append('mask.fieldPaths','active');url.searchParams.append('mask.fieldPaths','archived');
  let res;
  try{res=await fetchFn(url,{method:'GET',headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(6000)})}
  catch{throw new RadarError(503,'Groepscontrole tijdelijk niet bereikbaar.')}
  if([401,403,404].includes(res.status))throw new RadarError(403,'Geen toegang als actief groepslid.');
  if(!res.ok)throw new RadarError(503,'Groepscontrole tijdelijk niet bereikbaar.');
  const fields=(await res.json()).fields;
  if(fields?.active?.booleanValue!==true||fields?.archived?.booleanValue===true)throw new RadarError(403,'Geen toegang als actief groepslid.');
 }
}
const CACHE=120000,LEASE=120000,MAX_DAILY=40,GLOBAL_INTERVAL=10000,USER_INTERVAL=60000;
function makeIsolatedStore(db,{clock=Date.now,id=randomUUID,maxDaily=MAX_DAILY}={}){
 const ref=db.collection('radarRuntime24').doc('global');
 // The document stays bounded: one active search, fresh cached results only,
 // last user request hashes (one minute), and today's global count.
 const get=async tx=>(await tx.get(ref)).data()||{};
 const fresh=(r,now)=>r?.phase==='complete'&&r.state==='verified'&&now-Date.parse(r.checkedAt)>=0&&now-Date.parse(r.checkedAt)<(r.sourceStates?.some(s=>['error','partial'].includes(s.status))?30000:CACHE);
 const keys=(spec,uid)=>({key:hash('group|'+spec.group+'|'+spec.key),user:hash('member|'+spec.group+'|'+uid)});
 return {
  async check(){await ref.get();return true},
  async claim(spec,uid){
   const {key,user}=keys(spec,uid);
   return db.runTransaction(async tx=>{
    const d=await get(tx),now=clock(),today=nlDate(now);
    const results=Object.fromEntries(Object.entries(d.results||{}).filter(([,r])=>fresh(r,now)));
    const users=Object.fromEntries(Object.entries(d.users||{}).filter(([,t])=>now-t<USER_INTERVAL));
    if(results[key])return {status:'cached',result:results[key]};
    if(d.active?.until>now){
     if(d.active.key===key)return {status:'busy',result:d.active.result||null};
     throw new RadarError(429,'Een groepslid zoekt al. Probeer het zo opnieuw.');
    }
    const count=d.day===today?Number(d.count)||0:0;
    if(count>=maxDaily)throw new RadarError(429,'Daglimiet bereikt. Kijk bij de club.');
    if(now-(d.lastAt||0)<GLOBAL_INTERVAL||users[user])throw new RadarError(429,'Wacht even voordat je opnieuw zoekt.');
    const requestId=id();users[user]=now;
    tx.set(ref,{day:today,count:count+1,lastAt:now,users,results,active:{key,id:requestId,until:now+LEASE}});
    return {status:'claimed',requestId};
   });
  },
  async publish(spec,requestId,snapshot){
   const {key}=keys(spec,'');
   await db.runTransaction(async tx=>{
    const d=await get(tx);
    if(d.active?.key!==key||d.active.id!==requestId||d.active.until<clock())throw new RadarError(409,'Zoekopdracht vervangen.');
    // Snapshot contains public club data only; never raw group/user identifiers.
    const result={...snapshot,requestId,busyUntil:snapshot.phase==='searching'?d.active.until:0};
    if(snapshot.phase==='complete'){d.results={...d.results,[key]:result};d.active=null;}
    else d.active={...d.active,result};
    tx.set(ref,d);
   });
  },
  async status(spec){
   const {key}=keys(spec,'');const d=(await ref.get()).data()||{},now=clock();
   if(d.active?.key===key&&d.active.until>now)return {status:'busy',result:d.active.result||null};
   const r=d.results?.[key];return fresh(r,now)?{status:'cached',result:r}:{status:'missing'};
  },
  async fail(spec,requestId){
   const {key}=keys(spec,'');
   await db.runTransaction(async tx=>{const d=await get(tx);if(d.active?.key!==key||d.active.id!==requestId)return;d.active=null;tx.set(ref,d)});
  }
 };
}
module.exports={makeMemberCheck,makeIsolatedStore,PROD_PROJECT,RADAR_PROJECT,DB,MAX_DAILY};
