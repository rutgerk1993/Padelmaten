'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {runProbe}=require('../stage-availability.cjs');
test('one-off probe only checks three Meet & Play clubs, reports real evidence separately from failure',async()=>{
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).format(Date.now()+86400000);
  const seen=[],lines=[];
  const result=await runProbe({date,log:x=>lines.push(x),adapter:async(c,spec,signal,progress)=>{
    seen.push(c.name);assert.equal(c.provider,'meet');assert.equal(spec.duration,60);assert.equal(spec.courts,1);
    if(c.name==='T.V. Joure'){const slots=[{start:'19:00',price:27,count:1,surface:'Buiten'}];progress(slots);return {status:'verified',slots}}
    if(c.name==='Ready Again Lemmer')return {status:'no_slots',slots:[]};
    throw Error('mock source error');
  }});
  assert.equal(seen.length,3); assert.equal(result.completed,2);
  assert.equal(result.results.find(r=>r.club==='T.V. Joure').slots[0].start,'19:00');
  assert.equal(result.results.find(r=>r.club==='De Vliegende Bal Sneek').status,'error');
  assert.equal(result.results.find(r=>r.club==='Ready Again Lemmer').status,'no_slots');
  assert.equal(lines.length,5);assert.ok(lines.every(l=>l.startsWith('RADAR_PROEF ')));
});
