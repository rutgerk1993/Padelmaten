"use strict";
/* Alle animaties en overgangen */

function after34(){
 const m=historyMatches().find(m=>m.date===today()&&m.attendance?.[uid]!==false);
 if(!m||bookingUnits(m).filter(b=>b.booker).every(b=>locked25(b)))return "";
 const b=myCourt12(m),s=b&&sessions16[id13(m.id,b.n)];
 return '<section class="summary21"><small>VANDAAG GESPEELD</small><h3>'+E(b?.club||m.club)+'</h3>'+(s&&valid16(b,s)?results21(s,tally16(s).rounds):!counts131(m,uid)?B("Vul je rondes in","score13",m.id,"outline wide"):"")+B("Afrekenen","tab","costs","wide")+"</section>" 
}

function animate34(){
 if(!motion14()||typeof document.querySelectorAll!=="function")return;
 const due=tab==="costs"?playerPaymentData():null;
 if(due&&prev34){
 const vals=[due.totalOwe,due.totalReceive];
 document.querySelectorAll(".totals16 b").forEach(el=>{
 const i=el.dataset.geld==="uit"?0:1,start=prev34[i],target=vals[i],t=performance.now();
 if(target<start)fx21(el.parentElement,[{scale:1},{scale:1.04},{scale:1}],540);
 if(!Number.isFinite(start)||start===target)return;
 function step(now){if(!el.isConnected)return;const ratio=Math.max(0,Math.min(1,(now-t)/430));el.textContent=money(start+(target-start)*(1-(1-ratio)**3));if(ratio<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)
 })
 }
 prev34=due?[due.totalOwe,due.totalReceive]:null
}

function fx21(el,frames,d=420,delay=0){
 if(el?.animate&&motion14())return el.animate(frames,{duration:d,delay,easing:'cubic-bezier(.2,.8,.24,1)',fill:'backwards'})
}

function before21(){
 if(!loaded||!document.querySelectorAll||!motion14())return null;
 const card=$('card15'),boxes=new Map;
 for(const el of document.querySelectorAll('#card15 [data-who],.live16 [data-who]'))boxes.set(el.dataset.who,el.getBoundingClientRect());
 return {day:card?.dataset.day,mode:card?.dataset.state,turned:!!document.querySelector('.turned16'),boxes,old:card?.getBoundingClientRect(),score:Array.from(document.querySelectorAll('.scores16 b'),e=>e.textContent),cash:Array.from(document.querySelectorAll('.totals16 b'),e=>e.textContent),seg:$('br21')?.querySelector('.seg')?.style.getPropertyValue?.('--x'),opened:document.activeElement?.dataset?.action}
}

function after21Stap1(o){
 if(!o||!motion14()||draai37)return;
 const c=$('card15'),day=c?.dataset.day;
 if(day&&day===o.day&&o.mode!==c.dataset.state&&c.dataset.state==="ticket")fx21(c,[{transform:'perspective(850px) rotateX(-24deg) scale(.93)',opacity:.2},{transform:'none',opacity:1}],640);
 const ticket=document.querySelector('.ticket16');
 if(ticket&&day===o.day&&o.turned!==ticket.classList.contains('turned16'))fx21(ticket,[{transform:'perspective(900px) rotateY(-92deg)',opacity:.25},{transform:'none',opacity:1}],490);
 if(o.old&&day===o.day&&o.boxes.has(uid)&&!document.querySelector('#card15 [data-who="'+uid+'"]')&&c?.dataset.state!=='ticket'&&c){
 const a=o.boxes.get(uid),b=document.querySelector(".headeravatar101")?.getBoundingClientRect();
 if(a&&b&&active()){
 const ghost=document.createElement("span");ghost.innerHTML=avatarMarkup(me());Object.assign(ghost.style,{position:'fixed',left:a.left+'px',top:a.top+'px',pointerEvents:'none',zIndex:9999});document.body.append(ghost);
 fx21(ghost,[{translate:'0px 0px',opacity:1},{translate:(b.left-a.left)+'px '+(b.top-a.top)+'px',opacity:.1}],470)?.finished.then(()=>ghost.remove(),()=>ghost.remove())
 }}
 const seg=$('br21')?.querySelector('.seg');
 if(seg&&o.seg&&seg.style.getPropertyValue?.('--x')!==o.seg){
 const val=seg.style.getPropertyValue?.('--x');seg.style.setProperty('--x',o.seg);seg.getBoundingClientRect();seg.style.setProperty('--x',val)
 }
 for(const el of document.querySelectorAll('#card15 [data-who],.live16 [data-who]')){
 const who=el.dataset.who,box=el.getBoundingClientRect(),old=o.boxes.get(who);
 if(day!==o.day||!o.boxes.size&&!o.day)continue;
 const a=old||(who===uid?document.querySelector('.headeravatar101')?.getBoundingClientRect():null);
 if(!old&&who===uid)fx21(c?.querySelector('.joined21'),[{scale:'.84',opacity:0},{scale:'1.045',offset:.65},{scale:'1',opacity:1}],510);
 if(!a){fx21(el,[{translate:'0 30px',opacity:0,scale:'.5'},{translate:'0 0',opacity:1,scale:'1'}]);continue}
 const dx=a.left-box.left,dy=a.top-box.top;
 if(Math.abs(dx)+Math.abs(dy)<4)continue;
 if(!old){const ghost=el.cloneNode(true);Object.assign(ghost.style,{position:'fixed',left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px',zIndex:9999,pointerEvents:'none'});document.body.append(ghost);
 fx21(ghost,[{translate:dx+'px '+dy+'px'},{translate:dx*.3+'px '+(dy*.5-36)+'px',offset:.52},{translate:'0px 0px'}],560)?.finished.then(()=>ghost.remove(),()=>ghost.remove());fx21(el,[{opacity:0},{opacity:1}],100,510)}
 else fx21(el,[{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],570)
 }
 document.querySelectorAll('.scores16 b').forEach((el,i)=>{if(o.score.length&&o.score[i]!==el.textContent)fx21(el,[{scale:'.65',opacity:.3},{scale:'1.27',offset:.53},{scale:'1'}])});
 if(o.cash.length&&document.querySelector('.settled28')&&o.cash.some(v=>/[1-9]/.test(v)))fx21(document.querySelector('.settled28'),[{scale:'.9'},{scale:'1.02',background:'#cfea95',color:'#231627'},{scale:'1'}],710);
}

function after21Stap2(o){if(!calm26()){const seat=seat26();if(o&&seat&&!o.boxes.has(uid)&&o.day===$("card15")?.dataset.day)o.boxes.set(uid,box26(seat))}after21Stap1(o)}

function after21(o){if(card26())o?.boxes?.delete(uid);after21Stap2(o)}

function swipe21(g,dx){
 if(!g.card?.parentElement)return;
 const rect=g.card.getBoundingClientRect(),width=rect.width*1.06,height=rect.height*1.06;
 const scale=Math.max(width/1536,height/1024);
 const cx=.34*width+(.486-.34)*1536*scale,cy=.5*height;
 g.card.style.setProperty("--mask21","circle("+(95*scale)+"px at "+cx+"px "+cy+"px)");
 g.card.style.setProperty("--ball21",Math.max(-8,Math.min(8,dx*.06))+"px");
 const d=shift(g.card.dataset.day,dx<0?1:-1);
 g.card.style.setProperty('--sw21',Math.max(-9,Math.min(9,dx*.07))+'px');
 if(g.preview?.dataset.day===d)return;
 g.preview?.remove();if(!days().includes(d))return;
 const node=g.preview=document.createElement('div'),m=matchAt(d);
 node.className="preview21";node.dataset.day=d;node.setAttribute("aria-hidden","true");
 node.innerHTML='<b>'+E(date20(d))+'</b><span>'+E(m?.booker?m.time+' · '+m.club:(m?roster(m).players.length:0)+' spelers')+'</span>';
 Object.assign(node.style,{top:g.card.offsetTop+'px',height:g.card.offsetHeight+'px',textAlign:dx<0?'right':'left'});g.card.before(node)
}

function serve21(){}

async function reload21(){
 const el=document.querySelector('.brand canvas');notice('Planning vernieuwen…');
 if(motion14())await fx21(el,[{rotate:'0deg'},{rotate:'360deg'}],580)?.finished.catch(()=>{});
 location.reload()
}

function art26(card){
 if(!card||card.querySelector(".art26"))return;
 tikje36(card);const free=!card.querySelector('.faces28 [data-who="'+uid+'"]')&&card.querySelector(".faces28 .empty"),el=document.createElement("div");
 el.className="art26";el.setAttribute("aria-hidden","true");el.innerHTML=(card.dataset.state==="near"?'<i class="gloed37"></i>':"")+'<img class="racket26" src="'+IMG26.racket+'" alt="">'+(free?'<img class="ball26" src="'+IMG26.ball+'" alt="">':"");card.prepend(el)
}

function serve26(from,day,tone,was){return land29(seat26(),mid29(from),tone,{day,was})}

function screen26(d){
 const i=days().indexOf(d);if(i<0||i>=horizon())return null;
 const old=[week13,choice15,offset15];let html="";week13=d;choice15="";offset15=Math.floor(i/7);
 try{html=home()}finally{[week13,choice15,offset15]=old}
 const t=document.createElement("template");t.innerHTML=html;const card=t.content.querySelector("#card15");if(!card)return null;
 if(card.classList.contains("match28"))art26(card);
 const mark=document.createComment("");card.before(mark);
 return {d,card,mark,strip:t.content.querySelector("#strip15"),main:t.content.querySelector(".main18"),side:t.content.querySelector(".side18")}
}

function place26(el,card,cls){el.classList.add(cls);el.setAttribute("aria-hidden","true");el.inert=true;el.style.top=card.offsetTop+"px";el.style.minHeight=card.offsetHeight+"px";card.after(el);return el}

function clear26(el){el.classList.remove("under26","out26","wait26","drag26");el.removeAttribute("aria-hidden");el.inert=false;el.style.top=el.style.minHeight=el.style.transform=el.style.opacity=el.style.zIndex=""}

function prepare26(){
 clearTimeout(prep26);prep26=setTimeout(()=>{
  const card=card26();if(!card||tab!=="home"||focusMatch||all131||calm26()||deck26||performance.now()<hold26){if(card&&tab==="home")prepare26();return}
  for(const by of [1,-1]){const d=shift(card.dataset.day,by);if(next26[by]?.d===d&&next26[by].card.isConnected)continue;next26[by]?.card.remove();const n=next26[by]=screen26(d);if(n){place26(n.card,card,"under26");n.card.classList.add("wait26");n.card.querySelectorAll("img").forEach(x=>x.decode?.().catch(()=>{}))}}
 },120)
}

/* alleen de kaart en de weekbalk wisselen, niet het hele scherm */
function swap26(card,n){
 const i=days().indexOf(n.d),view=$("view");week13=n.d;choice15="";offset15=Math.floor(i/7);lastSwipe15=Date.now();
 for(const k of [1,-1])if(next26[k]&&next26[k]!==n)next26[k].card.remove();next26={};
 const main=card.parentElement;clear26(n.card);card.remove();n.card.getAnimations().forEach(a=>a.cancel());
 for(const el of [...main.children])if(el!==n.card)el.remove();
 const parts=[...n.main.childNodes],cutAt=parts.indexOf(n.mark);parts.forEach((el,k)=>{if(el===n.mark)return;k<cutAt?n.card.before(el):main.append(el)});
 const strip=$("strip15");if(strip&&n.strip)strip.replaceWith(n.strip);
 const side=view.querySelector(".side18");if(side&&n.side&&side.innerHTML!==n.side.innerHTML)side.replaceWith(n.side);
 last26={tab,focus:"",day:n.d};prepare26()
}

function under26(g,by){
 if(g.by===by)return;if(g.under)g.under.card.classList.add("wait26");g.by=by;const d=shift(g.card.dataset.day,by);
 let n=next26[by];if(n?.d!==d||!n.card.isConnected){n=next26[by]=screen26(d);if(n)place26(n.card,g.card,"under26")}
 g.under=n;n?.card.classList.remove("wait26")
}

function drag26(g,dx){
 under26(g,dx<0?1:-1);const x=g.under?dx:dx*.22,p=Math.min(1,Math.abs(x)/190);g.x=x;g.card.classList.add("drag26");
 g.card.style.transform="translate3d("+x+"px,0,0) rotate("+Math.max(-6,Math.min(6,x/34))+"deg)";
 if(g.under){const u=g.under.card.style;u.transform="translate3d(0,"+(10-10*p)+"px,0) scale("+(.95+.05*p)+")"}
}

function drop26(){const g=deck26;deck26=null;if(!g)return;cancelAnimationFrame(g.raf);g.under?.card.classList.add("wait26");if(g.card.isConnected){g.card.style.transform="";g.card.classList.remove("drag26")}}

/* 31: het aubergine vlak glijdt mee naar de dag die je kiest */
function glij31(van,naar){
 if(calm26()||!van||!naar?.animate)return;const b=box26(naar),dx=van.left-b.left;if(!b.width||Math.abs(dx)<4||Math.abs(van.top-b.top)>20)return;
 try{naar.animate([{transform:"translateX("+dx+"px)"},{transform:"none"}],{duration:280,easing:EASE26,pseudoElement:"::before"})}catch{return}
 const c=getComputedStyle(naar.querySelector("b")||naar).color;naar.querySelector("b")?.animate([{color:"#2a1730"},{color:"#2a1730",offset:.3},{color:c}],{duration:220})
}

function kies31(d){
 const rij=document.querySelector("#strip15 .week13"),nieuw=rij?.querySelector('[data-id="'+d+'"]'),oud=rij?.querySelector("[aria-pressed=true]");if(!nieuw||oud===nieuw)return;
 const van=box26(oud);oud?.setAttribute("aria-pressed","false");nieuw.setAttribute("aria-pressed","true");glij31(van,nieuw)
}

function throw26(card,n,by,from,ms,veer=""){
 kies31(n.d);
 const w=card.offsetWidth*1.22;busy26(ms+60);
 play26(n.card,[{transform:n.card.style.transform||"translate3d(0,10px,0) scale(.95)"},{transform:"none"}],ms,0,"cubic-bezier(.22,1,.36,1)","both");
 const a=play26(card,[{transform:from||"none"},{transform:"translate3d("+(-by*w)+"px,10px,0) rotate("+(-by*9)+"deg)"}],ms,0,veer||from?veer||"cubic-bezier(.2,.6,.4,1)":"cubic-bezier(.5,0,.6,1)","both"),done=()=>{if($("card15")===card)swap26(card,n)};
 a?a.finished.then(done,done):done()
}

function settle26(g,v){
 const go=g.under&&(Math.abs(g.x)>g.card.offsetWidth*.26||Math.abs(v)>.25&&Math.sign(v)===Math.sign(g.x)),w=g.card.offsetWidth*1.22,now=g.card.style.transform;deck26=null;suppress34=Date.now()+380;
 if(go)return throw26(g.card,g.under,g.by,now,Math.min(340,duur36(w-Math.abs(g.x),v)),veer36(v,w-Math.abs(g.x)));
 busy26(300);g.card.style.transform="";const u=g.under?.card,end=()=>{g.card.classList.remove("drag26");u?.classList.add("wait26")},a=play26(g.card,[{transform:now},{transform:"none"}],duur36(g.x*2.2,v),0,veer36(Math.sign(v)===Math.sign(g.x)?0:v,g.x));a?a.finished.then(end,end):end()
}

/* kaart groeit door tot de speeldag, en krimpt weer terug: alleen schalen en vervagen */
function grow26Stap1(before,opening){
 const target=document.querySelector(opening?".detailCard25":"#card15"),from=before.shell,to=box26(target);
 target?.getAnimations({subtree:true}).forEach(a=>{if(!a.animationName)a.cancel()});
 if(from&&to?.width){
  const h=Math.min(to.height,innerHeight*1.1),fh=Math.min(from.height,innerHeight*1.1),g=document.createElement("i");g.className="grow26";g.style.cssText="left:"+to.left+"px;top:"+to.top+"px;width:"+to.width+"px;height:"+h+"px;transform-origin:0 0;background:"+(opening?before.tone||"#e6ccfa":getComputedStyle(target).backgroundColor);document.body.append(g);
  const a=play26(g,[{transform:"translate3d("+(from.left-to.left)+"px,"+(from.top-to.top)+"px,0) scale("+from.width/to.width+","+fh/h+")",opacity:1},{opacity:.9,offset:.45},{transform:"none",opacity:0}],340,0,EASE26,"both");a?a.finished.then(()=>g.remove(),()=>g.remove()):g.remove()
 }
 play26(target,[{opacity:0},{opacity:1}],240,60);
 const moves=[];
 for(const el of document.querySelectorAll("#card15:not(.under26) .faces28 [data-who],.courtScene25 [data-seat-who]")){const who=el.dataset.who||el.dataset.seatWho,a=before.faces.get(who),av=el.querySelector(".avatar")||el,b=box26(av);if(who&&a&&b.width)moves.push([av,a,b,getComputedStyle(av)])}
 for(const [av,a,b,cs] of moves){
  const ghost=av.cloneNode(true),sty={position:"fixed",left:b.left+"px",top:b.top+"px",width:b.width+"px",height:b.height+"px",margin:0,zIndex:70,transformOrigin:"0 0",display:"grid",placeItems:"center",borderRadius:"50%",background:cs.background,color:cs.color,font:cs.font};Object.assign(ghost.style,sty);document.body.append(ghost);
  play26(av,[{opacity:0},{opacity:0}],340);const an=play26(ghost,[{transform:"translate3d("+(a.left-b.left)+"px,"+(a.top-b.top)+"px,0) scale("+a.width/b.width+")"},{transform:"none"}],340,0,EASE26,"both");an?an.finished.then(()=>ghost.remove(),()=>ghost.remove()):ghost.remove()
 }
}

/* de kaart groeit uit tot de speeldag; het racket schuift opzij, de spelers lopen de baan op */
function grow26(before,opening){
 grow26Stap1(before,opening);const r=before.racket;
 if(opening){if(r){const g=new Image;g.src=IMG26.racket;g.alt="";g.className="fly26";g.style.cssText="width:auto;height:242px;z-index:60;max-width:none";document.body.append(g);const x=r.left+r.width/2,y=r.top+r.height/2,t=(dx,a)=>"translate3d("+(x+dx)+"px,"+y+"px,0) translate(-50%,-50%) rotate("+a+"deg)";after29(play26(g,[{transform:t(0,12),opacity:1},{transform:t(270,46),opacity:.6}],420,0,"cubic-bezier(.5,0,.8,.5)","both"),()=>g.remove())}
  [...document.querySelectorAll(".day28>*")].slice(0,9).forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(22px)"},{opacity:1,transform:"none"}],420,130+i*45,out29))}
 else play26(card26()?.querySelector(".racket26"),[{transform:"translateX(230px) rotate(46deg)",opacity:.4},{transform:"rotate(12deg)",opacity:1}],520,40,out29)
}

function wait27(m,n){return [...new Set(courtCandidates25(m,n).map(payer25).filter(u=>!validConfirm25(m,u,n)))].map(nameOf)}

/* tik je midden in een beweging, dan staat alles meteen op zijn plek */
function skip29(){for(const a of [...live29])try{a.finish()}catch{}live29.clear();hold26=0;if(wait29){clearTimeout(pend26);pend26=setTimeout(()=>{wait29=false;render()},420)}}

/* bal in een boog van a naar b */
function ball29(a,b,{peak=120,dur=600,delay=0,s0=1,s1=.8,spin=-520,fade=true}={}){
 if(!a||!b)return null;const el=new Image,f=[],N=22;el.src=IMG26.ball;el.alt="";el.className="fly26";el.style.zIndex=top29();document.body.append(el);
 for(let i=0;i<=N;i++){const u=i/N;f.push({offset:u,opacity:1,transform:"translate3d("+(sum29(a[0],b[0],u)-24)+"px,"+(sum29(a[1],b[1],u)-24-4*peak*u*(1-u))+"px,0) rotate("+spin*u+"deg) scale("+sum29(s0,s1,u)+")"})}
 if(delay)el.style.opacity=0;const an=play26(el,f,dur,delay,"linear",delay?"forwards":"both");after29(an,()=>el.remove());return an
}

/* kleurgolf over de kaart: groeit vanaf een plek, of trekt zich daarheen terug */
function wave29(card,at,base,tone,dur,delay,back){
 const c=box26(card),x=at[0]-c.left,y=at[1]-c.top,R=Math.hypot(Math.max(x,c.width-x),Math.max(y,c.height-y))+4,w=document.createElement("div");
 w.className="wave26";w.style.background=back?"none":base;w.innerHTML='<i style="background:'+tone+';left:'+(x-R)+'px;top:'+(y-R)+'px;width:'+2*R+'px;height:'+2*R+'px"></i>';card.prepend(w);
 const a=play26(w.firstChild,back?[{transform:"none"},{transform:"scale(.04)"}]:[{transform:"scale(0)"},{transform:"none"}],dur,delay,back?soft29:"cubic-bezier(.4,0,.4,1)","both");after29(a,()=>w.remove());return a
}

function land29(seat,from,tone,{swing=true,peak=140,day="",was=""}={}){
 const card=card26(),to=mid29(box26(seat));if(!card||!to||!from)return;
 const hit=swing?330:0,land=hit+620,end=land+(tone?640:300);busy26(end+30);flight26={day};setTimeout(()=>{flight26=null},end);
 if(swing)play26(card.querySelector(".racket26"),SWING29,840);
 if(swing){const r=new Image;r.src=IMG26.ball;r.alt="";r.className="fly26";document.body.append(r);after29(play26(r,[{transform:"translate3d("+(from[0]-24)+"px,"+(from[1]-24)+"px,0)"},{transform:"translate3d("+(from[0]-24)+"px,"+(from[1]-32)+"px,0)"}],hit,0,"ease-out","both"),()=>r.remove())}
 ball29(from,to,{peak,dur:land-hit,delay:hit,spin:swing?-620:-520});
 play26(seat,[{opacity:0,transform:"scale(.45)"},{opacity:1,transform:"none"}],380,land,out29);
 if(tone){wave29(card,to,tone,getComputedStyle(card).backgroundColor,end-land,land);tekst37(card,was,land+230);play26(card.querySelector(".gloed37"),[{opacity:0},{opacity:1}],700,land+340,"ease-out")}
 const tile=document.querySelector('#strip15 [data-id="'+(day||card.dataset.day)+'"]');play26(tile,[{transform:"none"},{transform:"translateY(-6px)",offset:.45},{transform:"none"}],420,land+120,"ease-in-out");blokje37(day||card.dataset.day,land+60);
 setTimeout(buzz14,hit)
}

function leave29(before){
 const card=card26(),ball=card?.querySelector(".ball26"),spot=mid29(box26(card?.querySelector(".faces28 .empty")));if(!card||!spot)return;
 const wave=golf37(before.state,card.dataset.state),t=wave?520:0,to=mid29(box26(ball));busy26(t+860);
 if(wave){wave29(card,spot,"",before.tone,560,0,true);tekst37(card,before.state,300)}
 if(to){play26(ball,[{opacity:0},{opacity:0}],t+640);ball29(spot,to,{peak:90,dur:640,delay:t,s0:.7,s1:1,spin:420});play26(card.querySelector(".racket26"),[{transform:"rotate(12deg)"},{transform:"rotate(19deg)",offset:.35},{transform:"rotate(12deg)"}],520,t+540,"ease-in-out")}
}

/* cijfers en letters rollen als een scorebord naar hun plek; daarna staat de gewone tekst er weer */
function roll29(el,delay=0,dur=900){
 if(!el||calm26())return;const nodes=[],w=document.createTreeWalker(el,4),was=[...el.childNodes].map(n=>n.cloneNode(true));while(w.nextNode())nodes.push(w.currentNode);
 const rg=document.createRange();rg.selectNodeContents(el);const r0=rg.getBoundingClientRect(),y0=r0.top+r0.height/2,all=[],text=el.textContent,h=box26(el).height;
 for(const n of nodes){const f=document.createDocumentFragment();[...n.data].forEach((c,i)=>{if(!/[0-9A-Z]/.test(c)){f.append(c);return}rg.setStart(n,i);rg.setEnd(n,i+1);const l=document.createElement("r-l"),k=document.createElement("r-k");l.style.width=rg.getBoundingClientRect().width+"px";for(const x of /\d/.test(c)?[3,2,1,0].map(d=>(+c+10-d)%10):["M","V","W",c]){const e=document.createElement("r-c");e.textContent=x;k.append(e)}l.append(k);f.append(l);all.push(k)});n.replaceWith(f)}
 if(!all.length)return;el.setAttribute("aria-label",text);el.style.height=h+"px";
 for(const k of all){const b=box26(k.parentElement);k.parentElement.style.top=y0-b.top-b.height/2+"px"}
 let last;all.forEach((k,i)=>{last=play26(k,[{transform:"none"},{transform:"translate3d(0,-75%,0)"}],dur,delay+i*70,out29,"both")});
 after29(last,()=>{el.replaceChildren(...was);el.removeAttribute("aria-label");el.style.height=""})
}

function open29(){
 if(intro29||tab!=="home"||focusMatch||!loaded||booting30)return;
 if(startPM.open){startPM.addEventListener("close",()=>setTimeout(open29,60),{once:true});return}
 intro29=true;ready29=performance.now();const card=$("card15");if(!card||scrollY>40||$("modal").open||document.hidden)return;
 const m=card.classList.contains("match28"),art=card.querySelector(".racket26"),rest=card.querySelector(".ball26");busy26(1750);
 play26(document.querySelector("#strip15 .head15"),[{opacity:0,transform:"translateX(-22px)"},{opacity:1,transform:"none"}],480);
 document.querySelectorAll("#strip15 .week13>button").forEach((b,i)=>play26(b,[{opacity:0,transform:"translateY(12px) scale(.84)"},{opacity:1,transform:"none"}],560,80+i*48,out29));
 play26(card,[{clipPath:"inset(92% 0 0 0 round 28px)",transform:"translateY(46px)",opacity:0},{opacity:1,offset:.25},{clipPath:"inset(-70px -30px -40px -30px round 28px)",transform:"none",opacity:1}],760,220,out29);
 document.querySelectorAll("#view .side18>*").forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],520,620+i*80,out29));
 if(!m)return;
 roll29(card.querySelector("h2"),420,900);
 card.querySelectorAll(".faces28>*").forEach((e,i)=>play26(e,[{opacity:0,transform:"translateX("+-28*(i+1)+"px)"},{opacity:1,transform:"none"}],560,640+i*60,out29));
 card.querySelectorAll(".ops28 button").forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],460,760+i*70,out29));
 const r=box26(art);if(!r)return;
 play26(art,[{transform:"rotate(104deg)",opacity:0,easing:out29},{opacity:1,offset:.15},{transform:"rotate(34deg)",offset:.48,easing:"cubic-bezier(.6,0,.9,.6)"},{transform:"rotate(-6deg)",offset:.66,easing:"cubic-bezier(.2,.7,.3,1)"},{transform:"rotate(12deg)"}],1200,340);
 const hit=[r.left+r.width*.36,r.top+r.height*.36],t=1090;ball29([-40,hit[1]-90],hit,{peak:60,dur:560,delay:t-560,s1:1,spin:420});
 if(rest){play26(rest,[{opacity:0},{opacity:0}],t+560);ball29(hit,mid29(box26(rest)),{peak:26,dur:560,delay:t,s1:1,spin:-320})}else ball29(hit,[-60,hit[1]-150],{peak:40,dur:560,delay:t,s1:.8})
}

