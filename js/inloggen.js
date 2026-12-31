"use strict";
/* Aanmelden, inloggen, pincode en de eerste stappen in de app */

function showAuth(mode){if(!online){pmEnter(false);return}if(!root){notice("De groep is nog niet bereikbaar.");return}if(mode)authMode=mode;else authMode=(migrationProfile?.name||root.adminUid===uid)?"register":"login";open27(authMode==="register"?"mail":dicht46()?"terug":"login")}

function rememberedName(){try{return localStorage.getItem(pinKey)||""}catch{return ""}}

async function accountAlias(name){let n=name.normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("nl-NL");let bytes=new TextEncoder().encode(group+"|"+n),hash=await crypto.subtle.digest("SHA-256",bytes),hex=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("");return hex.slice(0,40)+"@login.padelmaten.invalid"}

function pinFields(f,register){const name=(f.name||"").trim().replace(/\s+/g," "),pin=f.pin;if(!name||name.length>40||!/^\d{6}$/.test(pin))throw Error("Vul je naam en een pincode van zes cijfers in.");if(register){if(pin!==f.confirmPin)throw Error("De pincodes verschillen.");if(/^(\d)\1+$/.test(pin)||"01234567890123456789".includes(pin)||"98765432109876543210".includes(pin))throw Error("Kies een minder voorspelbare pincode.")}return {name,pin}}

function friendlyAuth(e){if(e.code==='auth/user-mismatch')return Error('Dit Google-account hoort bij een ander profiel. Kies het gekoppelde account.');if(e.code==='auth/network-request-failed')return Error('Geen verbinding met Firebase. Controleer je internet en probeer opnieuw.');if(e.code==='auth/weak-password'||e.code==='auth/password-does-not-meet-requirements')return Error('Het wachtwoordbeleid in Firebase accepteert deze pincode niet. Vraag de beheerder om dit te controleren.');if(["auth/email-already-in-use","auth/credential-already-in-use","auth/account-exists-with-different-credential"].includes(e.code))return Error("Deze login hoort bij een ander profiel. Log eerst in op het gewenste bestaande profiel. Accounts worden niet automatisch samengevoegd.");if(["auth/invalid-login-credentials","auth/invalid-credential","auth/wrong-password","auth/user-not-found","auth/invalid-email"].includes(e.code))return Error("Controleer je inloggegevens en probeer het opnieuw.");if(e.code==="auth/operation-not-allowed")return Error("De beheerder moet deze inlogmethode inschakelen in Firebase Authentication.");if(e.code==="auth/unauthorized-domain")return Error("De beheerder moet rutgerk1993.github.io toevoegen als Authorized domain in Firebase.");if(["auth/popup-blocked","auth/popup-closed-by-user","auth/cancelled-popup-request","auth/web-storage-unsupported"].includes(e.code))return Error("Het Google-venster is gesloten of geblokkeerd. Probeer opnieuw in je gewone browser, of gebruik je gekoppelde pincode.");if(e.code==="auth/requires-recent-login")return Error("Log opnieuw in en probeer de koppeling nogmaals.");if(e.code==="auth/too-many-requests")return Error("Te veel pogingen. Wacht even voordat je opnieuw probeert.");return e}

