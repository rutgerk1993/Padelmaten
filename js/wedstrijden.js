"use strict";
/* Mijn wedstrijden: je stand in één blik, wat er gepland staat en elke gespeelde avond met de rondes.
   Achter de stand zitten de cijfers: per maand, samen of tegen wie, en je records */

const wedstrijden48=()=>tab==="me"&&["games","cijfers49"].includes(profilePage);
let open49=new Set,maand49="",soort49="samen",alles49=false,gezien49="";

/* alle gespeelde avonden, de nieuwste eerst; rondes alleen als de LiveScore is gebruikt */
function avonden49(){
 return historyMatches().map(m=>{
  const b=myCourt12(m),k=id13(m.id,b.n),s=game29(b,k),skip=m.attendance?.[uid]===false,c=skip?null:counts131(m,uid),stand=!!c&&c.won+c.lost>0;
  const rondes=stand&&s?tally16(s).rounds.filter(r=>r.p.includes(uid)).map(r=>{const i=r.p.indexOf(uid),kant=i<2?0:2;return {maat:r.p[i^1],tegen:r.p.slice(2-kant,4-kant),win:r.win===kant,voor:kant?r.b:r.a,na:kant?r.a:r.b}}):[];
  return {m,b,k,skip,stand,won:stand?c.won:0,lost:stand?c.lost:0,rondes,precies:rondes.length>0&&rondes.length===(c?.won||0)+(c?.lost||0)}
 })
}
const pct49=(w,n)=>n?Math.round(100*w/n):0;
const som49=l=>l.reduce((o,x)=>({won:o.won+x.won,lost:o.lost+x.lost}),{won:0,lost:0});

/* de kaart bovenaan; op beide schermen precies dezelfde */
function stand49(l,knop){
 const {won,lost}=som49(l),p=pct49(won,won+lost),laatste=l.filter(x=>x.stand).slice(0,10).reverse(),binnen='<span class="rg49"><svg viewBox="0 0 122 122" aria-hidden="true"><circle cx="61" cy="61" r="54"/>'+(p?'<circle class="boog49" cx="61" cy="61" r="54" pathLength="100" stroke-dasharray="'+p+' 100"/>':"")+'</svg><b><span data-tel49="'+p+'">'+p+'</span><u>%</u></b></span><span class="rt49"><small>Rondes'+(knop?ic28("go",18):"")+'</small><strong aria-label="'+won+" gewonnen, "+lost+' verloren"><span data-tel49="'+won+'">'+won+'</span> – <span data-tel49="'+lost+'">'+lost+'</span></strong><span class="sp49" aria-hidden="true">'+laatste.map(x=>{const q=pct49(x.won,x.won+x.lost);return '<i'+(q>50?' class="w49"':"")+' style="height:'+Math.max(8,q)+'%"></i>'}).join("")+'</span><small>'+(laatste.length===1?"Laatste avond":"Laatste "+laatste.length+" avonden")+'</small></span>';
 return knop?'<button class="ov49" data-action="profile" data-id="cijfers49" aria-label="'+p+" procent gewonnen, "+won+" rondes gewonnen en "+lost+' verloren. Bekijk je cijfers">'+binnen+'</button>':'<section class="ov49" aria-label="'+p+' procent gewonnen">'+binnen+'</section>'
}