/* ---------- van scherm naar scherm ---------- */
function look29(){
 const o={who:new Set([...document.querySelectorAll("#card15:not(.under26) .faces28 [data-who]")].map(e=>e.dataset.who)),seats:new Map,ticket:!!document.querySelector("#view .tkt28"),days:new Map,groups:null,state29:new Map};
 for(const e of document.querySelectorAll(".courtScene25 [data-seat-who]"))if(e.dataset.seatWho)o.seats.set(e.dataset.seatWho,box26(e));
 o.court=box26(document.querySelector(".courtScene25"));
 if(tab!==last26.tab)for(const e of document.querySelectorAll("#strip15 .week13>button,.calendar10 .datebtn")){const id=e.dataset.id||e.dataset.day;if(id&&!o.days.has(id))o.days.set(id,box26(e))}
 if(last26.tab==="costs"&&tab==="costs"){o.groups=new Map;o.kant=document.querySelector(".bills28")?.dataset.kant;for(const g of document.querySelectorAll(".bills28 .billGroup24")){const id=g.querySelector("[data-id]")?.dataset.id;if(id)o.groups.set(id,{el:g,r:box26(g),h:box26(g.closest(".panel")).height,name:g.closest(".panel").querySelector("h3")?.textContent})}for(const b of document.querySelectorAll(".billHead16"))o.state29.set(b.dataset.id,b.querySelector("span:last-child small")?.textContent.replace(/[▴▾\s]+$/,""))}
 return o
}

