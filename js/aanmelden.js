"use strict";
/* Het openingsscherm, aanmelden, registreren, en welkom terug na een week */

const startPM=$('welcome27'),panel20=$('progress27'),skip20=$('skip27'),dock27=$('dock27'),body27=$('body27');
const logo20=painter20('#brand20 canvas'),screen20=painter20('#ink27');
const sent31=new Map();
let ra20=0,leaving20=false,choice20=false,busy27=false;
/* wat iemand al heeft ingevuld blijft staan als hij een stap teruggaat */
let step27='',email29='',name27='',secret27='';

/* ---------- na een week niet geopend: opnieuw aanmelden ---------- */
const WEEK46=7*86400000,open46=()=>{try{return Number(localStorage.getItem("pm-open46"))||0}catch{return 0}};
const teLang46=()=>{const t=open46();return t>0&&Date.now()-t>WEEK46};
let geteld46=0;

/* elke keer dat je de app opent begint de week opnieuw */
function tel46(){
 if(!online||!personal()||teLang46())return;
 geteld46=Date.now();try{localStorage.setItem("pm-open46",String(geteld46))}catch{}
}

/* de telefoon onthoudt wie je bent, zodat alleen je pincode nog nodig is */
function wie46(){try{const w=JSON.parse(localStorage.getItem("pm-wie46")||"null");return w?.uid&&w.groep===group?w:null}catch{return null}}
function zetWie46(w){try{if(w)localStorage.setItem("pm-wie46",JSON.stringify(w));else localStorage.removeItem("pm-wie46")}catch{}}
function wieNu46(user){
 const oud=wie46(),p=people[user.uid],soort=x=>!!user.providerData?.some(v=>v.providerId===x),foto=p?photo131(user.uid)||(!p.avatar?photoSafe(p.photo):""):"";
 return {groep:group,uid:user.uid,naam:p?.name||(oud?.uid===user.uid?oud.naam:"")||user.displayName||"",foto:foto||(!p&&oud?.uid===user.uid?oud.foto:"")||"",mail:user.email||"",pin:soort("password"),google:soort("google.com")}
}
function onthoudWie46(){if(online&&authUser&&!authUser.isAnonymous&&active()&&!wie46()?.ander)zetWie46(wieNu46(authUser))}

/* meldingen blijven aan: daarom gaat alleen de aanmelding weg, niet de koppeling voor meldingen */
async function sluit46(user,auth){zetWie46({...wieNu46(user),dicht:true});try{localStorage.removeItem("pm-open46")}catch{}await auth.signOut()}
const dicht46=()=>{const w=wie46();return w?.dicht&&!w.ander?w:null};

/* een ander op deze telefoon hoort de meldingen van de vorige niet te krijgen */
async function laatLos46(){
 const w=wie46();if(!w)return;zetWie46({groep:w.groep,uid:w.uid,dicht:true,ander:true});await wisStand();
 try{if("Notification" in window&&Notification.permission==="granted"){if(!window.PADEL_PUSH_CONFIG)await loadScript('./push-config.js?v=10');await initMessaging();const sw=await navigator.serviceWorker?.getRegistration?.("./");if(sw)await messaging.getToken({vapidKey:window.PADEL_PUSH_CONFIG?.vapidKey,serviceWorkerRegistration:sw});await messaging.deleteToken()}zetWie46(null)}catch{}
}
let wissel46=null;
async function begin46(user){
 const w=wie46();
 if(!user||user.isAnonymous){/* de baan van het openingsscherm alvast klaarzetten */if(!dicht46()&&typeof Image==='function')for(const x of ['gras47','lijn47h','lijn47v','racket38','schaduw47','bal47'])new Image().src='assets/'+x+'.webp';return}
 if(w&&w.uid!==user.uid)await laatLos46();
 else if(w?.dicht){delete w.dicht;delete w.ander;zetWie46(w)}
 tel46()
}

document.addEventListener("visibilitychange",()=>{
 if(document.hidden||!online||!personal()||navigator.onLine===false)return;
 if(teLang46())location.reload();else tel46()
});
document.addEventListener("pointerdown",()=>{if(geteld46&&Date.now()-geteld46>3600000)tel46()},true);

