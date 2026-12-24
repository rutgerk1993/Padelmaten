'use strict';
const http=require('node:http');
const { inputSpec, scanProgressive }=require('./core.cjs');
const { RadarError }=require('./store.cjs');

const MAX_BODY=1024;
async function bodyJson(req){
  let bytes=0,parts=[];
  for await(const part of req){
    bytes+=part.length;
    if(bytes>MAX_BODY)throw new RadarError(413,'Aanvraag te groot');
    parts.push(part);
  }
  try{return JSON.parse(Buffer.concat(parts).toString('utf8'));}catch{throw new RadarError(400,'Ongeldige aanvraag');}
}
function makeServer({origin,verify,store,adapters,clock=Date.now,scan=scanProgressive,automaticProviders,authorize=null}){
  if(!origin||!verify||!store||!adapters)throw Error('Missing configuration');
  return http.createServer(async(req,res)=>{
    const send=(status,value)=>{
      if(res.destroyed||res.writableEnded)return;
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      res.end(JSON.stringify(value));
    };
    if(req.url==='/health'&&req.method==='GET')return send(200,{ok:true});
    if(req.headers.origin!==origin)return send(403,{error:'Geen toegang'});
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Vary','Origin');
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization, Accept');
    res.setHeader('Access-Control-Max-Age','600');
    if(!['/radar','/radar/access','/radar/status'].includes(req.url)||req.url!=='/radar'&&!authorize)return send(404,{error:'Onbekende route'});
    if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
    if(req.method!=='POST')return send(405,{error:'Methode niet toegestaan'});
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(415,{error:'JSON vereist'});
    const bearer=String(req.headers.authorization||'').match(/^Bearer ([A-Za-z0-9._-]{20,8192})$/);
    if(!bearer)return send(401,{error:'Meld je opnieuw aan'});
    let uid;
    try{
      const token=await verify(bearer[1]);
      if(!token?.uid||!token.firebase?.sign_in_provider||token.firebase.sign_in_provider==='anonymous')throw Error('invalid');
      uid=token.uid;
    }catch{return send(401,{error:'Meld je opnieuw aan'});}
    let spec, claim,streaming=false;
    const stream=value=>{if(!res.destroyed&&!res.writableEnded)res.write(JSON.stringify(value)+"\n")};
    try{
      const raw=await bodyJson(req);
      if(req.url==='/radar/access'){
        if(Object.keys(raw||{}).length!==1||!/^[a-f0-9]{32,64}$/.test(raw.group||''))throw new RadarError(400,'Ongeldige groep');
        await authorize(raw.group,uid,bearer[1]);await store.check();
        return send(200,{access:true,ready:true});
      }
      try{spec=inputSpec(raw,clock());}catch(e){throw new RadarError(400,e.message);}
      if(authorize)await authorize(spec.group,uid,bearer[1]);
      if(req.url==='/radar/status')return send(200,await store.status(spec));
      claim=await store.claim(spec,uid);
      if(claim.status==='cached')return send(200,{status:'cached',result:claim.result});
      if(claim.status==='busy')return send(202,{status:'busy',...(claim.result?{result:claim.result}:{})});
      streaming=String(req.headers.accept||'').includes('application/x-ndjson');
      if(streaming){res.writeHead(200,{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.flushHeaders();}
      const result=await scan({spec,adapters,automaticProviders,requestId:claim.requestId,now:clock,publish:async s=>{await store.publish(spec,claim.requestId,s);if(streaming)stream({status:'progress',result:s})}});
      if(streaming){stream({status:'complete',result});if(!res.destroyed)res.end();return}
      return send(200,{status:'complete',result});
    }catch(e){
      if(claim?.status==='claimed')await store.fail(spec,claim.requestId).catch(()=>{});
      if(streaming){stream({status:'error',error:'Zoekdienst tijdelijk niet bereikbaar. Controleer bij de club.'});if(!res.destroyed)res.end();return}
      return send(e instanceof RadarError?e.status:503,{error:e instanceof RadarError?e.message:'Zoekdienst tijdelijk niet bereikbaar. Controleer bij de club.'});
    }
  });
}
if(require.main===module){
  // No fallback project or service-account JSON: deployment needs an explicit
  // project ID and an assigned Cloud Run runtime identity (ADC).
  const projectId=process.env.RADAR_PROJECT_ID, origin=process.env.RADAR_ALLOWED_ORIGIN;
  if(!projectId||!origin||!/^https:\/\/[a-z0-9.-]+$/.test(origin))throw Error('RADAR_PROJECT_ID / RADAR_ALLOWED_ORIGIN ontbreken');
  if(process.env.FIRESTORE_EMULATOR_HOST||process.env.FIREBASE_AUTH_EMULATOR_HOST)throw Error('Gebruik de lokale fixturetests; productie-entrypoint accepteert geen emulatorvariabelen');
  const { initializeApp,applicationDefault }=require('firebase-admin/app');
  const {getAuth}=require('firebase-admin/auth');
  const {getFirestore}=require('firebase-admin/firestore');
  const credential=applicationDefault();
  const mode=process.env.RADAR_PRODUCTION==='yes';
  const production=mode?require('./production.cjs'):null;
  if(mode&&(projectId!==production.RADAR_PROJECT||origin!=='https://rutgerk1993.github.io'||process.env.RADAR_AI_PROJECT_ID!==projectId||process.env.RADAR_AI_ENABLED!=='yes'))throw Error('Ongeldige gescheiden productieconfiguratie');
  const radarApp=initializeApp({projectId,credential});
  const authApp=mode?initializeApp({projectId:production.PROD_PROJECT,credential},'member-auth'):radarApp;
  const {makeStore}=require('./store.cjs'),{makeAdapters}=require('./providers.cjs');
  const aiProject=process.env.RADAR_AI_PROJECT_ID;
  const aiVerifier=process.env.RADAR_AI_ENABLED==='yes'&&aiProject?require('./vision.cjs').makeVision({project:aiProject,getToken:async()=>(await applicationDefault().getAccessToken()).access_token}):null;
  const adapters=makeAdapters({playtomicApproved:false,aiVerifier});
  const store=mode?production.makeIsolatedStore(getFirestore(radarApp,production.DB)):makeStore(getFirestore(radarApp));
  const server=makeServer({origin,verify:token=>getAuth(authApp).verifyIdToken(token,!mode),store,adapters,automaticProviders:new Set(["meet"]),authorize:mode?production.makeMemberCheck():null});
  server.headersTimeout=10000;server.requestTimeout=90000;
  server.listen(Number(process.env.PORT)||8080,'0.0.0.0');
}
module.exports={makeServer};