async function authenticate(f){const reg=authMode==="register",legacy=!reg&&f.legacy===true,auth=firebase.auth()
 const name=legacy||reg?pinFields(f,reg).name:"",pin=reg?newPin29(f):f.pin,alias=legacy?await accountAlias(name):f.alias46||address29(f.email)
 if(!/^\d{6}$/.test(pin))throw Error('Vul precies zes cijfers in.')
 auth.languageCode="nl";
 try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
 if(reg){if(!migrationProfile?.name&&root.adminUid!==uid){if(!root.nameClaimsReady)throw Error("De beheerder moet bestaande namen eerst beveiligen.");if(localNameConflict(nameKey(name),uid))throw Error("Deze naam is al in gebruik. Log in of kies een andere naam.");}if(!auth.currentUser?.isAnonymous)throw Error("Je bent al ingelogd.");const user=(await auth.currentUser.linkWithCredential(firebase.auth.EmailAuthProvider.credential(alias,pin))).user;authUser=user;uid=user.uid;await user.getIdToken(true);try{await user.sendEmailVerification()}catch{try{sessionStorage.setItem('pm-mail-retry','1')}catch{}}
 try{await ensureProfile(migrationProfile?.name||name)}catch(e){if(f.flow22)throw e;try{sessionStorage.setItem("padel-profile-error",e.message||"Kies een unieke naam.")}catch{}}}
 else{if(root.adminUid===uid&&auth.currentUser?.isAnonymous&&!confirm("Je staat op het oorspronkelijke beheerdersapparaat. Inloggen op een ander profiel kan je beheerdersrechten op dit apparaat verlaten. Toch doorgaan?"))return;const user=(await auth.signInWithEmailAndPassword(alias,pin)).user;authUser=user;uid=user.uid;await user.getIdToken(true)}
 if(reg&&f.flow22)return; if(name)try{localStorage.setItem(pinKey,name)}catch{}location.reload();
 }catch(e){throw Object.assign(friendlyAuth(e),{code:e.code})}}

async function googleLogin(mode,wie){if(!online)throw Error("Gebruik de groepslink.");const auth=firebase.auth(),current=auth.currentUser,provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account",...(wie?.mail&&!wie.mail.endsWith(".invalid")?{login_hint:wie.mail}:{})});const link=mode==="link";
 if(link&&!current)throw Error("Er is geen profiel om te koppelen.");
 if(!link&&current?.isAnonymous&&root.adminUid===uid&&!confirm("Dit is je oorspronkelijke beheerdersapparaat. Kies liever Google koppelen aan bestaand profiel. Toch inloggen op een ander account?"))return;
 try{const result=link?await current.linkWithPopup(provider):await auth.signInWithPopup(provider);
 if(wie&&result.user.uid!==wie.uid){await auth.signOut();authUser=(await auth.signInAnonymously()).user;uid=authUser.uid;throw Error("Dit is een ander Google-account. Kies het account van "+(wie.naam||"je profiel")+", of tik op Ik ben iemand anders.")}
 authUser=result.user;uid=authUser.uid;await authUser.getIdToken(true);try{await ensureProfile(link&&migrationProfile?.name?migrationProfile.name:authUser.displayName||"")}catch(e){try{sessionStorage.setItem("padel-profile-error",e.message||"Kies een unieke naam.")}catch{}}location.reload()}
 catch(e){throw friendlyAuth(e)}}

async function logout(){forget33();if(!online)return;try{if(!removedAccount101){onthoudPush47();await removePushRegistration()}}catch(e){throw Error("Uitschrijven van meldingen is niet gelukt; probeer opnieuw.")}await wisStand();zetWie46(null);try{localStorage.removeItem("pm-open46")}catch{}await firebase.auth().signOut();location.reload()}

function hasGoogle31(){return !!authUser?.providerData?.some(p=>p.providerId==='google.com')}

function recoverGoogle31(){
 if(!personal()||!hasGoogle31())return
 modal(head("Nieuwe pincode via Google")+'<form class="authform" id="security29" data-op="googlepin"><p>Bevestig straks je identiteit met hetzelfde Google-account. Je oude code is niet nodig.</p>'+['Nieuwe pincode','Herhaal pincode'].map((t,i)=>'<label class="field">'+t+'<input type="password" name="'+(i?'confirmPin':'pin')+'" required inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="new-password"></label>').join("")+'<button type="submit">Bevestigen met Google</button></form>')
 showCode29($('modal'))
}

async function setGoogle31(u,f){
 const pin=newPin29(f)
 if(!hasGoogle31()||!mail29(u))throw Error("Gebruik het gekoppelde Google-account.")
 const id=u.uid,provider=new firebase.auth.GoogleAuthProvider()
 provider.setCustomParameters({prompt:"select_account"})
 const verified=await u.reauthenticateWithPopup(provider)
 if(verified.user.uid!==id||firebase.auth().currentUser?.uid!==id||uid!==id)throw Error('Kies het Google-account van dit profiel.')
 if(password29())await u.updatePassword(pin)
 else await u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(address29(u.email),pin))
 return 'Je nieuwe pincode is opgeslagen. Je kunt Google blijven gebruiken.'
}