function avond49(x){
 const {m,b,k}=x,open=open49.has(m.id),namen=names26(b.players.filter(p=>p.key!==uid).map(kort37))||"Alleen jij",dag=cap13(dt(m.date)),n=x.won+x.lost,nr=Number(m.date.slice(8));
 const ring='<span class="dag49">'+(x.stand?ring42(x.won,n,false):'<i></i>')+'<b>'+nr+'</b></span>',wie='<span class="wie49b"><b>'+E(namen)+'</b><small>'+(x.skip?E(dag)+", niet gespeeld":'<u>'+E(dag.split(" ")[0])+' </u>'+E(dag.split(" ").slice(1).join(" ")))+'</small></span>';
 const knop='<button class="u49" data-avond49="'+E(m.id)+'" aria-expanded="'+open+'" aria-controls="av-'+E(m.id)+'" aria-label="'+E(dag+", met "+namen+(x.stand?". "+x.won+" gewonnen, "+x.lost+" verloren":x.skip?". Niet gespeeld":". Nog geen uitslag"))+'">'+ring+wie+(x.stand?'<strong'+(x.won<x.lost?' class="v49b"':"")+'>'+x.won+' – '+x.lost+'</strong>':"")+(x.stand||x.skip?ic28("go",18):"")+'</button>';
 return '<div class="wr49">'+(x.stand||x.skip?knop:'<div class="los49b">'+knop+B("Invullen","score13",m.id,"in49b")+'</div>')+'<div class="op49" id="av-'+E(m.id)+'"'+(open?"":" hidden")+'>'+(open?detail49(x):"")+'</div></div>'
}
function detail49(x){
 const {m,k}=x,kaart=x.rondes.length&&sessions16[k]&&valid16(x.b,sessions16[k]);
 return (x.precies?x.rondes.map(r=>'<div class="ro49">'+avatarMarkup(people[r.maat]||{},nameOf(r.maat))+'<span>Met '+E(naam37(r.maat))+'</span><span class="g49" aria-hidden="true">'+'<i></i>'.repeat(r.voor)+'<i class="z49"></i>'.repeat(r.na)+'</span><b'+(r.win?"":' class="v49b"')+'>'+r.voor+' – '+r.na+'</b></div>').join(""):x.stand?'<p class="zin49">'+E(x.b.club)+'. De rondes zijn met de hand ingevuld, dus met wie je won is niet bekend.</p>':x.skip?'<p class="zin49">Je gaf aan dat je er niet bij was.</p>':'<p class="zin49">Vul je rondes in, dan tellen ze mee in je cijfers.</p>')+
 '<div class="kn49b">'+(x.skip?B("Toch gespeeld","attendance",m.id+"|yes","licht49"):(x.stand?B("Aanpassen","score13",m.id,"licht49"):B("Niet gespeeld","attendance",m.id+"|no","licht49"))+(kaart?'<button class="vol48b" data-result28="'+E(k)+'">Uitslag delen</button>':x.stand?B("Niet gespeeld","attendance",m.id+"|no","licht49"):""))+'</div>'+(kaart?B("Ik was er niet bij","attendance",m.id+"|no","stil49"):"")
}

function myGames10(){
 if(kan39()&&!ouderKlaar&&!ouderBezig)haalOuder().catch(()=>{});
 const l=avonden49(),up=allUpcoming().filter(m=>m.booker&&bookedFor(m,uid)).sort((a,b)=>(a.date+myCourt12(a).time).localeCompare(b.date+myCourt12(b).time)),n=som49(l).won+som49(l).lost,toon=alles49?l:l.slice(0,10);
 return '<h1 class="titel31">Mijn wedstrijden</h1><div class="kol49"><div>'+(n?stand49(l,true):"")+
  '<div class="plan49">'+(up.length?groupBookings25(up,"",true):'<section class="tix29"><h2>Gepland</h2></section><section class="geen49"><span><b>Nog niets geboekt</b><small>Met vier spelers kan er een baan geboekt worden.</small></span>'+B("Planning","tab","planning","licht49")+'</section>')+'</div></div>'+
  '<section class="blok48 gs49"><h2>Gespeeld'+(l.some(x=>x.stand)?'<small>Gewonnen – verloren</small>':"")+'</h2>'+(l.length?'<div class="ls49">'+toon.map(avond49).join("")+'</div>'+(l.length>toon.length?'<button class="licht49 meer49b" data-alles49>Alle '+l.length+' avonden</button>':""):'<p class="leeg31">Hier komen je gespeelde avonden, met de stand per ronde.</p>')+'</section></div>'
}