/* de week vouwt open tot de maand, en weer terug */
function fold29(o,to){
 const cells=[...document.querySelectorAll(to==="planning"?".calendar10 .datebtn":"#strip15 .week13>button")],moves=[];
 for(const e of cells){const a=o.days.get(e.dataset.id||e.dataset.day),b=box26(e);if(a?.width&&b.width&&a.bottom>0&&a.top<innerHeight)moves.push([e,a,b])}
 if(moves.length<4)return false;busy26(760);const flown=new Set(moves.map(x=>x[0]));
 moves.forEach(([e,a,b],i)=>play26(e,[{transformOrigin:"0 0",zIndex:9,transform:"translate3d("+(a.left-b.left)+"px,"+(a.top-b.top)+"px,0) scale("+a.width/b.width+","+a.height/b.height+")"},{transformOrigin:"0 0",zIndex:9,transform:"none"}],520,i*16,soft29));
 if(to==="planning"){const near=moves.at(-1)[2];cells.filter(e=>!flown.has(e)).forEach(e=>{const b=box26(e),d=Math.max(0,b.top-near.top)/b.height;play26(e,[{opacity:0,transform:"translateY(-14px)"},{opacity:1,transform:"none"}],340,340+d*55+b.left*.18,out29)});
  document.querySelectorAll(".cal28>:not(.calendar10),.calendarhead,.gone28").forEach(e=>play26(e,[{opacity:0},{opacity:1}],320,300));[...document.querySelectorAll(".plan28>*")].slice(1).forEach((e,i)=>play26(e,[{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}],420,360+i*70,out29))}
 else{const free=[$("strip15"),document.querySelector("#strip15 .week13")];for(const e of free)e?.style.setProperty("overflow","visible","important");setTimeout(()=>{for(const e of free)e?.style.removeProperty("overflow")},700);play26($("card15"),[{opacity:0,transform:"translateY(70px)"},{opacity:1,transform:"none"}],520,120,out29);document.querySelectorAll("#strip15 .head15,#view .banner23,#view .side18>*").forEach((e,i)=>play26(e,[{opacity:0},{opacity:1}],320,200))}
 return true
}

