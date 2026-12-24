'use strict';
// Runs actual Chromium against a closed loopback site with synthetic court
// data. The provider readers use their real selectors and filter clicks;
// there is no request to a club or a Firebase project here.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const http=require('node:http');
const {readers}=require('../providers.cjs');
const date='2027-01-03',spec={date,duration:90,courts:2,from:1080,to:1200,surface:'Alle'};
const BODY=html=>'<!DOCTYPE html><html><body>'+html+'</body></html>';
const book=BODY(`
<button id="bookings-size-step-select-courtCount-listbox-button">1 Baan</button>
<div role="listbox" hidden id="list"><div role="option">2 Banen</div></div>
<span>Double baan</span><button id="bookings-date-step-duration-90" class="bg-secondary-brand-color">90 min</button>
<button id="bookings-date-step-calendar-day-${date}" class="bg-secondary-brand-color">3</button>
<div data-e2e="booking-time-19:00" class="cursor-pointer">19:00<div id="19-price">€ 25</div></div>
<div data-e2e="booking-time-19:30" class="cursor-pointer border-dashed">19:30<div id="1930-price">€ 25</div></div>
<script>
document.querySelector('button').onclick=()=>list.hidden=false;
document.querySelector('[role=option]').onclick=async()=>{await fetch('/bookings/times');document.querySelector('button').textContent='2 Banen';document.getElementById('19-price').textContent='€ 50';list.hidden=true};
</script>`);
const pdl=BODY(`
<section class="pageCard"><div><div><h1>Padel boeken</h1></div></div><button aria-label="3 januari 2027" aria-pressed="true">3</button>
<button value="60" aria-pressed="false">60 2 Slots</button><button value="90" aria-pressed="true">90 Min 2 Slots</button><button value="120" aria-pressed="false">120 2 tijdsloten</button>
<button>Double</button><div><span>19:00</span><span>20:00</span></div></section>
<section class="pageCard"><h1>Wedstrijden</h1><span>18:30</span></section>
<script>document.querySelectorAll('button[value]').forEach(b=>b.onclick=()=>{document.querySelectorAll('button[value]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))})</script>`);
const meet=BODY(`
<select><option selected>Padel</option></select><input id="date" value="03-01-2027" readonly>
<span class="pill active">90 minuten</span>
<input id="time-19:00" name="time" type="radio" value="19:00" checked><label for="time-19:00">19:00</label>
<input id="time-19:30" name="time" type="radio" value="19:30"><label for="time-19:30">19:30</label>
<div id="cards"></div>
<script>
function render(start){
 const end=start==='19:00'?'20:30':'21:00';
 cards.innerHTML=['Baan A','Baan B'].slice(0,start==='19:00'?2:1).map((name,i)=>`+'`'+`<article class="timeslot" wire:key="type-Buiten • Dubbelspel-slot-${'${i}'}" personcount="4"><div class="timeslot-date-day">3</div><div class="timeslot-time">${'${start}'} - ${'${end}'} <small>90 minuten</small></div><div class="timeslot-name">${'${name}'}</div><div class="timeslot-price">€ 24,00</div><button>Toevoegen</button></article>`+'`'+`).join('')
}
render('19:00');document.querySelectorAll('input[name=time]').forEach(el=>el.onchange=async()=>{await fetch('/livewire/update',{method:'POST'});render(el.value)})
</script>`);
const pt=BODY(`
<div class="relative hidden md:block"><select><option value="PADEL" selected>Padel</option></select><input type="date" style="width:0px" value="${date}">
<div><div class="group relative shrink-0"><span>Baan A</span><div class="invisible"><span class="text-sm">Indoor, Double, Panoramic</span></div></div><div data-slot-id="11111111-1111-1111-1111-111111111111-${date}T18-00Z-90" data-tracking-property-duration="90" data-tracking-property-sport="PADEL"></div></div>
<div><div class="group relative shrink-0"><span>Baan B</span><div class="invisible"><span class="text-sm">Indoor, Double, Panoramic</span></div></div><div data-slot-id="22222222-2222-2222-2222-222222222222-${date}T18-00Z-90" data-tracking-property-duration="90" data-tracking-property-sport="PADEL"></div></div>
<div><div class="group relative shrink-0"><span>Single baan</span><div class="invisible"><span class="text-sm">Indoor, Single, Panoramic</span></div></div><div data-slot-id="33333333-3333-3333-3333-333333333333-${date}T18-00Z-90" data-tracking-property-duration="90" data-tracking-property-sport="PADEL"></div></div>
</div>`);
test('actual headless Chromium: Bookaball, Meet & Play, PadelOS and protected Playtomic candidate fixture selectors',{timeout:30000},async t=>{
 const routes={'/book':book,'/pdl':pdl,'/meet':meet,'/pt':pt}; const requests=[];
 const server=http.createServer((req,res)=>{requests.push(req.url);res.writeHead(200,{'Content-Type':routes[req.url]?'text/html; charset=utf-8':'application/json; charset=utf-8'});res.end(routes[req.url]||'{}')});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const root='http://127.0.0.1:'+server.address().port;
 const executablePath=process.env.CHROME_PATH;
 const browser=await chromium.launch({...(executablePath?{executablePath}:{}),headless:true,args:['--no-sandbox']});
 t.after(()=>browser.close());
 const context=await browser.newContext({timezoneId:'Europe/Amsterdam',locale:'nl-NL'});
 await context.route('**/*',route=>route.request().url().startsWith(root+'/')?route.continue():route.abort());
 const p=await context.newPage();p.setDefaultTimeout(5000);
 await t.test('Bookaball native two-court filter with total price',async()=>{
  await p.goto(root+'/book');
  const b=await readers.bookaball(p,spec);
  assert.deepEqual(b,{status:'verified',slots:[{start:'19:00',price:50,count:2,countExact:false,surface:'Binnen'}]});
  assert.ok(requests.includes('/bookings/times'));
 });
 await t.test('PadelOS selected 120-minute duration, no invented second court',async()=>{
  await p.goto(root+'/pdl');
  const d=await readers.pdl(p,{...spec,courts:1,duration:120});
  assert.equal(d.status,'verified');assert.deepEqual(d.slots.map(x=>x.start),['19:00','20:00']);
  assert.equal((await readers.pdl(p,spec)).status,'unsupported');
 });
 await t.test('Meet & Play exact distinct court cards and partial updates',async()=>{
  await p.goto(root+'/meet');
  const partial=[];
  const m=await readers.meet(p,spec,new AbortController().signal,x=>partial.push(x));
  assert.equal(m.status,'verified');
  assert.deepEqual(m.slots,[{start:'19:00',count:2,countExact:true,price:48,surface:'Buiten'}]);
  assert.equal(partial.length,2);
  assert.ok(requests.includes('/livewire/update'));
 });
 await t.test('Playtomic gated candidate DOM reader and single exclusion',async()=>{
  await p.goto(root+'/pt');
  const ptResult=await readers.playtomic(p,spec);
  assert.deepEqual(ptResult,{status:'verified',slots:[{start:'19:00',count:2,countExact:true,price:null,surface:'Binnen'}]});
 });
});
