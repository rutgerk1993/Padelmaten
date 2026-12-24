'use strict';
// Second and final authorized targeted public read-only smoke run; verify the corrected direct URL and localization. No Firebase, auth, reservations,
// payment, messaging, availability details in logs, external API credentials,
// or Playtomic. Do not retry if external sources reject requests.
const {CLUBS,inputSpec,normalize}=require('../core.cjs');
const {makeAdapters}=require('../providers.cjs');
const allowed=['bookaball','pdl'];
const date='2026-12-29';
const spec=inputSpec({group:'0'.repeat(32),date,duration:90,courts:1,from:1080,to:1200,surface:'Alle'});
const adapters=makeAdapters({playtomicApproved:false});
const safeReason=e=>{
 const m=String(e?.message||'');
 if(m.includes('Bron niet bereikbaar'))return 'bron reageert niet met HTTP-succes';
 if(/timeout|exceeded|aborted/i.test(m))return 'tijdslimiet of niet geladen kalenderelement';
 if(/Geen geldig antwoord/.test(m))return 'bronfilter gaf geen geldig antwoord';
 if(/bevestigd|Onzekere selectie|niet herkenbaar|vernieuwd|beschikbaarheidsaantal|tijdvakken/i.test(m))return 'kalenderselectie of resultaat niet verifieerbaar';
 return 'bronfout (details niet in openbare log)';
};
const start=performance.now();
const s=()=>Math.round((performance.now()-start)/100)/10;
async function run(club){
 const controller=new AbortController();let timer;let first=null;
 let result, diagnostic=null;
 try{
  const value=await Promise.race([
   adapters[club.provider](club,spec,controller.signal,slots=>{if(slots.length&&first===null)first=s()},data=>{diagnostic=data}),
   new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('timeout'));},35000)})
  ]);
  const row=normalize(club,value,spec);
  if(row.slots.length&&first===null)first=s();
  result={club:club.name,provider:club.provider,status:row.status,seconds:s(),firstResultSeconds:first};
 }catch(e){result={club:club.name,provider:club.provider,status:'error',seconds:s(),reason:safeReason(e),diagnostic,firstResultSeconds:first}}
 finally{clearTimeout(timer);controller.abort()}
 console.log('SMOKE_RESULT '+JSON.stringify(result));return result;
}
(async()=>{
 const clubs=CLUBS.filter(c=>allowed.includes(c.provider));
 if(clubs.length!==2)throw Error('Incorrect scope');
 console.log('SMOKE_SCOPE '+JSON.stringify({date,duration:90,courts:1,window:'18:00–20:00',clubs:clubs.length}));
 const results=await Promise.all(clubs.map(run));
 const ok=results.filter(x=>['verified','no_slots'].includes(x.status)).length;
 console.log('SMOKE_SUMMARY '+JSON.stringify({completed:ok,total:clubs.length,wallSeconds:s()}));
 // A failed source is a real test failure, never a claim of no availability.
 process.exit(ok===clubs.length?0:1);
})().catch(()=>{console.error('Smoke test setup failed; no results published');process.exit(1)});