/* het logo wordt altijd op precies het aantal beeldpunten van de plek getekend, dan blijft het overal scherp */
function painter20(selector){
let dark=false
const canvas=typeof selector==='string'?document.querySelector(selector):selector,g=canvas.getContext('2d'),cream='#fff7eb',ink='#301723'
function dot(x,y,r,f){g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function path(d,f){g.fillStyle=f;g.fill(new Path2D(d),'evenodd')}
function ease(t){return (1-Math.cos(Math.PI*Math.min(1,Math.max(0,t))))/2}
function racket(x,y,a,s,col,bg,trim,k=1){
g.save();g.translate(x,y);g.rotate(a);g.scale(s,s)
path('M-10 111 L-15 86 Q-17 78 -46 53 Q-67 35 -68 6 L-62 -40 Q-61 -53 -48 -59 L-14 -73 Q0 -78 14 -73 L48 -59 Q61 -53 62 -40 L68 6 Q67 35 46 53 Q17 78 15 86 L10 111 Z M-17 64 Q0 59 17 64 L0 86 Z',col);g.strokeStyle=trim;g.lineWidth=2;
g.save();g.beginPath();g.rect(-80,85-165*k,160,165*k);g.clip()
g.strokeStyle=trim;g.lineWidth=2.3;g.lineCap='round';g.stroke(new Path2D('M-51 26 Q-62 13 -59 -4 L-54 -38 Q-53 -47 -43 -52 L-10 -66 Q0 -70 11 -66 L23 -61'))
path('M36 -57 L53 -45 L58 9 Q58 29 32 49 L10 60 L39 30 Q49 18 48 4 L46 -38 Z',trim)
g.restore()
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)dot(i*21,j*21-9,6.1*ease(k*2-(i+j+2)*.21),bg)
path('M-12 92H12V98H-12Z',trim)
path('M-12 98 H12 L13 151 Q13 156 8 156 H-8 Q-13 156 -13 151 Z','#fffefa');g.strokeStyle='#785773';g.lineWidth=3.5;g.stroke(new Path2D('M-12 98 H12 L13 151 Q13 156 8 156 H-8 Q-13 156 -13 151 Z'))
for(let j of [111,124,137,150])path('M-11 '+j+' l22 -7 v3 l-22 7Z','#c7b9cc')
g.restore()}
function ball(x,y,r,rot,sq){
g.save();g.translate(x,y);g.scale(r*(1+sq),r*(1-sq))
let grad=g.createRadialGradient(-.36,-.45,.07,-.18,-.21,1.22)
grad.addColorStop(0,'#f3fc66');grad.addColorStop(.65,'#c7de25');grad.addColorStop(1,'#93a913')
dot(0,0,1,grad);g.clip();g.rotate(rot)
g.lineWidth=.14;g.strokeStyle='#ffffed'
g.stroke(new Path2D('M-.88 -.79 Q.16 0 -.88 .79 M.88 -.79 Q-.16 0 .88 .79'))
g.restore()}
function render(t,col,accent){

g.font='700 108px system-ui';g.letterSpacing='-5px';g.fillStyle=g.strokeStyle=dark?cream:ink;g.lineWidth=3.4;g.lineJoin='round'
g.save();g.translate(226,0);g.scale(570/g.measureText('PadelMaten').width,1);g.fillText('PadelMaten',0,198);g.strokeText('PadelMaten',0,198);g.restore()
let u=t-1.10,wind=ease((t-.05)/.82),swing=ease((u+.20)/.46),wrist=ease((u+.165)/.48),rest=ease((u-.24)/.76)
let angle=.48+2.52*wind-1.22*swing-.97*wrist-.38*rest+.05*ease((u-1)/.32)
let x=153-84*wind+94*swing-10*rest+11*Math.sin(Math.PI*wind)
let y=141+44*wind-104*swing+60*rest+22*Math.sin(Math.PI*swing)-16*Math.sin(Math.PI*wind)
g.save();g.translate(x,y);g.rotate(angle);g.scale(1-.34*wind+.11*swing+.23*rest,1)
racket(0,0,0,.60,col,dark?"#1b1020":cream,accent);g.restore()
let bx,by,r,spin,sq=0
if(u<0){
bx=202-57*ease((t-.32)/.78);r=17;spin=u*1.9
let h=t-.92
by=h<0?46+135*Math.pow(Math.max(0,t-.46)/.46,2):181-338*h+645*h*h
sq=.16*Math.max(0,1-Math.abs(h)/.04)
by+=sq*r
g.save();g.globalAlpha=(.04+.18*Math.pow(Math.min(1,by/181),4))*ease(-u/.09);g.fillStyle=ink;g.beginPath();g.ellipse(bx,199,11+by*.03,2,0,0,7);g.fill();g.restore()
}else{
let q=Math.min(1,u/.94)
bx=145+681*(1.12*q+.76*q*q-.88*q*q*q);by=141-505*q+547*q*q;r=17-2*q;spin=8*q
sq=.12*Math.max(0,1-Math.abs(u-.94)/.06)
by+=sq*r
}
sq+=.13*Math.max(0,1-Math.abs(u)/.033)
g.globalAlpha=ease(t/.14);ball(bx,by,r,spin,sq);g.globalAlpha=1
}

return t=>{dark=selector==="#brand20 canvas"&&(document.documentElement.getAttribute("data-theme")==="dark");maat47(canvas,g);g.clearRect(0,0,940,260);render(t,dark?'#d3a5ec':'#533356',dark?'#efc5ff':'#e1b5f6')}
}

