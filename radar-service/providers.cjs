'use strict';
const {chromium}=require('playwright-core');
const {inRange}=require('./core.cjs');
const {euro,groupCourts,playtomicRecords,meetRecords}=require('./evidence.cjs');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const text=async l=>String(await l.innerText()).trim();
async function cookie(p){
 const button=p.locator('#CybotCookiebotDialogBodyButtonDecline');
 if(await button.isVisible().catch(()=>false))await button.click({timeout:1800}).catch(()=>{});
}
async function change(p,action,endpoint){
 const [r]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith(endpoint)&&r.request().method()!=='OPTIONS',{timeout:12000}),action()]);
 check(r.ok(),'Geen geldig antwoord');await r.finished();
 // The response must have reached the calendar UI, not just the network.
 await p.waitForTimeout(300);
}
async function bookaball(p,spec,signal,progress,mark=()=>{}){
 const {date,duration,courts}=spec;
 if(spec.surface==='Buiten')return {status:'no_slots',slots:[]};
 const dur=p.locator('#bookings-date-step-duration-'+duration),d=p.locator('#bookings-date-step-calendar-day-'+date);
 mark("duurfilter laden");await dur.waitFor();await p.waitForTimeout(250);
 const selected=l=>l.evaluate(e=>e.classList.contains('bg-secondary-brand-color'));
 const count=p.locator('#bookings-size-step-select-courtCount-listbox-button');
 mark("baanaantalfilter laden");await count.waitFor();
 const countLabel=courts===1?'1 Baan':'2 Banen';
 if(await text(count)!==countLabel){
  mark("baanaantal instellen");await count.click();
  const option=p.getByRole('option',{name:countLabel,exact:true});
  await change(p,()=>option.click(),'/bookings/times');
 }
 mark('duur instellen');if(!await selected(dur))await change(p,()=>dur.click(),'/bookings/times');
 // A 14-day booking horizon is not the same as sold out. Do not select
 // unavailable dates or infer availability from a neighboring month.
 mark("datum zoeken");for(let i=0;i<2&&!await d.isVisible();i++){
  const next=p.locator('#bookings-date-step-calendar-arrow-forward');
  if(!await next.isVisible()||!await next.evaluate(e=>e.classList.contains('cursor-pointer')))break;
  await next.click();await p.waitForTimeout(150);
 }
 if(!await d.isVisible()||await d.evaluate(e=>e.matches('[disabled],[aria-disabled=true],.cursor-not-allowed')||e.closest('[disabled],[aria-disabled=true]')))return {status:'outside_window',slots:[]};
 mark('datum instellen');if(!await selected(d))await change(p,()=>d.click(),'/bookings/times');
 check(await selected(d)&&await selected(dur)&&await text(count)===countLabel&&/Double baan/i.test(await p.locator('body').innerText()),'Selectie niet bevestigd');
 mark('tijden lezen');const buttons=await p.locator('[data-e2e^="booking-time-"]').evaluateAll(es=>es.map(e=>({time:e.dataset.e2e.slice(13),price:e.querySelector('[id$="-price"]')?.innerText,free:e.classList.contains('cursor-pointer')&&!e.matches('.border-dashed,.line-through,.cursor-not-allowed,[disabled],[aria-disabled=true]')&&!e.querySelector('[id$="-spare"]')})));
 check(buttons.some(b=>/^\d\d:\d\d$/.test(b.time)),'Geen herkenbare tijdvakken');
 const slots=buttons.filter(b=>inRange(b.time,spec)&&b.free).map(b=>({start:b.time,price:euro(b.price),count:courts,countExact:false,surface:'Binnen'}));
 return {status:slots.length?'verified':'no_slots',slots};
}
async function pdl(p,spec,signal,progress,mark=()=>{}){
 if(spec.surface==='Buiten')return {status:'no_slots',slots:[]};
 if(spec.courts===2)return {status:'unsupported',slots:[]}; // daily count is not concurrent court count
 const {date,duration}=spec;
 const label=new Date(date+'T12:00:00Z').toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Amsterdam'});
 mark("cookievenster");await cookie(p);
 mark("geselecteerde datum bevestigen");const d=p.locator('button[aria-label="'+label+'"][aria-pressed=true]');
 await d.waitFor();
 mark('duurfilter laden');const button=p.locator('button[value="'+duration+'"][aria-pressed]').filter({hasText:/\d+\s*(?:Slots?|tijdslot(?:en)?|beschikbare tijdsloten)/i});
 await button.waitFor();
 mark('duur instellen');if(await button.getAttribute('aria-pressed')!=='true')await button.click();
 await p.waitForFunction(d=>[...document.querySelectorAll('button[value="'+d+'"]')].some(b=>b.getAttribute('aria-pressed')==='true'&&/\d+\s*(?:Slots?|tijdslot(?:en)?|beschikbare tijdsloten)/i.test(b.innerText)),duration);
 await p.waitForTimeout(350);
 mark('selectie bevestigen');const labelText=await text(button);
 check(await d.isVisible()&&await button.getAttribute('aria-pressed')==='true'&&await p.getByRole('button',{name:'Double',exact:true}).isVisible(),'Onzekere selectie');
 const count=Number(labelText.match(/(\d+)\s*(?:Slots?|tijdslot(?:en)?|beschikbare tijdsloten)/i)?.[1]);
 check(Number.isFinite(count),'Geen beschikbaarheidsaantal');
 mark('tijden lezen');const section=p.locator('.pageCard').filter({has:p.getByRole('heading',{name:'Padel boeken',exact:true})});
 // Only spans inside the booking card, never those of matches or events.
 const times=await section.locator('span').evaluateAll(es=>es.filter(e=>/^\d\d:\d\d$/.test(e.innerText.trim())&&e.getClientRects().length&&!e.closest('[disabled],[aria-disabled=true]')&&getComputedStyle(e).textDecorationLine!=='line-through').map(e=>e.innerText.trim()));
 if(count>0&&!times.length)throw Error('Tijdlijst niet herkenbaar');
 const slots=[...new Set(times)].filter(t=>inRange(t,spec)).map(start=>({start,count:1,countExact:false,price:null,surface:'Binnen'}));
 return {status:slots.length?'verified':'no_slots',slots};
}
async function meet(p,spec,signal,progress,mark,vision){
 const {date,duration}=spec;
 const d=p.locator('#date');
 await d.waitFor();await cookie(p);await p.waitForTimeout(350);
 const [y,m,v]=date.split('-'),target=[v,m,y].join('-');
 if(await d.inputValue()!==target){
  await d.click({timeout:7500});
  const day=p.locator('.pika-button[data-pika-year="'+y+'"][data-pika-month="'+(+m-1)+'"][data-pika-day="'+(+v)+'"]');
  for(let i=0;i<2&&!await day.isVisible();i++){
   const next=p.locator('.pika-next:visible');
   if(!await next.isVisible()||await next.isDisabled())break;
   await next.click();await p.waitForTimeout(150);
  }
  if(!await day.isVisible()||await day.evaluate(e=>e.disabled||e.closest('.is-disabled')))return {status:'outside_window',slots:[]};
  await change(p,()=>day.click({timeout:8000}),'/livewire/update');
 }
 check(await d.inputValue()===target,'Datum niet bevestigd');
 const pill=p.locator('span.pill').filter({hasText:new RegExp('^'+duration+' minuten$')});
 if(!await pill.isVisible())return {status:'unsupported',slots:[]};
 await cookie(p);
 // Reset another active duration if the platform permits multiple selections.
 const active=p.locator('span.pill.active').filter({hasText:/^\d+ minuten$/});
 for(let i=0;i<5;i++){const extra=active.filter({hasNotText:new RegExp('^'+duration+' minuten$')}).first();if(!await extra.isVisible())break;await change(p,()=>extra.click(),'/livewire/update');}
 if(!await pill.evaluate(e=>e.classList.contains('active')))await change(p,()=>pill.click(),'/livewire/update');
 const verify=async()=>{
  check(await d.inputValue()===target&&await pill.evaluate(e=>e.classList.contains('active'))&&await active.count()===1,'Filter niet bevestigd');
  const sport=p.locator('select').filter({has:p.locator('option:checked').filter({hasText:/^Padel$/})});
  check(await sport.count()===1,'Padel niet bevestigd');
 };
 await verify();
 const noFilter=()=>p.getByText(/Er zijn geen tijdslots gevonden voor je huidige filters/i).isVisible().catch(()=>false);
 if(await noFilter())return {status:'no_slots',slots:[]}; // source explicitly states no matching duration; fallback cards are not used
 const times=await p.locator('input[name=time]').evaluateAll(es=>es.filter(e=>!e.disabled).map(e=>e.value));
 check(times.length>0&&times.every(t=>/^\d\d:\d\d$/.test(t)),'Geen herkenbare tijdlijst');
 // Prioritize 19:00 for the friend group. Results are published as soon as
 // an individual time has been checked at the court level.
 const wanted=[...new Set(times)].filter(t=>inRange(t,spec)).sort((a,b)=>Math.abs(+a.replace(':','')-1900)-Math.abs(+b.replace(':','')-1900));
 const records=[];let checked=0,failed=0,aiStatus;
 for(const t of wanted){
  if(signal.aborted)break;
  try{
   const radio=p.locator('input[name=time][value="'+t+'"]');
   if(!await radio.isChecked()){
    const label=p.locator('label[for="'+await radio.getAttribute('id')+'"]');
    await change(p,()=>label.click({timeout:5000}),'/livewire/update');
   }
   await verify();
   check(await radio.isChecked(),'Tijdselectie niet bevestigd');
   const cards=await p.locator('.timeslot').evaluateAll(es=>es.map(e=>({
    type:e.getAttribute('wire:key')?.split('-slot-')[0],persons:e.getAttribute('personcount'),
    add:!![...e.querySelectorAll('button')].find(b=>!b.disabled&&b.innerText.trim()==='Toevoegen'),
    time:e.querySelector('.timeslot-time')?.innerText.trim().replace(/\s+/g,' '),
    court:e.querySelector('.timeslot-name')?.childNodes[0]?.textContent.trim(),
    day:e.querySelector('.timeslot-date-day')?.innerText,
    price:e.querySelector('.timeslot-price')?.innerText.trim()
   })));
   if(await noFilter()){failed++;continue}
   // A selected radio with stale cards from the previous start is not proof.
   check(cards.length>0&&cards.every(c=>c.time?.startsWith(t+' ')),'Kaarten niet vernieuwd');
   records.push(...meetRecords(cards,spec,t));checked++;
   const accumulated=groupCourts(records,spec);
   if(progress)await progress(accumulated);
   // Publish the deterministic result first. Check a current positive card
   // before further calendar navigation can replace it.
   if(vision&&!aiStatus&&accumulated.some(s=>s.start===t)){
    try{aiStatus=await vision(p,spec,signal,{slots:accumulated.filter(s=>s.start===t)})}catch{aiStatus='not_confirmed'}
   }
  }catch{failed++}
 }
 const slots=groupCourts(records,spec);
 if(failed||checked!==wanted.length)return {status:slots.length?'partial':'error',slots,...(aiStatus?{aiStatus}:{})};
 return {status:slots.length?'verified':'no_slots',slots,...(aiStatus?{aiStatus}:{})};
}
async function playtomic(p,spec){
 const calendar=p.locator('div.relative.hidden.md\\:block').filter({has:p.locator('input[type=date]')}).first();
 const dateInput=calendar.locator('input[type=date]').first();
 await dateInput.waitFor({state:'attached'});
 // Use the ordinary date field, not a private API, reservation or slot click.
 if(await dateInput.inputValue()!==spec.date)await dateInput.fill(spec.date,{force:true});
 await p.waitForFunction(target=>[...document.querySelectorAll('input[type=date]')].some(e=>e.value===target),spec.date);
 await calendar.getByText('Loading…',{exact:true}).waitFor({state:'hidden',timeout:8500}).catch(()=>{throw Error('Kalender blijft laden')});
 await p.waitForTimeout(250);
 const sport=calendar.locator('select').first();
 check(await sport.inputValue()==='PADEL','Padel niet bevestigd');
 await calendar.locator('div.group.relative.shrink-0').first().waitFor();
 // These are the publicly rendered bookable blocks. Never read a booking
 // or user object, never select a block; extract only its advertised duration,
 // local court type and public timestamp metadata.
 const rows=await calendar.locator('div.group.relative.shrink-0').evaluateAll(es=>es.map(e=>({
   type:e.querySelector('.invisible .text-sm')?.textContent?.trim()||'',
   slots:[...e.parentElement.querySelectorAll('[data-slot-id]')].map(x=>({id:x.getAttribute('data-slot-id'),duration:x.getAttribute('data-tracking-property-duration'),sport:x.getAttribute('data-tracking-property-sport')}))
 })));
 check(await dateInput.inputValue()===spec.date&&rows.some(r=>/\bDouble\b|\bDoble\b|\bDubbel\b/i.test(r.type)),'Geen herkenbare dubbelbanen');
 // Empty calendars are deliberately not called sold out until successful
 // load / outside-horizon indicators have been validated by staging tests.
 check(rows.some(r=>r.slots.length),'Lege of nog ladende kalender');
 const records=playtomicRecords(rows,spec),slots=groupCourts(records,spec);
 return {status:slots.length?'verified':'no_slots',slots};
}
let browserPromise;
async function browser(){
 if(!browserPromise)browserPromise=chromium.launch({
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),
  env:{HOME:process.env.HOME||'/tmp',PATH:process.env.PATH||'/usr/bin:/bin',LANG:'en_US.UTF-8'},
  headless:true
 }).then(b=>{b.on('disconnected',()=>{browserPromise=undefined});return b},e=>{browserPromise=undefined;throw e});
 return browserPromise;
}
const hosts={
 bookaball:new Set(['padelhaljoure.bookaball.com']),
 pdl:new Set(['player.padelos.co','api.padelos.co','i18n.padelos.co']),
 meet:new Set(['meetandplay.nl','www.meetandplay.nl']),
 playtomic:new Set(['playtomic.com','www.playtomic.com'])
};
function routeAllowed(raw,method,provider){
 try{
  const u=new URL(raw);
  if(u.protocol!=='https:'||u.port||u.username||u.password||!hosts[provider]?.has(u.hostname))return false;
  if(['GET','HEAD','OPTIONS'].includes(method))return true;
  return method==='POST'&&((provider==='bookaball'&&u.pathname.endsWith('/bookings/times'))||(provider==='meet'&&u.pathname==='/livewire/update'));
 }catch{return false}
}
const readers={bookaball,pdl,meet,playtomic};
function makeAdapters({playtomicApproved=false,aiVerifier=null}={}){
 async function readOne(club,spec,signal,progress,onDiagnostic){
  // The public Playtomic calendar exists, but its terms limit reuse and
  // storage/distribution. Only the operator can enable after explicit approval.
  if(club.provider==='playtomic'&&!playtomicApproved)return {status:'permission',slots:[]};
  if(club.provider==='pdl'&&spec.courts===2)return {status:'unsupported',slots:[]};
  let context,stage='browser starten',httpStatus=null;
  const blockedCriticalHosts=new Set(), blockedRequestTypes=new Set();
  const mark=s=>{stage=s};
  const close=()=>context?.close().catch(()=>{});
  signal.addEventListener('abort',close,{once:true});
  try{
   check(!signal.aborted,'aborted');
   const b=await browser();
   check(!signal.aborted,'aborted');
   context=await b.newContext({locale:club.provider==='playtomic'?'en-GB':'nl-NL',timezoneId:'Europe/Amsterdam',viewport:{width:1366,height:900},serviceWorkers:'block',acceptDownloads:false});
   check(!signal.aborted,'aborted');
   await context.route('**/*',route=>{
    const r=route.request();
    if(['image','media','font'].includes(r.resourceType()))return route.abort('blockedbyclient');
    if(routeAllowed(r.url(),r.method(),club.provider))return route.continue();
    if(['script','stylesheet','xhr','fetch'].includes(r.resourceType())){
     try{const u=new URL(r.url());if(u.protocol==='https:'&&/^[a-z0-9.-]{1,253}$/i.test(u.hostname)&&blockedCriticalHosts.size<20){blockedCriticalHosts.add(u.hostname); if(blockedRequestTypes.size<20){const staticSegments=new Set(['api','v1','v2','v3','nl','en','graphql','bookings','booking','times','time-slots','availability','available','slots','clubs','club','resources','courts','durations','filters','locations','create','calendar','dates','query','search']);const shape=u.pathname.split('/').filter(Boolean).map(seg=>staticSegments.has(seg)?seg:'_').join('/');blockedRequestTypes.add(r.method()+' '+u.hostname+'/'+shape+' '+r.resourceType());}}}catch{}
    }
    return route.abort('blockedbyclient');
   });
   if(context.routeWebSocket)await context.routeWebSocket('**/*',ws=>ws.close());
   const p=await context.newPage();
   p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(12000);
   const url=club.provider==='pdl'?club.url+'&date='+spec.date+'&duration='+spec.duration:club.url;
   mark('kalender openen');const res=await p.goto(url,{waitUntil:'domcontentloaded'});
   httpStatus=res?.status()??null;check(res?.ok(),'Bron niet bereikbaar');
   mark('kalender lezen');return await readers[club.provider](p,spec,signal,progress,mark,club.provider==='meet'?aiVerifier:null);
  }catch(error){
   if(onDiagnostic)onDiagnostic({stage,httpStatus,blockedCriticalHosts:[...blockedCriticalHosts].sort(),blockedRequestTypes:[...blockedRequestTypes].sort()});
   throw error;
  }finally{signal.removeEventListener('abort',close);await close()}
 }
 return {bookaball:readOne,pdl:readOne,meet:readOne,playtomic:readOne};
}
const adapters=makeAdapters({playtomicApproved:process.env.PLAYTOMIC_AVAILABILITY_APPROVED==='yes'});
module.exports={adapters,makeAdapters,routeAllowed,readers};
