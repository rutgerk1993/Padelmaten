const {chromium}=require('playwright-core')
async function scan(date,duration,options={}){
if(![60,90,120].includes(duration))throw Error('duur')
const day=new Date(date+'T12:00:00Z')
if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(+day)||day.toISOString().slice(0,10)!==date)throw Error('Gebruik JJJJ-MM-DD')
const label=day.toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Amsterdam'})
const evening=t=>/^(0[6-9]|1\d|2[0-3]):[0-5]\d$/.test(t)
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
async function cookie(p){await p.locator('#CybotCookiebotDialogBodyButtonDecline').click({timeout:14000}).catch(()=>{})}
async function change(p,el,endpoint){
 const [r]=await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname.endsWith(endpoint)&&r.request().method()!=='OPTIONS',{timeout:22000}),el.click({timeout:12000})])
 check(r.ok(),'Geen geldig antwoord');await r.finished();await p.waitForTimeout(900)
}
async function jour(p){
 const dur=p.locator('#bookings-date-step-duration-'+duration),d=p.locator('#bookings-date-step-calendar-day-'+date)
 await dur.waitFor();await p.waitForTimeout(1500)
 const selected=l=>l.evaluate(e=>e.classList.contains('bg-secondary-brand-color'))
 if(!await selected(dur))await change(p,dur,'/bookings/times')
 check(await d.isVisible(),'Datum buiten zichtbare maand')
 if(!await selected(d))await change(p,d,'/bookings/times')
 check(await selected(d)&&await selected(dur)&&/Double baan/i.test(await p.locator('body').innerText()),'Selectie niet bevestigd')
 const buttons=await p.locator('[data-e2e^="booking-time-"]').evaluateAll(es=>es.map(e=>({time:e.dataset.e2e.slice(13),price:e.querySelector('[id$="-price"]')?.innerText,free:e.classList.contains('cursor-pointer')&&!e.matches('.border-dashed,.line-through,.cursor-not-allowed,[disabled],[aria-disabled=true]')&&!e.querySelector('[id$="-spare"]')})))
 check(buttons.some(b=>evening(b.time)),'Geen herkenbare tijdvakken')
 return buttons.filter(b=>evening(b.time)&&b.free).map(({time,price})=>({time,price}))
}
async function pdl(p){
 check(duration===90,"alleen 90 min")
 await cookie(p)
 const d=p.locator('button[aria-label="'+label+'"][aria-pressed=true]')
 await d.waitFor()
 await p.getByText('90 Min',{exact:true}).first().waitFor()
 const l=p.locator('span').filter({hasText:/^\d\d:\d\d$/}).first()
 await l.waitFor();await p.waitForTimeout(900)
 const body=await p.locator('body').innerText()
 check(await d.isVisible()&&/90 Min\s+\d+ Slots/.test(body)&&body.includes('Double'),'Onzekere selectie')
 const slots=await l.locator('..').locator('span:visible').evaluateAll(es=>es.filter(e=>!e.closest('[disabled],[aria-disabled=true]')&&getComputedStyle(e).textDecorationLine!=='line-through').map(e=>e.innerText.trim()))
 return slots.filter(evening).map(time=>({time,status:'getoond voor dubbelspel, details na inloggen'}))
}
async function meet(p){
 const d=p.locator('#date')
 await d.waitFor();await cookie(p);await p.waitForTimeout(1600)
 const [y,m,v]=date.split('-'),target=[v,m,y].join('-')
 if(await d.inputValue()!==target){
 await d.click({timeout:7500})
 await change(p,p.locator('.pika-button[data-pika-year="'+y+'"][data-pika-month="'+(+m-1)+'"][data-pika-day="'+(+v)+'"]'),'/livewire/update')
 }
 check(await d.inputValue()===target,'Datum niet bevestigd')
 const pill=p.locator('span.pill').filter({hasText:new RegExp('^'+duration+' minuten$')})
 if(await p.locator('#CybotCookiebotDialogBodyButtonDecline').isVisible())await cookie(p);if(await pill.evaluate(e=>e.classList.contains('inactive')))await change(p,pill,'/livewire/update')
 const body=await p.locator('body').innerText()
 check(!body.includes('geen tijdslots')&&!await pill.evaluate(e=>e.classList.contains('inactive')),'Geen resultaat voor filter, geen terugval op andere speelduur')
 check((await p.locator('span.pill').evaluateAll(es=>es.filter(e=>/^\d+ minuten$/.test(e.innerText.trim())&&!e.classList.contains('inactive')).length))===1,'Duur niet uniek')
 const offered=(await p.locator('input[name=time]').evaluateAll(es=>es.filter(e=>!e.disabled).map(e=>e.value))).filter(evening)
 check(offered.length&&body.includes('Dubbelspel')&&await d.inputValue()===target&&!/geen tijdslots/i.test(body),'Controleer bij club')
 return offered.map(time=>({time}))
}
const clubs=[['Padelhal Joure','https://padelhaljoure.bookaball.com/nl/bookings/create',jour],['PlayPDL Heerenveen','https://player.padelos.co/club/216900?date='+date+'&courtSize=Double',pdl],...['07807','07450','08706'].map((id,i)=>[['Ready Again Lemmer','T.V. Joure','De Vliegende Bal Sneek'][i],'https://meetandplay.nl/club/'+id+'?sport=padel',meet])]

const started=Date.now(),checkedAt=new Date(started).toISOString()
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',env:{HOME:process.env.HOME,PATH:process.env.PATH,LANG:'en_US.UTF-8'},...options.launch})
let rows
try{rows=await Promise.all(clubs.map(async([club,url,test])=>{
 let p,stop
 try{
 if(test===pdl&&duration!==90)throw Error()
 p=await b.newPage({locale:'nl-NL',timezoneId:'Europe/Amsterdam',...options.context})
 p.setDefaultTimeout(41000)
 stop=setTimeout(()=>p.close().catch(()=>{}),64000)
 await p.goto(url,{waitUntil:'commit'})
 const hits=await test(p)
 return {club,ok:true,slots:[...new Set(hits.map(h=>h.time))].map(start=>{
 const val=hits.find(h=>h.time===start)?.price||''
 const price=/^€\s*\d+(?:[,.]\d{2})?$/.test(val.trim())?Number(val.replace(/[^\d.,]/g,'').replace(',','.')):null
 return {club,start,price,url,indicative:test!==jour}
 })}
 }catch(e){if(options.debug)console.log(club,e.message.slice(0,100));return {club,ok:false,slots:[]}}
 finally{clearTimeout(stop);await p?.close().catch(()=>{})}
}))}finally{await b.close()}
const sources=rows.filter(r=>r.ok).map(r=>r.club)
return {date,duration,checkedAt,courts:1,sources,state:sources.length?'verified':'error',slots:rows.flatMap(r=>r.slots)}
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
 if(t?when>=t-120000:Date.now()-when<25*60000){if(Date.now()-when<1800000)results[key]=old;continue}
 if(limit<=0)continue
 const got=await ref.firestore.runTransaction(async tx=>{
 const d=(await tx.get(ref)).data()
 if(d?.busyUntil>Date.now()||Date.parse(d?.checkedAt)>when)return false
 tx.set(ref,{busyUntil:Date.now()+90000},{merge:true});return true})
 if(!got)continue
 limit--
 const [date,n]=key.split('_')
 let r
 try{r=await scan(date,+n)}catch{r={date,duration:+n,courts:1,checkedAt:new Date().toISOString(),state:'error',sources:[],slots:[]}}
 await ref.set(r);results[key]=r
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