function maat47(canvas,g){
 const breed=canvas.clientWidth||0,px=Math.min(1880,Math.max(300,Math.round((breed||313)*Math.min(4,window.devicePixelRatio||1)))),h=Math.round(px*260/940);
 if(canvas.width!==px||canvas.height!==h){canvas.width=px;canvas.height=h}
 g.setTransform(px/940,0,0,h/260,0,0)
}
/* ander scherm of andere zoom: opnieuw tekenen */
let logoKlok47=0;
window.addEventListener('resize',()=>{clearTimeout(logoKlok47);logoKlok47=setTimeout(()=>{if(booting30)return;logo20(3);if(startPM.open)for(const l of body27.querySelectorAll('.logo46'))painter20(l)(3)},180)});

function address29(value){
 const mail=String(value||'').trim().toLowerCase()
 if(mail.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)||mail.endsWith('.invalid'))throw Error('Vul een geldig e-mailadres in.')
 return mail
}

function mail29(user=authUser){try{return address29(user?.email)}catch{return ''}}

function password29(){return authUser?.providerData?.some(x=>x.providerId==='password')}

function emailField29(value=''){return '<label class="field">E-mailadres<input name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" value="'+E(value)+'" required></label>'}

function newPin29(f){
 if(!/^\d{6}$/.test(f.pin))throw Error('Kies precies zes cijfers.')
 return pinFields({...f,name:'lid'},true).pin
}

async function reset29(value){
 const mail=address29(value),auth=firebase.auth()
 if(navigator.onLine===false)throw Error('Je bent offline. Maak verbinding om herstel aan te vragen.')
 auth.languageCode='nl'
 const now=Date.now()
 for(const [key,t] of sent31)if(now-t>=60000)sent31.delete(key)
 if(sent31.has(mail))throw Error('Te veel aanvragen. Wacht nog '+Math.ceil((60000-now+sent31.get(mail))/1000)+' seconden en controleer ook je spam.')
 try{await auth.sendPasswordResetEmail(mail)}
 catch(e){if(e.code!=='auth/user-not-found')throw friendlyAuth(e)}
 sent31.set(mail,Date.now())
}

function status30(){
 const mail=mail29(),has=password29()
 return !mail?'Nog geen e-mailadres gekoppeld':!has?'Inloggen met Google':authUser.emailVerified?'E-mailadres bevestigd':'E-mailadres nog niet bevestigd'
}