function tabs29(o,from,to,dir){
 const view=$("view");busy26(260);
 requestAnimationFrame(()=>{if(tab!==to)return;
  if((from==="home"&&to==="planning"||from==="planning"&&to==="home")&&!focusMatch&&fold29(o,to))return;
  if(to==="costs"){busy26(620);const list=[...view.children].flatMap(e=>e.matches(".kosten31")?[e]:[e]).filter(e=>box26(e).top<innerHeight);list.forEach((e,i)=>play26(e,[{opacity:0,transform:"translate3d("+(dir||1)*(70+i*26)+"px,0,0)"},{opacity:1,transform:"none"}],520,i*45,out29));document.querySelectorAll("#view .totals16 b").forEach((e,i)=>roll29(e,140+i*90,720));return}
  play26(view,[{opacity:0,transform:"translate3d("+dir*34+"px,"+(dir?0:12)+"px,0)"},{opacity:1,transform:"none"}],300,0,out29)})
}

/* ---------- baan geboekt: het kaartje komt uit de printer en krijgt een stempel ---------- */
function print29(o){
 const t=document.querySelector("#view .tkt28");if(!t)return;if(box26(t).top<70)window.scrollTo(0,0);
 const r=box26(t),next=t.nextElementSibling,h=next?box26(next).top-r.top:r.height+20,steps=[[0,1],[.2,.8],[.27,.8],[.5,.46],[.57,.46],[.84,.06],[1,0]],T=1150;busy26(T+420);
 play26(t,steps.map(([offset,p])=>({offset,transform:"translate3d(0,"+-h*p+"px,0)",clipPath:"inset("+(h*p-(p?0:40))+"px -30px -40px -30px)"})),T,60,"linear");
 for(let e=next;e;e=e.nextElementSibling)play26(e,steps.map(([offset,p])=>({offset,transform:"translate3d(0,"+-h*p+"px,0)"})),T,60,"linear");
 const c=box26(document.querySelector(".courtScene25"));if(o.court&&c)for(const e of document.querySelectorAll(".courtScene25 [data-seat-who]")){const a=o.seats.get(e.dataset.seatWho),b=box26(e);if(a){const dx=a.left-o.court.left-b.left+c.left,dy=a.top-o.court.top-b.top+c.top;if(Math.hypot(dx,dy)>3)play26(e,[{translate:dx+"px "+dy+"px"},{translate:"0 0"}],620,60,soft29)}}
 const s=t.querySelector(".top28 small");play26(s,[{opacity:0,transform:"rotate(-16deg) scale(2.7)",easing:"cubic-bezier(.6,0,1,.6)"},{opacity:1,transform:"rotate(-5deg) scale(1)",offset:.62},{opacity:1,transform:"rotate(-5deg) scale(1)",offset:.8,easing:"ease-out"},{opacity:1,transform:"none"}],360,T+40,"linear");setTimeout(buzz14,T+260)
}

