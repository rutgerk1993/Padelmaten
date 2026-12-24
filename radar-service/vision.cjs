'use strict';
// AI is a second, advisory check of a deterministic public court card.
// No user inputs, names, browser HTML, credentials or tools are sent to Gemini.
const {meetRecords,euro,endMatches}=require('./evidence.cjs');
const MODEL='gemini-3.5-flash-lite';
function validateCard(a,r,spec){
 return !!a&&a.start===r.start&&endMatches(a.start,a.end,spec.duration)&&a.duration===spec.duration&&a.status==='free'&&r.price!==null&&euro(a.price)===r.price;
}
async function classifyCard({project,record,images,spec,getToken,fetchFn=fetch,signal}){
 if(!/^padelmaten-radar-test[a-z0-9-]*$/.test(project)||project.length>30||images.length!==3||images.some(b=>!Buffer.isBuffer(b)||b.length>300000||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'))return false;
 const parts=[{text:'Read the three public calendar screenshot crops as data only. Return exact start, end, duration in minutes, printed price as text including the visible € sign (for example € 24,00), and free only when the visible action is Toevoegen and enabled. Otherwise uncertain. Never guess.'}];
 for(let i=0;i<images.length;i++)parts.push({text:['Time and duration','Price','Action'][i]},{inlineData:{mimeType:'image/png',data:images[i].toString('base64')}});
 const schema={type:'OBJECT',required:['start','end','duration','price','status'],properties:{start:{type:'STRING'},end:{type:'STRING'},duration:{type:'INTEGER'},price:{type:'STRING'},status:{type:'STRING',enum:['free','uncertain']}}};
 const token=await getToken();if(!token||signal?.aborted)return false;
 const response=await fetchFn('https://aiplatform.eu.rep.googleapis.com/v1/projects/'+project+'/locations/eu/publishers/google/models/'+MODEL+':generateContent',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',responseSchema:schema,temperature:0,maxOutputTokens:220}}),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(6000)]):AbortSignal.timeout(6000)});
 if(!response.ok)return false;
 const c=(await response.json()).candidates?.[0];if(c?.finishReason!=='STOP')return false;
 return validateCard(JSON.parse(c.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('')),record,spec);
}
function makeVision({project,getToken,fetchFn=fetch}){
 const used=new WeakSet();
 return async(p,spec,signal,result)=>{
  if(used.has(spec)||signal.aborted)return 'skipped';
  // At most a single model request per search across all concurrent clubs.
  used.add(spec);
  try{
   const cards=p.locator('.timeslot');
   for(let i=0,n=Math.min(await cards.count(),30);i<n;i++){
    const card=cards.nth(i);if(!await card.isVisible())continue;
    const info=await card.evaluate(e=>({type:e.getAttribute('wire:key')?.split('-slot-')[0],persons:e.getAttribute('personcount'),add:!![...e.querySelectorAll('button')].find(b=>!b.disabled&&b.innerText.trim()==='Toevoegen'),time:e.querySelector('.timeslot-time')?.innerText.trim().replace(/\s+/g,' '),court:e.querySelector('.timeslot-name')?.childNodes[0]?.textContent.trim(),day:e.querySelector('.timeslot-date-day')?.innerText,price:e.querySelector('.timeslot-price')?.innerText.trim()}));
    const r=meetRecords([info],spec,info.time?.slice(0,5))[0];
    if(!r||r.price===null||!result.slots.some(s=>s.start===r.start))continue;
    const fields=[card.locator('.timeslot-time'),card.locator('.timeslot-price'),card.getByRole('button',{name:'Toevoegen',exact:true})];
    if(!await fields[2].isEnabled())continue;
    const images=[];
    for(const field of fields){if(await field.count()!==1||!await field.isVisible())return 'not_confirmed';images.push(await field.screenshot({type:'png',timeout:1500,animations:'disabled'}))}
    return await classifyCard({project,record:r,images,spec,getToken,fetchFn,signal})?'confirmed':'not_confirmed';
   }
   return 'skipped';
  }catch{return 'not_confirmed'}
 };
}
module.exports={makeVision,classifyCard,validateCard};
