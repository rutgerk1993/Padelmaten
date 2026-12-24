const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {routeAllowed}=require('../providers.cjs');
const path=require('node:path');
const index=process.env.PADEL_INDEX_PATH||[path.join(__dirname,'../../candidate/index.html'),path.join(__dirname,'../../index.html')].find(p=>fs.existsSync(p));
if(!index)throw Error('Apply the frontend patch before running integration tests');
const source=fs.readFileSync(index,'utf8');
const when=Date.parse('2026-12-24T11:00:00Z');
const clubNames=['Padelhal Joure','T.V. Joure','Padelclub Lemmer','Plaza Padel Sneek','Sportstad Heerenveen','PlayPDL Heerenveen','Padelclub Sneek','Allied Sports Club Sneek','De Vliegende Bal Sneek','Ready Again Lemmer'];
function ctx(enabled=true){
 const date='2027-01-03';
 const c={URL,Date:class extends Date{static now(){return when}},day11:date,range22:()=>[1080,1200],surface121:'Alle',duration11:90,courts34:1,personal:()=>true,rad23:{},requested23:{},fresh11:r=>Number.isFinite(r?.checked)&&when-r.checked>=0&&when-r.checked<1800000,checkedSlots:()=>null,sources11:clubNames.map(name=>({name})),identify21:n=>clubNames.indexOf(n),within22:()=>true,past34:()=>false,period34:2,sort34:'Tijd'};
 vm.createContext(c);
 const start=source.indexOf("const RADAR_URL24='';");
 const end=source.indexOf('function report34(i)',start);
 const note=source.slice(source.indexOf('function radarNote23(){'),source.indexOf('\n\nlaunch20()',source.indexOf('function radarNote23(){')));
 let script=source.slice(start,end)+'\n'+note;
 if(enabled)script=script.replace("const RADAR_URL24='';","const RADAR_URL24='https://example.run.app/radar';");
 vm.runInContext(script,c);
 return c;
}
test('real candidate frontend: pending/error/indicative and verified slots distinguished; stale result removed',()=>{
 const c=ctx(),d='r24_2027-01-03_90_1_1080_1200_Alle';
 c.rad23[d]={date:'2027-01-03',duration:90,courts:1,from:1080,to:1200,surface:'Alle',phase:'searching',state:'verified',busyUntil:when+60000,checkedAt:new Date(when).toISOString(),
  slots:[{club:'Padelhal Joure',start:'19:00',price:44,indicative:false},{club:'PlayPDL Heerenveen',start:'19:30',price:null,indicative:true}],sources:['Padelhal Joure','PlayPDL Heerenveen'],sourceStates:[
    {club:'Padelhal Joure',status:'verified'},{club:'T.V. Joure',status:'pending'},{club:'PlayPDL Heerenveen',status:'indicative'},{club:'Ready Again Lemmer',status:'error'}
  ],completed:3,total:5};
 assert.equal(c.result34(0,null).label,'Broncontrole');
 assert.deepEqual(Array.from(c.result34(0,null).slots),['19:00']);
 assert.equal(c.result34(1,null).label,'Wordt gecontroleerd…');
 assert.match(c.result34(9,null).label,/Niet geverifieerd/);
 assert.equal(c.result34(5,null).indicative,true);
 assert.match(c.radarNote23(),/3 van 5/);
 c.rad23[d].phase='complete';c.rad23[d].checkedAt=new Date(when-121000).toISOString();
 assert.equal(c.result34(0,null).slots.length,0);
 assert.match(c.radarNote23(),/verouderd/);
});
test('direct URL remains disabled until configured; legacy 30-minute view remains available',()=>{
 const c=ctx(false),d='2027-01-03_90';
 assert.equal(c.directRadarUrl24(),'');
 c.rad23[d]={date:'2027-01-03',duration:90,courts:1,state:'verified',checkedAt:new Date(when-180000).toISOString(),slots:[{club:'Padelhal Joure',start:'19:00',price:44}],sources:['Padelhal Joure']};
 assert.equal(c.result34(0,null).best,'19:00');
});
test('browser traffic cannot access metadata, arbitrary hosts or reservation mutations',()=>{
 assert.equal(routeAllowed('https://metadata.google.internal/computeMetadata/v1/','GET','meet'),false);
 assert.equal(routeAllowed('http://169.254.169.254/latest/meta-data/','GET','meet'),false);
 assert.equal(routeAllowed('https://example.com/','GET','pdl'),false);
 assert.equal(routeAllowed('https://padelhaljoure.bookaball.com/nl/bookings/create','POST','bookaball'),false);
 assert.equal(routeAllowed('https://player.padelos.co/booking','POST','pdl'),false);
 assert.equal(routeAllowed('https://i18n.padelos.co/nl/labels.json','GET','pdl'),true);
 assert.equal(routeAllowed('https://i18n.padelos.co/nl/labels.json','POST','pdl'),false);
 assert.equal(routeAllowed('https://api.padelos.co/booking','POST','pdl'),false);
 assert.equal(routeAllowed('https://meetandplay.nl/livewire/update','POST','meet'),true);
});

test('direct two-court result is isolated by duration, exact window and surface',()=>{
 const c=ctx();c.courts34=2;const d='r24_2027-01-03_90_2_1080_1200_Alle';
 c.rad23[d]={date:'2027-01-03',duration:90,courts:2,from:1080,to:1200,surface:'Alle',state:'verified',phase:'complete',checkedAt:new Date(when).toISOString(),slots:[{club:'Padelhal Joure',start:'19:00',price:88,count:2,countExact:false}],sourceStates:[{club:'Padelhal Joure',status:'verified'}],sources:['Padelhal Joure']};
 assert.equal(c.result34(0,null).price,88);assert.equal(c.result34(0,null).counts['19:00'],2);
 c.surface121='Binnen';assert.equal(c.result34(0,null).slots.length,0);
 c.surface121='Alle';c.courts34=1;assert.equal(c.result34(0,null).slots.length,0);
});