/* ---------- het scherm ---------- */
const startStap46=()=>dicht46()?'terug':'welcome';
const verhuist46=()=>!!migrationProfile?.name||root?.adminUid===uid&&!personal();
const TERUG46={mail:'welcome',pin:'mail',naam:'pin',login:'welcome',scherm:'welcome',legacy:'forgot',plek:'foto',werkt:'plek',dagen:'werkt',meld:'dagen',klaar:'meld'};

function clear27(){email29='';secret27='';name27='';body27.innerHTML=''}

function fail27(message){
 const el=$('error27');if(!el)return
 el.classList.toggle('stil46',message==='Even geduld…');el.textContent=message
 if(message!=='Even geduld…'&&motion14()&&el.animate)el.animate([{translate:'-4px'},{translate:'4px'},{translate:'0px'}],{duration:120,iterations:2})
}

/* de eerste keer: het logo schuift naar zijn plek en de baan komt tevoorschijn */
function verschijn46(){
 const van=startPM.querySelector('.mark27'),a=van.getBoundingClientRect(),stil=!motion14()||!van.animate;
 step27='';choice20=true;dock27.hidden=false;startPM.classList.add('ready');page27(startStap46());const hoog=startPM.querySelector('.in47');
 const naar=body27.querySelector('.logo46'),b=naar?.getBoundingClientRect();if(stil||!b?.width||!a.width)return;
 const tijd={duration:680,easing:'cubic-bezier(.3,.7,.1,1)'},maat=b.width/a.width;
 startPM.classList.add('komt46');
 if(getComputedStyle(startPM.querySelector('.land27')).display!=='none')hoog.animate([{transform:'translate3d(0,-130vh,0) rotate(-50deg)'},{transform:'translate3d(0,14px,0) rotate(5deg)',offset:.62},{transform:'translate3d(0,-5px,0) rotate(-1.5deg)',offset:.82},{transform:'none'}],{duration:1000,delay:120,fill:'backwards',easing:'ease-out'}),startPM.querySelector('.land27').animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],tijd);
 for(const el of [...body27.querySelectorAll('#body27>:not(.kop46,.logo46)'),skip20])el.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:380,delay:260,easing:'ease-out',fill:'backwards'});
 /* het logo staat met zijn midden op de plek; dat telt mee bij het verkleinen */
 van.animate([{translate:'0 0',scale:1},{translate:(b.left+b.width/2-a.left-a.width*(1-maat/2))+'px '+(b.top+b.height/2-a.top-a.height*(1-maat/2))+'px',scale:maat}],{...tijd,fill:'forwards'}).finished.catch(()=>{}).then(()=>startPM.classList.remove('komt46'))
}

function open27(step){
 if(!startPM.open){startPM.showModal();clear27();screen20(3);choice20=true;startPM.classList.add('ready');dock27.hidden=false}
 page27(step)
}

/* zes vakjes, met er onzichtbaar overheen één gewoon invulveld: plakken en de sleutelhanger blijven werken */
const pinVak46=(naam,label,soort)=>'<div class="pin46"><label for="pin-'+naam+'">'+label+'</label><button type="button" class="toon46" aria-pressed="false" aria-label="Toon '+label.toLowerCase()+'">Toon</button><div class="vak46"><input id="pin-'+naam+'" name="'+naam+'" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="'+soort+'" required>'+'<i aria-hidden="true"></i>'.repeat(6)+'</div></div>';
const mailVak46=chips=>'<label for="mail46">E-mailadres</label><input id="mail46" class="veld46" name="email" type="email" inputmode="email" autocomplete="'+(chips?'email':'username')+'" autocapitalize="none" spellcheck="false" maxlength="254" value="'+E(email29)+'" required>'+(chips?'<div class="chips46" aria-label="Maak je adres af">'+['gmail.com','outlook.com','icloud.com'].map(x=>'<button type="button" data-chip="'+x+'">'+x+'</button>').join('')+'</div>':'');