/* ---------- cijfers ---------- */
const mnd49=(k,o={month:"short"})=>new Date(k+"-15T12:00:00Z").toLocaleDateString("nl-NL",{...o,timeZone:"UTC"}).replace(".","");
function maanden49(l){
 const per={};for(const x of l)if(x.stand){const o=per[x.m.date.slice(0,7)]??={won:0,lost:0};o.won+=x.won;o.lost+=x.lost}
 const met=Object.keys(per).sort();if(met.length<2)return [];
 const uit=[];for(let [j,m]=met[0].split("-").map(Number),eind=met.at(-1);;m++){if(m>12){m=1;j++}const k=j+"-"+String(m).padStart(2,"0");uit.push({k,...per[k]||{won:0,lost:0}});if(k>=eind)break}
 return uit.slice(-6)
}
function teamgenoten49(l,soort){
 const o=new Map;for(const x of l)for(const r of x.rondes)for(const u of soort==="samen"?[r.maat]:r.tegen){const v=o.get(u)||{u,n:0,w:0};v.n++;if(r.win)v.w++;o.set(u,v)}
 const alle=[...o.values()].filter(v=>people[v.u]?.name).map(v=>({...v,p:pct49(v.w,v.n)}));
 return {rij:alle.filter(v=>v.n>=5).sort((a,b)=>b.w/b.n-a.w/a.n||b.n-a.n),kort:alle.filter(v=>v.n<5)}
}
function records49(l){
 const uit=[],dag=m=>dt(m.date,{day:"numeric",month:"long"});let reeks=0,best={n:0};
 for(const x of [...l].reverse()){if(!x.stand)continue;
  if(x.precies)for(const r of x.rondes){reeks=r.win?reeks+1:0;if(reeks>best.n)best={n:reeks,m:x.m}}
  /* met de hand ingevuld: de volgorde is onbekend, dus alleen een avond zonder verlies loopt door */
  else{reeks=x.lost?0:reeks+x.won;if(reeks>best.n)best={n:reeks,m:x.m}}}
 if(best.n>1)uit.push(["trend","Langste reeks","Tot en met "+dag(best.m),best.n,"op rij"]);
 const top=l.filter(x=>x.stand&&x.won+x.lost>2&&x.won>x.lost).sort((a,b)=>b.won/(b.won+b.lost)-a.won/(a.won+a.lost)||b.won-a.won)[0];
 if(top)uit.push(["cup","Beste avond",cap13(dag(top.m)),top.won+" – "+top.lost,""]);
 const v=teamgenoten49(l,"samen"),maat=[...v.rij,...v.kort].sort((a,b)=>b.n-a.n)[0];if(maat&&maat.n>4)uit.push(["people","Vaste maat",naam37(maat.u),maat.n,"rondes"]);
 return uit
}
function samen49(l){
 const {rij,kort}=teamgenoten49(l,soort49);
 return (rij.length?'<div class="ls49 sm49">'+rij.map(v=>'<button class="s49" data-action="who13" data-id="'+E(v.u)+'" data-u49="'+E(v.u)+'" aria-label="'+E((soort49==="samen"?"Samen met ":"Tegen ")+nameOf(v.u)+", "+v.w+" van "+v.n+" rondes gewonnen")+'">'+avatarMarkup(people[v.u],nameOf(v.u))+'<span><span><b>'+E(naam37(v.u))+'</b><small>'+v.n+' rondes</small></span><i class="bb49"><i style="width:'+v.p+'%"></i></i></span><strong>'+v.p+'%</strong></button>').join("")+'</div>':"")+
  (kort.length||!rij.length?'<p class="zin49 kort49">'+(kort.length?"Vanaf vijf rondes tellen ook mee: "+E(names26(kort.map(v=>naam37(v.u))))+".":"Hier zie je met wie je het vaakst wint. Dat telt vanaf vijf rondes die zijn bijgehouden met LiveScore.")+'</p>':"")
}
function cijfers49(){
 const l=avonden49(),md=maanden49(l),rec=records49(l),{won,lost}=som49(l),terug='<h1 class="titel31 terug49"><button data-action="profile" data-id="games" aria-label="Terug naar Mijn wedstrijden">'+pijl31(true)+'</button>Cijfers</h1>';
 if(!(won+lost))return terug+'<p class="leeg31">Zodra er een avond met een stand is, staan hier je cijfers.</p>';
 const met=md.filter(x=>x.won+x.lost);if(!met.some(x=>x.k===maand49))maand49=met.at(-1)?.k||"";
 /* de hoogste staaf vult het vak */
 const top=Math.max(70,...met.map(x=>pct49(x.won,x.won+x.lost)));
 return terug+'<div class="kol49 cf49"><div>'+stand49(l,false)+
  (md.length?'<section class="blok48 mn49"><h2>Per maand<small id="mt49">'+maandZin49(md)+'</small></h2><div class="gr49" style="--n:'+md.length+';--half:'+Math.round(124*50/top)+'"><span class="half49">50%</span><div class="bn49">'+md.map(x=>{const n=x.won+x.lost,p=pct49(x.won,n);return '<button data-maand49="'+x.k+'" aria-pressed="'+(x.k===maand49)+'"'+(n?"":" disabled")+' aria-label="'+E(mnd49(x.k,{month:"long"})+(n?", "+p+" procent gewonnen":", niet gespeeld"))+'"><span><i style="height:'+(n?Math.max(3,Math.round(100*p/top)):2)+'%"><em>'+p+'%</em></i></span><small>'+mnd49(x.k)+'</small></button>'}).join("")+'</div></div></section>':"")+'</div><div>'+
  '<section class="blok48"><h2>Per teamgenoot<small>Vaakst gewonnen</small></h2><div class="seg34 sg49" role="group" aria-label="Samen of tegen">'+[["samen","Samen met"],["tegen","Tegen"]].map(([k,t])=>'<button type="button" data-soort49="'+k+'" aria-pressed="'+(k===soort49)+'">'+t+'</button>').join("")+'</div><div id="samen49">'+samen49(l)+'</div></section>'+
  (rec.length?'<section class="blok48 rc49"><h2>Records</h2><div class="ls49">'+rec.map(([i,t,s,g,e])=>'<div class="r49"><i>'+teken49({trend:"M4 16l5.500-5.500 4 4L20 8M15 8h5v5",cup:"M8 4h8v5a4 4 0 0 1-8 0V4M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.500 20h7",people:"M9 11a3.200 3.200 0 1 0 0-6.400A3.200 3.200 0 0 0 9 11M3.500 19a5.500 5.500 0 0 1 11 0M16 5a3.200 3.200 0 0 1 0 6M17.500 14a5.500 5.500 0 0 1 3.200 5"}[i],22,2)+'</i><span><b>'+t+'</b><small>'+E(s)+'</small></span><strong>'+E(g)+(e?' <u>'+e+'</u>':"")+'</strong></div>').join("")+'</div></section>':"")+'</div></div>'
}
const maandZin49=md=>{const x=md.find(x=>x.k===maand49);return x?x.won+" van "+(x.won+x.lost)+" in "+mnd49(x.k,{month:"long"}):""};