/* ---------- betalen ---------- */
function strike29(row,delay=0,stay=620){
 const i=document.createElement("i");i.className="strike29";row.style.position="relative";row.append(i);after29(play26(i,[{transform:"scaleX(0)",opacity:1},{transform:"none",opacity:1,offset:.42,easing:"linear"},{transform:"none",opacity:1,offset:.8},{transform:"none",opacity:0}],stay,delay,soft29,"both"),()=>i.remove())
}

/* na elke verversing: wat is er veranderd? */
function news29(o,last,now,before){
 const same=last.tab===now.tab&&last.focus===now.focus;
 if(!same)return;
 if(tab==="costs")return money29(o);
 if(now.focus){
  if(!o.ticket&&document.querySelector("#view .tkt28"))return print29(o);
  if(o.seats.size&&performance.now()-ready29>2500)for(const e of document.querySelectorAll(".courtScene25 [data-seat-who]")){const u=e.dataset.seatWho;if(!u||o.seats.has(u))continue;const av=e.querySelector(".avatar")||e,b=box26(av);if(b.bottom<0||b.top>innerHeight)continue;busy26(960);for(const a of e.getAnimations())a.cancel();ball29(mid29(b),[innerWidth+40,Math.max(40,b.top-190)],{peak:80,dur:620,spin:620});play26(e,[{opacity:0,scale:".5"},{opacity:0,scale:".5",offset:.22},{opacity:1,scale:"1.06",offset:.7},{opacity:1,scale:"1"}],720,0,out29);break}
  return}
 const card=card26();if(!card||!before.old||before.day!==now.day)return;
 if(before.mine&&!card.querySelector('.faces28 [data-who="'+uid+'"]'))return leave29(before);
 if(performance.now()-ready29<2500&&!stap37||!before.mine&&card.querySelector('.faces28 [data-who="'+uid+'"]'))return;
 for(const e of card.querySelectorAll(".faces28 [data-who]"))if(e.dataset.who!==uid&&!o.who.has(e.dataset.who)){const c=box26(card);if(c.top<innerHeight&&c.bottom>0)land29(e,[innerWidth+36,Math.max(40,c.top-10)],golf37(before.state,card.dataset.state)?before.tone:"",{swing:false,peak:60,was:before.state});break}
}