function security29(){
 const mail=mail29(),has=password29(),google=authUser.providerData?.some(x=>x.providerId==='google.com')
 let out=profileHead10('Inloggen en herstel')+'<section class="panel account30"><small>'+status30()+'</small><h3>'+E(mail||me()?.pinName||me()?.name||'Je profiel')+'</h3>'
 if(!mail)out+='<p>Er is nog geen e-mailadres gekoppeld. Je kunt nu geen herstelmail ontvangen. Blijf ingelogd en koppel je adres aan dit profiel.</p>'+B('E-mailadres koppelen','mail29','','wide')
 else if(!has)out+='<p>Je gebruikt Google. Je kunt ook een pincode instellen voor hetzelfde adres.</p>'+B('Pincode toevoegen','pin29','','wide')
 else{
 if(!authUser.emailVerified)out+='<p>Open de bevestigingslink in je mailbox. Controleer ook je spammap.</p>'+B('Bevestigingsmail sturen','verify29','','wide')
 out+=B('E-mailadres wijzigen','mail29','','outline wide')
 }
 out+=B('Koppeling controleren','refresh30','','outline wide')+'</section>'
 if(has)out+='<section class="panel"><h3>Pincode</h3>'+B('Pincode wijzigen','pin29','','wide')+(google&&mail?B('Nieuwe pincode via Google','googlepin31','','outline wide')+'<small class="pinhelp31">Geen mail ontvangen? Bevestig je identiteit met Google en kies direct zes nieuwe cijfers.</small>':'')+(mail?B('Herstellink per e-mail','recover29','','quiet10 wide'):'<p>Code kwijt? Log niet uit. Gebruik eventueel je al gekoppelde Google-account.</p>')+'</section>'
 return out+'<section class="panel"><h3>Google</h3>'+(google?'Gekoppeld aan dit profiel.':B('Google koppelen','google','link','outline wide'))+'<small>Je e-mailadres staat niet in de groepsplanning.</small></section>'
}

async function refresh30(){
 const u=firebase.auth().currentUser
 if(!u||u.uid!==uid||u.isAnonymous)throw Error('Meld je opnieuw aan.')
 try{await u.reload();authUser=u;notice(status30())}
 catch(e){if(['auth/user-token-expired','auth/invalid-user-token'].includes(e.code))throw Error('Je sessie is verlopen. Open de groepslink opnieuw en log in met je bevestigde adres.');throw friendlyAuth(e)}
}

function recoveryPanel29(){
 modal(head("Pincode vergeten?")+'<p>Stuur een herstellink naar je gekoppelde adres. Kies via de link een nieuwe pincode van zes cijfers.</p><form class="authform" id="security29" data-op="reset">'+emailField29(mail29()).replace('<input ','<input readonly ')+'<button type="submit">Herstellink sturen</button></form>')
}

function pinPanel29(link){
 const has=password29(),current='<label class="field">Huidige pincode<input type="password" name="current" autocomplete="current-password" inputmode="numeric" minlength="6" maxlength="6" pattern="[0-9]{6}" required></label>'
 const fields=['Nieuwe pincode','Herhaal pincode'].map((t,i)=>'<label class="field">'+t+'<input type="password" name="'+(i?'confirmPin':'pin')+'" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="new-password"></label>').join('')
 modal(head(link?(mail29()?'E-mailadres wijzigen':'E-mailadres koppelen'):has?'Pincode wijzigen':'Pincode toevoegen')+
 '<form class="authform" id="security29" data-op="'+(link?'mail':'pin')+'">'+
 (has?current:'<p>Bevestig straks je identiteit met Google.</p>')+
 (link?emailField29()+'<p>Klik op de link in de mail. Log daarna in met je e-mailadres en je bestaande pincode.</p>':fields+'<small>Gebruik een moeilijk te raden code van zes cijfers.</small>')+
 '<button type="submit">'+(link?'Bevestigingsmail sturen':'Pincode opslaan')+'</button></form>')
 showCode29($('modal'))
}

