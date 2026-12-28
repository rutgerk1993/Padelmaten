/* Nagemaakte Firebase voor de tests: alles in het geheugen, geen echte gegevens.
   window.NEP vult de database; window.NEP.weg=true doet alsof er geen verbinding is. */
(()=>{
 const N=window.NEP=window.NEP||{docs:{},verboden:[],gelezen:0};N.docs??={};N.verboden??=[];N.gelezen=0;N.luister=new Set;N.schrijf=[];
 class Tijd{constructor(ms){this.seconds=Math.floor(ms/1000);this.nanoseconds=(ms%1000)*1e6}toMillis(){return this.seconds*1000+this.nanoseconds/1e6}toDate(){return new Date(this.toMillis())}}
 const NU={nu:1},WEG={weg:1},fout=c=>Object.assign(Error(c),{code:c,name:"FirebaseError"});
 const vast=(v,oud)=>v===NU?new Tijd(Date.now()):v instanceof Date?new Tijd(+v):v instanceof Tijd||v===null||typeof v!=="object"?v:Array.isArray(v)?v.map(x=>vast(x)):v.unie?[...new Set([...(oud||[]),...v.unie])]:Object.fromEntries(Object.entries(v).filter(([k,x])=>x!==WEG).map(([k,x])=>[k,vast(x,oud?.[k])]));
 const kopie=v=>v instanceof Tijd?v:v===null||typeof v!=="object"?v:Array.isArray(v)?v.map(kopie):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,kopie(x)]));
 const mag=p=>!N.verboden.some(r=>new RegExp(r).test(p));
 const get=v=>v instanceof Date?+v:v?.toMillis?v.toMillis():v;
 const net=()=>N.weg?Promise.reject(fout("unavailable")):Promise.resolve();
 let klok=0;const roep=()=>{clearTimeout(klok);klok=setTimeout(()=>{for(const f of [...N.luister])f()},0)};N.roep=roep;
 const zet=(p,d,o={})=>{if(!mag(p))throw fout("permission-denied");const oud=N.docs[p];if(o.weg){delete N.docs[p]}else if(o.bij){if(!oud)throw fout("not-found");const n=kopie(oud);for(const [k,v] of Object.entries(d)){const pad=k.split(".");let x=n;for(const s of pad.slice(0,-1))x=x[s]??={};if(v===WEG)delete x[pad.at(-1)];else x[pad.at(-1)]=vast(v,x[pad.at(-1)])}N.docs[p]=n}else N.docs[p]=o.merge?{...oud,...vast(d,oud)}:vast(d);N.schrijf.push([o.weg?"weg":o.bij?"bij":"zet",p,o.weg?null:kopie(N.docs[p])]);roep()};
 const doc=p=>({path:p,id:p.split("/").at(-1),collection:c=>col(p+"/"+c),snap(){const d=N.docs[p];return {id:this.id,ref:this,exists:!!d,data:()=>d&&kopie(d),metadata:{fromCache:false}}},
  get(){return net().then(()=>{if(!mag(p))throw fout("permission-denied");N.gelezen++;return this.snap()})},set(d,o){return net().then(()=>zet(p,d,o))},update(d){return net().then(()=>zet(p,d,{bij:true}))},delete(){return net().then(()=>zet(p,null,{weg:true}))},
  onSnapshot(...a){return luister(()=>this.snap(),a,p)}});
 const luister=(maak,a,p)=>{const [ok,no]=typeof a[0]==="function"?a:a.slice(1);let vorig=null,uit=false;const f=()=>{if(uit||N.weg)return;const s=maak(),t=JSON.stringify(s.docs?s.docs.map(d=>[d.id,d.data()]):[s.exists,s.data()]);if(t===vorig)return;vorig=t;N.gelezen+=s.docs?s.docs.length:1;ok(s)};setTimeout(()=>{if(uit)return;if(!mag(p)){no?.(fout("permission-denied"));return}N.luister.add(f);f()},1);return()=>{uit=true;N.luister.delete(f)}};
 const col=(p,q=[])=>({path:p,doc:id=>doc(p+"/"+(id||"auto"+Math.random().toString(36).slice(2))),where:(k,o,v)=>col(p,[...q,s=>s.filter(([i,d])=>{const x=get(d[k]);v=get(v);return x===undefined?false:o==="=="?x===v:o===">="?x>=v:o===">"?x>v:o==="<"?x<v:o==="array-contains"?Array.isArray(x)&&x.includes(v):(()=>{throw Error("onbekend "+o)})()})]),
  orderBy:(k,r)=>col(p,[...q,s=>s.sort((a,b)=>(get(a[1][k])-get(b[1][k]))*(r==="desc"?-1:1))]),limit:n=>col(p,[...q,s=>s.slice(0,n)]),
  snap(){let r=Object.entries(N.docs).filter(([k])=>k.startsWith(p+"/")&&!k.slice(p.length+1).includes("/")).map(([k,d])=>[k.split("/").at(-1),d]);for(const f of q)r=f(r);const docs=r.map(([id])=>doc(p+"/"+id).snap());return {docs,size:docs.length,metadata:{fromCache:false}}},
  get(){return net().then(()=>{if(!mag(p))throw fout("permission-denied");const s=this.snap();N.gelezen+=s.size;return s})},onSnapshot(...a){return luister(()=>this.snap(),a,p)},add(d){const r=this.doc();return r.set(d).then(()=>r)}});
 const db={collection:c=>col(c),runTransaction:async fn=>{await net();const w=[];const r=await fn({get:async r=>{if(!mag(r.path))throw fout("permission-denied");N.gelezen++;return r.snap()},set:(r,d,o)=>w.push([r.path,d,o]),update:(r,d)=>w.push([r.path,d,{bij:true}]),delete:r=>w.push([r.path,null,{weg:true}])});for(const x of w)if(!mag(x[0]))throw fout("permission-denied");for(const x of w)zet(...x);return r},batch:()=>{const w=[];return {delete:r=>w.push([r.path,null,{weg:true}]),set:(r,d,o)=>w.push([r.path,d,o]),commit:async()=>{await net();for(const x of w)zet(...x)}}}};
 const auth={currentUser:N.user||null,onAuthStateChanged(f){setTimeout(()=>f(this.currentUser),1);return()=>{}},signInAnonymously:async()=>({user:auth.currentUser={uid:"gast",isAnonymous:true,providerData:[],getIdToken:async()=>"x"}}),setPersistence:async()=>{},signOut:async()=>{auth.currentUser=null},signInWithPopup:async()=>N.google()};
 const A=()=>auth;A.Auth={Persistence:{LOCAL:"l"}};A.GoogleAuthProvider=class{setCustomParameters(){}};A.EmailAuthProvider={credential:()=>({})};
 const F=()=>db;F.FieldValue={serverTimestamp:()=>NU,delete:()=>WEG,arrayUnion:(...x)=>({unie:x})};F.Timestamp=Tijd;N.Tijd=Tijd;
 window.firebase={initializeApp(){},auth:A,firestore:F};
})();
