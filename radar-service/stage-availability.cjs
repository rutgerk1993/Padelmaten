'use strict';
// This is a one-off probe for the EXISTING isolated Cloud Run image, not the
// production server. Cloud Shell runs it only after an affirmative prompt.
// Only the already tested Meet & Play readers, with the original allowlist.
const {CLUBS,inputSpec,normalize}=require('./core.cjs');
const EXPECTED=['T.V. Joure','De Vliegende Bal Sneek','Ready Again Lemmer'];
async function runProbe({date,adapter,timeoutMs=35000,log=console.log}){
  const spec=inputSpec({group:'0'.repeat(32),date,duration:60,courts:1,from:1080,to:1200,surface:'Alle'});
  const clubs=CLUBS.filter(c=>c.provider==='meet'&&EXPECTED.includes(c.name));
  if(clubs.length!==3||!clubs.every(c=>new URL(c.url).hostname==='meetandplay.nl'))throw Error('Ongeldige bronscope');
  const start=performance.now();
  const secs=()=>Math.round((performance.now()-start)/100)/10;
  log('RADAR_PROEF '+JSON.stringify({date,duration:spec.duration,courts:1,window:'18:00–20:00',clubs:clubs.map(c=>c.name)}));
  const results=await Promise.all(clubs.map(async club=>{
    const ctrl=new AbortController();let timer,first=null,row;
    try{
      const data=await Promise.race([
        Promise.resolve().then(()=>adapter(club,spec,ctrl.signal,slots=>{
          if(first===null&&normalize(club,{status:'partial',slots},spec).slots.length)first=secs();
        })),
        new Promise((_,reject)=>{timer=setTimeout(()=>{ctrl.abort();reject(Error('timeout'));},timeoutMs)})
      ]);
      row=normalize(club,data,spec);
      if(first===null&&row.slots.length)first=secs();
    }catch{row={status:'error',slots:[]}}
    finally{clearTimeout(timer);ctrl.abort()}
    const item={club:club.name,status:row.status,seconds:secs(),firstResultSeconds:first,slots:row.slots.map(({start,price,count,surface})=>({start,price,count,surface}))};
    log('RADAR_PROEF '+JSON.stringify(item));return item;
  }));
  const completed=results.filter(r=>['verified','no_slots'].includes(r.status)).length;
  log('RADAR_PROEF '+JSON.stringify({completed,total:3,wallSeconds:secs(),positive:results.filter(r=>r.slots.length>0).length}));
  return {completed,results};
}
module.exports={runProbe};
if(process.env.RADAR_PROBE_IN_CLOUD==='once'){
  if(process.env.CLOUD_RUN_JOB!=='radar-availability-once'||process.env.K_SERVICE)throw Error('Alleen toegestaan in de afzonderlijke eenmalige job');
  const {makeAdapters}=require('./providers.cjs');
  runProbe({date:process.env.RADAR_PROBE_DATE,adapter:makeAdapters({playtomicApproved:false}).meet})
    .then(({completed})=>new Promise(resolve=>process.stdout.write('',()=>resolve(completed===3?0:1))))
    .then(code=>process.exit(code)).catch(()=>{console.error('RADAR_PROEF voorbereiding mislukt');process.exit(1)});
}
