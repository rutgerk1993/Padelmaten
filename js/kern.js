"use strict";
/* Begint als eerste: controleert de groepslink en laadt daarna de andere bestanden */
const $=id=>document.getElementById(id), E=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), B=(label,action,id="",cl="")=>`<button class="${cl}" data-action="${action}" data-id="${E(id)}">${E(label)}</button>`;
const params=new URLSearchParams(location.search), group=params.get("groep"), online=!!group&&/^https?:$/.test(location.protocol), dagNu={s:0,d:""},nlDag=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Amsterdam",year:"numeric",month:"2-digit",day:"2-digit"}),today=()=>{const s=Math.floor(Date.now()/1000);if(s!==dagNu.s){dagNu.s=s;dagNu.d=nlDag.format(new Date())}return dagNu.d}, iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"), dateObj=d=>new Date(d+"T12:00:00"), shift=(d,n)=>{let x=dateObj(d);x.setDate(x.getDate()+n);return iso(x)}, dtMemo=new Map,dt=(d,opts={weekday:"long",day:"numeric",month:"long"})=>{const k=JSON.stringify(opts);let f=dtMemo.get(k);if(!f)dtMemo.set(k,f=new Intl.DateTimeFormat("nl-NL",opts));const x=dateObj(d);return isNaN(x)?"Invalid Date":f.format(x)}, geld36=new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}), money=n=>geld36.format(Number(n)), clone=x=>JSON.parse(JSON.stringify(x)), uuid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const clubs=["Locatie flexibel","Padelhal Joure","T.V. Joure","Padelclub Lemmer","Sneek","Padelclub Sneek", "Allied Sports Club Sneek", "De Vliegende Bal Sneek", "Ready Again Lemmer","Plaza Padel Sneek","Sportstad Heerenveen","PlayPDL Heerenveen","Balk / Sloten","Anders"], padel="https://padelhaljoure.bookaball.com/nl/bookings/create?club=103";
const validGroup=()=>/^[a-f0-9]{32,64}$/.test(group||""), blankMatch=(date,time,owner)=>({date,time,duration:90,capacity:4,club:"Locatie flexibel",createdBy:owner,booker:"",bookerLabel:"",price:0,deadline:"",link:"",note:"",paid:[],signups:{},maybeSignups:{},legacy:[],legacyWait:[],legacyPaid:[],cancelled:false});
const code172=value=>/^[a-f0-9]{32,64}$/.test(value||"");
function groupURL172(input){
 const value=input.trim(),target=new URL(location.href);
 let id=value;
 if(!code172(id)){
   const url=new URL(value), base=p=>p.replace(/\/index\.html$/,"/").replace(/\/$/,"");
   if(url.origin!==target.origin||url.username||url.password||base(url.pathname)!==base(target.pathname)||url.searchParams.getAll("groep").length!==1)throw Error();
   id=url.searchParams.get("groep");
 }
 if(!code172(id)||!/^https?:$/.test(target.protocol))throw Error();
 target.search="";target.hash="";target.searchParams.set("groep",id);
 return target.href;
}
function gate172(){document.documentElement.classList.remove('boot30');
 const box=document.createElement("section");
 box.id="gate172";
 box.innerHTML='<strong>PadelMaten<span>.</span></strong><h1>Open je groep</h1>'+
 (!/^https?:$/.test(location.protocol)?'<p>Je hebt het bestand op je apparaat geopend. Open de online groepslink uit jullie groepsapp om de planning te zien.</p>':
 '<p>'+(params.has("groep")?'De groepscode in deze link klopt niet.':'In dit adres ontbreekt de groepscode.')+' Open de uitnodiging uit jullie groepsapp of plak de link hieronder.</p><form><label for="link172">Groepslink of groepscode</label><input id="link172" autocomplete="off" autocapitalize="none" spellcheck="false" required placeholder="Plak hier je link"><p role="alert" hidden>Controleer of je de volledige link van deze website hebt gekopieerd, inclusief ?groep=…</p><button type="submit">Naar mijn planning →</button></form>');
 document.body.replaceChildren(box);
 const form=box.querySelector("form");
 if(form)form.onsubmit=e=>{
   e.preventDefault();
   try{location.replace(groupURL172($("link172").value))}
   catch{form.querySelector('[role="alert"]').hidden=false;$("link172").focus()}
 };
}

const VERSIE=document.documentElement.dataset.versie;
if(!online||!validGroup()||params.getAll("groep").length!==1)gate172();
else for(const naam of ["basis","regels","gegevens","inloggen","plek","aanmelden","welkom","home","speeldag","berichten","planning","boeken","boekscherm","wedstrijden","kosten","banen","score","profiel","meldingen","beheer","leden","besloten","nieuws","beweging","tekenen","clubs","toezicht","zonder-internet","soepel","spannend","breed","poster","start"]){
 const s=document.createElement("script");s.async=false;s.src="js/"+naam+".js?v="+VERSIE;
 s.onerror=()=>laadfout(naam);document.body.append(s);
}
function laadfout(naam){
 if(document.getElementById("laadfout"))return;document.documentElement.classList.remove("boot30");
 const box=document.createElement("section");box.id="gate172";box.innerHTML='<div id="laadfout"></div><strong>PadelMaten<span>.</span></strong><h1>Laden lukt niet</h1><p>Controleer je internet en probeer het opnieuw.</p><button type="button">Opnieuw laden</button>';
 box.querySelector("button").onclick=()=>location.reload();document.body.replaceChildren(box);
}
