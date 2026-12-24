const {test}=require('node:test');
const assert=require('node:assert/strict');
const {groupCourts,playtomicRecords,meetRecords,euro,endMatches}=require('../evidence.cjs');
const {makeAdapters,routeAllowed}=require('../providers.cjs');
const spec={date:'2027-01-03',duration:90,courts:2,from:1080,to:1200};
function slot(id,d=90,hh='18-00',day='2027-01-03'){return {id:id+'-'+day+'T'+hh+'Z-'+d,duration:String(d),sport:'PADEL'};}
const id1='11111111-1111-1111-1111-111111111111',id2='22222222-2222-2222-2222-222222222222',id3='33333333-3333-3333-3333-333333333333';
test('Playtomic public slot fields: DST, exact duration, no single courts or duplicate elements',()=>{
 const rows=[{type:'Indoor, Double, Panoramic',slots:[slot(id1),slot(id1),slot(id1,60),slot(id1,90,'19-00')]},{type:'Outdoor, Double',slots:[slot(id2)]},{type:'Indoor, Single',slots:[slot(id3)]}];
 const rs=groupCourts(playtomicRecords(rows,spec),spec);
 assert.deepEqual(rs,[{start:'19:00',count:2,countExact:true,price:null,surface:'Gemengd'}]);
 const summer={...spec,date:'2027-07-03'};
 const a=playtomicRecords([{type:'Indoor, Double',slots:[slot(id1,90,'17-00','2027-07-03')]}],summer);
 assert.equal(a[0].start,'19:00');
 assert.throws(()=>playtomicRecords([{type:'Indoor, Double',slots:[slot(id1,90,'18-00','2027-01-04')]}],spec));
});
test('Playtomic adapter defaults to no external browser access until explicitly approved',async()=>{
 const r=await makeAdapters().playtomic({provider:'playtomic'},spec,new AbortController().signal);
 assert.deepEqual(r,{status:'permission',slots:[]});
 assert.equal(routeAllowed('https://playtomic.com/api/reservation','POST','playtomic'),false);
});
test('Meet & Play counts distinct available doubles, exact date and duration; total price of two courts',()=>{
 const card=(court,price)=>({type:'type-Buiten • Dubbelspel',persons:'4',add:true,time:'19:00 - 20:30 90 minuten',court,day:'3',price});
 const r=groupCourts(meetRecords([card('Baan 1','€ 20,00'),card('Baan 1','€ 20,00'),card('Baan 2','€ 25,00'),{...card('Baan 3','€ 1,00'),type:'type-Buiten • Enkelspel'}, {...card('Baan 4','€ 1,00'),time:'19:00 - 20:00 60 minuten'}, {...card('Baan 5','€ 1,00'),add:false}],spec,'19:00'),spec);
 assert.deepEqual(r,[{start:'19:00',count:2,countExact:true,price:45,surface:'Buiten'}]);
 assert.throws(()=>meetRecords([{...card('Baan 1','€ 20,00'),day:'4'}],spec,'19:00'));
 assert.equal(euro('vanaf € 15'),null);
 assert.equal(endMatches('23:00','00:30',90),true);
});
test('missing price does not become zero or invented estimate',()=>{
 const a=[{court:'A',start:'19:00',duration:90,price:22},{court:'B',start:'19:00',duration:90,price:null}];
 assert.equal(groupCourts(a,spec)[0].price,null);
});

test('indoor/outdoor filter counts only matching courts',()=>{
 const records=[{court:'A',start:'19:00',duration:90,price:20,surface:'Binnen'},{court:'B',start:'19:00',duration:90,price:20,surface:'Buiten'}];
 assert.equal(groupCourts(records,{...spec,surface:'Binnen'}).length,0);
 assert.equal(groupCourts(records,{...spec,surface:'Buiten',courts:1})[0].count,1);
});
