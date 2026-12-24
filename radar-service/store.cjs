'use strict';
const { nlDate } = require('./core.cjs');
const { randomUUID } = require('node:crypto');
const CACHE_MS=120000, LEASE_MS=120000, MIN_USER_MS=60000, MIN_GROUP_MS=10000, MAX_DAILY=50;
class RadarError extends Error{constructor(status,message){super(message);this.status=status;}}
function validUid(uid){return typeof uid==='string'&&uid.length>0&&uid.length<=128&&!uid.includes('/');}
function fresh(d,now){const checked=Date.parse(d?.checkedAt);return Number.isFinite(checked)&&checked<=now+1000&&now-checked<(d?.sourceStates?.some(s=>['error','partial'].includes(s.status))?30000:CACHE_MS)&&d?.state==='verified'&&d?.phase==='complete'&&Array.isArray(d?.sourceStates);}
function makeStore(db,{clock=Date.now,id=randomUUID}={}){
  return {
    async claim(spec,uid){
      if(!validUid(uid))throw new RadarError(403,'Geen toegang');
      const group=db.collection('padelV6').doc(spec.group), ref=group.collection('radarResults23').doc(spec.key);
      const quota=db.collection('_padelRadarLimits24').doc(spec.group);
      const member=group.collection('players').doc(uid), userQuota=quota.collection('members').doc(uid);
      return db.runTransaction(async tx=>{
        // Read all documents before any write.
        const [g,m,r,q,u]=await Promise.all([group,member,ref,quota,userQuota].map(x=>tx.get(x)));
        if(!g.exists||m.data()?.active!==true||m.data()?.archived===true)throw new RadarError(403,'Geen toegang');
        const now=clock(), d=r.data(), limits=q.data()||{}, perUser=u.data()||{};
        if(fresh(d,now))return {status:'cached',result:d};
        if(Number(d?.busyUntil)>now&&Number(d?.busyUntil)<=now+LEASE_MS+1000)return {status:'busy'};
        if(Number(limits.leaseUntil)>now&&Number(limits.leaseUntil)<=now+LEASE_MS+1000)throw new RadarError(429,'Een andere zoekopdracht loopt al. Probeer het zo opnieuw.');
        const today=nlDate(now), count=limits.day===today?Number(limits.count)||0:0;
        if(count>=MAX_DAILY)throw new RadarError(429,'Daglimiet bereikt. Bekijk de clubkalenders.');
        if(now-(Number(limits.lastAt)||0)<MIN_GROUP_MS||now-(Number(perUser.lastAt)||0)<MIN_USER_MS)throw new RadarError(429,'Wacht even voor een nieuwe controle.');
        const requestId=id();
        tx.set(quota,{day:today,count:count+1,lastAt:now,leaseId:requestId,leaseUntil:now+LEASE_MS});
        tx.set(userQuota,{lastAt:now});
        tx.set(ref,{date:spec.date,duration:spec.duration,courts:spec.courts,from:spec.from,to:spec.to,surface:spec.surface,phase:'searching',state:'checking',checkedAt:new Date(now).toISOString(),requestedAt:new Date(now).toISOString(),requestId,busyUntil:now+LEASE_MS,sources:[],slots:[],sourceStates:[],completed:0,total:0});
        return {status:'claimed',requestId};
      });
    },
    async publish(spec,requestId,snapshot){
      const ref=db.collection('padelV6').doc(spec.group).collection('radarResults23').doc(spec.key);
      await db.runTransaction(async tx=>{
        const quota=db.collection('_padelRadarLimits24').doc(spec.group);
        const [rd,qd]=await Promise.all([tx.get(ref),tx.get(quota)]);
        const current=rd.data(),limits=qd.data()||{};
        if(current?.requestId!==requestId||current?.phase!=='searching')throw new RadarError(409,'Zoekopdracht vervangen');
        tx.set(ref,{...snapshot,requestId,busyUntil:snapshot.phase==='searching'?current.busyUntil:0});
        if(snapshot.phase==='complete'&&limits.leaseId===requestId)tx.set(quota,{...limits,leaseUntil:0});
      });
    },
    async fail(spec,requestId){
      const ref=db.collection('padelV6').doc(spec.group).collection('radarResults23').doc(spec.key);
      await db.runTransaction(async tx=>{
        const quota=db.collection('_padelRadarLimits24').doc(spec.group);
        const [rd,qd]=await Promise.all([tx.get(ref),tx.get(quota)]);
        const d=rd.data(),limits=qd.data()||{};
        if(d?.requestId!==requestId||d.phase!=='searching')return;
        tx.set(ref,{...d,state:d.sources?.length?'verified':'error',phase:'complete',busyUntil:0,sourceStates:(d.sourceStates||[]).map(s=>s.status==='pending'?{...s,status:'error'}:s)});
        if(limits.leaseId===requestId)tx.set(quota,{...limits,leaseUntil:0});
      });
    }
  };
}
module.exports={makeStore,RadarError};
