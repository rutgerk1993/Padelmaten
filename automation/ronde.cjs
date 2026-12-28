"use strict";
/* Zet de volgende ronde van de robot klaar.
   start    = vanuit de geplande taak: alleen als er nog geen ronde klaarstaat
   volgende = vanuit een ronde: alleen als deze ronde echt gewacht heeft, anders zou hij zonder pauze doorgaan */
const TAAK="robot-ronde.yml",MINSTENS=10*60000;
async function ronde(soort,env=process.env,haal=fetch,nu=Date.now()){
 const basis="https://api.github.com/repos/"+env.GITHUB_REPOSITORY+"/actions/";
 const vraag=async(pad,opt={})=>{const r=await haal(basis+pad,{...opt,signal:AbortSignal.timeout(15000),headers:{Authorization:"Bearer "+env.GH_TOKEN,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"}});if(!r.ok)throw Error("GitHub antwoordt met "+r.status);return r.status===204?null:r.json().catch(()=>null)};
 if(soort==="volgende"){
  const deze=await vraag("runs/"+env.GITHUB_RUN_ID),gewacht=nu-Date.parse(deze.created_at);
  if(!(gewacht>=MINSTENS)){console.log("::notice::Er is nog geen pauze ingesteld. Zet bij Settings > Environments > robot de Wait timer op 30.");return "geen pauze"}
 }
 const lijst=(await vraag("workflows/"+TAAK+"/runs?per_page=20")).workflow_runs||[];
 if(lijst.some(r=>r.status!=="completed"&&String(r.id)!==String(env.GITHUB_RUN_ID)))return "staat al klaar";
 await vraag("workflows/"+TAAK+"/dispatches",{method:"POST",body:JSON.stringify({ref:"main"})});
 return "klaargezet"
}
module.exports={ronde};
if(require.main===module)ronde(process.argv[2]).then(r=>console.log("Volgende ronde: "+r),e=>console.log("::warning::De volgende ronde is niet klaargezet. "+e.message));