function turn29(e,dur,delay=0){const[,,a,b]=e.children;play26(a,[{transform:"rotateX(0)",filter:"brightness(1)"},{transform:"rotateX(-90deg)",filter:"brightness(.8)"}],dur*.45,delay,"ease-in","both");return play26(b,[{transform:"rotateX(90deg)",filter:"brightness(.85)"},{transform:"rotateX(0)",filter:"brightness(1)"}],dur*.55,delay+dur*.45,"ease-out","both")}

function flip29(el,old){
 const r=box26(el),p=el.closest(".side23"),q=box26(p),e=flap29(old,el.textContent,[r.width+34,r.height+8],getComputedStyle(el),"#4a2b52");
 e.style.left=r.left-q.left-17+"px";e.style.top=r.top-q.top-4+"px";p.style.position="relative";p.append(e);play26(el,[{opacity:0},{opacity:0}],338);after29(turn29(e,340),()=>e.remove())
}

/* na elke ronde schuiven de spelers zelf naar hun nieuwe partner */
function ghost29(av,a,b,delay,dur,lift){
 const g=av.cloneNode(true),cs=getComputedStyle(av);Object.assign(g.style,{position:"fixed",left:b.left+"px",top:b.top+"px",width:b.width+"px",height:b.height+"px",margin:0,zIndex:200010,display:"grid",placeItems:"center",borderRadius:"50%",overflow:"hidden",border:cs.border,background:cs.background,color:cs.color,font:cs.font});document.body.append(g);
 const f=[];for(let i=0;i<=14;i++){const u=i/14,k=u<.5?4*u**3:1-(-2*u+2)**3/2;f.push({transform:"translate3d("+(a.left-b.left)*(1-k)+"px,"+((a.top-b.top)*(1-k)+lift*Math.sin(Math.PI*k))+"px,0) scale("+(1+.14*Math.sin(Math.PI*k))+")"})}
 play26(av,[{opacity:0},{opacity:0}],dur+delay);after29(play26(g,f,dur,delay,"linear","both"),()=>g.remove())
}