function tekenPin46(el){
 const n=el.value.length,open=el.type==='text',hier=document.activeElement===el
 el.parentElement.querySelectorAll('i').forEach((v,i)=>{v.className=(i<n?'vol46':'')+(hier&&i===Math.min(n,5)?' hier46':'');v.textContent=open&&i<n?el.value[i]:''})
}

function page27(step){
 const vorige=step27,oud=migrationProfile?.name||'',verhuist=verhuist46(),w=dicht46()
 if(step==='terug'&&!w)step='welcome'
 if(!['mail','pin','naam'].includes(step))secret27=''
 step27=step;startPM.scrollTop=0;startPM.classList.toggle('form27',step!=='welcome')
 skip20.hidden=step!=='welcome'
 const btn=(label,key,cls='s46')=>'<button type="button" class="'+cls+'" data-to="'+key+'">'+label+'</button>',
 next=t=>'<button type="submit" class="go27">'+t+'</button>',
 vak=h=>'<div class="k46">'+h+'</div>',
 kop=(t,p)=>'<h1>'+t+'</h1>'+(p?'<p>'+p+'</p>':''),
 nr=STAPPEN47.indexOf(step),profiel=step==='klaar'||nr>2,geenTerug=['terug','foto'].includes(step),deel=step==='klaar'?100:(nr+1)/8*100,deelWas=vorige==='klaar'?100:(STAPPEN47.indexOf(vorige)+1)/8*100
 let html=step==='welcome'?'<canvas class="logo46" width="940" height="260" role="img" aria-label="PadelMaten"></canvas><p>Samen padellen, zonder geregel.</p>':
  '<div class="kop46">'+(geenTerug?'<span></span>':'<button type="button" class="t46" data-to="back" aria-label="Terug">'+pijl31(true)+'</button>')+'<canvas class="logo46" width="940" height="260" role="img" aria-label="PadelMaten"></canvas><span></span></div>'+
  (nr>=0||step==='klaar'?'<div class="balk47" aria-hidden="true"><i style="width:'+deel+'%"></i><b style="left:'+deel+'%"></b></div>'+(nr>=0?'<small class="sn46">'+(nr<3?'Stap '+(nr+1)+' van 3':'Jouw profiel, '+(nr-2)+' van 5')+'</small>':''):'')
 if(step==='welcome')html+=wegZin45()+(ios26()?btn('Zet op je beginscherm','scherm','go27')+'<p class="hint36">Doe dit eerst, dan opent PadelMaten als een app.</p>'+btn('Aanmelden','login'):btn('Aanmelden','login','go27'))+btn('Nieuw hier? Registreren','mail')
 if(step==='scherm')html+=kop('Op je beginscherm')+vak(stappen36())+'<p>Daarna open je PadelMaten met het nieuwe icoon en meld je je daar aan.</p>'+btn('Doorgaan zonder icoon','welcome')
 if(step==='mail')html+=kop('Wat is je <span class="heel46">e-mailadres?</span>',verhuist?'Er staat al een profiel op deze telefoon. Maak het hier af en je houdt je avonden.':'Hiermee meld je je aan.')+'<form id="form27" novalidate>'+vak(mailVak46(true))+next('Verder')+'</form>'+btn(verhuist?'Google koppelen':'Verder met Google',verhuist?'link':'google')+btn('Ik heb al een account','login','x46')
 if(step==='pin')html+=kop('Kies een pincode','Zes cijfers die je goed onthoudt.')+'<form id="form27" novalidate>'+vak('<input type="hidden" name="email" autocomplete="username" value="'+E(email29)+'">'+pinVak46('pin','Pincode','new-password')+pinVak46('confirmPin','Nog een keer','new-password'))+next('Verder')+'</form>'
 if(step==='naam')html+=kop('Hoe heet je?','Zo zien je maten je in de planning.')+'<form id="form27" novalidate>'+vak('<label for="naam46">Je naam of bijnaam</label><input id="naam46" class="veld46" name="name" maxlength="40" autocomplete="name" value="'+E(name27||oud)+'" required>')+(verhuist?'':'<div class="k46 let46">'+ic28('check',28)+'<p>De beheerder laat je daarna toe. Maak intussen alvast je profiel af.</p></div>')+next(verhuist?'Klaar':'Vraag toegang')+'</form>'
 if(step==='login')html+=kop('Aanmelden','Vul je e-mailadres en pincode in.')+'<form id="form27" novalidate>'+vak(mailVak46(false)+pinVak46('pin','Pincode','current-password'))+next('Aanmelden')+'</form>'+btn('Verder met Google','google')+btn('Pincode vergeten?','forgot','x46')+btn('Nieuw hier? Registreren','mail','x46 grijs46')
 if(step==='legacy')html+=kop('Oude loginnaam','Gebruik je eerste loginnaam en pincode. Koppel daarna je e-mailadres in je profiel.')+'<form id="form27" novalidate>'+vak('<label for="naam46">Loginnaam</label><input id="naam46" class="veld46" name="name" maxlength="40" autocomplete="username" value="'+E(rememberedName())+'" required>'+pinVak46('pin','Pincode','current-password'))+next('Aanmelden')+'</form>'
 if(step==='terug')html+=(w.foto?'<img class="foto46" src="'+E(w.foto)+'" alt="" referrerpolicy="no-referrer">':'<span class="foto46" aria-hidden="true">'+E((w.naam||'P').trim().slice(0,1).toUpperCase())+'</span>')+'<div class="mid46">'+kop('Hoi '+E((w.naam||'').split(' ')[0]||'daar'),'Je was er even niet. '+(w.pin?'Vul je pincode in.':'Meld je weer aan met Google.'))+'</div>'+
  (w.pin?'<form id="form27" novalidate>'+vak(pinVak46('pin','Pincode','current-password'))+next('Aanmelden')+'</form>':'')+(w.google||!w.pin?btn('Verder met Google','google',w.pin?'s46':'go27'):'')+(w.pin?btn('Pincode vergeten?','forgot','x46'):'')+btn('Ik ben iemand anders','ander','x46 grijs46')
 if(step==='forgot')html+=kop('Pincode vergeten?','Je krijgt een mail met een link. Daarmee kies je een nieuwe pincode van zes cijfers.')+'<form id="form27" novalidate>'+vak(mailVak46(false))+next('Stuur de link')+'</form>'+btn('Verder met Google','google')+btn('Oude loginnaam gebruiken','legacy','x46 grijs46')
 if(step==='sent')html+=kop('Kijk in je mail','We hebben een link gestuurd naar <b>'+E(email29)+'</b>. Kies daar zes cijfers, ook als er wachtwoord staat.')+vak('<p>Geen mail? Kijk bij je ongewenste mail. Of controleer of dit het adres van je account is.</p>')+btn('Naar aanmelden',w?'terug':'login','go27')+btn('Ander adres','forgot')
 if(profiel)html+=stapHtml47(step,{kop,vak})
 body27.innerHTML=html+'<div role="alert" id="error27"></div>'
 body27.querySelector('.go27')?.before($('error27'))
 for(const l of body27.querySelectorAll('.logo46'))if(l.getContext?.('2d')?.setTransform)painter20(l)(3)
 if(profiel)naStap47(step)
 plaats47()
 body27.querySelectorAll('.vak46 input').forEach(tekenPin46)
 if(vorige&&motion14()&&body27.animate){
  const terug=TERUG46[vorige]===step||step==='welcome'
  if(step==='welcome'||vorige==='welcome')body27.animate([{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'})
  else for(const el of body27.children)if(!el.matches('.kop46,.balk47'))el.animate([{opacity:0,translate:(terug?-26:26)+'px 0'},{opacity:1,translate:'0 0'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'})
  /* het balletje rolt mee naar de volgende stap */
  const balk=body27.querySelector('.balk47');if(balk&&deelWas>=0&&deelWas!==deel){const o={duration:620,easing:'cubic-bezier(.4,0,.2,1)'},d=(deel-deelWas)*3.2;balk.firstChild.animate([{width:deelWas+'%'},{width:deel+'%'}],o);balk.lastChild.animate([{left:deelWas+'%',transform:'rotate('+-d+'deg)'},{translate:'0 -13px',offset:.28},{translate:'0 0',offset:.55},{translate:'0 -5px',offset:.72},{left:deel+'%',transform:'none',translate:'0 0'}],o)}
 }
 /* bij het openen niet meteen het toetsenbord erbij */
 const veld=vorige&&[...body27.querySelectorAll('.veld46,.vak46 input')].find(x=>!x.value)||(vorige&&body27.querySelector('.veld46')),focus=veld||body27.querySelector('h1')||(vorige&&body27.querySelector('button'))
 if(focus?.focus){if(focus.tagName==='H1')focus.tabIndex=-1;focus.focus({preventScroll:true})}
}

async function request27(fn){
 if(busy27)return
 if(!root){fail27('De groep is nog niet bereikbaar. Probeer het zo opnieuw.');return}
 busy27=true;body27.inert=true;skip20.disabled=true;fail27('Even geduld…')
 try{await fn();if($('error27'))fail27('')}catch(e){
  for(const p of body27.querySelectorAll('.vak46 input'))if(['login','terug','legacy'].includes(step27)){p.value='';tekenPin46(p)}
  fail27(['auth/invalid-login-credentials','auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(e.code)?(step27==='terug'?'Deze pincode klopt niet. Probeer het nog een keer.':step27==='legacy'?'Je loginnaam of pincode klopt niet.':'Je e-mailadres of pincode klopt niet.'):e.message||'Dat lukt nu niet. Probeer het opnieuw.')
 }finally{busy27=false;body27.inert=false;skip20.disabled=false}
}

/* gelukt: het scherm blijft staan tot de app opnieuw is geladen */
const klaar46=()=>personal()?new Promise(()=>{}):undefined;

async function registreer46(name){
 if(!migrationReady)throw Error('Je gegevens worden nog opgehaald. Probeer het zo opnieuw.')
 const oud=migrationProfile?.name||'';name=normalizedName(name);name27=name
 if(localNameConflict(nameKey(name),uid))throw Error('Deze naam is al in gebruik. Kies een andere naam, bijvoorbeeld met je achternaam erbij.')
 authMode='register'
 /* is het inloggen al gelukt maar de naam nog niet, dan hoeft alleen de naam nog */
 try{if(!personal())await authenticate({email:email29,name,pin:secret27,confirmPin:secret27,flow22:true});else await ensureProfile(name)
  if(oud&&oud!==name)await claimProfile(uid,name,{})}
 catch(e){
  if(e.code==='auth/email-already-in-use'||e.code==='auth/credential-already-in-use'){authMode='login';page27('login');throw Error('Dit e-mailadres heeft al een account. Vul je pincode in om je aan te melden.')}
  throw e
 }
 /* wie al een profiel had gaat meteen door; een nieuwe speler maakt zijn profiel af terwijl hij wacht */
 if(oud||(await memberRef().get()).exists){location.reload();await klaar46()}
 tel46();listenSubs();page27('foto')
}

function stuur46(form){
 const data=Object.fromEntries(new FormData(form)),zes=p=>{if(!/^\d{6}$/.test(p))throw Error('Vul zes cijfers in.')}
 if(step27==='mail'){email29=address29(data.email);page27('pin');return}
 if(step27==='pin'){
  zes(data.pin);zes(data.confirmPin)
  if(data.pin!==data.confirmPin){const h=$('pin-confirmPin');h.value='';tekenPin46(h);h.focus();throw Error('De twee pincodes zijn niet gelijk. Vul de tweede nog een keer in.')}
  secret27=newPin29(data);page27('naam');return
 }
 if(step27==='naam')return request27(()=>registreer46(data.name))
 if(step27==='forgot'){email29=address29(data.email);return request27(async()=>{await reset29(email29);page27('sent')})}
 zes(data.pin);authMode='login'
 if(step27==='terug'){const w=dicht46();return request27(async()=>{await authenticate({pin:data.pin,alias46:w.mail});await klaar46()})}
 if(step27==='legacy')return request27(async()=>{await authenticate({...data,legacy:true});await klaar46()})
 email29=address29(data.email);return request27(async()=>{await authenticate({email:email29,pin:data.pin});await klaar46()})
}

function terug46(){
 if(step27==='naam'&&personal())return location.reload()
 if(step27==='foto')return
 if(step27==='welcome'){pmEnter(true);return}
 if(step27==='terug')return
 page27(step27==='forgot'||step27==='sent'?(dicht46()?'terug':'login'):TERUG46[step27]||'welcome')
}

body27.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||busy27)return
 const k=b.dataset.to,mail=body27.querySelector('input[name=email]')
 if(b.dataset.chip){const v=mail.value.split('@')[0].trim();mail.value=v+'@'+b.dataset.chip;email29=mail.value;if(v)body27.querySelector('.go27').focus();else{mail.focus();try{mail.type='text';mail.setSelectionRange(0,0)}catch{}mail.type='email'}return}
 if(b.classList.contains('toon46')){const p=b.parentElement.querySelector('input'),open=p.type==='password';p.type=open?'text':'password';b.textContent=open?'Verberg':'Toon';b.setAttribute('aria-pressed',String(open));tekenPin46(p);return}
 if(!k)return
 if(mail&&step27!=='pin')email29=mail.value
 if(k==='google'||k==='link'){request27(async()=>{await googleLogin(k==='link'?'link':'login',dicht46());await klaar46()});return}
 if(k==='back')return terug46()
 if(k==='ander'){request27(async()=>{await laatLos46();clear27();page27('welcome')});return}
 if(k==='forgot'&&!email29){const m=dicht46()?.mail||'';if(!m.endsWith('.invalid'))email29=m}
 page27(k)
});
body27.addEventListener('submit',e=>{
 e.preventDefault();e.stopPropagation();if(busy27)return
 try{stuur46(e.target)}catch(err){fail27(err.message)}
});
body27.addEventListener('input',e=>{
 const p=e.target;if(!p.parentElement?.classList.contains('vak46')){if($('error27')?.textContent)fail27('');return}
 p.value=p.value.replace(/\D/g,'').slice(0,6);tekenPin46(p);if(p.value&&$('error27')?.textContent)fail27('')
 if(p.value.length<6||busy27)return
 /* zes cijfers: vanzelf door, want op het cijfertoetsenbord zit geen knop */
 const volgende=[...body27.querySelectorAll('.vak46 input')].find(x=>x.value.length<6);if(volgende){volgende.focus();return}
 const mail=body27.querySelector('#mail46'),naam=body27.querySelector('#naam46');if(mail){try{address29(mail.value)}catch{return}}if(naam&&!naam.value.trim())return
 try{stuur46(p.form)}catch(err){fail27(err.message)}
});
for(const s of ['focusin','focusout'])body27.addEventListener(s,e=>{if(e.target.parentElement?.classList?.contains('vak46'))setTimeout(()=>tekenPin46(e.target))});
/* de cursor hoort altijd achteraan */
body27.addEventListener('click',e=>{if(e.target.parentElement?.classList.contains('vak46'))e.target.setSelectionRange?.(6,6)});
skip20.onclick=()=>pmEnter(true);
startPM.addEventListener('cancel',e=>{e.preventDefault();if(choice20&&!busy27)terug46()});

/* ---------- hooghouden: het racket en de bal passen zich aan de vrije ruimte aan ---------- */
function plaats47(){
 const land=startPM.querySelector('.land27'),r=land?.getBoundingClientRect?.();if(!r?.height)return;
 const d=dock27.getBoundingClientRect(),naast=innerWidth>=900&&innerWidth>innerHeight,w=naast?d.left:innerWidth,h=naast?innerHeight:Math.max(120,Math.min(innerHeight,d.top+24)),klein=!naast&&startPM.classList.contains('form27');
 const s=Math.max(.34,Math.min(naast?1.75:1.7,w/(naast?400:365),(h+(klein?170:34))/500)),y=klein?h*.52:Math.max(150*s,h*.5-34*s);
 for(const [k,v] of [['--x',w/2+'px'],['--y',y+'px'],['--s',s]])land.style.setProperty(k,v)
}
window.addEventListener('resize',()=>{if(startPM.open&&startPM.classList.contains('ready'))plaats47()});
