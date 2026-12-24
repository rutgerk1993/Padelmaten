'use strict';
// Conservative path-only audit of the CURRENT deployed rules. No Firebase
// documents, users, rule changes or rule source logging. Any possible client
// allow other than literal false is a failure, even if its condition is narrow.
function collectAllows(source){
 const tokens=source.match(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z0-9_]+|\*\*|[^\s]/g)?.filter(x=>!x.startsWith('//')&&!x.startsWith('/*'))||[];
 let i=0;const allows=[];
 const need=s=>{if(tokens[i++]!==s)throw Error('UNRECOGNIZED_RULE_STRUCTURE')};
 function block(prefix,closing=false){
  while(i<tokens.length){
   const t=tokens[i++];
   if(t==='}'){if(!closing)throw Error('UNRECOGNIZED_RULE_STRUCTURE');return}
   if(t==='match'&&tokens[i]==='/'){
    const parts=[];
    while(tokens[i]==='/'){
     i++;
     if(tokens[i]==='{'){
      i++;if(!/^[A-Za-z_]\w*$/.test(tokens[i++]||''))throw Error('UNRECOGNIZED_RULE_STRUCTURE');
      if(tokens[i]==='='){i++;need('**');parts.push('**')}else parts.push('*');
      need('}');
     }else{
      let segment='';while(i<tokens.length&&!['/','{','}'].includes(tokens[i]))segment+=tokens[i++];
      if(!/^[A-Za-z0-9_.()\-]+$/.test(segment))throw Error('UNRECOGNIZED_RULE_STRUCTURE');parts.push(segment);
     }
    }
    need('{');block([...prefix,...parts],true);
   }else if(t==='allow'){
    let methods=[];while(i<tokens.length&&tokens[i]!==':')methods.push(tokens[i++]);need(':');need('if');
    const cond=[];while(i<tokens.length&&tokens[i]!==';')cond.push(tokens[i++]);need(';');
    if(!methods.length)throw Error('UNRECOGNIZED_RULE_STRUCTURE');
    allows.push({path:prefix,denied:cond.filter(x=>x!=='('&&x!==')').join('')==='false'});
   }else if(t==='{')block(prefix,true);
  }
  if(closing)throw Error('UNRECOGNIZED_RULE_STRUCTURE');
 }
 block([]);return allows;
}
function intersects(pattern,target,i=0,j=0){
 if(i===pattern.length)return j===target.length;
 if(pattern[i]==='**')return intersects(pattern,target,i+1,j)||(j<target.length&&intersects(pattern,target,i,j+1));
 return j<target.length&&(pattern[i]==='*'||target[j]==='*'||pattern[i]===target[j])&&intersects(pattern,target,i+1,j+1);
}
function audit(source){
 if(typeof source!=='string'||!source.includes('service cloud.firestore'))throw Error('NOT_FIRESTORE_RULES');
 const allows=collectAllows(source),base=['databases','(default)','documents','padelV6','*'];
 const targets=[['notificationOutbox24','*'],['automationStatus','lease24']].map(t=>[...base,...t]);
 if(!allows.length)throw Error('UNRECOGNIZED_RULE_STRUCTURE');
 return targets.map(target=>!allows.some(a=>!a.denied&&intersects(a.path,target)));
}
async function liveAudit(){
 if(process.env.GITHUB_REF!=='refs/heads/release/24.0'||process.argv[2]!=='READ_RULES_ONLY')throw Error('WRONG_CONTEXT');
 const {cert}=require('firebase-admin/app');
 const credentials=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT||'{}');
 if(credentials.project_id!=='padelmaten')throw Error('WRONG_PROJECT');
 const {access_token}=await cert(credentials).getAccessToken();
 const get=async path=>{
  const res=await fetch('https://firebaserules.googleapis.com/v1/'+path,{method:'GET',redirect:'error',headers:{Authorization:'Bearer '+access_token},signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error('RULES_HTTP_'+res.status);
  return res.json();
 };
 const release=await get('projects/padelmaten/releases/cloud.firestore');
 if(typeof release.rulesetName!=='string'||!/^projects\/padelmaten\/rulesets\/[a-zA-Z0-9_-]+$/.test(release.rulesetName))throw Error('UNEXPECTED_RULESET');
 const rules=await get(release.rulesetName);
 const source=rules.source?.files?.filter(f=>typeof f.content==='string').map(f=>f.content).join('\n');
 const [outbox,lease]=audit(source);
 console.log('RULES24_AUDIT '+JSON.stringify({outboxServerOnly:outbox,leaseServerOnly:lease}));
 if(!outbox||!lease)process.exitCode=1;
}
module.exports={audit,collectAllows,intersects};
if(require.main===module)liveAudit().catch(e=>{const safe=/^(?:RULES_HTTP_\d+|WRONG_CONTEXT|WRONG_PROJECT|UNEXPECTED_RULESET|UNRECOGNIZED_RULE_STRUCTURE|NOT_FIRESTORE_RULES)$/.test(e.message)?e.message:'AUDIT_UNAVAILABLE';console.log('RULES24_AUDIT_FAILED '+safe);process.exitCode=1});