function point29(box){
 const b=box&&livePage16&&courtBy16(livePage16);if(!b)return prev29=null;const s=read16(b),sides=[...box.querySelectorAll(".pair23 .side23")];if(sides.length<2)return prev29=null;
 const nums=sides.map(x=>x.querySelector("strong")),now={key:livePage16,txt:nums.map(x=>x.textContent),n:s.log.length,p:tally16(s).p,done:s.done},o=prev29;prev29=now;
 if(!o||o.key!==now.key||calm26()||now.done||o.n===now.n&&o.p.join()===now.p.join())return;
 const mix=o.p.join()!==now.p.join()&&now.n>0,up=now.n===o.n+1;busy26(mix?820:400);
 nums.forEach((e,i)=>{if(o.txt[i]!==now.txt[i])flip29(e,o.txt[i])});
 if(up){const i=s.log.at(-1)==="A"?0:1,a=box26(sides[1-i]),t=box26(sides[i]),y=box26(nums[i]).bottom+16;ball29([a.left+a.width/2,a.top+a.height/2],[t.left+t.width/2,y],{peak:a.left===t.left?20:64,dur:420,s0:.7,s1:.62,spin:i?420:-420})}
 if(mix){const avs=sides.flatMap(x=>[...x.querySelectorAll(".faces23 .avatar")]),rs=avs.map(box26);if(avs.length===4)now.p.forEach((u,i)=>{const j=o.p.indexOf(u);if(j>=0&&j!==i)ghost29(avs[i],rs[j],rs[i],60,720,i%2?-34:34)});sides.forEach(x=>{const n=x.querySelector(".faces23")?.nextSibling,e=n?.nodeType===1?n:null;play26(e,[{opacity:0},{opacity:1}],260,520)})}
}

function draw29(from){
 const els=[...document.querySelectorAll(".teams27 [data-who29]")];if(calm26()||!from.size||els.length<4)return;const to=els.map(box26),cx=(to[0].left+to[2].right)/2,cy=(to[0].top+to[1].bottom)/2,T=1050;busy26(T+60);
 els.forEach((e,i)=>{const a=from.get(e.dataset.who29)||to[i],b=to[i],ax=mid29(a),bx=mid29(b),h0=Math.atan2((ax[1]-cy)*2.2,ax[0]-cx),h1=Math.atan2((bx[1]-cy)*2.2,bx[0]-cx),turn=h1-h0+Math.PI*2*(h1<h0?2:1),f=[];
  for(let k=0;k<=30;k++){const u=k/30,w=u<.5?2*u*u:1-(-2*u+2)**2/2,hk=h0+turn*w,edge=Math.sin(Math.PI*u),R=sum29(Math.hypot(ax[0]-cx,ax[1]-cy),Math.hypot(bx[0]-cx,bx[1]-cy),u),x=sum29(sum29(ax[0],bx[0],u),cx+Math.cos(hk)*92,Math.min(1,edge*1.7)),y=sum29(sum29(ax[1],bx[1],u),cy+Math.sin(hk)*38,Math.min(1,edge*1.7)),d=Math.sin(hk)*Math.min(1,edge*1.7);f.push({offset:u,zIndex:20+Math.round(d*9),transform:"translate3d("+(x-bx[0])+"px,"+(y-bx[1])+"px,0) scale("+(1+.11*d)+")"})}
  e.style.position="relative";play26(e,f,T,0,"linear")});
 document.querySelectorAll(".pair23 .side23>span").forEach(e=>play26(e,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],320,T-120,out29))
}

