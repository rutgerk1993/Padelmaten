'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {validateVision,classifyCards}=require('../ai-pilot/live-meet-ai.cjs');
const spec={duration:60},records=[{court:'Baan 1',start:'19:00',price:24,duration:60},{court:'Baan 2',start:'19:00',price:24,duration:60}];
const raw={cards:records.map(r=>({court:r.court,start:'19:00',end:'20:00',duration:60,price:'€24',status:'free'}))};
test('public court image comparison rejects wrong time, price, unknown and duplicates',()=>{
 assert.deepEqual(validateVision(raw,records,spec),records);
 for(const wrong of [{price:'€0'},{end:'20:30'},{start:'18:30'},{duration:90},{court:'Fake'},{status:'uncertain'}]){
  assert.throws(()=>validateVision({cards:[{...raw.cards[0],...wrong},raw.cards[1]]},records,spec));
 }
 assert.throws(()=>validateVision({cards:[raw.cards[0],raw.cards[0]]},records,spec),/baanlabel/);
 assert.throws(()=>validateVision({cards:[{...raw.cards[0],status:'uncertain'},raw.cards[1]]},records,spec),/beschikbaarheidsstatus/);
 assert.throws(()=>validateVision({cards:[{...raw.cards[0],start:'18:30'},raw.cards[1]]},records,spec),/starttijd/);
});
test('real vision request only cropped images, no tools, EU endpoint, one request',async()=>{
 const img=fs.readFileSync(require('node:path').join(__dirname,'../ai-pilot/fixture-60.png'));
 let calls=0;
 const r=await classifyCards({project:'padelmaten-radar-test',captures:records.map(record=>({record,images:[img,img,img,img]})),spec,getToken:async()=>'dummy',fetchFn:async(url,request)=>{
  calls++;assert.match(url,/aiplatform\.eu\.rep\.googleapis\.com/);assert.equal(request.redirect,'error');
  const body=JSON.parse(request.body);assert.equal(body.tools,undefined);assert.equal(body.contents[0].parts.filter(p=>p.inlineData).length,8);
  return {ok:true,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(raw)}]}}]})};
 }});
 assert.equal(calls,1);assert.deepEqual(r.rows,records);
});