async function securitySubmit29(op,f){
 const auth=firebase.auth(),u=auth.currentUser
 if(!u||u.uid!==uid||u.isAnonymous)throw Error('Meld je opnieuw aan.')
 if(!['verify','reset','pin','mail','googlepin'].includes(op))throw Error('Onbekende actie.')
 auth.languageCode='nl'
 try{
 if(op==='googlepin')return await setGoogle31(u,f)
 if(op==='reset'){if(!mail29(u)||mail29(u)!==address29(f.email))throw Error('Gebruik het gekoppelde adres.');await reset29(u.email);return 'Als dit adres gekoppeld is, ontvang je een herstellink. Controleer ook je spammap.'}
 if(op==='verify'){await u.sendEmailVerification();return 'Open de link in je mail en laad je groepspagina opnieuw.'}
 const linking=op==='mail',has=password29(),mail=linking?address29(f.email):'',pin=linking?'':newPin29(f)
 if(!linking&&pin===f.current)throw Error('Kies een andere pincode dan je huidige.')
 if(linking&&mail===mail29(u))throw Error('Dit adres is al gekoppeld.')
 if(has&&!/^\d{6}$/.test(f.current))throw Error('Vul je huidige zescijferige pincode in.')
 if(has)await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,f.current))
 else await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider())
 if(linking){await u.verifyBeforeUpdateEmail(mail);return 'Koppeling aangevraagd voor '+mail+'. Bevestig de link in de mail en tik dan op Koppeling controleren. Geen mail? Controleer of dit adres al bij een ander account hoort.'}
 if(has)await u.updatePassword(pin)
 else await u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(address29(u.email),pin))
 return 'Je nieuwe pincode is opgeslagen.'
 }catch(e){if(['auth/wrong-password','auth/invalid-credential','auth/invalid-login-credentials'].includes(e.code))throw Error('Controleer je huidige pincode.');throw friendlyAuth(e)}
}

function showCode29(container){
 const fields=container.querySelectorAll?.('input[type=password]')
 if(!fields?.length)return
 for(const field of fields){
  if(field.inputMode==='numeric')field.addEventListener('paste',e=>{
   const text=e.clipboardData?.getData('text')
   if(text&&!/^\d{1,6}$/.test(text)){e.preventDefault();field.setCustomValidity('Plak uitsluitend zes cijfers.');field.reportValidity()}
  })
  if(field.inputMode==='numeric')field.addEventListener('input',()=>{
   const value=field.value
   field.setCustomValidity(!value||/^\d{6}$/.test(value)?'':'Gebruik precies zes cijfers.')
  })
  const btn=document.createElement('button')
  btn.type='button';btn.className='show29';btn.textContent='Toon'
  btn.setAttribute('aria-label','Toon '+field.parentElement.textContent.trim().toLowerCase())
  btn.setAttribute('aria-pressed','false')
  const box=document.createElement('span')
  box.className='pinbox29'
  field.replaceWith(box);box.append(field,btn)
  btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation()
   const visible=field.type==='password'
   field.type=visible?'text':'password'
   btn.setAttribute('aria-pressed',String(visible))
   btn.textContent=visible?'Verberg':'Toon'
  })
  field.form?.addEventListener('submit',()=>{field.type='password';btn.textContent='Toon';btn.setAttribute('aria-pressed','false')})
 }
}

function styleKey27(){return 'pm-style-'+group+'-'+uid}

function saveStyle27(role){try{if(Object.hasOwn(roles27,role))localStorage.setItem(styleKey27(),role)}catch{}}

function style27(){if(changes34[uid]?.style)return changes34[uid].style;try{const r=localStorage.getItem(styleKey27());return Object.hasOwn(roles27,r)?r:''}catch{return ''}}

function editStyle27(){
 modal(head("Speelstijl")+Object.keys(roles27).map(r=>B(r+(r===style27()?' ✓':''),'style34',r,'outline wide')).join('')+'<p>Je keuze wordt gedeeld op je spelerskaart. Kies opnieuw om een oude lokale keuze te delen.</p>')
}

