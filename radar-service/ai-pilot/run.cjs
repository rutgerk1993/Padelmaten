'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {classify}=require('./calendar-ai.cjs');
async function main(){
 const project=process.argv[2];
 if(!/^padelmaten-radar-test[a-z0-9-]*$/.test(project||'')||project.length>30)throw Error('Alleen apart testproject');
 if(process.argv[3]!=='--one-shot')throw Error('Expliciete toestemming voor eenmalige proef vereist');
 const fixtures=JSON.parse(await fs.readFile(path.join(__dirname,'fixtures.json'),'utf8'));
 const token=execFileSync('gcloud',['auth','print-access-token','--quiet'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 const started=Date.now();let passed=0;
 for(const f of fixtures){
  const result=await classify({project,image:await fs.readFile(path.join(__dirname,f.image)),spec:f.spec,visible:f.visible,getToken:async()=>token});
  const correct=JSON.stringify(result.rows)===JSON.stringify(f.expected);
  console.log('AI_PROEF '+JSON.stringify({date:f.spec.date,duration:f.spec.duration,courts:f.spec.courts,model:result.model,seconds:result.seconds,correct,slots:result.rows,tokens:result.tokens}));
  assert.ok(correct,'Afwijkende classificatie: stop, niet publiceren');
  passed++;
 }
 console.log('AI_PROEF '+JSON.stringify({passed,total:fixtures.length,wallSeconds:(Date.now()-started)/1000}));
}
main().catch(e=>{console.error('AI_PROEF FOUT: '+e.message);process.exitCode=1;});