/* ---------- bewegen ---------- */
/* alleen als je op het scherm komt; bij bijwerken blijft alles rustig staan */
function naWed49(){
 const nu=wedstrijden48()&&!focusMatch?profilePage:"",was=gezien49;gezien49=nu;if(!nu||nu===was||calm26())return;
 const V=$("view"),q=s=>V.querySelector(s),qa=s=>[...V.querySelectorAll(s)],tussen=!!was,kant=nu==="cijfers49"?1:-1,in49=(e,i,x=0)=>play26(e,[{opacity:0,transform:x?"translateX("+x+"px)":"translateY(20px)"},{opacity:1,transform:"none"}],460,60+i*55,zacht38);
 if(tussen){/* de kaart met je stand blijft staan, de rest schuift */
  play26(q(".titel31"),[{opacity:0,transform:"translateX("+kant*26+"px)"},{opacity:1,transform:"none"}],360,0,zacht38);qa(".kol49>div>:not(.ov49),.kol49>section").forEach((e,i)=>in49(e,i*.6,kant*44))
 }else{
  play26(q(".ov49"),[{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"none"}],480,0,zacht38);
  const o=q(".boog49"),d=o?.getAttribute("stroke-dasharray");if(o)play26(o,[{strokeDasharray:"0.01 100"},{strokeDasharray:d}],1100,220,zacht38);
  qa("[data-tel49]").forEach((e,i)=>tel49(e,Number(e.dataset.tel49),220,1000));qa(".sp49 i").forEach((e,i)=>play26(e,[{transform:"scaleY(0)"},{transform:"none"}],520,340+i*45,zacht38));
  qa(".kol49>div>:not(.ov49),.kol49>section").forEach((e,i)=>in49(e,i+2))
 }
 qa(".bn49 i").forEach((e,i)=>play26(e,[{transform:"scaleY(0)"},{transform:"none"}],560,220+i*60,zacht38));play26(q('.bn49 [aria-pressed="true"] em'),[{opacity:0},{opacity:1}],260,720+qa(".bn49 i").length*40);
 zicht49(qa(".bb49>i"),e=>play26(e,[{transform:"scaleX(0)"},{transform:"none"}],620,120,zacht38));
 zicht49(qa(".dag49 .ring42"),e=>e.querySelectorAll(".deel42").forEach((d,i)=>deel42(d,120+i*80,420)))
}
/* pas bewegen als het in beeld komt */
function zicht49(l,doe){
 if(!l.length||!window.IntersectionObserver)return;let i=0;
 const o=new IntersectionObserver(r=>{for(const x of r)if(x.isIntersecting){o.unobserve(x.target);setTimeout(()=>doe(x.target),Math.min(i++,6)*70)}},{rootMargin:"0px 0px -70px"});l.forEach(e=>o.observe(e));setTimeout(()=>o.disconnect(),60000)
}
function tel49(e,eind,wacht,duur){
 if(!eind||calm26())return;const t0=performance.now()+wacht;e.textContent="0";
 const stap=()=>{if(!e.isConnected)return;const x=Math.max(0,Math.min(1,(performance.now()-t0)/duur)),y=1-(1-x)**4;e.textContent=Math.round(eind*y);if(x<1)requestAnimationFrame(stap)};requestAnimationFrame(stap);setTimeout(()=>{e.textContent=eind},wacht+duur+400)
}

