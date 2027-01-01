'use strict';
/* De echte app in een echte browser, met een nagemaakte database */
const {test}=require('node:test'),assert=require('node:assert/strict');
const {start,groepsdata,avond,dag,basis,groep,map}=require('./hulp.cjs');
const fs=require('node:fs'),path=require('node:path');
const wacht=ms=>new Promise(r=>setTimeout(r,ms));
const tot=async(o,f,ms=15000)=>{for(const e=Date.now()+ms;Date.now()<e;await wacht(300))if(await o.X(f))return;throw Error('duurt te lang: '+f)};
const klok=(min)=>{const d=new Date(Date.now()+min*60000);return {datum:d.toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'}),tijd:d.toLocaleTimeString('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'})}};
const vier=['u1','u2','u3','u4'];
const geboekt=(datum,meer={})=>avond(datum,vier,{booker:'u1',bookerLabel:'Alex',price:36,bookedRoster25:vier.map((k,i)=>({key:k,at:1700000000000+i})),...meer});

test('opstarten, alle tabbladen en aanmelden',{timeout:60000},async t=>{
 const d=groepsdata();d[basis+'matches/day-'+dag(2)]=avond(dag(2),['u2','u3','u4']);const o=await start({docs:d});t.after(o.stop);await o.klaar();
 await o.page.getByText('Jouw week',{exact:true}).waitFor();
 for(const tab of ['planning','costs','home']){await o.page.locator('#nav [data-id="'+tab+'"]').click();assert.ok(await o.X(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),tab+' is te breed')}
 assert.equal(await o.X(()=>$('card15').dataset.day===today()),true);
 await o.page.locator('#strip15 .week13>button[data-id="'+dag(2)+'"]').click();await o.page.waitForFunction(d=>$('card15').dataset.day===d&&performance.now()>hold26,dag(2));
 await o.page.getByRole('button',{name:/Ik kan/}).first().click();
 await o.page.waitForFunction(k=>NEP.docs[k].signups.u1,basis+'matches/day-'+dag(2));
 assert.deepEqual(o.fouten,[]);
});

test('zonder groepscode opent de app niet',{timeout:40000},async t=>{
 const o=await start();t.after(o.stop);await o.page.goto(o.adres.split('?')[0]);await o.page.getByText('Open je groep').waitFor();
 assert.equal(await o.X(()=>typeof render),'undefined');
});

test('Google-inlog met een bezette naam geeft een gewone uitleg',{timeout:60000},async t=>{
 const o=await start({wie:null});t.after(o.stop);await o.page.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&!booting30);
 await o.X(()=>{NEP.google=async()=>({user:{uid:'nieuw',isAnonymous:false,displayName:'Bo',providerData:[],getIdToken:async()=>'x'}});people=Object.fromEntries(Object.entries(NEP.docs).filter(([k])=>/\/players\//.test(k)).map(([k,v])=>[k.split('/').pop(),v]))});
 await Promise.all([o.page.waitForNavigation(),o.X(()=>{googleLogin('login').catch(e=>{window.mis=e.message})})]);
 assert.match(await o.X(()=>sessionStorage.getItem('padel-profile-error')),/al in gebruik/);
});

test('robot staat stil: beheerder ziet het, een speler niet',{timeout:60000},async t=>{
 const d=groepsdata();d[basis+'automationStatus/worker']={lastRun:Date.now()-13*3600000};
 const o=await start({docs:d});t.after(o.stop);await o.klaar();await o.page.getByText('De robot staat stil').waitFor();
 const p=await start({docs:d,wie:'u2'});t.after(p.stop);await p.klaar();await wacht(300);assert.equal(await p.page.getByText('De robot staat stil').count(),0);
 d[basis+'automationStatus/worker']={lastRun:Date.now()-9*3600000};
 const q=await start({docs:d});t.after(q.stop);await q.klaar();await wacht(300);assert.equal(await q.page.getByText('De robot staat stil').count(),0,'negen uur pauze is gewoon');
});

test('stand bijhouden: overnemen geldt voor iedereen',{timeout:60000},async t=>{
 const {datum,tijd}=klok(5),id='day-'+datum,k=id+'_1',d=groepsdata();d[basis+'matches/'+id]=geboekt(datum,{time:tijd});
 const o=await start({docs:d,wie:'u2'});t.after(o.stop);await o.klaar();
 await o.X(k=>{livePage16=k;tab='home';render()},k);await o.page.getByText('Alex houdt de stand bij.').waitFor();
 await o.page.getByRole('button',{name:'Overnemen'}).click();await o.page.getByRole('button',{name:'Ja, ik doe het'}).click();
 await o.page.waitForFunction(k=>NEP.docs[k]?.uid==='u2',basis+'tellers/'+k);await o.page.getByText('Jij houdt nu de stand bij.').waitFor();
 await o.X(()=>scoreChange16('point16','A'));assert.equal(await o.X(k=>NEP.docs[k]?.log,basis+'games16/'+k),'A');
 /* de boeker pakt hem terug, ook midden in een tik */
 await o.X(k=>{NEP.docs[k]={uid:'u1',at:Date.now()}},basis+'tellers/'+k);
 const mis=await o.X(()=>scoreChange16('point16','A').then(()=>'',e=>e.message));assert.match(mis,/Alex houdt (nu )?de stand bij/);
 assert.equal(await o.X(k=>NEP.docs[k]?.log,basis+'games16/'+k),'A');
});

test('oude databaseregels: overnemen werkt nog op deze telefoon',{timeout:60000},async t=>{
 const {datum,tijd}=klok(5),id='day-'+datum,k=id+'_1',d=groepsdata();d[basis+'matches/'+id]=geboekt(datum,{time:tijd});
 const o=await start({docs:d,wie:'u2',verboden:['/tellers','/fouten']});t.after(o.stop);await o.klaar();
 await o.X(k=>{livePage16=k;tab='home';render()},k);await o.page.getByRole('button',{name:'Overnemen'}).click();await o.page.getByRole('button',{name:'Ja, ik doe het'}).click();
 await o.page.getByText('Jij houdt nu de stand bij.').waitFor();await o.X(()=>scoreChange16('point16','B'));assert.equal(await o.X(k=>NEP.docs[k]?.log,basis+'games16/'+k),'B');
 assert.deepEqual(o.fouten,[]);
});

test('scherm blijft aan tijdens het tellen en gaat daarna weer uit',{timeout:60000},async t=>{
 const {datum,tijd}=klok(5),id='day-'+datum,d=groepsdata();d[basis+'matches/'+id]=geboekt(datum,{time:tijd});
 const o=await start({docs:d});t.after(o.stop);await o.klaar();
 await o.X(()=>{window.aan=0;Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{aan++;return {addEventListener(){},release:async()=>{aan--}}}}})});
 await o.X(k=>{livePage16=k;tab='home';render()},id+'_1');await o.page.waitForFunction(()=>aan===1);await o.X(()=>render());assert.equal(await o.X(()=>aan),1);
 await o.X(()=>{livePage16='';render()});await o.page.waitForFunction(()=>aan===0);
});

test('fouten komen bij de beheerder, zonder namen of groepscode',{timeout:60000},async t=>{
 const o=await start();t.after(o.stop);await o.klaar();
 await o.X(g=>{setTimeout(()=>{throw new TypeError('kapot '+location.href+' '+g)},0)},groep);await o.page.waitForFunction(()=>Object.keys(NEP.docs).some(k=>/\/fouten\//.test(k)));
 await o.X(()=>meldFout(Error('Kies een andere naam.')));await wacht(100);
 const f=await o.X(()=>Object.entries(NEP.docs).filter(([k])=>/\/fouten\//.test(k)).map(x=>x[1]));assert.equal(f.length,1);assert.ok(!JSON.stringify(f).includes(groep));assert.ok(!/Alex/.test(JSON.stringify(f)));
 await o.X(()=>{tab='me';profilePage='admin';render()});await o.page.getByText('1 fout gemeld').waitFor();
});

test('alleen recente avonden laden, oudere pas op verzoek, open rekeningen altijd',{timeout:60000},async t=>{
 const d=groepsdata();d[basis+'matches/day-'+dag(2)]=avond(dag(2),['u2','u3']);
 for(let i=0;i<30;i++){const x=dag(-100-i*3);d[basis+'matches/day-'+x]=geboekt(x,{paid:vier})}
 const o=await start({docs:d});t.after(o.stop);await o.klaar();
 /* eerste keer op deze telefoon: alles, om open rekeningen te kunnen vinden */
 assert.equal(await o.X(()=>Object.keys(matches).length),31);await o.page.waitForFunction(()=>localStorage.getItem('pm-open30'),null,{timeout:9000});
 await o.page.reload();await o.klaar();assert.equal(await o.X(()=>Object.keys(matches).length),1);const weinig=await o.X(()=>NEP.gelezen);
 await o.X(()=>{tab='me';profilePage='main';render()});await o.page.waitForFunction(()=>Object.keys(matches).length===31);assert.ok(await o.X(()=>NEP.gelezen)>=weinig+30);
 /* een oude open rekening houdt zijn avond in beeld */
 const oud=dag(-130);await o.ctx.clearCookies();await o.X(()=>localStorage.removeItem('pm-open30'));d[basis+'matches/day-'+oud]=geboekt(oud,{paid:['u1','u2','u3']});await o.vul(d,'u1',[]);
 await o.page.reload();await o.klaar();await o.page.waitForFunction(()=>localStorage.getItem('pm-open30'),null,{timeout:9000});await o.page.reload();await o.klaar();
 assert.ok(await o.X(k=>!!matches[k],'day-'+oud));await o.page.locator('#nav [data-id="costs"]').click();await o.page.getByText('Dani').first().waitFor();
});

test('zonder internet: laatste planning zien, een keuze wordt bewaard',{timeout:90000},async t=>{
 const d=groepsdata();d[basis+'matches/day-'+dag(2)]=avond(dag(2),['u2','u3','u4']);
 const o=await start({docs:d,sw:true});t.after(o.stop);await o.klaar();
 await tot(o,()=>kluis('readonly',s=>s.get(group)).then(x=>!!x?.uid,()=>false));
 await tot(o,async()=>{const k=(await caches.keys()).find(k=>k.startsWith('padelmaten-'));if(!k)return false;const n=(await (await caches.open(k)).keys()).length;return n>25&&!!navigator.serviceWorker.controller});
 assert.ok(!(await o.X(async()=>(await Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).map(r=>r.url)))).flat().join(' '))).includes(groep),'groepscode staat in de bewaarde bestanden');
 await o.ctx.setOffline(true);o.server.closeAllConnections();await new Promise(r=>o.server.close(r));
 await o.page.reload();await o.klaar();await o.page.getByText(/Geen internet\. Dit is de planning van/).waitFor();
 for(const tab of ['planning','costs','home'])await o.page.locator('#nav [data-id="'+tab+'"]').click();
 await o.page.getByRole('button',{name:/Ik kan/}).first().click();await o.page.getByText('Wacht op internet, je keuze is bewaard').first().waitFor();
 assert.equal(await o.X(()=>kluis('readonly',s=>s.get(rijSleutel36())).then(x=>x.a.length)),1);
 await o.page.reload();await o.klaar();await o.page.getByText('Wacht op internet, je keuze is bewaard').first().waitFor();
 await o.X(()=>actionWork(()=>{throw Error('mag niet')}));await o.page.getByText('Dit kan zodra je weer verbinding hebt').waitFor();
 assert.deepEqual(o.fouten,[]);
});

test('speler verwijderen laat de uitslag van de anderen staan',{timeout:60000},async t=>{
 const oud=dag(-5),d=groepsdata(),id='day-'+oud;d[basis+'matches/'+id]=geboekt(oud,{price:0,paid:[]});
 const start16=await (async()=>0)();d[basis+'games16/'+id+'_1']={match:id,n:1,players:vier,start:start16,log:'AAABBA',done:true};d[basis+'games16/x']={match:'day-x',n:1,players:['u5'],start:0,log:'',done:false};
 const o=await start({docs:d});t.after(o.stop);await o.klaar();
 const s=await o.X(id=>start16(bookingUnits({...matches[id],id})[0]),id);await o.X(([k,s])=>{NEP.docs[k].start=s;NEP.roep()},[basis+'games16/'+id+'_1',s]);await o.page.waitForFunction(()=>record13('u1')[0]>0);
 const voor=await o.X(()=>record13('u1').join());
 await o.X(()=>permanentlyDeletePlayer101('u4','VERWIJDER'));await o.page.waitForFunction(()=>!people.u4);
 assert.ok(await o.X(k=>!!NEP.docs[k],basis+'games16/'+id+'_1'));assert.equal(await o.X(()=>record13('u1').join()),voor);assert.equal(await o.X(()=>nameOf('u4')),'Oud-speler');
 assert.ok(!(await o.X(()=>Object.keys(NEP.docs).some(k=>/\/players\/u4$|nameClaims\/dani$/.test(k)))));
 await o.X(()=>{tab='costs';render();tab='home';render()});assert.deepEqual(o.fouten,[]);
});

test('kwaadaardige tekst wordt nergens uitgevoerd',{timeout:60000},async t=>{
 const P='"\'><img src=x onerror="window.PWN=1">',{datum,tijd}=klok(5),d=groepsdata();d[basis+'players/u2'].name=P;d[basis+'matches/day-'+datum]=geboekt(datum,{time:tijd,club:P,note:P,bookerLabel:P,link:'javascript:window.PWN=1',tikkie:'javascript:window.PWN=1',guests25:{}});
 d[basis+'fouten/a']={tekst:P,plek:P,scherm:P,versie:P,toestel:P,at:1};
 const o=await start({docs:d});t.after(o.stop);await o.klaar();
 for(const [a,b,c] of [['home','',''],['planning','day-'+datum,''],['costs','',''],['me','','main'],['me','','players'],['me','','admin'],['me','','fouten'],['me','','feed'],['me','','activity'],['me','','archive'],['me','','notifications'],['me','','account'],['me','','beheer13'],['me','','avonden'],['me','','games'],['me','','prefs']]){await o.X(([a,b,c])=>{tab=a;focusMatch=b;profilePage=c;render()},[a,b,c]);await wacht(120)}
 await o.X(()=>player13('u2'));await wacht(150);
 assert.equal(await o.X(()=>window.PWN||0),0);assert.equal(await o.X(()=>document.querySelectorAll('a[href^="javascript:"],img[src="x"]').length),0);
});

test('scorebord: eerst teams, dan tellen; de stand komt in de database',{timeout:60000},async t=>{
 const {datum,tijd}=klok(-2),id='day-'+datum,k=id+'_1',d=groepsdata();d[basis+'matches/'+id]=geboekt(datum,{time:tijd});
 const o=await start({docs:d});t.after(o.stop);await o.klaar();
 await o.page.getByRole('button',{name:'Stand bijhouden'}).first().click();await o.page.getByText('Wie speelt met wie?').waitFor();assert.equal(await o.page.locator('.side23').count(),0);
 await o.page.getByRole('button',{name:'Begin met tellen'}).click();await o.page.locator('.side23').first().click();
 await tot(o,'NEP.docs["'+basis+'games16/'+k+'"]?.log==="A"');assert.equal(await o.page.locator('.side23.voor31 strong').innerText(),'1');assert.equal(await o.page.getByText('Teams wijzigen').count(),0);
 await o.page.getByRole('button',{name:'Terugdraaien'}).click();await tot(o,'NEP.docs["'+basis+'games16/'+k+'"]?.log===""');assert.deepEqual(o.fouten,[]);
});

test('favoriete clubs: een tik is meteen bewaard',{timeout:60000},async t=>{
 const o=await start({docs:groepsdata()});t.after(o.stop);await o.klaar();await o.X(()=>{tab='me';profilePage='preferences';render()});
 await o.page.locator('.kies31',{hasText:'T.V. Joure'}).click();await o.page.locator('.kies31',{hasText:'Padelhal Joure'}).click();
 await tot(o,'NEP.docs["'+basis+'players/u1"].favoriteClubs?.length===2');await wacht(400);assert.equal(await o.page.locator('.kies31 input:checked').count(),2);assert.deepEqual(o.fouten,[]);
});

test('kosten: totalen, wat je moet doen en wie er nog betaalt',{timeout:60000},async t=>{
 const d=groepsdata();d[basis+'matches/day-'+dag(-2)]=geboekt(dag(-2));d[basis+'matches/day-'+dag(-4)]=geboekt(dag(-4),{booker:'u2',bookerLabel:'Bo'});
 const o=await start({docs:d});t.after(o.stop);await o.klaar();await o.page.locator('#nav [data-id="costs"]').click();
 assert.match((await o.page.locator('.twee48').innerText()).replace(/\s+/g,' '),/Je betaalt nog € 9 Je krijgt nog € 27/);
 assert.equal(await o.page.locator('.mens48>div').count(),3);assert.match(await o.page.locator('#view').innerText(),/Bo/);
 await o.page.locator('[data-action=avond48]').first().click();assert.equal(await o.page.locator('.details48 [data-action=paid]').count(),3);assert.deepEqual(o.fouten,[]);
});

test('alle bestanden horen bij dezelfde versie',()=>{
 const lees=f=>fs.readFileSync(path.join(map,f),'utf8'),h=lees('index.html'),v=h.match(/data-versie="(\d+)"/)[1];
 assert.ok([...h.matchAll(/\?v=(\d+)/g)].every(m=>m[1]===v),'index.html');assert.ok(h.includes('version13">PadelMaten '+v+'.0'));assert.ok(lees('firebase-messaging-sw.js').includes('VERSIE = "'+v+'"'),'achtergrondbestand');
 const lijst=JSON.parse(lees('js/kern.js').match(/for\(const naam of (\[[^\]]+\])/)[1]);for(const n of lijst){assert.ok(fs.existsSync(path.join(map,'js/'+n+'.js')),n);assert.ok(h.includes('js/'+n+'.js?v='),n+' ontbreekt in index.html')}
 for(const f of fs.readdirSync(path.join(map,'css')))for(const [,u] of lees('css/'+f).matchAll(/url\(["']?(\.\.\/[^"')]+)/g))assert.ok(fs.existsSync(path.join(map,'css',u)),u);
});

test('WhatsApp-tekst: beheerder past aan, een ander krijgt die tekst, een speler ziet de knop niet',{timeout:60000},async t=>{
 const datum=dag(3),id='day-'+datum,d=groepsdata();d[basis+'matches/'+id]=geboekt(datum,{note:'baan 4'});
 const o=await start({docs:d});t.after(o.stop);await o.klaar();
 await o.X(()=>{tab='me';profilePage='admin';render()});await o.page.locator('[data-action=watekst]').click();
 await o.page.locator('#tekst34').fill('Hoi mannen <b>, [datum] op [club]\nBallen: [ballen]\n');await o.page.locator('[data-woord34=baan]').click();
 assert.match(await o.page.locator('#beeld34').innerText(),/^Hoi mannen <b>, \S+ \d+ \S+ op T\.V\. Joure\nBaan 4$/);
 await o.page.getByRole('button',{name:'Opslaan voor de groep'}).click();await tot(o,'!!NEP.docs["'+basis.slice(0,-1)+'"].berichten?.geboekt');await wacht(300);
 const docs=await o.X(()=>JSON.parse(JSON.stringify(NEP.docs)));
 const p=await start({docs,wie:'u2'});t.after(p.stop);await p.klaar();await p.X(id=>share(id),id);await p.page.getByRole('button',{name:'Alleen tekst sturen'}).click();
 assert.match(await p.page.locator('.bubble26').innerText(),/^Hoi mannen <b>/);assert.equal(await p.page.locator('[data-action=watekst]').count(),0);
 await o.X(()=>tekstVenster34('geboekt'));await o.page.locator('#terug34').click();await o.page.getByRole('button',{name:'Opslaan voor de groep'}).click();
 await tot(o,'!NEP.docs["'+basis.slice(0,-1)+'"].berichten.geboekt');assert.deepEqual(o.fouten,[]);assert.deepEqual(p.fouten,[]);
});

test('poster delen: plaatje met één zin en één link, en via die link meteen antwoord geven',{timeout:60000},async t=>{
 const datum=dag(2),d=groepsdata();d[basis+'matches/day-'+datum]=avond(datum,['u1','u3','u4']);const o=await start({docs:d});t.after(o.stop);await o.klaar();
 await o.X(id=>{window.GEDEELD=[];navigator.canShare=()=>true;navigator.share=async x=>{GEDEELD.push({tekst:x.text,soort:x.files[0].type,maat:x.files[0].size})};share(id)},'day-'+datum);
 await tot(o,'!!document.querySelector("#stuur41")&&!document.querySelector("#stuur41").disabled');await o.page.locator('#stuur41').click();await tot(o,'GEDEELD.length===1');
 const g=(await o.X(()=>GEDEELD))[0];assert.equal(g.soort,'image/jpeg');assert.ok(g.maat>40000);assert.equal(g.tekst.match(/https?:/g).length,1);assert.ok(g.tekst.endsWith('&antwoord='+datum));
 const docs=await o.X(()=>JSON.parse(JSON.stringify(NEP.docs))),p=await start({docs,wie:'u2'});t.after(p.stop);await p.page.goto(p.adres+'&antwoord='+datum);await p.klaar();
 await p.page.locator('#antwoord41 .ja41').click();await p.page.locator('#antwoord41').getByText('Laat het de groep weten').waitFor();
 assert.ok(await p.X(id=>!!matches[id].signups.u2,'day-'+datum));assert.ok(!p.page.url().includes('antwoord='));assert.deepEqual(o.fouten,[]);assert.deepEqual(p.fouten,[]);
});