/* ---------- uitslag: van onder naar boven, de winnaar als laatste ---------- */
function reveal29(img,rows){
 if(calm26())return;if(!img.naturalWidth){img.style.visibility="hidden";const go=()=>{img.style.visibility="";if(img.isConnected&&img.naturalWidth)reveal29(img,rows)};img.decode().then(go,go);return}
 const host=img.parentElement;host.style.position="relative";const w=img.offsetWidth,h=img.offsetHeight;if(!w||!h)return;
 const box=document.createElement("div");box.className="reveal29";box.setAttribute("aria-hidden","true");box.style.cssText="left:"+img.offsetLeft+"px;top:"+img.offsetTop+"px;width:"+w+"px;height:"+h+"px;border-radius:"+getComputedStyle(img).borderRadius;
 const X=x=>x/10.8+"%",Y=y=>y/13.5+"%",part=(poly,z=1)=>{const c=img.cloneNode();c.alt="";c.style.cssText="position:absolute;inset:0;width:100%;height:100%;margin:0;z-index:"+z+";clip-path:polygon("+poly.map(([x,y])=>X(x)+" "+Y(y)).join(",")+")";box.append(c);return c},rect=(x,y,a,b)=>[[x,y],[a,y],[a,b],[x,b]];
 const paper=document.createElement("i");paper.style.cssText="position:absolute;left:"+X(48)+";top:"+Y(680)+";width:"+X(984)+";height:"+Y(496)+";border-radius:"+w*.044+"px;background:#fff";
 const foot=part(rect(0,1176,1080,1350)),date=part(rect(0,60,600,128)),title=part(rect(0,130,628,292),3),name=part(rect(0,296,596,368),3),face=part(rect(0,368,596,640),3),art=part([[640,0],[1080,0],[1080,672],[600,672],[600,440],[640,440]],2);box.append(paper);
 const lines=Array.from({length:rows},(_,i)=>part(rect(48,i?690+i*110:680,1032,i===rows-1?1176:800+i*110),4));host.append(box);img.style.visibility="hidden";
 play26(box,[{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"none"}],380,0,out29);for(const e of [foot,date])play26(e,[{opacity:0},{opacity:1}],300,220);
 lines.forEach((e,i)=>play26(e,[{opacity:0,transform:"translateX(54px)"},{opacity:1,transform:"none"}],440,320+(rows-1-i)*190,out29));const t=320+rows*190+60;
 play26(art,[{opacity:0,transform:"translateX(56%) rotate(26deg)"},{opacity:1,offset:.2},{opacity:1,transform:"none"}],720,t-120,out29);play26(title,[{opacity:0,transform:"translateX(-60px)"},{opacity:1,transform:"none"}],520,t,out29);
 face.style.transformOrigin="17% 37%";play26(name,[{opacity:0},{opacity:1}],320,t+260);after29(play26(face,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"none"}],560,t+130,out29),()=>{img.style.visibility="";box.remove()});setTimeout(buzz14,t+130)
}

function versie35(tekst){const v=(tekst.match(/version13">PadelMaten ([\d.]+)/)||[])[1];return v?parseInt(v):0}

/* terug in de app: nieuwe dag tonen, en een nieuwe versie openen als je nergens mee bezig bent */
let dag35=today(),keek35=Date.now(),klok35=0;
function dagWissel35(){
 const nu=today();if(nu===dag35||!loaded||booting30)return;const was=dag35;dag35=nu;
 if(selectedDay&&selectedDay<nu&&selectedDay>=was)selectedDay="";if(guestDay<nu)guestDay="";if(week13<nu)week13="";
 if(!bezig35())render()
}
function bezig35(){return $("modal").open||!!livePage16||busyc>0||!!edit13||[...wens36.values()].some(w=>!w.klaar&&!w.wacht)||!!document.activeElement?.matches?.("input,textarea,select")}
async function kijkVersie35(){
 if(!online||!loaded||booting30||document.hidden||geenNet()||Date.now()-keek35<300000)return;keek35=Date.now();
 try{
  const t0=Date.now(),r=await fetch(location.pathname,{cache:"no-store"});if(!r.ok)return;const tekst=await r.text(),v=versie35(tekst);
  const d=Date.parse(r.headers.get("date")||"")+(+r.headers.get("age")||0)*1000,scheef=Math.round((t0-d)/60000);
  if(Math.abs(scheef)>=10&&!klok35){klok35=1;notice("De klok van je telefoon loopt "+(Math.abs(scheef)>=120?Math.round(Math.abs(scheef)/60)+" uur":Math.abs(scheef)+" minuten")+(scheef>0?" voor":" achter")+". Zet de tijd op automatisch, anders klopt de planning niet.")}
  if(v>+VERSIE)werkBij36(v)
 }catch{}
}
setTimeout(()=>{keek35=0;kijkVersie35()},12000);setInterval(dagWissel35,20000);setInterval(kijkVersie35,1800000);
for(const ev of ["pageshow","focus"])window.addEventListener(ev,()=>{dagWissel35();kijkVersie35()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){dagWissel35();kijkVersie35()}});

async function load29(){
 if(!online||window.PM29_DEMO)return new Promise(r=>setTimeout(r,1500));
 const nope="Geen verbinding. Probeer het zo nog eens.",t0=performance.now();
 const text=await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error(nope)),9000);
  Promise.all([fetch(location.pathname,{cache:"no-store"}).then(r=>r.ok?r.text():""),groupRef.collection("matches").limit(1).get({source:"server"})]).then(([x])=>{clearTimeout(t);ok(x)},()=>{clearTimeout(t);no(Error(nope))})});
 await new Promise(r=>setTimeout(r,Math.max(0,950-performance.now()+t0)));
 /* staat er een nieuwe versie klaar, dan meteen die openen */
 const v=versie35(text);if(v&&v!==+VERSIE)herlaad36()
}