document.addEventListener("click",e=>{
 const t=e.target.closest?.("[data-avond49],[data-alles49],[data-maand49],[data-soort49]");if(!t||!wedstrijden48())return;
 if(t.dataset.avond49){
  const id=t.dataset.avond49,v=$("av-"+id),x=avonden49().find(x=>x.m.id===id);if(!v||!x)return;const open=!open49.has(id);
  open?open49.add(id):open49.delete(id);t.setAttribute("aria-expanded",String(open));
  v.getAnimations?.().forEach(a=>a.cancel());
  if(open){v.innerHTML=detail49(x);v.hidden=false;if(calm26())return;const h=v.offsetHeight;
   play26(v,[{height:0},{height:h+"px"}],360,0,zacht38);[...v.children].forEach((r,i)=>{play26(r,[{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],340,70+i*50,zacht38);r.querySelectorAll(".g49 i").forEach((g,j)=>play26(g,[{transform:"scale(0)"},{transform:"scale(1.25)",offset:.7},{transform:"none"}],260,190+i*50+j*40,"ease-out"))})
  }else{const weg=()=>{if(!open49.has(id)){v.hidden=true;v.innerHTML=""}v.getAnimations?.().forEach(a=>a.cancel())};if(calm26())return weg();after29(play26(v,[{height:v.offsetHeight+"px",opacity:1},{height:0,opacity:0}],260,0,zacht38,"both"),weg)}
  return
 }
 if("alles49" in t.dataset){alles49=true;const n=document.querySelectorAll(".ls49>.wr49").length;render();[...document.querySelectorAll(".ls49>.wr49")].slice(n,n+8).forEach((r,i)=>play26(r,[{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],380,i*45,zacht38));return}
 if(t.dataset.maand49){
  const oud=document.querySelector('.bn49 [aria-pressed="true"]');if(oud===t)return;const van=box26(oud?.querySelector("em"));maand49=t.dataset.maand49;oud?.setAttribute("aria-pressed","false");t.setAttribute("aria-pressed","true");
  const em=t.querySelector("em"),b=box26(em);if(van)play26(em,[{transform:"translate("+(van.left-b.left)+"px,"+(van.top-b.top)+"px)"},{transform:"none"}],380,0,zacht38);
  const z=$("mt49");z.textContent=maandZin49(maanden49(avonden49()));play26(z,[{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],300,60,zacht38);return
 }
 if(t.dataset.soort49!==soort49){
  const vak=$("samen49"),rij=()=>[...vak.querySelectorAll("[data-u49]")],was=new Map(rij().map(e=>[e.dataset.u49,{y:box26(e).top,w:box26(e.querySelector(".bb49>i")).width}]));
  soort49=t.dataset.soort49;for(const k of t.parentElement.children)k.setAttribute("aria-pressed",String(k===t));vak.innerHTML=samen49(avonden49());
  for(const e of rij()){const o=was.get(e.dataset.u49),i=e.querySelector(".bb49>i"),b=box26(i).width;if(o){play26(e,[{transform:"translateY("+(o.y-box26(e).top)+"px)"},{transform:"none"}],420,0,zacht38);if(b)play26(i,[{transform:"scaleX("+o.w/b+")"},{transform:"none"}],520,60,zacht38)}else play26(e,[{opacity:0},{opacity:1}],320,80);play26(e.querySelector("strong"),[{opacity:0},{opacity:1}],320,80)}
 }
});
