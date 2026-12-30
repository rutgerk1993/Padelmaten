"use strict";
/* De robot als eigen dienst bij Google. Er draait alleen iets als er iets te doen is.
   /ronde   de wekker van Google, een paar keer per uur
   /seintje de app, meteen nadat iemand iets heeft gewijzigd, zodat een melding niet hoeft te wachten
   Geen geheimen in dit bestand: de groepscode staat alleen in de instellingen van de dienst. */
const http=require("node:http");
const wacht=ms=>new Promise(r=>setTimeout(r,ms));

/* nooit twee rondes tegelijk; wie tijdens een ronde binnenkomt, krijgt er samen nog één */
function maakRobot(ronde,{pauze=wacht,pogingen=8}={}){
 let nu=null,straks=null;
 const doe=async()=>{for(let i=0;i<pogingen;i++){if(await ronde()!=="bezet")return true;await pauze(4000)}return false};
 const start=()=>nu=doe().finally(()=>{nu=null});
 return ()=>!nu?start():straks??=nu.catch(()=>{}).then(()=>{straks=null;return start()})
}

function maakServer({origin,groep,wekker,speler,robot,nu=Date.now,perSpeler=2000,perDag=1500}){
 const laatst=new Map;let dag="",aantal=0;
 return http.createServer(async(q,r)=>{
  const klaar=(code,x)=>{if(r.writableEnded)return;r.writeHead(code,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});r.end(JSON.stringify(x))};
  try{
   if(q.method==="GET"&&q.url==="/gezond")return klaar(200,{ok:true});
   const token=String(q.headers.authorization||"").match(/^Bearer ([A-Za-z0-9._-]{20,8192})$/)?.[1];
   if(q.url==="/ronde"){
    if(q.method!=="POST")return klaar(405,{fout:"Niet toegestaan"});
    if(!token||!await wekker(token).catch(()=>false))return klaar(401,{fout:"Geen toegang"});
    const host=String(q.headers.host||"");return klaar(200,{klaar:await robot(/^[a-z0-9-]+(\.[a-z0-9-]+)*\.run\.app$/.test(host)?"https://"+host:"")})
   }
   if(q.url!=="/seintje")return klaar(404,{fout:"Onbekend"});
   if(q.headers.origin!==origin)return klaar(403,{fout:"Geen toegang"});
   r.setHeader("Access-Control-Allow-Origin",origin);r.setHeader("Vary","Origin");r.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");r.setHeader("Access-Control-Allow-Headers","Content-Type, Authorization");r.setHeader("Access-Control-Max-Age","3600");
   if(q.method==="OPTIONS"){r.writeHead(204);return r.end()}
   if(q.method!=="POST")return klaar(405,{fout:"Niet toegestaan"});
   let tekst="";for await(const deel of q){tekst+=deel;if(tekst.length>300)return klaar(413,{fout:"Te groot"})}
   let vraag;try{vraag=JSON.parse(tekst)}catch{return klaar(400,{fout:"Ongeldig"})}
   if(!token)return klaar(401,{fout:"Meld je opnieuw aan"});
   const u=await speler(token,vraag?.groep===groep).catch(()=>"");if(!u)return klaar(403,{fout:"Geen toegang"});
   const t=nu(),d=new Date(t).toISOString().slice(0,10);if(d!==dag){dag=d;aantal=0;laatst.clear()}
   if(t-(laatst.get(u)||0)<perSpeler||++aantal>perDag)return klaar(429,{fout:"Even wachten"});
   laatst.set(u,t);
   return klaar(200,{klaar:await robot()})
  }catch(e){console.error("Ronde mislukt: "+(e?.code||e?.name||"fout"));klaar(500,{fout:"Mislukt"})}
 })
}
module.exports={maakRobot,maakServer};

if(require.main===module){
 const {PADEL_GROUP:groep,WEKKER:wekkerMail,PORT}=process.env,project="padelmaten",origin="https://rutgerk1993.github.io";
 if(!/^[a-f0-9]{32,64}$/.test(groep||"")||!/^[a-z0-9-]+@[a-z0-9-]+\.iam\.gserviceaccount\.com$/.test(wekkerMail||""))throw Error("De instellingen van de dienst zijn niet compleet");
 const {initializeApp,applicationDefault}=require("firebase-admin/app"),{getFirestore,FieldValue}=require("firebase-admin/firestore"),{getMessaging}=require("firebase-admin/messaging"),{getAuth}=require("firebase-admin/auth"),{OAuth2Client}=require("google-auth-library");
 initializeApp({credential:applicationDefault(),projectId:project});
 const db=getFirestore(),messaging=getMessaging(),root=db.collection("padelV6").doc(groep),oauth=new OAuth2Client,{ronde}=require("./notify.cjs");
 let adres="";const loop=maakRobot(()=>ronde({db,messaging,FieldValue,env:{PADEL_GROUP:groep,PADEL_DIRECT_RADAR:"yes"},plek:"google",adres}));
 const server=maakServer({origin,groep,
  wekker:async t=>{const p=(await oauth.verifyIdToken({idToken:t,audience:"padelmaten-robot"})).getPayload();return p?.email===wekkerMail&&p.email_verified===true},
  speler:async(t,zelfdeGroep)=>{if(!zelfdeGroep)return "";const x=await getAuth().verifyIdToken(t);if(!["google.com","password"].includes(x.firebase?.sign_in_provider))return "";
   if((await root.collection("players").doc(x.uid).get()).data()?.active===true)return x.uid;
   return (await root.collection("aanvragen").doc(x.uid).get()).data()?.stand==="wacht"||(await root.collection("verwijderen").doc(x.uid).get()).exists?x.uid:""},
  robot:a=>{if(a)adres=a;return loop()}});
 server.headersTimeout=10000;server.requestTimeout=30000;server.listen(Number(PORT)||8080,"0.0.0.0")
}
