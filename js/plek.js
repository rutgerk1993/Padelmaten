"use strict";
/* De halve padelbaan op ware maat (10 bij 10 meter): waar sta jij, en hoe speel je? */

/* de camera staat achter het glas en kijkt naar het net */
const CAM47=[5,18.6,9.2],DOEL47=[5,3.6,-.4],zien47=(()=>{const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},s=(a,b)=>a.map((x,i)=>x-b[i]),k=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),v=n(s(DOEL47,CAM47)),r=n(k(v,[0,0,1])),u=k(r,v);return (x,y,z=0)=>{const p=s([x,y,z],CAM47),w=d(p,v),f=395;return [175-f*d(p,r)/w,112-f*d(p,u)/w,w]}})();
const pt47=(...a)=>zien47(...a).slice(0,2).map(v=>v.toFixed(1)).join(' '),vk47=(l,s)=>'<path d="M'+l.map(p=>pt47(...p)).join('L')+'Z" '+s+'/>',ln47=(a,b,w,s='#fff',o=1)=>{/* lijnen van 5 cm, als vlak, zodat ze netjes smaller worden */const x=a[0]===b[0];return vk47(x?[[a[0]-w,a[1]],[a[0]+w,a[1]],[b[0]+w,b[1]],[b[0]-w,b[1]]]:[[a[0],a[1]-w],[b[0],b[1]-w],[b[0],b[1]+w],[a[0],a[1]+w]],'fill="'+s+'" opacity="'+o+'"')};
const net47=()=>{let h='<g stroke="#fff" stroke-opacity=".22" stroke-width=".5" fill="none">';for(let i=0;i<=40;i++)h+='<path d="M'+pt47(i/4,0,0)+'L'+pt47(i/4,0,.9)+'"/>';for(let i=1;i<5;i++)h+='<path d="M'+pt47(0,0,i*.18)+'L'+pt47(10,0,i*.18)+'"/>';return h+'</g>'+vk47([[0,0,0],[10,0,0],[10,0,.9],[0,0,.9]],'fill="#1b0823" fill-opacity=".35"')+vk47([[0,0,.84],[10,0,.84],[10,0,.95],[0,0,.95]],'fill="#fff"')+[0,10].map(x=>'<path d="M'+pt47(x,0,0)+'L'+pt47(x,0,1.05)+'" stroke="#d4f45a" stroke-width="3" stroke-linecap="round"/>').join('')};
const kant47=x=>vk47([[x,10,0],[x,8,0],[x,8,3],[x,10,3]],'fill="#cfe9f5" fill-opacity=".13" stroke="#e6d5ee" stroke-opacity=".55" stroke-width="1"')+vk47([[x,8,0],[x,6,0],[x,6,2],[x,8,2]],'fill="#cfe9f5" fill-opacity=".1" stroke="#e6d5ee" stroke-opacity=".45" stroke-width="1"')+(()=>{let h='';for(let i=0;i<=12;i++)h+='<path d="M'+pt47(x,6-i*.5,0)+'L'+pt47(x,6-i*.5,i>8?3:2.6)+'"/>';for(let z=.5;z<=2.5;z+=.5)h+='<path d="M'+pt47(x,6,z)+'L'+pt47(x,0,z)+'"/>';return '<g stroke="#e6d5ee" stroke-opacity=".2" stroke-width=".7">'+h+'</g>'})();
const VAST47='<rect width="350" height="224" fill="#2b1136"/>'+vk47([[0,-10],[10,-10],[10,0],[0,0]],'fill="#4c1f5c"')+vk47([[0,0],[10,0],[10,10],[0,10]],'fill="url(#gr47)"')+ln47([5,-6.95],[5,0],.03,'#fff',.45)+ln47([0,-6.95],[10,-6.95],.03,'#fff',.45);
const LIJN47=ln47([5,0],[5,7.15],.04)+ln47([0,6.95],[10,6.95],.04);

/* waar je staat in meters. Een allrounder loopt heen en weer, en wie beide kanten speelt wisselt van kant */
function punt47(kant,stijl,t){
 return [kant==="left"?2.5:kant==="right"?7.5:kant==="both"?5+2.5*Math.cos(t*1.5):5,stijl==="Aanvaller"?2.7:stijl==="Verdediger"?8.1:stijl==="Allrounder"?5.3-2.6*Math.sin(t*1.9):5.3]
}
const zone47=(kant,stijl)=>[kant==="right"?5.1:.2,kant==="left"?4.9:9.8,stijl==="Verdediger"?7.1:1.1,stijl==="Aanvaller"?4.3:9.7];
const maatX47=x=>10-x;