function replay20(){
 cancelAnimationFrame(ra20)
 if(!motion14()){logo20(3);return}
 const at=performance.now()
 function frame(time){const t=Math.max(0,(time-at)/1000);logo20(t);if(t<2.15)ra20=requestAnimationFrame(frame)}
 ra20=requestAnimationFrame(frame)
}

async function pmEnter(guest,kort=false){
 if(!startPM.open||leaving20||!loaded||busy27)return
 leaving20=true;choice20=false;dock27.inert=true
 try{
 if(motion14()&&startPM.animate){
 const from=startPM.querySelector('.mark27'),knop=$('brand20'),to=knop.querySelector('canvas'),a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),kop=document.querySelector('.topactions'),voet=document.querySelector('footer.bottom')
 startPM.style.setProperty('background','transparent','important');for(const e of startPM.querySelectorAll('.land27,.dock27'))e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:420,fill:'forwards'})
 $('progress27').animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});knop.style.visibility='hidden'
 for(const e of [kop,voet])e?.animate([{opacity:0},{opacity:1}],{duration:700,delay:260,fill:'backwards',easing:'ease-out'})
 open29()
 try{if(a.width&&b.width)await from.animate([{translate:'0px 0px',scale:1},{translate:(b.left+b.width/2-a.left-a.width/2)+'px '+(b.top+b.height/2-a.top-a.height/2)+'px',scale:b.width/a.width}],{duration:820,easing:'cubic-bezier(.5,0,.15,1)',fill:'forwards'}).finished.catch(()=>{})}finally{knop.style.visibility=''}
 }
 }catch{}finally{startPM.close();startPM.style.removeProperty('background');for(const x of startPM.getAnimations({subtree:true}))x.animationName||x.cancel();clear27();dock27.inert=false;leaving20=false}
 if(motion14())animate15("#card15",0)
 setTimeout(na47,0)
}

async function launch20(){
 stil36=leesStil36();vroeg36=dicht46()?Promise.resolve(false):toonVoorlopig36().catch(()=>false);
 /* na een update: geen opening, gewoon verder waar je was */
 if(stil36&&await vroeg36){
  document.documentElement.classList.remove('boot30');logo20(3);intro29=true;ready29=performance.now();booting30=false;zetVak36(stil36.s);render();window.scrollTo(0,stil36.y||0);
  try{await init()}catch(err){startupError=errtext(err);root=null;loaded=true;render()}
  return
 }
 const duur=opening36();
 startPM.showModal();document.documentElement.classList.remove('boot30');logo20(3);screen20(motion14()?0:3)
 const start=performance.now();let ready=0,done=false,waiting=false
 const frame=t=>{
 if(done)return
 const ms=Math.max(0,t-start),compleet=!personal()||removedAccount101||mirrorReady.players&&(!active()||mirrorReady.matches)||!!loadFailure32,dataReady=!!voorlopig36||ready&&(compleet||performance.now()-ready>350),progress=Math.min(dataReady?1:.95,ms/duur)
 panel20.style.setProperty('--progress',progress)
 if(ms<duur&&motion14())screen20(3*ms/duur)
 if(ms>=duur&&!waiting){waiting=true;screen20(3)}
 if(ms>=Math.max(duur,1500)&&!dataReady&&$('slow27').hidden){panel20.classList.add('wait30');$('slow27').hidden=false}
 if(progress<1){requestAnimationFrame(frame);return}
 done=true;booting30=false;render();clearTimeout(slow);$('slow27').hidden=true
 if(personal()){pmEnter(false,duur<1000).then(()=>{try{if(sessionStorage.getItem('pm-mail-retry')){sessionStorage.removeItem('pm-mail-retry');notice('Bevestigingsmail niet verstuurd. Probeer het opnieuw via Profiel → E-mail en pincode.')}}catch{}});return}
 welkom36=false;verschijn46()
 }
 const slow=setTimeout(()=>{$('slow27').hidden=false},9500)
 requestAnimationFrame(frame)
 try{await init()}catch(err){startupError=errtext(err);root=null;loaded=true;render()}
 if(!root){booting30=false;done=true;clearTimeout(slow);render();if(startPM.open)startPM.close();return}
 ready=performance.now()
}
