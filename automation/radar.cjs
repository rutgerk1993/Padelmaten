"use strict";
const {randomUUID}=require('node:crypto');
async function scan(date,duration){
 const {inputSpec,scanProgressive}=require('../radar-service/core.cjs');
 const {makeAdapters}=require('../radar-service/providers.cjs');
 const spec=inputSpec({group:'0'.repeat(32),date,duration,courts:1,from:360,to:1410,surface:'Alle'});
 const result=await scanProgressive({spec,adapters:makeAdapters({playtomicApproved:false}),automaticProviders:new Set(['meet']),publish:async()=>{}});
 return result;
}
async function run(root,today,active,auto=[],limit=2){
 const requests=await root.collection('radarRequests23').get(),tasks=new Map()
 for(const doc of requests.docs){
 const d=doc.data(),t=d.at?.toMillis?.()
 if(active.includes(doc.id)&&t>Date.now()-7200000&&t<=Date.now()+10000&&/^\d{4}-\d\d-\d\d$/.test(d.date)&&d.date>=today&&Date.parse(d.date)-Date.parse(today)<32*86400000&&[60,90,120].includes(d.duration))tasks.set(d.date+'_'+d.duration,Math.max(t,tasks.get(d.date+'_'+d.duration)||0))
 }
 for(const m of auto)if(!tasks.has(m.date+'_'+m.duration)&&[60,90,120].includes(m.duration))tasks.set(m.date+'_'+m.duration,0)
 const results={}
 for(const [key,t] of [...tasks].sort((a,b)=>b[1]-a[1])){
 const ref=root.collection('radarResults23').doc(key),old=(await ref.get()).data(),when=Date.parse(old?.checkedAt)||0
 if(old?.phase==='searching'&&old.busyUntil>Date.now())continue
 if(old?.phase!=='searching'&&(t?when>=t-120000:Date.now()-when<25*60000)){if(Date.now()-when<1800000)results[key]=old;continue}
 if(limit<=0)continue
 const leaseId=randomUUID()
 const got=await ref.firestore.runTransaction(async tx=>{
 const d=(await tx.get(ref)).data()
 if(d?.busyUntil>Date.now()||Date.parse(d?.checkedAt)>when)return false
 tx.set(ref,{busyUntil:Date.now()+120000,requestId:leaseId,phase:'searching'},{merge:true});return true})
 if(!got)continue
 limit--
 const [date,n]=key.split('_')
 let r
 try{r=await scan(date,+n)}catch{r={date,duration:+n,courts:1,checkedAt:new Date().toISOString(),state:'error',sources:[],slots:[]}}
 const published=await ref.firestore.runTransaction(async tx=>{
  const current=(await tx.get(ref)).data()
  if(current?.requestId!==leaseId)return false
  tx.set(ref,{...r,requestId:leaseId,phase:'complete',busyUntil:0});return true
 })
 if(!published)continue
 results[key]=r
 console.log('Banenradar',key,r.sources.length,'bronnen',r.slots.length,'starttijden')
 }
 return results
}
module.exports={scan,run}
if(require.main===module){
 const {initializeApp,cert}=require('firebase-admin/app'),{getFirestore}=require('firebase-admin/firestore')
 initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))})
 const root=getFirestore().collection('padelV6').doc(process.env.PADEL_GROUP)
 let busy=false,again=false
 async function work(){if(busy){again=true;return}busy=true
 try{const users=(await root.collection('players').where('active','==',true).get()).docs.map(x=>x.id)
 await run(root,new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'}),users,[],6)
 }catch{console.error('Controle mislukt')}finally{busy=false;if(again){again=false;work()}}}
 root.collection('radarRequests23').onSnapshot(work,()=>process.exit(1))
 setInterval(work,180000)
}