function pop47(x,y,w,foto,letters,eigen){
 const r=19*18.5/w*(eigen?1:.78),cy=y-r*1.5,n=v=>v.toFixed(1);
 return '<ellipse cx="'+n(x)+'" cy="'+n(y+2)+'" rx="'+n(r*.8)+'" ry="'+n(r*.3)+'" fill="#12031a" opacity=".5"/><path d="M'+n(x-5)+' '+n(y-r*.62)+'L'+n(x)+' '+n(y+1)+'L'+n(x+5)+' '+n(y-r*.62)+'Z" fill="'+(eigen?"#d4f45a":"#e9dff3")+'"/><circle cx="'+n(x)+'" cy="'+n(cy)+'" r="'+n(r)+'" fill="'+(eigen?"#d4f45a":"#e9dff3")+'"/>'+
 (eigen?'<circle cx="'+n(x)+'" cy="'+n(cy)+'" r="'+n(r-2.6)+'" fill="#502359"/>':"")+
 (foto?'<clipPath id="k47"><circle cx="'+n(x)+'" cy="'+n(cy)+'" r="'+n(r-2.6)+'"/></clipPath><image href="'+E(foto)+'" x="'+n(x-r)+'" y="'+n(cy-r)+'" width="'+n(2*r)+'" height="'+n(2*r)+'" clip-path="url(#k47)" preserveAspectRatio="xMidYMid slice"/>':
 '<text x="'+n(x)+'" y="'+n(cy+r*(eigen?.33:.25))+'" text-anchor="middle" font-weight="700" font-size="'+n(r*(eigen?.92:.72))+'" fill="'+(eigen?"#fff":"#502359")+'">'+E(letters)+'</text>')
}

/* zet de baan in een vak en laat hem bewegen zolang hij in beeld is */
function baan47(vak,keuze,wie){
 const naam=()=>({left:"links",right:"rechts",both:"aan beide kanten"}[keuze().kant]||"")+" "+stijlNaam48(keuze().stijl||"");
 vak.innerHTML='<svg viewBox="0 0 350 224" role="img"><defs><linearGradient id="gr47" x2="0" y2="1"><stop stop-color="#6b2c78"/><stop offset="1" stop-color="#8a4a98"/></linearGradient></defs>'+VAST47+'<path class="z47" fill="#d4f45a" fill-opacity=".3" stroke="#d4f45a" stroke-width="1.6" stroke-dasharray="5 4" stroke-linejoin="round"/>'+LIJN47+kant47(0)+kant47(10)+net47()+'<g class="p47"></g></svg>';
 const zone=vak.querySelector(".z47"),spelers=vak.querySelector(".p47"),svg=vak.querySelector("svg"),begin=performance.now();let nu=null,z=null,loopt=0,vorig=begin,oud="";
 function beeld(tijd){
  loopt=0;if(!vak.isConnected)return;
  const {kant,stijl}=keuze(),rustig=!motion14(),t=rustig?0:(tijd-begin)/1000,k=rustig||!nu?1:1-Math.exp(-Math.min(80,tijd-vorig)/130),doel=punt47(kant,stijl,t),dz=zone47(kant,stijl),aan=!!kant||!!stijl&&stijl!=="Ik ontdek het nog";
  nu=nu?nu.map((v,i)=>v+(doel[i]-v)*k):doel;z=z?z.map((v,i)=>v+(dz[i]-v)*k):dz;vorig=tijd;
  zone.setAttribute("d","M"+[[z[0],z[2]],[z[1],z[2]],[z[1],z[3]],[z[0],z[3]]].map(p=>pt47(...p)).join("L")+"Z");zone.style.opacity=aan?1:0;
  /* zonder kant staan jullie naast elkaar in het midden */
  const x=kant?nu[0]:nu[0]+1.4,a=zien47(x,nu[1]),m=zien47(kant?maatX47(nu[0]):nu[0]-1.4,nu[1]);
  spelers.innerHTML=pop47(...m,"","Maat",false)+pop47(...a,wie().foto,wie().letters,true);
  const n=naam();if(n!==oud){oud=n;svg.setAttribute("aria-label","Padelbaan. Jij staat "+n)}
  const beweegt=!rustig&&(stijl==="Allrounder"||kant==="both"||doel.some((v,i)=>Math.abs(v-nu[i])>.01)||dz.some((v,i)=>Math.abs(v-z[i])>.01));
  if(beweegt)verder()
 }
 function verder(){if(!loopt)loopt=requestAnimationFrame(beeld)}
 beeld(begin);return ()=>{vorig=performance.now();verder()}
}
