"use strict";
/* Aanmelden, inloggen, pincode en de eerste stappen in de app */

function showAuth(mode){if(!online){pmEnter(false);return}if(!root){notice("De groep is nog niet bereikbaar.");return}if(mode)authMode=mode;else authMode=(migrationProfile?.name||root.adminUid===uid)?"register":"login";open27(authMode==="register"?"guide":"login")}

function rememberedName(){try{return localStorage.getItem(pinKey)||""}catch{return ""}}

async function accountAlias(name){let n=name.normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("nl-NL");let bytes=new TextEncoder().encode(group+"|"+n),hash=await crypto.subtle.digest("SHA-256",bytes),hex=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("");return hex.slice(0,40)+"@login.padelmaten.invalid"}

function pinFields(f,register){const name=(f.name||"").trim().replace(/\s+/g," "),pin=f.pin;if(!name||name.length>40||!/^\d{6}$/.test(pin))throw Error("Vul je naam en een pincode van zes cijfers in.");if(register){if(pin!==f.confirmPin)throw Error("De pincodes verschillen.");if(/^(\d)\1+$/.test(pin)||"01234567890123456789".includes(pin)||"98765432109876543210".includes(pin))throw Error("Kies een minder voorspelbare pincode.")}return {name,pin}}

function friendlyAuth(e){if(e.code==='auth/user-mismatch')return Error('Dit Google-account hoort bij een ander profiel. Kies het gekoppelde account.');if(e.code==='auth/network-request-failed')return Error('Geen verbinding met Firebase. Controleer je internet en probeer opnieuw.');if(e.code==='auth/weak-password'||e.code==='auth/password-does-not-meet-requirements')return Error('Het wachtwoordbeleid in Firebase accepteert deze pincode niet. Vraag de beheerder om dit te controleren.');if(["auth/email-already-in-use","auth/credential-already-in-use","auth/account-exists-with-different-credential"].includes(e.code))return Error("Deze login hoort bij een ander profiel. Log eerst in op het gewenste bestaande profiel. Accounts worden niet automatisch samengevoegd.");if(["auth/invalid-login-credentials","auth/invalid-credential","auth/wrong-password","auth/user-not-found","auth/invalid-email"].includes(e.code))return Error("Controleer je inloggegevens en probeer het opnieuw.");if(e.code==="auth/operation-not-allowed")return Error("De beheerder moet deze inlogmethode inschakelen in Firebase Authentication.");if(e.code==="auth/unauthorized-domain")return Error("De beheerder moet rutgerk1993.github.io toevoegen als Authorized domain in Firebase.");if(["auth/popup-blocked","auth/popup-closed-by-user","auth/cancelled-popup-request","auth/web-storage-unsupported"].includes(e.code))return Error("Het Google-venster is gesloten of geblokkeerd. Probeer opnieuw in je gewone browser, of gebruik je gekoppelde pincode.");if(e.code==="auth/requires-recent-login")return Error("Log opnieuw in en probeer de koppeling nogmaals.");if(e.code==="auth/too-many-requests")return Error("Te veel pogingen. Wacht even voordat je opnieuw probeert.");return e}

async function authenticate(f){const reg=authMode==="register",legacy=!reg&&f.legacy===true,auth=firebase.auth()
 const name=legacy||reg?pinFields(f,reg).name:"",pin=reg?newPin29(f):f.pin,alias=legacy?await accountAlias(name):address29(f.email)
 if(!/^\d{6}$/.test(pin))throw Error('Vul precies zes cijfers in.')
 auth.languageCode="nl";
 try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
 if(reg){if(!migrationProfile?.name&&root.adminUid!==uid){if(!root.nameClaimsReady)throw Error("De beheerder moet bestaande namen eerst beveiligen.");if(localNameConflict(nameKey(name),uid))throw Error("Deze naam is al in gebruik. Log in of kies een andere naam.");}if(!auth.currentUser?.isAnonymous)throw Error("Je bent al ingelogd.");const user=(await auth.currentUser.linkWithCredential(firebase.auth.EmailAuthProvider.credential(alias,pin))).user;authUser=user;uid=user.uid;await user.getIdToken(true);try{await user.sendEmailVerification()}catch{try{sessionStorage.setItem('pm-mail-retry','1')}catch{}}
 try{await ensureProfile(migrationProfile?.name||name)}catch(e){if(f.flow22)throw e;try{sessionStorage.setItem("padel-profile-error",e.message||"Kies een unieke naam.")}catch{}}}
 else{if(root.adminUid===uid&&auth.currentUser?.isAnonymous&&!confirm("Je staat op het oorspronkelijke beheerdersapparaat. Inloggen op een ander profiel kan je beheerdersrechten op dit apparaat verlaten. Toch doorgaan?"))return;const user=(await auth.signInWithEmailAndPassword(alias,pin)).user;authUser=user;uid=user.uid;await user.getIdToken(true)}
 if(reg&&f.flow22)return; if(reg&&f.role27)saveStyle27(f.role27);if(name)try{localStorage.setItem(pinKey,name)}catch{}location.reload();
 }catch(e){throw friendlyAuth(e)}}

async function googleLogin(mode){if(!online)throw Error("Gebruik de groepslink.");const auth=firebase.auth(),current=auth.currentUser,provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});const link=mode==="link";
 if(link&&!current)throw Error("Er is geen profiel om te koppelen.");
 if(!link&&current?.isAnonymous&&root.adminUid===uid&&!confirm("Dit is je oorspronkelijke beheerdersapparaat. Kies liever Google koppelen aan bestaand profiel. Toch inloggen op een ander account?"))return;
 try{const result=link?await current.linkWithPopup(provider):await auth.signInWithPopup(provider);authUser=result.user;uid=authUser.uid;await authUser.getIdToken(true);try{await ensureProfile(link&&migrationProfile?.name?migrationProfile.name:authUser.displayName||"")}catch(e){try{sessionStorage.setItem("padel-profile-error",e.message||"Kies een unieke naam.")}catch{}}location.reload()}
 catch(e){throw friendlyAuth(e)}}

async function logout(){forget33();if(!online)return;try{if(!removedAccount101)await removePushRegistration()}catch(e){throw Error("Uitschrijven van meldingen is niet gelukt; probeer opnieuw.")}await wisStand();await firebase.auth().signOut();location.reload()}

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

function painter20(selector,dark){
const canvas=document.querySelector(selector),g=canvas.getContext('2d'),cream='#fff7eb',ink='#301723'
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

return t=>{dark=selector==="#chalk27"||selector!=="#ink27"&&(document.documentElement.getAttribute("data-theme")==="dark");g.clearRect(0,0,940,260);render(t,dark?'#d3a5ec':'#533356',dark?'#efc5ff':'#e1b5f6')}
}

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

function clear27(){email29='';secret27='';role27='';name27='';body27.innerHTML=''}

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
}

function fail27(message){
 const el=$('error27');if(!el)return
 el.textContent=message
 if(motion14()&&el.animate)el.animate([{translate:'-4px'},{translate:'4px'},{translate:'0px'}],{duration:120,iterations:2})
}

function open27(step){
 if(!startPM.open){startPM.showModal();clear27();night27(3);choice20=true;startPM.classList.add('ready');dock27.hidden=false}
 page27(step)
}

function page27(step){
 if(step==='guide'&&!migrationProfile&&root?.adminUid!==uid)return registration22()

 const before=glass27.getBoundingClientRect(),prev=step27,mark=startPM.querySelector('.mark27'),old=mark.getBoundingClientRect()
 step27=step;startPM.scrollTop=0;startPM.classList.toggle('form27',step!=='welcome')
 if(step!=='repeat')secret27=''
 const oldUser=migrationProfile?.name||'',migrate=!!oldUser||root?.adminUid===uid
 const btn=(label,key,cls='')=>'<button type="button" class="'+cls+'" data-to="'+key+'">'+label+'</button>'
 const next=t=>'<button type="submit" class="go27">'+t+'</button>'
 const nameField=value=>'<label>Naam<input autocomplete="username" required name="name" maxlength="40" value="'+E(value)+'"></label>'
 const index=['name','role','pin','repeat'].indexOf(step)
 let html=step==='welcome'?'':'<div class="step27">'+btn(pijl31(true)+'Terug','back','back27')+'<small>'+(index<0?'PadelMaten':(index+1)+' / 4')+'</small></div>'
 if(step==='welcome')html+=wegZin45()+(ios26()?btn('Zet op je beginscherm','scherm','go27')+'<p class="hint36">Doe dit eerst. Daarna log je maar één keer in.</p>'+btn('Aanmelden','login'):btn('Aanmelden','login','go27'))+btn('Registreren','guide')
 if(step==='scherm')html+='<h1>Op je beginscherm</h1>'+stappen36()+'<p>Daarna open je PadelMaten via het nieuwe icoon en log je daar in.</p>'+btn('Doorgaan zonder icoon','welcome','option27')
 if(step==='guide')html+='<h1>Zo werkt het</h1>'+[['Kies je avonden','Kies Ik kan in Planning en tik je dagen aan. Je staat direct ingeschreven.'],['Twijfel je nog?','Met Misschien kom je op de reservelijst.'],['Met z’n vieren?','Een speler boekt bij de club en zet de tijd en locatie bij de speelavond.']].map(([t,d])=>'<p class="guide27"><b>'+t+'</b>'+d+'</p>').join('')+btn('Maak mijn profiel','name','go27')
 if(step==='forgot')html+='<h1>Pincode vergeten?</h1><p>Gebruik het e-mailadres van je profiel. Controleer het adres voordat je de link aanvraagt.</p><form id="form27">'+emailField29(email29)+next('Herstellink sturen')+'</form><small>Google gekoppeld? Log daarmee in. Kies in je profiel E-mail en pincode → Nieuwe pincode via Google.</small>'+btn('Inloggen met Google','google','option27')+btn('Oud account zonder e-mail','legacy','back27')
 if(step==='sent')html+='<h1>Herstel aangevraagd</h1><p class="hint30">'+E(email29)+'</p><p>Alleen een gekoppeld adres kan de mail ontvangen. Kijk ook in je spammap. Gebruik de nieuwste link en kies precies zes cijfers, ook als er ‘wachtwoord’ staat.</p><p>Geen mail? Gebruik je gekoppelde Google-account of controleer het adres.</p>'+btn('Naar aanmelden','login','go27')+btn('Inloggen met Google','google','option27')+btn('Adres controleren','forgot','back27')
 if(step==='name'||step==='login'||step==='legacy'){
 const reg=step==='name',legacy=step==='legacy'
 html+='<h1>'+(reg?'Jouw profiel':legacy?'Oud account':'Welkom terug')+'</h1>'
 if(migrate)html+='<p>Er staat al een profiel op deze telefoon. '+(reg?'Maak het hier af en je houdt je avonden.':'Kies Nieuw profiel om het te houden.')+'</p>'
 if(legacy)html+='<p>Gebruik je oorspronkelijke loginnaam en pincode. Koppel daarna je e-mailadres in Profiel.</p>'
 html+='<form id="form27">'+(reg||legacy?nameField(name27||(reg?oldUser:rememberedName())):'')+(legacy?'':emailField29(email29))+
 (reg?'':'<label>Pincode<input required type="password" name="pin" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="current-password"></label>')+next(reg?'Verder':'Aanmelden')+'</form>'
 if(step==='login')html+=btn('Pincode vergeten?','forgot','back27')
 if(!reg||migrate)html+=btn(reg?'Google koppelen':'Inloggen met Google',reg?'link':'google','option27')
 
 if(!legacy)html+=btn(reg?'Ik ben al lid':'Nieuw profiel',reg?'login':'guide','option27')
 if(step==='login')html+='<details><summary>Oude loginnaam gebruiken</summary>'+btn('Oud account zonder e-mail','legacy','back27')+'</details>'
 }
 if(step==='role')html+='<h1>Hoe speel jij?</h1>'+Object.entries(roles27).map(([k,v])=>'<button type="button" class="option27" data-role="'+k+'" aria-pressed="'+(k===role27)+'">'+k+'<small>'+v+'</small></button>').join('')+'<small>Je speelstijl blijft op dit apparaat.</small>'
 if(step==='pin'||step==='repeat'){
 let first=step==='pin'
 html+='<h1>'+(first?'Kies je pincode':'Nog één keer')+'</h1><p>'+(first?'Kies zes cijfers. Gebruik een unieke code die je nergens anders gebruikt.':'Herhaal je pincode om je profiel te maken.')+'</p><form id="form27"><label>'+(first?'Pincode':'Herhaal pincode')+'<input type="password" name="pin" inputmode="numeric" autocomplete="new-password" pattern="[0-9]{6}" minlength="6" maxlength="6" required></label>'+next(first?'Verder':'Profiel maken')+'</form>'
 if(first)html+='<small>Controleer je adres voor herstel. We sturen een bevestiging naar '+E(email29)+'.</small>'
 }
 body27.innerHTML=html+'<div role="alert" id="error27"></div>'
 showCode29(body27)
 const pin23=body27.querySelector('input[name=pin]')
 if(pin23){const dots=document.createElement('span');dots.className='ticks23';dots.setAttribute('aria-hidden','true');pin23.closest('.pinbox29').after(dots)
 const fill=()=>{pin23.value=pin23.value.replace(/[^0-9]/g,'').slice(0,6);pin23.setCustomValidity(!pin23.value||pin23.value.length===6?'':'Gebruik precies zes cijfers.');dots.innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<pin23.value.length?'on':'')+'"></i>').join('')}
 pin23.addEventListener('input',fill);fill()}
 if(prev&&motion14()&&glass27.animate){
 const after=glass27.getBoundingClientRect(),now=mark.getBoundingClientRect(),timing={duration:390,easing:'cubic-bezier(.2,.8,.25,1)'}
 if(before.height&&after.height)glass27.animate([{transform:'translateY('+(before.top-after.top)+'px) scaleY('+(before.height/after.height)+')',transformOrigin:'top'},{transform:'none',transformOrigin:'top'}],timing)
 if(old.width&&now.width)mark.animate([{translate:'0px '+(old.top+old.height/2-now.top-now.height/2)+'px',scale:old.width/now.width},{translate:'0px 0px',scale:1}],timing)
 body27.animate([{opacity:0},{opacity:0,offset:.22},{opacity:1}],{duration:330})
 }
 const focus=body27.querySelector('input')||body27.querySelector('h1')||body27.querySelector('button')
 if(focus?.focus){if(focus.tagName==='H1')focus.tabIndex=-1;focus.focus({preventScroll:true})}
}

async function request27(fn){
 if(busy27)return
 if(!root||(!migrationReady&&["name","role","pin","repeat"].includes(step27))){fail27('De profielcontrole is nog niet klaar. Probeer het zo opnieuw.');return}
 busy27=true;body27.inert=true;skip20.disabled=true
 $('error27').textContent='Even geduld…'
 try{await fn();$('error27').textContent=''}catch(e){
 if(step27==='repeat')page27('pin')
 fail27(e.message||'Aanmelden mislukt. Probeer het opnieuw.')
 }finally{busy27=false;body27.inert=false;skip20.disabled=false}
}

async function launch20(){
 stil36=leesStil36();vroeg36=toonVoorlopig36().catch(()=>false);
 /* na een update: geen opening, gewoon verder waar je was */
 if(stil36&&await vroeg36){
  document.documentElement.classList.remove('boot30');logo20(3);intro29=true;ready29=performance.now();booting30=false;zetVak36(stil36.s);render();window.scrollTo(0,stil36.y||0);
  try{await init()}catch(err){startupError=errtext(err);root=null;loaded=true;render()}
  return
 }
 const duur=opening36();
 startPM.showModal();document.documentElement.classList.remove('boot30');logo20(3);night27(3);screen20(motion14()?0:3)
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
 welkom36=false;startPM.classList.add('ready');choice20=true;dock27.hidden=false;page27('welcome')
 }
 const slow=setTimeout(()=>{$('slow27').hidden=false},9500)
 requestAnimationFrame(frame)
 try{await init()}catch(err){startupError=errtext(err);root=null;loaded=true;render()}
 if(!root){booting30=false;done=true;clearTimeout(slow);render();if(startPM.open)startPM.close();return}
 ready=performance.now()
}

function registration22(){
 if($('flow22'))return
 if(!root||!migrationReady){if($('error27'))fail27('Het profiel wordt nog gecontroleerd. Probeer het over enkele seconden opnieuw.');else page27('welcome');return}
 if(migrationProfile||root.adminUid===uid)return page27('name')
 if(personal())return location.reload()
 const frame=document.createElement('iframe'),forUid=uid
 frame.id='flow22';frame.title='Registreren bij PadelMaten';frame.referrerPolicy='no-referrer'
 let linked=false,saving=false
 const stop=e=>{e.preventDefault();frame.contentWindow?.goBack22?.()}
 startPM.addEventListener('cancel',stop)
 frame.bridge={
 dates:days(),today:today(),
 close(login=false){if(saving)return;if(linked||personal())return location.reload();startPM.removeEventListener('cancel',stop);frame.remove();dock27.inert=false;page27(login?'login':'welcome')},
 validatePin(pin,confirmPin){newPin29({pin,confirmPin})},
 async signup(data){
 if(saving||uid!==forUid||!frame.isConnected)throw Error('Open de groep opnieuw.')
 saving=true
 try{
 if(!linked){
 const name=normalizedName(data.name),email=address29(data.email)
 if(localNameConflict(nameKey(name),uid))throw Error('Deze naam bestaat al. Gebruik je volledige naam of meld je aan.')
 authMode='register'
 await authenticate({...data,name,email,flow22:true})
 linked=true
 }else await ensureProfile(normalizedName(data.name))
 /* eerst toestemming van de beheerder: de rest volgt als je lid bent */
 if(!(await memberRef().get()).exists){location.reload();return new Promise(()=>{})}
 listenSubs()
 }catch(e){if(personal()){linked=true;throw Error('Je login is al aangemaakt. '+(e.message||'Controleer je profiel.')+' Probeer je naam opnieuw of open Home.')}throw e}
 finally{saving=false}
 },
 linked:()=>linked,
 async finish({notify,photo,role,dates}){
 if(saving||!linked||uid!==forUid||!personal())throw Error('Open je profiel opnieuw.')
 saving=true
 let notes=[]
 try{
 const permission=notify&&'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window?Notification.requestPermission().catch(()=>'denied'):Promise.resolve('unsupported')
 const until=Date.now()+10000
 while((waiting32()||!active())&&!loadFailure32&&!removedAccount101&&Date.now()<until)await new Promise(r=>setTimeout(r,150))
 if(waiting32()||!active()||removedAccount101||uid!==forUid)throw Error('Profiel nog niet bereikbaar. Controleer je verbinding en probeer opnieuw.')
 if(photo)try{await savePhoto131(photo)}catch{notes.push('Foto niet bewaard. Kies opnieuw in Profiel.')}
 if(role&&Object.hasOwn(roles27,role)){
 saveStyle27(role)
 if(role!=='Ik ontdek het nog')try{await groupRef.collection('style20').doc(uid).set({style:role})}catch{notes.push('Speelstijl alleen lokaal bewaard.')}
 }
 const missed=[]
 for(const d of dates)try{
 if(!days().includes(d)||!await setAvailable(d,'yes',{absolute:true,confirmed:true}))missed.push(dt(d))
 }catch{missed.push(dt(d))}
 if(missed.length)notes.push('Niet ingeschreven voor '+missed.join(', ')+'. Controleer Planning.')
 if(notify){const perm=await permission
 if(perm==='granted')try{await registerPush()}catch{notes.push('Push niet gekoppeld. Probeer het opnieuw via de bel.')}
 else notes.push(perm==='unsupported'?'Webpush niet beschikbaar. Open op iPhone de app via je beginscherm.':'Meldingen niet toegestaan. Je kunt dit later wijzigen.')}
 return notes
 }finally{saving=false}
 }
 }
 dock27.inert=true
 frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('PCFkb2N0eXBlIGh0bWw+PGh0bWwgbGFuZz1ubD48bWV0YSBjaGFyc2V0PXV0Zi04PjxtZXRhIG5hbWU9dmlld3BvcnQgY29udGVudD0id2lkdGg9ZGV2aWNlLXdpZHRoLCBpbml0aWFsLXNjYWxlPTEsIHZpZXdwb3J0LWZpdD1jb3ZlciI+PHRpdGxlPlBhZGVsTWF0ZW4gwrcgUmVnaXN0cmF0aWU8L3RpdGxlPgo8c3R5bGU+Cip7Ym94LXNpemluZzpib3JkZXItYm94fWJvZHl7bWFyZ2luOjA7Y29sb3I6IzMyMWIyMjtmb250OjE2cHggLWFwcGxlLXN5c3RlbSxCbGlua01hY1N5c3RlbUZvbnQsIlNlZ29lIFVJIixBcmlhbCxzYW5zLXNlcmlmO2JhY2tncm91bmQ6I2U2ZDljZDtkaXNwbGF5OmdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyO21pbi1oZWlnaHQ6MTAwZHZofW1haW57d2lkdGg6bWluKDEwMCUsNDU0cHgpO3Bvc2l0aW9uOnJlbGF0aXZlO2lzb2xhdGlvbjppc29sYXRlO292ZXJmbG93OmhpZGRlbjtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxNDVkZWcsI2ZmZjllZSwjZjZlOGQ4IDY1JSwjZmRmMmU2KTtkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1uO21pbi1oZWlnaHQ6MTAwZHZoO3BhZGRpbmc6bWF4KDI0cHgsZW52KHNhZmUtYXJlYS1pbnNldC10b3ApKSAyNHB4IG1heCgxOXB4LGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tKSl9bWFpbjpiZWZvcmUsbWFpbjphZnRlcntjb250ZW50OicnO3Bvc2l0aW9uOmFic29sdXRlO3otaW5kZXg6LTE7aW5zZXQ6YXV0byBhdXRvIC0xNTBweCAtMTAwcHg7d2lkdGg6NDIwcHg7aGVpZ2h0OjQ1MHB4O2JhY2tncm91bmQ6cmFkaWFsLWdyYWRpZW50KGNsb3Nlc3Qtc2lkZSwjYzY5OGRjOTQsdHJhbnNwYXJlbnQpO2FuaW1hdGlvbjpkcmlmdCA4cyBlYXNlLWluLW91dCBpbmZpbml0ZSBhbHRlcm5hdGV9bWFpbjphZnRlcntiYWNrZ3JvdW5kOnJhZGlhbC1ncmFkaWVudChjbG9zZXN0LXNpZGUsI2Y3YWQ3OWFhLHRyYW5zcGFyZW50KTtsZWZ0OjQwJTtib3R0b206LTE5JTthbmltYXRpb24tZGVsYXk6LTVzfUBrZXlmcmFtZXMgZHJpZnR7dG97dHJhbnNmb3JtOnRyYW5zbGF0ZSgyNCUsIC0yNSUpIHNjYWxlKDEuMzUpfX1AbWVkaWEobWluLXdpZHRoOjU1MHB4KXttYWlue21hcmdpbjoxNnB4O2JvcmRlcjoxcHggc29saWQgI2ZmZjk7Ym9yZGVyLXJhZGl1czo0NHB4O21pbi1oZWlnaHQ6bWluKDg1MHB4LDk1ZHZoKTtib3gtc2hhZG93OjAgMjVweCA3MHB4ICM0NjIxMjgyNn19CmJ1dHRvbixpbnB1dHtmb250OmluaGVyaXQ7Y29sb3I6aW5oZXJpdDtib3JkZXI6bm9uZTtvdXRsaW5lLW9mZnNldDozcHh9YnV0dG9ue2JhY2tncm91bmQ6bm9uZTtjdXJzb3I6cG9pbnRlcjtmb250LXdlaWdodDo2MDA7dHJhbnNpdGlvbjp0cmFuc2Zvcm0gLjIzcyxiYWNrZ3JvdW5kIC4zczt0b3VjaC1hY3Rpb246bWFuaXB1bGF0aW9uO3BhZGRpbmc6MH1idXR0b246YWN0aXZle3RyYW5zZm9ybTpzY2FsZSguOTQpfWhlYWRlcixmb290ZXIsLnJvd3tkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxMnB4fWhlYWRlcntqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2Vlbn0jYmFjaywuY2lyY2xle3dpZHRoOjQ0cHg7aGVpZ2h0OjQ0cHg7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDojZmZmY2Y1YmI7Ym9yZGVyOjFweCBzb2xpZCB3aGl0ZTtkaXNwbGF5OmdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyfSNza2lwe2ZvbnQtc2l6ZToxNHB4O21pbi1oZWlnaHQ6NDRweH0jYnJhbmR7Zm9udC1zaXplOjIycHg7bGV0dGVyLXNwYWNpbmc6LTEuMzVweDtmb250LXdlaWdodDo4MDB9I2JyYW5kOmFmdGVye2NvbnRlbnQ6Jyc7ZGlzcGxheTppbmxpbmUtYmxvY2s7YmFja2dyb3VuZDpyYWRpYWwtZ3JhZGllbnQoYXQgMjUlIDIwJSwjZjVmZjg0LCNiNmNhMjMgNjAlLCM4MTk1MGUpO3dpZHRoOjlweDtoZWlnaHQ6OXB4O2JvcmRlci1yYWRpdXM6NTAlO21hcmdpbi1sZWZ0OjJweH1uYXZ7ZGlzcGxheTpmbGV4O2dhcDo1cHg7bWFyZ2luOjIxcHggMCAwfW5hdiBpe2ZsZXg6MTtiYWNrZ3JvdW5kOiM0MzI1MjAxOTtoZWlnaHQ6NHB4O2JvcmRlci1yYWRpdXM6OHB4O292ZXJmbG93OmhpZGRlbn1uYXYgaTphZnRlcntjb250ZW50OicnO2Rpc3BsYXk6YmxvY2s7aGVpZ2h0OjEwMCU7YmFja2dyb3VuZDojNDUyMzJlO3RyYW5zZm9ybTpzY2FsZVgoMCk7dHJhbnNmb3JtLW9yaWdpbjpsZWZ0O3RyYW5zaXRpb246dHJhbnNmb3JtIC41c31uYXYgaS5vbjphZnRlcnt0cmFuc2Zvcm06c2NhbGVYKDEpfQpzZWN0aW9ue2ZsZXg6MTtkaXNwbGF5OmdyaWQ7YWxpZ24tY29udGVudDpjZW50ZXI7cGFkZGluZzozNXB4IDA7dGV4dC1hbGlnbjpjZW50ZXI7bWluLXdpZHRoOjB9YXJ0aWNsZT4qe2FuaW1hdGlvbjpyaXNlIC41MnMgY3ViaWMtYmV6aWVyKC4yLC44LC4yLDEpIGJvdGh9YXJ0aWNsZT4qOm50aC1jaGlsZCgyKXthbmltYXRpb24tZGVsYXk6LjA0NXN9YXJ0aWNsZT4qOm50aC1jaGlsZCgzKXthbmltYXRpb24tZGVsYXk6LjA5c31hcnRpY2xlPio6bnRoLWNoaWxkKDQpe2FuaW1hdGlvbi1kZWxheTouMTRzfWFydGljbGU+KjpudGgtY2hpbGQobis1KXthbmltYXRpb24tZGVsYXk6LjJzfQpAa2V5ZnJhbWVzIHJpc2V7ZnJvbXtvcGFjaXR5OjA7ZmlsdGVyOmJsdXIoNXB4KTt0cmFuc2Zvcm06dHJhbnNsYXRlKHZhcigtLWRpciwwcHgpLDIwcHgpIHNjYWxlKC45Nyl9fWgxe2ZvbnQtc2l6ZTpjbGFtcCgzMHB4LDh2dywzOHB4KTtsZXR0ZXItc3BhY2luZzotMS45cHg7bGluZS1oZWlnaHQ6MS4wNDttYXJnaW46MTJweCAwfXB7Y29sb3I6IzcwNWM1OTtsaW5lLWhlaWdodDoxLjQ1O2ZvbnQtc2l6ZToxNXB4O21heC13aWR0aDozMjBweDttYXJnaW46MCBhdXRvIDI4cHg7dGV4dC13cmFwOmJhbGFuY2V9bGFiZWx7ZGlzcGxheTpibG9jazt0ZXh0LWFsaWduOmxlZnQ7Zm9udC1zaXplOjEzcHg7Zm9udC13ZWlnaHQ6NjAwO21hcmdpbjoxNHB4IDAgN3B4fWlucHV0LC5jYXJke2JhY2tncm91bmQ6I2ZmZmNmNWI1O2JvcmRlcjoxcHggc29saWQgd2hpdGU7Ym9yZGVyLXJhZGl1czoyMHB4O2JveC1zaGFkb3c6MCA1cHggMTZweCAjNjMzMzIyMDg7d2lkdGg6MTAwJTtwYWRkaW5nOjE5cHg7Zm9udC1zaXplOjE3cHh9aW5wdXQ6Zm9jdXN7b3V0bGluZToycHggc29saWQgIzc5NTU4Mn1pbnB1dDo6cGxhY2Vob2xkZXJ7Y29sb3I6Izg5Nzk3Mn0KZm9vdGVye2ZsZXgtZGlyZWN0aW9uOmNvbHVtbjtnYXA6MTBweH0jbmV4dHtib3JkZXItcmFkaXVzOjEwMHB4O2hlaWdodDo2MXB4O3dpZHRoOjEwMCU7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoMTUwZGVnLCM1NDJjMzQsIzJiMTUxOSk7Y29sb3I6d2hpdGU7Ym94LXNoYWRvdzowIDdweCAxNnB4ICMzNjE4MmIyNTtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjUycHggMWZyIDUycHg7YWxpZ24taXRlbXM6Y2VudGVyO3RyYW5zaXRpb246d2lkdGggLjVzO292ZXJmbG93OmhpZGRlbn0jbmV4dDpiZWZvcmV7Y29udGVudDonJ30jbmV4dCBzdmd7anVzdGlmeS1zZWxmOmNlbnRlcn0jaGludHtmb250LXNpemU6MTJweDtjb2xvcjojNjY0ZjUwO3RleHQtYWxpZ246Y2VudGVyO21pbi1oZWlnaHQ6MThweH0jZXJye2NvbG9yOiM5NTI2NGE7Zm9udC1zaXplOjE0cHg7dGV4dC1hbGlnbjpjZW50ZXI7bWFyZ2luLWJvdHRvbToxMnB4fQouYXJ0e21hcmdpbjowIGF1dG8gMjBweDt3aWR0aDoxMzZweDtoZWlnaHQ6MTIycHg7ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcn0uYXJ0IHN2Z3t3aWR0aDoxMDAlO2hlaWdodDoxMDAlO292ZXJmbG93OnZpc2libGU7ZmlsdGVyOmRyb3Atc2hhZG93KDAgMTFweCA5cHggIzQ0MTYyYjIyKTthbmltYXRpb246aG92ZXIgMy44cyBlYXNlLWluLW91dCBpbmZpbml0ZSBhbHRlcm5hdGV9QGtleWZyYW1lcyBob3Zlcnt0b3t0cmFuc2Zvcm06dHJhbnNsYXRlWSgtN3B4KSByb3RhdGUoNGRlZyl9fS5wYXBlcnthbmltYXRpb246cGFwZXIgLjg1cyAuMjJzIGN1YmljLWJlemllciguMiwuODUsLjI1LDEuMykgYm90aH1Aa2V5ZnJhbWVzIHBhcGVye2Zyb217dHJhbnNmb3JtOnRyYW5zbGF0ZVkoMjVweCkgcm90YXRlKDhkZWcpfX0uYmVsbHt0cmFuc2Zvcm0tb3JpZ2luOjcwcHggMjNweDthbmltYXRpb246cmluZyAxcyAuNDVzIGJvdGh9QGtleWZyYW1lcyByaW5nezIwJXt0cmFuc2Zvcm06cm90YXRlKDE0ZGVnKX00NSV7dHJhbnNmb3JtOnJvdGF0ZSgtOWRlZyl9Njgle3RyYW5zZm9ybTpyb3RhdGUoNmRlZyl9ODUle3RyYW5zZm9ybTpyb3RhdGUoLTNkZWcpfX0KLnBpbntwb3NpdGlvbjpyZWxhdGl2ZTtkaXNwbGF5OmZsZXg7Z2FwOjZweH0ucGluIGlucHV0e3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7aGVpZ2h0OjEwMCU7b3BhY2l0eTowfS5waW4gYntmbGV4OjE7ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcjthc3BlY3QtcmF0aW86Ljc4O2JvcmRlci1yYWRpdXM6MTVweDtib3JkZXI6MXB4IHNvbGlkIHdoaXRlO2JhY2tncm91bmQ6I2ZmZjk7Zm9udC1zaXplOjIzcHh9LnBpbjpmb2N1cy13aXRoaW4gLmFjdGl2ZXtvdXRsaW5lOjJweCBzb2xpZCAjODk1Zjk3fS5wb3B7YW5pbWF0aW9uOnBvcCAuNHMgYm90aH1Aa2V5ZnJhbWVzIHBvcHtmcm9te3RyYW5zZm9ybTpzY2FsZSguNzQpO29wYWNpdHk6LjJ9NjUle3RyYW5zZm9ybTpzY2FsZSgxLjA4KX19LnBob3Rve2Rpc3BsYXk6Z3JpZDtwbGFjZS1pdGVtczpjZW50ZXI7bWFyZ2luOjI0cHggYXV0bzt3aWR0aDoxNTZweDtoZWlnaHQ6MTU2cHg7Ym9yZGVyLXJhZGl1czo1MCU7Ym9yZGVyOjVweCBzb2xpZCB3aGl0ZTtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxNDBkZWcsI2U0Y2JmYSwjYmI5MGNmKTtib3gtc2hhZG93OjAgMCAwIDJweCAjNmI0MjYwLDAgMTJweCAyNHB4ICM0OTE5MzQyNjtmb250LXNpemU6NTJweDtmb250LXdlaWdodDpib2xkO2xldHRlci1zcGFjaW5nOi0zcHg7cG9zaXRpb246cmVsYXRpdmV9LnBob3RvIGltZ3t3aWR0aDoxNDZweDtoZWlnaHQ6MTQ2cHg7Ym9yZGVyLXJhZGl1czo1MCU7b2JqZWN0LWZpdDpjb3Zlcn0ucGhvdG8gc3Bhbntwb3NpdGlvbjphYnNvbHV0ZTtib3R0b206MXB4O3JpZ2h0OjA7YmFja2dyb3VuZDojMzgxZDIzO2NvbG9yOndoaXRlO2JvcmRlcjozcHggc29saWQgI2ZmZjRlODtmb250LXNpemU6MjRweDtsZXR0ZXItc3BhY2luZzowfS5jYXJke2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7dGV4dC1hbGlnbjpsZWZ0O2dhcDoxNHB4O3BhZGRpbmc6MTNweDttYXJnaW46OXB4IDA7dHJhbnNpdGlvbjouM3N9LmNhcmQgc21hbGx7ZGlzcGxheTpibG9jaztmb250LXdlaWdodDo0MDA7Zm9udC1zaXplOjEzcHg7bWFyZ2luLXRvcDo0cHg7Y29sb3I6IzczNWQ1OX0uY2FyZDphZnRlcntjb250ZW50OicnO3dpZHRoOjE5cHg7aGVpZ2h0OjE5cHg7ZmxleC1zaHJpbms6MDtib3JkZXI6MXB4IHNvbGlkICM0OTMwMjY0NDtib3JkZXItcmFkaXVzOjUwJTttYXJnaW4tbGVmdDphdXRvO3RleHQtYWxpZ246Y2VudGVyfS5zZWxlY3RlZC5jYXJke2JhY2tncm91bmQ6I2ViZDVmODtib3JkZXItY29sb3I6Izk0NjhhMn0uc2VsZWN0ZWQuY2FyZDphZnRlcntjb250ZW50OifinJMnO2JhY2tncm91bmQ6IzQzMjMzMztjb2xvcjp3aGl0ZTtmb250LXNpemU6MTRweH0uY291cnR7d2lkdGg6NThweDtmbGV4LXNocmluazowO2JvcmRlci1yYWRpdXM6MTFweH0uY291cnQgcGF0aHtzdHJva2UtZGFzaGFycmF5OjEwMDthbmltYXRpb246ZHJhdyAxcyAuMzhzIGJvdGh9QGtleWZyYW1lcyBkcmF3e2Zyb217c3Ryb2tlLWRhc2hvZmZzZXQ6MTAwfX0KLmdyaWR7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoNywxZnIpO2dhcDo1cHg7bWFyZ2luOjE0cHggMH0uZ3JpZCBidXR0b257aGVpZ2h0OjQzcHg7YmFja2dyb3VuZDojZmZmOTtib3JkZXItcmFkaXVzOjEzcHg7Zm9udC1zaXplOjE1cHg7YW5pbWF0aW9uOnJpc2UgLjM1cyBib3RofS5ncmlkIGJ1dHRvbi5zZWxlY3RlZHtiYWNrZ3JvdW5kOiM0OTI2NDM7Y29sb3I6d2hpdGV9LmdyaWQgc21hbGx7Y29sb3I6IzY5NTI1NTtwYWRkaW5nLWJvdHRvbTo0cHh9Lm1vbnRoe3RleHQtYWxpZ246bGVmdDtmb250LXNpemU6MTVweDttYXJnaW4tdG9wOjE4cHh9Lm5vdGljZXtkaXNwbGF5OmZsZXg7dGV4dC1hbGlnbjpsZWZ0O2dhcDoxMnB4O2FsaWduLWl0ZW1zOmNlbnRlcjtiYWNrZ3JvdW5kOiNmZmZjO3BhZGRpbmc6MTZweDtib3JkZXItcmFkaXVzOjIwcHg7Zm9udC1zaXplOjE0cHg7bGluZS1oZWlnaHQ6MS40NX0ubm90aWNlIHNwYW57Zm9udC1zaXplOjEzcHh9LmJhZGdle2Rpc3BsYXk6aW5saW5lLWJsb2NrO3BhZGRpbmc6N3B4IDEycHg7Ym9yZGVyLXJhZGl1czozMHB4O2JhY2tncm91bmQ6I2U4ZDRmNDtmb250LXNpemU6MTNweDtmb250LXdlaWdodDo2MDB9Lmxpbmt7cGFkZGluZzoxNHB4O2ZvbnQtc2l6ZToxNXB4O3RleHQtZGVjb3JhdGlvbjp1bmRlcmxpbmU7dGV4dC11bmRlcmxpbmUtb2Zmc2V0OjRweH0KQG1lZGlhKHByZWZlcnMtcmVkdWNlZC1tb3Rpb246cmVkdWNlKXsqe2FuaW1hdGlvbjpub25lIWltcG9ydGFudDt0cmFuc2l0aW9uOm5vbmUhaW1wb3J0YW50fX0KaGVhZGVye2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIGF1dG8gMWZyfSNza2lwe2p1c3RpZnktc2VsZjplbmR9bmF2e2dhcDo3cHh9bmF2IGl7aGVpZ2h0OjVweH0KbWFpbjpiZWZvcmUsbWFpbjphZnRlcnt3aWR0aDoxMjUlO2hlaWdodDo2OCU7ZmlsdGVyOnNhdHVyYXRlKDEuMyk7dHJhbnNpdGlvbjpib3R0b20gLjlzLGxlZnQgLjlzfW1haW46YmVmb3Jle2xlZnQ6LTU1JTtib3R0b206LTI3JX1tYWluOmFmdGVye2xlZnQ6MzQlO2JvdHRvbTotMjYlfW1haW4uYWx0OmJlZm9yZXtsZWZ0OjI1JTtib3R0b206LTE4JX1tYWluLmFsdDphZnRlcntsZWZ0Oi01NSU7Ym90dG9tOi0yNSV9CiNuZXh0e3RyYW5zaXRpb246YmFja2dyb3VuZCAuM3MsYm94LXNoYWRvdyAuM3MsdHJhbnNmb3JtIC4yNXMsb3BhY2l0eSAuMzZzfSNuZXh0LmRpbXtvcGFjaXR5Oi40Mjtib3gtc2hhZG93Om5vbmV9I25leHQgc3Zne3RyYW5zaXRpb246dHJhbnNmb3JtIC40cyxvcGFjaXR5IC4zc30jbmV4dC5kaW0gc3Zne29wYWNpdHk6MDt0cmFuc2Zvcm06dHJhbnNsYXRlWCgtMjJweCl9Ci5kb21haW5ze2Rpc3BsYXk6ZmxleDtnYXA6NnB4O2p1c3RpZnktY29udGVudDpjZW50ZXI7bWFyZ2luLXRvcDoxNnB4O2ZsZXgtd3JhcDp3cmFwfS5kb21haW5zIGJ1dHRvbntwYWRkaW5nOjEycHggMTBweDtib3JkZXItcmFkaXVzOjIycHg7YmFja2dyb3VuZDojZmZmZmZmOTQ7Ym9yZGVyOjFweCBzb2xpZCB3aGl0ZTtmb250LXNpemU6MTNweDthbmltYXRpb246cmlzZSAuNTJzIC4yNnMgYm90aH0uZG9tYWlucyBidXR0b246bnRoLWNoaWxkKDIpe2FuaW1hdGlvbi1kZWxheTouMzRzfS5kb21haW5zIGJ1dHRvbjpudGgtY2hpbGQoMyl7YW5pbWF0aW9uLWRlbGF5Oi40MnN9LmRvbWFpbnMgYnV0dG9uLnBpY2tlZHtiYWNrZ3JvdW5kOiM0NjI1MzI7Y29sb3I6d2hpdGV9Ci5uYW1lcyBsYWJlbHt0ZXh0LWFsaWduOmNlbnRlcjttYXJnaW46MjRweCAwIDB9Lm5hbWVzIGlucHV0e2JhY2tncm91bmQ6dHJhbnNwYXJlbnQ7Ym94LXNoYWRvdzpub25lO2JvcmRlcjowO3RleHQtYWxpZ246Y2VudGVyO3BhZGRpbmc6NnB4O2ZvbnQtc2l6ZTozMnB4O2xldHRlci1zcGFjaW5nOi0xLjZweDtmb250LXdlaWdodDpib2xkO291dGxpbmU6bm9uZTtib3JkZXItcmFkaXVzOjA7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgIzQwMWUzMjIwfS5uYW1lcyBpbnB1dDpmb2N1c3tib3JkZXItYm90dG9tLWNvbG9yOiM4NTRmOTR9Lm5hbWVzIGlucHV0OjpwbGFjZWhvbGRlcntvcGFjaXR5Oi4zNX0jaW5pdHt3aWR0aDo5N3B4O2hlaWdodDo5N3B4O2ZvbnQtc2l6ZTozMnB4O2xldHRlci1zcGFjaW5nOi0xcHg7bWFyZ2luOjAgYXV0byAyNHB4fQojcmFpbHtoZWlnaHQ6MTYycHg7cG9zaXRpb246cmVsYXRpdmU7dG91Y2gtYWN0aW9uOnBhbi15O3VzZXItc2VsZWN0Om5vbmU7Y3Vyc29yOmdyYWI7bWFyZ2luOjAgLTI0cHg7b3ZlcmZsb3c6aGlkZGVufSNyYWlsIGJ1dHRvbntwb3NpdGlvbjphYnNvbHV0ZTt3aWR0aDoxMThweDtoZWlnaHQ6MTE4cHg7dG9wOjIxcHg7bGVmdDpjYWxjKDUwJSAtIDU5cHgpO2JvcmRlci1yYWRpdXM6NTAlO3RyYW5zaXRpb246dHJhbnNmb3JtIC41NHMgY3ViaWMtYmV6aWVyKC4xOCwuODQsLjIxLDEuMTQpLG9wYWNpdHkgLjM4cztkaXNwbGF5OmdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyO2ZvbnQtc2l6ZTozN3B4O2xldHRlci1zcGFjaW5nOi0ycHg7b3ZlcmZsb3c6aGlkZGVufSNyYWlsIHN2ZywjcmFpbCBpbWd7d2lkdGg6MTAwJTtoZWlnaHQ6MTAwJTtvYmplY3QtZml0OmNvdmVyO3BvaW50ZXItZXZlbnRzOm5vbmV9I3JhaWw6YWZ0ZXJ7Y29udGVudDonJztwb3NpdGlvbjphYnNvbHV0ZTtpbnNldDo1MCUgYXV0byBhdXRvIDUwJTt0cmFuc2Zvcm06dHJhbnNsYXRlKC01MCUsLTUwJSk7d2lkdGg6MTI4cHg7aGVpZ2h0OjEyOHB4O3BvaW50ZXItZXZlbnRzOm5vbmU7Ym9yZGVyLXJhZGl1czo1MCU7Ym94LXNoYWRvdzowIDZweCAyNHB4ICM2MDI0MzYxNTtib3JkZXI6M3B4IHNvbGlkICM0NzI2Mzh9I3JhaWwuc3BpbjphZnRlcntib3JkZXItcmlnaHQtY29sb3I6dHJhbnNwYXJlbnQ7YW5pbWF0aW9uOnR1cm4gLjU2cyBlYXNlLW91dCBib3RofUBrZXlmcmFtZXMgdHVybnt0b3t0cmFuc2Zvcm06dHJhbnNsYXRlKC01MCUsLTUwJSkgcm90YXRlKDM2MGRlZyl9fSN3aG97Zm9udC1zaXplOjIxcHg7bGV0dGVyLXNwYWNpbmc6LS43cHg7Zm9udC13ZWlnaHQ6NzAwO292ZXJmbG93LXdyYXA6YW55d2hlcmV9I2Nob29zZXttYXJnaW4tdG9wOjI0cHg7YmFja2dyb3VuZDojZmZmZmZmOTQ7Ym9yZGVyLXJhZGl1czo0NHB4O3RleHQtZGVjb3JhdGlvbjpub25lO3BhZGRpbmc6MTVweCAyOXB4O2JvcmRlcjoxcHggc29saWQgd2hpdGV9CiNjb3VudHtkaXNwbGF5OmJsb2NrO2NvbG9yOiM0ODIxMzZ9I2NvdW50IGVte2Rpc3BsYXk6aW5saW5lLWJsb2NrO2ZvbnQtc2l6ZToyNHB4O2ZvbnQtc3R5bGU6bm9ybWFsO3ZlcnRpY2FsLWFsaWduOm1pZGRsZX0KLnJpbmd7bWFyZ2luOjAgYXV0byAyOHB4O3dpZHRoOjE2NHB4O2hlaWdodDoxNjRweDtwb3NpdGlvbjpyZWxhdGl2ZTtkaXNwbGF5OmdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyO2ZvbnQtc2l6ZTo0NHB4O2ZvbnQtd2VpZ2h0OmJvbGQ7bGV0dGVyLXNwYWNpbmc6LTJweH0ucmluZyBzdmd7cG9zaXRpb246YWJzb2x1dGU7aW5zZXQ6MDt0cmFuc2Zvcm06cm90YXRlKC05MGRlZyl9LnJpbmcgY2lyY2xlK2NpcmNsZXthbmltYXRpb246ZHJhd1JpbmcgMS4xNXMgLjFzIGJvdGggY3ViaWMtYmV6aWVyKC4yNSwuNjUsLjI1LDEpfUBrZXlmcmFtZXMgZHJhd1Jpbmd7ZnJvbXtzdHJva2UtZGFzaG9mZnNldDo0NDB9dG97c3Ryb2tlLWRhc2hvZmZzZXQ6MH19CkBtZWRpYShtYXgtaGVpZ2h0OjcwMHB4KXtzZWN0aW9ue3BhZGRpbmc6MTRweCAwfS5hcnR7aGVpZ2h0OjgwcHg7d2lkdGg6OTRweDttYXJnaW4tYm90dG9tOjhweH1we21hcmdpbi1ib3R0b206MTZweH0uZ3JpZCBidXR0b257aGVpZ2h0OjM1cHh9fQo8L3N0eWxlPgo8bWFpbj48aGVhZGVyPjxidXR0b24gaWQ9YmFjayBhcmlhLWxhYmVsPVRlcnVnPjwvYnV0dG9uPjxkaXYgaWQ9YnJhbmQ+UGFkZWxNYXRlbjwvZGl2PjxidXR0b24gaWQ9c2tpcD5PdmVyc2xhYW48L2J1dHRvbj48L2hlYWRlcj48bmF2PjwvbmF2PjxzZWN0aW9uPjwvc2VjdGlvbj48ZGl2IGlkPWVyciByb2xlPWFsZXJ0PjwvZGl2Pjxmb290ZXI+PGJ1dHRvbiBpZD1uZXh0PjwvYnV0dG9uPjxkaXYgaWQ9aGludD48L2Rpdj48L2Zvb3Rlcj48L21haW4+CjxzY3JpcHQ+CmNvbnN0ICQ9cT0+ZG9jdW1lbnQucXVlcnlTZWxlY3RvcihxKSxuZXh0PSQoJyNuZXh0JyksYmFjaz0kKCcjYmFjaycpLHNraXA9JCgnI3NraXAnKSxwYW5lbD0kKCdzZWN0aW9uJyksZXJyPSQoJyNlcnInKSxEPXt9LGRheXM9bmV3IFNldCgpLHN0eWxlcz1bJ0FhbnZhbGxlcicsJ1ZlcmRlZGlnZXInLCdBbGxyb3VuZGVyJywnSWsgb250ZGVrIGhldCBub2cnXSxhcnJvdz0nPHN2ZyB3aWR0aD0iMjMiIGhlaWdodD0iMjMiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMS44IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik00IDEySDIwTTEzIDVMMjAgMTIgMTMgMTkiLz48L3N2Zz4nCmxldCBzdGVwPTAsdXJsPScnLHN0eWxlPS0xLGJ1c3k9ZmFsc2UKYmFjay5pbm5lckhUTUw9YXJyb3c7YmFjay5maXJzdENoaWxkLnN0eWxlLnRyYW5zZm9ybT0ncm90YXRlKDE4MGRlZyknCiQoJ25hdicpLmlubmVySFRNTD0nPGk+PC9pPicucmVwZWF0KDcpCmZ1bmN0aW9uIGFydChib2R5KXtyZXR1cm4gJzxkaXYgY2xhc3M9ImFydCI+PHN2ZyB2aWV3Qm94PSIwIDAgMTQwIDEyNSI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJsIiB4Mj0iLjgiIHkyPSIxIj48c3RvcCBzdG9wLWNvbG9yPSIjZjJkZGZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYWU3YmJlIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImIiIHgyPSIuOSIgeTI9IjEiPjxzdG9wIHN0b3AtY29sb3I9IiM3OTQyNTUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMzMzE5MjEiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz4nK2JvZHkrJzwvc3ZnPjwvZGl2Pid9CmNvbnN0IG1haWw9YXJ0KCc8ZyB0cmFuc2Zvcm09InJvdGF0ZSgtOCA3MCA3MCkiPjxwYXRoIGZpbGw9InVybCgjYikiIGQ9Ik0xMiA0OSA2NyAxMVE3MCA5IDc0IDExTDEyOCA0OVY5OVExMjggMTEyIDExNSAxMTJIMjVRMTIgMTEyIDEyIDk5WiIvPjxnIGNsYXNzPSJwYXBlciI+PHJlY3QgeD0iMjYiIHk9IjIxIiB3aWR0aD0iODgiIGhlaWdodD0iNzgiIHJ4PSIxMCIgZmlsbD0iI2ZmZmRmNyIvPjxwYXRoIGQ9Ik00MiA0MEg5Nk00MiA1Mkg3OSIgc3Ryb2tlPSIjZDdiZGRiIiBzdHJva2Utd2lkdGg9IjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvZz48cGF0aCBmaWxsPSJ1cmwoI2wpIiBkPSJNMTIgNDkgNzAgODQgMTI4IDQ5Vjk5UTEyOCAxMTIgMTE1IDExMkgyNVExMiAxMTIgMTIgOTlaIi8+PHBhdGggZmlsbD0iI2RlYzBlYiIgZD0iTTE2IDEwOCA2NCA3N1E3MCA3MyA3NiA3N0wxMjQgMTA4UTEyMiAxMTIgMTE1IDExMkgyNVExOCAxMTIgMTYgMTA4Ii8+PC9nPicpCmNvbnN0IGxvY2s9YXJ0KCc8cGF0aCBjbGFzcz0icGFwZXIiIGQ9Ik00NCA2OVY0MUEyNiAyNiAwIDAgMSA5NiA0MVY2OCIgc3Ryb2tlPSJ1cmwoI2IpIiBzdHJva2Utd2lkdGg9IjEyIiBmaWxsPSJub25lIi8+PHJlY3QgeD0iMjQiIHk9IjQ5IiB3aWR0aD0iOTIiIGhlaWdodD0iNjYiIHJ4PSIyMCIgZmlsbD0idXJsKCNsKSIvPjxjaXJjbGUgY3g9IjcwIiBjeT0iNzgiIHI9IjkiIGZpbGw9IiM0MzIzMzkiLz48cGF0aCBkPSJNNzAgNzhWOTQiIHN0cm9rZT0iIzQzMjMzOSIgc3Ryb2tlLXdpZHRoPSI3IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4nKQpjb25zdCBiZWxsPWFydCgnPGcgY2xhc3M9ImJlbGwiPjxjaXJjbGUgY3g9IjcwIiBjeT0iMTAyIiByPSIxNCIgZmlsbD0idXJsKCNiKSIvPjxwYXRoIGZpbGw9InVybCgjbCkiIGQ9Ik02MCAyNkExMCAxMCAwIDAgMSA4MCAyNlExMDUgMzMgMTA1IDYzUTEwNSA4MCAxMTYgODhRMTI0IDEwMCAxMDggMTAwSDMyUTE2IDEwMCAyNCA4OFEzNSA4MCAzNSA2M1EzNSAzMyA2MCAyNiIvPjxjaXJjbGUgY3g9IjEwMSIgY3k9IjMxIiByPSIxNyIgZmlsbD0iIzQ1MjAzMiIgc3Ryb2tlPSIjZmZmNGU4IiBzdHJva2Utd2lkdGg9IjQiLz48dGV4dCB4PSIxMDEiIHk9IjM3IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9ImJvbGQiPjE8L3RleHQ+PC9nPicpCmZ1bmN0aW9uIGZpZWxkKGlkLHRpdGxlLHBsYWNlaG9sZGVyKXtyZXR1cm4gJzxsYWJlbCBmb3I9IicraWQrJyI+Jyt0aXRsZSsnPC9sYWJlbD48aW5wdXQgYXV0b2NvbXBsZXRlPSJvZmYiIG1heGxlbmd0aD0iODAiIGlkPSInK2lkKyciIHR5cGU9IicrKGlkPT09J2VtYWlsJz8nZW1haWwnOid0ZXh0JykrJyIgcGxhY2Vob2xkZXI9IicrcGxhY2Vob2xkZXIrJyI+J30KZnVuY3Rpb24gcGluKGlkLHRpdGxlKXtyZXR1cm4gJzxsYWJlbCBmb3I9IicraWQrJyI+Jyt0aXRsZSsnPC9sYWJlbD48ZGl2IGNsYXNzPSJwaW4iPicrJzxiPjwvYj4nLnJlcGVhdCg2KSsnPGlucHV0IGF1dG9jb21wbGV0ZT0ib2ZmIiB0eXBlPSJwYXNzd29yZCIgaW5wdXRtb2RlPSJudW1lcmljIiBtYXhsZW5ndGg9IjYiIGlkPSInK2lkKyciPjwvZGl2Pid9CmZ1bmN0aW9uIGhlYWQoaCxwKXtyZXR1cm4gJzxoMT4nK2grJzwvaDE+PHA+JytwKyc8L3A+J30KZnVuY3Rpb24gY291cnQoaSl7cmV0dXJuICc8c3ZnIGNsYXNzPSJjb3VydCIgdmlld0JveD0iMCAwIDY0IDU4Ij48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNTgiIGZpbGw9IicrWycjZDliOGVkJywnI2ZhYmZiOCcsJyNmNGNiYTMnLCcjZDdkMGY3J11baV0rJyIvPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIxLjQiPjxyZWN0IHg9IjkiIHk9IjExIiB3aWR0aD0iNDYiIGhlaWdodD0iMzYiLz48bGluZSB4MT0iMzIiIHgyPSIzMiIgeTE9IjExIiB5Mj0iNDciLz48bGluZSB4MT0iOSIgeDI9IjU1IiB5MT0iMjkiIHkyPSIyOSIvPjxwYXRoIGQ9IicrWydNMTIgNDMgUTE4IDE4IDUyIDE2JywnTTUxIDE4IFE0MyA0MiAxMyA0MCcsJ00xMiAzOUwyNSAxOCA1MCA0MicsJ00xNCAzNyBRMjggNSA0OSAzNyddW2ldKyciIHN0cm9rZT0iIzQyMjIzOCIgc3Ryb2tlLXdpZHRoPSIyLjYiLz48L2c+PC9zdmc+J30KZnVuY3Rpb24gcGFpbnQoZGlyPTEpewplcnIudGV4dENvbnRlbnQ9Jyc7YmFjay5zdHlsZS52aXNpYmlsaXR5PXN0ZXA+MCYmc3RlcDw3Pyd2aXNpYmxlJzonaGlkZGVuJztza2lwLnN0eWxlLnZpc2liaWxpdHk9c3RlcD49MyYmc3RlcDw9NT8ndmlzaWJsZSc6J2hpZGRlbicKZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnbmF2IGknKS5mb3JFYWNoKChlbCxpKT0+ZWwuY2xhc3NMaXN0LnRvZ2dsZSgnb24nLGk8PXN0ZXApKQpuZXh0LmlubmVySFRNTD0oWydWZXJkZXInLCdWZXJkZXInLCdWZXJkZXInLCdWZXJkZXInLCdWZXJkZXInLCdWZXJkZXInLCdNZWxkaW5nZW4gYWFuemV0dGVuJywnTmFhciBIb21lJ11bc3RlcF0pK2Fycm93CiQoJyNoaW50JykudGV4dENvbnRlbnQ9c3RlcD09PTY/Jyc6JycKbGV0IGh0bWw9JycKaWYoc3RlcD09PTApaHRtbD1tYWlsK2hlYWQoJ1dhdCBpcyBqZSBlLW1haWxhZHJlcz8nLCdIaWVybWVlIGxvZyBqZSBpbiBlbiBrdW4gamUgbGF0ZXIgamUgcGluY29kZSBoZXJzdGVsbGVuLicpK2ZpZWxkKCdlbWFpbCcsJ0UtbWFpbGFkcmVzJywnbmFhbUB2b29yYmVlbGQubmwnKQppZihzdGVwPT09MSlodG1sPWxvY2sraGVhZCgnS2llcyBqZSBwaW5jb2RlJywnR2VicnVpayB6ZXMgY2lqZmVycyBlbiB2dWwgemUgdHdlZSBrZWVyIGluLicpK3BpbignY29kZScsJ1BpbmNvZGUnKStwaW4oJ2FnYWluJywnSGVyaGFhbCBqZSBwaW5jb2RlJykKaWYoc3RlcD09PTIpaHRtbD0nPGRpdiBjbGFzcz0icGhvdG8iIGlkPSJpbml0Ij5QTTwvZGl2PicraGVhZCgnSG9lIGhlZXQgamU/JywnWm8gaGVya2VubmVuIGplIHBhZGVsbWF0ZW4gamUgaW4gZGUgcGxhbm5pbmcuJykrZmllbGQoJ2ZpcnN0JywnVm9vcm5hYW0nLCdWb29ybmFhbScpK2ZpZWxkKCdsYXN0JywnQWNodGVybmFhbScsJ0FjaHRlcm5hYW0nKQppZihzdGVwPT09MylodG1sPWhlYWQoJ0pvdXcgcHJvZmllbGZvdG8nLCdWZWVnIG9tIGVlbiBhdmF0YXIgdGUga2llemVuIG9mIHZvZWcgamUgZWlnZW4gZm90byB0b2UuJykrJzxkaXYgaWQ9InJhaWwiPjwvZGl2PjxkaXYgaWQ9IndobyI+PC9kaXY+PGlucHV0IGlkPSJmaWxlIiB0eXBlPWZpbGUgYWNjZXB0PSJpbWFnZS8qIiBoaWRkZW4+PGJ1dHRvbiBjbGFzcz0ibGluayIgaWQ9ImNob29zZSI+RWlnZW4gZm90byBraWV6ZW48L2J1dHRvbj4nCmlmKHN0ZXA9PT00KWh0bWw9aGVhZCgnSG9lIHNwZWVsIGppaj8nLCdLaWVzIGRlIHNwZWVsc3RpamwgZGllIGhldCBiZXN0IGJpaiBqZSBwYXN0LicpK3N0eWxlcy5tYXAoKG5hbWUsaSk9Pic8YnV0dG9uIGNsYXNzPSJjYXJkIiBzdHlsZT0iYW5pbWF0aW9uLWRlbGF5OicrKC4xMitpKi4wNykrJ3MiPicrY291cnQoaSkrJzxkaXY+JytuYW1lKyc8c21hbGw+JytbJ0lrIHpvZWsgaGV0IG5ldCBvcCcsJ0lrIGhvdWQgZGUgYmFsIGluIGhldCBzcGVsJywnSWsgd2lzc2VsIGdyYWFnIGFmJywnQmxpamZ0IG9wIGRpdCBhcHBhcmFhdCddW2ldKyc8L3NtYWxsPjwvZGl2PjwvYnV0dG9uPicpLmpvaW4oJycpCmlmKHN0ZXA9PT01KWh0bWw9aGVhZCgnV2FubmVlciBrdW4gamU/JywnVGlrIG9wIGFsbGUgYXZvbmRlbiB3YWFyb3AgamUgbWVlIHdpbHQgZG9lbi4gVGlrIG5vZ21hYWxzIG9tIGVlbiBkYWcgdGUgd2lzc2VuLicpKyc8ZGl2IGNsYXNzPSJtb250aCI+PC9kaXY+PGRpdiBjbGFzcz0iZ3JpZCI+PC9kaXY+PHN0cm9uZyBpZD0iY291bnQiPjwvc3Ryb25nPicKaWYoc3RlcD09PTYpaHRtbD1iZWxsKyc8ZGl2PjxzcGFuIGNsYXNzPSJiYWRnZSI+QWFuYmV2b2xlbjwvc3Bhbj48L2Rpdj4nK2hlYWQoJ0JsaWpmIG9wIGRlIGhvb2d0ZScsJ0tyaWpnIGVlbiBzZWludGplIGFscyBqZSBiYWFuIGlzIGdlYm9la3Qgb2YgYWxzIGplIHZhbiBkZSByZXNlcnZlbGlqc3QgZG9vcnNjaHVpZnQuJykrJzxkaXYgY2xhc3M9Im5vdGljZSI+PGIgY2xhc3M9ImNpcmNsZSI+UE08L2I+PGRpdj48Yj5Wb29yYmVlbGQgwrcgQmFhbiBnZWJvZWt0PC9iPjxicj48c3Bhbj5Xb2Vuc2RhZyBvbSAxOS4wMCB1dXIgaW4gSm91cmU8L3NwYW4+PC9kaXY+PC9kaXY+PGJ1dHRvbiBjbGFzcz0ibGluayIgaWQ9ImxhdGVyIj5OdSBuaWV0PC9idXR0b24+JwppZihzdGVwPT09NylodG1sPWFydCgnPGNpcmNsZSBjeD0iNzAiIGN5PSI2NSIgcj0iNTQiIGZpbGw9InVybCgjbCkiLz48cGF0aCBkPSJNNDYgNjYgNjQgODQgOTcgNDYiIHN0cm9rZT0iIzNiMWEyYyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSI5IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1kYXNoYXJyYXk9IjEwMCIgc3R5bGU9ImFuaW1hdGlvbjpkcmF3IC42NXMgLjJzIGJvdGgiLz4nKStoZWFkKG5vdGVzLmxlbmd0aD8nQ29udHJvbGVlciBqZSBrZXV6ZXMnOidKZSBiZW50IGtsYWFyIScsJ0plIHByb2ZpZWwgaXMgYWFuZ2VtYWFrdC4nKSsnPGRpdiBpZD0icmVjYXAiPjwvZGl2PicKcGFuZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tZGlyJyxkaXIqMjIrJ3B4Jyk7cGFuZWwuaW5uZXJIVE1MPSc8YXJ0aWNsZT4nK2h0bWwrJzwvYXJ0aWNsZT4nCmNvbnN0IGluaXRpYWxzPSgpPT4oKEQuZmlyc3R8fCcnKS50cmltKCkuc2xpY2UoMCwxKSsoRC5sYXN0fHwnJykudHJpbSgpLnNsaWNlKDAsMSkpLnRvVXBwZXJDYXNlKCl8fCdQTScKcGFuZWwucXVlcnlTZWxlY3RvckFsbCgnaW5wdXQ6bm90KFt0eXBlPWZpbGVdKScpLmZvckVhY2goZWw9PnsKZWwudmFsdWU9RFtlbC5pZF18fCcnCmZ1bmN0aW9uIHVwZGF0ZShlKXtlcnIudGV4dENvbnRlbnQ9Jyc7aWYoZWwudHlwZT09PSdwYXNzd29yZCcpe2VsLnZhbHVlPWVsLnZhbHVlLnJlcGxhY2UoL1xEL2csJycpLnNsaWNlKDAsNik7ZWwucGFyZW50Tm9kZS5xdWVyeVNlbGVjdG9yQWxsKCdiJykuZm9yRWFjaCgoYixpKT0+e2NvbnN0IGRvdD1pPGVsLnZhbHVlLmxlbmd0aD8n4pePJzonJztpZihkb3QhPT1iLnRleHRDb250ZW50KXtiLnRleHRDb250ZW50PWRvdDtiLmNsYXNzTGlzdC50b2dnbGUoJ3BvcCcsISFkb3QpfWIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJyxpPT09ZWwudmFsdWUubGVuZ3RoKX0pO2lmKGUmJmVsLmlkPT09J2NvZGUnJiZlbC52YWx1ZS5sZW5ndGg9PT02KSQoJyNhZ2FpbicpLmZvY3VzKCl9RFtlbC5pZF09ZWwudmFsdWU7aWYoc3RlcD09PTIpJCgnI2luaXQnKS50ZXh0Q29udGVudD1pbml0aWFscygpfQplbC5vbmlucHV0PXVwZGF0ZTt1cGRhdGUoKTtlbC5vbmtleWRvd249ZT0+e2lmKGUua2V5PT09J0VudGVyJyl7ZS5wcmV2ZW50RGVmYXVsdCgpO2lmKGVsLmlkPT09J2ZpcnN0JykkKCcjbGFzdCcpLmZvY3VzKCk7ZWxzZSBpZihlbC5pZD09PSdjb2RlJykkKCcjYWdhaW4nKS5mb2N1cygpO2Vsc2UgbmV4dC5jbGljaygpfX0KfSkKaWYoc3RlcD09PTQpe2xldCBjYXJkcz1bLi4ucGFuZWwucXVlcnlTZWxlY3RvckFsbCgnLmNhcmQnKV07Y2FyZHMuZm9yRWFjaCgoYixpKT0+e2Iub25jbGljaz0oKT0+e3N0eWxlPWk7Y2FyZHMuZm9yRWFjaCgoYyxqKT0+e2MuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLGo9PT1pKTtjLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJyxqPT09aSl9KX07aWYoc3R5bGU9PT1pKWIuY2xpY2soKX0pfQppZihzdGVwPT09NSl7bGV0IGdyaWQ9JCgnLmdyaWQnKSxkYXRlPW5ldyBEYXRlKGFwaS50b2RheSsiVDEyOjAwOjAwIiksc3RhcnQ9KGRhdGUuZ2V0RGF5KCkrNiklNzskKCcubW9udGgnKS50ZXh0Q29udGVudD1kYXRlLnRvTG9jYWxlRGF0ZVN0cmluZygnbmwtTkwnLHtkYXk6J251bWVyaWMnLG1vbnRoOidsb25nJ30pKycg4oCTICcrbmV3IERhdGUoZGF0ZS5nZXRGdWxsWWVhcigpLGRhdGUuZ2V0TW9udGgoKSxkYXRlLmdldERhdGUoKSthcGkuZGF0ZXMubGVuZ3RoLTEpLnRvTG9jYWxlRGF0ZVN0cmluZygnbmwtTkwnLHtkYXk6J251bWVyaWMnLG1vbnRoOidsb25nJ30pO2dyaWQuaW5uZXJIVE1MPSdtYSBkaSB3byBkbyB2ciB6YSB6bycuc3BsaXQoJyAnKS5tYXAoZD0+JzxzbWFsbD4nK2QrJzwvc21hbGw+Jykuam9pbignJykrJzxzcGFuPjwvc3Bhbj4nLnJlcGVhdChzdGFydCk7bGV0IGNvdW50PSgpPT4kKCcjY291bnQnKS50ZXh0Q29udGVudD1kYXlzLnNpemU9PT0xPycxIGF2b25kIGdla296ZW4nOmRheXMuc2l6ZSsnIGF2b25kZW4gZ2Vrb3plbic7Y291bnQoKTtmb3IobGV0IGk9MDtpPGFwaS5kYXRlcy5sZW5ndGg7aSsrKXtsZXQgYj1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtiLnRleHRDb250ZW50PWRhdGUuZ2V0RGF0ZSgpO2Iuc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJyxkYXRlLnRvTG9jYWxlRGF0ZVN0cmluZygnbmwtTkwnLHtkYXRlU3R5bGU6J2Z1bGwnfSkpO2Iuc3R5bGUuYW5pbWF0aW9uRGVsYXk9aSouMDE0KydzJztmdW5jdGlvbiBtYXJrKCl7Yi5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsZGF5cy5oYXMoaSkpO2Iuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLGRheXMuaGFzKGkpKTtjb3VudCgpfWIub25jbGljaz0oKT0+e2RheXMuaGFzKGkpP2RheXMuZGVsZXRlKGkpOmRheXMuYWRkKGkpO21hcmsoKTtiLmFuaW1hdGUoW3t0cmFuc2Zvcm06J3NjYWxlKC44NCknfSx7dHJhbnNmb3JtOidzY2FsZSgxLjA4KSd9LHt0cmFuc2Zvcm06J3NjYWxlKDEpJ31dLDI1MCl9O21hcmsoKTtncmlkLmFwcGVuZChiKTtkYXRlLnNldERhdGUoZGF0ZS5nZXREYXRlKCkrMSl9fQppZihzdGVwPT09NikkKCcjbGF0ZXInKS5vbmNsaWNrPSgpPT5maW5pc2gyMihmYWxzZSkKaWYoc3RlcD09PTcpeyQoJyNyZWNhcCcpLnRleHRDb250ZW50PVtzdHlsZXNbc3R5bGVdLGRheXMuc2l6ZT9kYXlzLnNpemUrJyBzcGVlbGF2b25kJysoZGF5cy5zaXplPT09MT8nJzonZW4nKTonJyxELm5vdGlmeT8nTWVsZGluZ2VuIGdla296ZW4nOicnXS5maWx0ZXIoQm9vbGVhbikuam9pbignIMK3ICcpO3Jlc2V0KCl9CnJlZmluZSgpO2NvbnRyb2xzKCkKfQpmdW5jdGlvbiByZXNldCgpe2F2YXRhcj0wO2lmKHVybClVUkwucmV2b2tlT2JqZWN0VVJMKHVybCk7dXJsPScnO3N0eWxlPS0xO2RheXMuY2xlYXIoKTtmb3IobGV0IGsgaW4gRClkZWxldGUgRFtrXX0KYXN5bmMgZnVuY3Rpb24gZ28obil7aWYoYnVzeSlyZXR1cm47YnVzeT10cnVlO2xldCBkaXI9TWF0aC5zaWduKG4tc3RlcCk7ZG9jdW1lbnQuYWN0aXZlRWxlbWVudC5ibHVyKCk7aWYoIW1hdGNoTWVkaWEoJyhwcmVmZXJzLXJlZHVjZWQtbW90aW9uOiByZWR1Y2UpJykubWF0Y2hlcylhd2FpdCBwYW5lbC5hbmltYXRlKFt7b3BhY2l0eToxfSx7b3BhY2l0eTowLHRyYW5zZm9ybTondHJhbnNsYXRlWCgnKygtMjUqZGlyKSsncHgpIHNjYWxlKC45NzUpJyxmaWx0ZXI6J2JsdXIoNHB4KSd9XSx7ZHVyYXRpb246MTcwLGZpbGw6J2ZvcndhcmRzJ30pLmZpbmlzaGVkO3BhbmVsLmdldEFuaW1hdGlvbnMoKS5mb3JFYWNoKGE9PmEuY2FuY2VsKCkpO3N0ZXA9bjtwYWludChkaXIpO3dpbmRvdy5zY3JvbGxUbygwLDApO2J1c3k9ZmFsc2V9CmNvbnN0IGFwaT13aW5kb3cuZnJhbWVFbGVtZW50LmJyaWRnZQpsZXQgcGVuZGluZz1mYWxzZSxub3Rlcz1bXSxzYXZlZD0wCmZ1bmN0aW9uIGNvbnRyb2xzKCl7CiBiYWNrLnN0eWxlLnZpc2liaWxpdHk9c3RlcD09PTc/J2hpZGRlbic6J3Zpc2libGUnCiBiYWNrLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsc3RlcD09PTA/J1RlcnVnIG5hYXIgc3RhcnQnOnN0ZXA9PT0zPydOYWFyIEhvbWUnOidUZXJ1ZycpCiBpZihzdGVwPT09MyliYWNrLmlubmVySFRNTD0n4oyCJztlbHNlIGJhY2suaW5uZXJIVE1MPWFycm93CiBpZihzdGVwPT09MiluZXh0LmZpcnN0Q2hpbGQudGV4dENvbnRlbnQ9YXBpLmxpbmtlZCgpPydQcm9maWVsIG9wc2xhYW4nOidBY2NvdW50IGFhbm1ha2VuJwogaWYoc3RlcD09PTcpbmV4dC5maXJzdENoaWxkLnRleHRDb250ZW50PSdOYWFyIEhvbWUnCiAkKCcjaGludCcpLnRleHRDb250ZW50PVsnQWwgZWVuIGFjY291bnQ/IE1lbGQgamUgYWFuJywnR2VicnVpayBnZWVuIHJlZWtzIG9mIHplcyBnZWxpamtlIGNpamZlcnMuJywnSmUgbmFhbSB3b3JkdCB6aWNodGJhYXIgaW4gZGUgZ3JvZXAuJywnSmUgZm90byBpcyB6aWNodGJhYXIgdm9vciBncm9lcHNsZWRlbi4nLCdKZSBrdW50IGRpdCBsYXRlciB3aWp6aWdlbi4nLCdKZSBzY2hyaWpmdCBqZSBpbiBiaWogZGUgbGFhdHN0ZSBzdGFwLicsJ0plIGtldXplcyB3b3JkZW4gbnUgb3BnZXNsYWdlbiBhbHMgamUgZG9vcmdhYXQuJywnQ29udHJvbGVlciBvb2sgamUgaW5ib3ggdm9vciBkZSBiZXZlc3RpZ2luZ3NtYWlsLiddW3N0ZXBdCiBpZihzdGVwPT09NCYmc3R5bGU9PT0zKSQoJyNoaW50JykudGV4dENvbnRlbnQ9J0RlemUga2V1emUgYmxpamZ0IG9wIGplIGFwcGFyYWF0Lic7aWYoc3RlcD09PTApeyQoJyNoaW50JykuaW5uZXJIVE1MPSc8YnV0dG9uIGlkPSJsb2dpbjIyIiBzdHlsZT0icGFkZGluZzoxMHB4Ij5BbCBlZW4gYWNjb3VudD8gTWVsZCBqZSBhYW48L2J1dHRvbj4nOyQoJyNsb2dpbjIyJykub25jbGljaz0oKT0+YXBpLmNsb3NlKHRydWUpfQogaWYoc3RlcD09PTcpeyQoJyNyZWNhcCcpLnRleHRDb250ZW50PW5vdGVzLmxlbmd0aD9ub3Rlcy5qb2luKCcgJyk6J0Jla2lqayBqZSBwbGFubmluZyBlbiBqZSBzcGVsZXJza2FhcnQgb3AgSG9tZS4nfQp9CmFzeW5jIGZ1bmN0aW9uIHBpY3R1cmUoKXsKIGlmKCFhdmF0YXIpcmV0dXJuICcnCiBjb25zdCBlbD0kKCcjcmFpbCcpLmNoaWxkcmVuW2F2YXRhcl0saW09bmV3IEltYWdlKCkKIGxldCBzcmM9dXJsCiBpZihhdmF0YXIhPT01KXsKIGNvbnN0IHN2Zz1lbC5xdWVyeVNlbGVjdG9yKCdzdmcnKS5jbG9uZU5vZGUodHJ1ZSkKIHN2Zy5zZXRBdHRyaWJ1dGUoJ3htbG5zJywnaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnKTtzdmcuc2V0QXR0cmlidXRlKCd3aWR0aCcsJzIyNCcpO3N2Zy5zZXRBdHRyaWJ1dGUoJ2hlaWdodCcsJzIyNCcpCiBzcmM9J2RhdGE6aW1hZ2Uvc3ZnK3htbDtjaGFyc2V0PXV0Zi04LCcrZW5jb2RlVVJJQ29tcG9uZW50KG5ldyBYTUxTZXJpYWxpemVyKCkuc2VyaWFsaXplVG9TdHJpbmcoc3ZnKSkKIH0KIGltLnNyYz1zcmM7YXdhaXQgaW0uZGVjb2RlKCkKIGNvbnN0IGM9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyksY3R4PWMuZ2V0Q29udGV4dCgnMmQnKTtjLndpZHRoPWMuaGVpZ2h0PTIyNAogY3R4LmZpbGxTdHlsZT1hdmF0YXI9PT01Pyd3aGl0ZSc6ZWwuc3R5bGUuYmFja2dyb3VuZENvbG9yO2N0eC5maWxsUmVjdCgwLDAsMjI0LDIyNCkKIGNvbnN0IHc9aW0ubmF0dXJhbFdpZHRoLGg9aW0ubmF0dXJhbEhlaWdodCxkPU1hdGgubWluKHcsaCkKIGN0eC5kcmF3SW1hZ2UoaW0sKHctZCkvMiwoaC1kKS8yLGQsZCwwLDAsMjI0LDIyNCkKIGxldCBkYXRhPWMudG9EYXRhVVJMKCdpbWFnZS9qcGVnJywuODIpO2lmKGRhdGEubGVuZ3RoPjYwMDAwKWRhdGE9Yy50b0RhdGFVUkwoJ2ltYWdlL2pwZWcnLC40NSkKIGlmKGRhdGEubGVuZ3RoPjYwMDAwKXRocm93IEVycm9yKCdEZSBmb3RvIGlzIHRlIGdyb290LiBLaWVzIGVlbiBhbmRlcmUgZm90by4nKQogcmV0dXJuIGRhdGEKfQphc3luYyBmdW5jdGlvbiBwZXJmb3JtKGZuLGxhYmVsKXsKIGlmKHBlbmRpbmd8fGJ1c3kpcmV0dXJuCiBwZW5kaW5nPXRydWU7ZXJyLnRleHRDb250ZW50PScnCiBjb25zdCBvbGQ9bmV4dC5pbm5lckhUTUw7bmV4dC50ZXh0Q29udGVudD1sYWJlbDskKCdtYWluJykuaW5lcnQ9dHJ1ZQogbGV0IG9rPWZhbHNlCiB0cnl7YXdhaXQgZm4oKTtvaz10cnVlfWNhdGNoKGUpe2Vyci50ZXh0Q29udGVudD1lLm1lc3NhZ2V8fCdPcHNsYWFuIG1pc2x1a3QuIFByb2JlZXIgb3BuaWV1dy4nfQogZmluYWxseXtwZW5kaW5nPWZhbHNlOyQoJ21haW4nKS5pbmVydD1mYWxzZTtuZXh0LmlubmVySFRNTD1vbGQ7aWYoIW9rJiZhcGkubGlua2VkKCkmJnN0ZXA9PT0yKXtiYWNrLmlubmVySFRNTD0n4oyCJztuZXh0LmZpcnN0Q2hpbGQudGV4dENvbnRlbnQ9J1Byb2ZpZWwgb3BzbGFhbid9fQogcmV0dXJuIG9rCn0Kd2luZG93LmdvQmFjazIyPSgpPT57aWYocGVuZGluZ3x8YnVzeSlyZXR1cm47aWYoIXN0ZXB8fHN0ZXA9PT03KXJldHVybiBhcGkuY2xvc2UoKTtpZihzdGVwPD0zJiZhcGkubGlua2VkKCkpe2lmKGNvbmZpcm0oJ0plIGFjY291bnQgYmVzdGFhdCBhbC4gRGUgb3ZlcmlnZSBrZXV6ZXMgd29yZGVuIG5pZXQgb3BnZXNsYWdlbi4gTmFhciBIb21lPycpKWFwaS5jbG9zZSgpO3JldHVybn1nbyhzdGVwLTEpfQphc3luYyBmdW5jdGlvbiBmaW5pc2gyMihub3RpZnkpewogaWYoYXdhaXQgcGVyZm9ybShhc3luYygpPT57bm90ZXM9YXdhaXQgYXBpLmZpbmlzaCh7bm90aWZ5LHJvbGU6c3R5bGVzW3N0eWxlXXx8JycscGhvdG86RC5waG90b3x8JycsZGF0ZXM6Wy4uLmRheXNdLm1hcChpPT5hcGkuZGF0ZXNbaV0pfSl9LCdPcHNsYWFu4oCmJykpZ28oNykKfQoKYmFjay5vbmNsaWNrPXdpbmRvdy5nb0JhY2syMjtza2lwLm9uY2xpY2s9KCk9PntpZihzdGVwPT09Myl7YXZhdGFyPTA7RC5waG90bz0nJ307aWYoc3RlcD09PTMmJnVybCl7VVJMLnJldm9rZU9iamVjdFVSTCh1cmwpO3VybD0nJ31pZihzdGVwPT09NClzdHlsZT0tMTtpZihzdGVwPT09NSlkYXlzLmNsZWFyKCk7Z28oc3RlcCsxKX0KbmV4dC5vbmNsaWNrPWFzeW5jKCk9PntpZihidXN5fHxwZW5kaW5nKXJldHVybjsKaWYoc3RlcD09PTcpcmV0dXJuIGFwaS5jbG9zZSgpCmlmKHN0ZXA9PT02KXJldHVybiBmaW5pc2gyMih0cnVlKQppZihzdGVwPT09MSl0cnl7YXBpLnZhbGlkYXRlUGluKEQuY29kZSxELmFnYWluKX1jYXRjaChlKXtlcnIudGV4dENvbnRlbnQ9ZS5tZXNzYWdlO3JldHVybn0KaWYoc3RlcD09PTImJkQuZmlyc3QudHJpbSgpJiZELmxhc3QudHJpbSgpKXsKIGlmKCFhd2FpdCBwZXJmb3JtKCgpPT5hcGkuc2lnbnVwKHtuYW1lOkQuZmlyc3QudHJpbSgpKycgJytELmxhc3QudHJpbSgpLGVtYWlsOkQuZW1haWwscGluOkQuY29kZSxjb25maXJtUGluOkQuYWdhaW59KSwnUHJvZmllbCBhYW5tYWtlbuKApicpKXJldHVybgogZGVsZXRlIEQuY29kZTtkZWxldGUgRC5hZ2FpbjtkZWxldGUgRC5lbWFpbAp9CmlmKHN0ZXA9PT0zJiYhYXdhaXQgcGVyZm9ybShhc3luYygpPT5ELnBob3RvPWF3YWl0IHBpY3R1cmUoKSwnRm90byB2ZXJ3ZXJrZW7igKYnKSlyZXR1cm47CmxldCBtc2c9Jyc7aWYoc3RlcD09PTAmJighJCgnI2VtYWlsJykudmFsaWRpdHkudmFsaWR8fCEvXi4rQC4rXC4uKyQvLnRlc3QoRC5lbWFpbCkpKW1zZz0nVnVsIGVlbiBnZWxkaWcgZS1tYWlsYWRyZXMgaW4uJztpZihzdGVwPT09MSltc2c9RC5jb2RlLmxlbmd0aCE9PTZ8fEQuYWdhaW4ubGVuZ3RoIT09Nj8nVnVsIHR3ZWUga2VlciB6ZXMgY2lqZmVycyBpbi4nOkQuY29kZSE9PUQuYWdhaW4/J0RlIHBpbmNvZGVzIGtvbWVuIG5pZXQgb3ZlcmVlbi4nOicnO2lmKHN0ZXA9PT0yJiYoIUQuZmlyc3QudHJpbSgpfHwhRC5sYXN0LnRyaW0oKSkpbXNnPSdWdWwgamUgdm9vcm5hYW0gZW4gYWNodGVybmFhbSBpbi4nO2lmKHN0ZXA9PT00JiZzdHlsZTwwKW1zZz0nS2llcyBlZW4gc3BlZWxzdGlqbCBvZiB0aWsgb3AgT3ZlcnNsYWFuLic7aWYoc3RlcD09PTYpRC5ub3RpZnk9dHJ1ZTtpZihtc2cpe2Vyci50ZXh0Q29udGVudD1tc2c7ZXJyLmFuaW1hdGUoW3t0cmFuc2Zvcm06J3RyYW5zbGF0ZVgoLTVweCknfSx7dHJhbnNmb3JtOid0cmFuc2xhdGVYKDVweCknfSx7dHJhbnNmb3JtOid0cmFuc2xhdGVYKDApJ31dLDIwMCk7cmV0dXJufWdvKChzdGVwKzEpJTgpfQpsZXQgYXZhdGFyPTAKZnVuY3Rpb24gYW5pbWF0ZShlbCxmcmFtZXMsZHVyYXRpb249MzYwKXtpZihlbCYmIW1hdGNoTWVkaWEoJyhwcmVmZXJzLXJlZHVjZWQtbW90aW9uOiByZWR1Y2UpJykubWF0Y2hlcyllbC5hbmltYXRlKGZyYW1lcyx7ZHVyYXRpb24sZWFzaW5nOidlYXNlLW91dCd9KX0KZnVuY3Rpb24gc3RhdGUoKXsKY29uc3QgZ29vZD1bKCk9PiQoJyNlbWFpbCcpLnZhbGlkaXR5LnZhbGlkJiYvXi4rQC4rXC4uKyQvLnRlc3QoRC5lbWFpbCksKCk9PkQuY29kZT8ubGVuZ3RoPT09NiYmRC5jb2RlPT09RC5hZ2FpbiwoKT0+RC5maXJzdD8udHJpbSgpJiZELmxhc3Q/LnRyaW0oKSwoKT0+dHJ1ZSwoKT0+c3R5bGU+PTAsKCk9PnRydWUsKCk9PnRydWUsKCk9PnRydWVdW3N0ZXBdKCkKbmV4dC5jbGFzc0xpc3QudG9nZ2xlKCdkaW0nLCFnb29kKQp9CmZ1bmN0aW9uIHJlZmluZSgpewokKCdtYWluJykuY2xhc3NMaXN0LnRvZ2dsZSgnYWx0JyxzdGVwJTI9PT0xKQppZihzdGVwPT09MCl7CiQoJyNlbWFpbCcpLmluc2VydEFkamFjZW50SFRNTCgnYWZ0ZXJlbmQnLCc8ZGl2IGNsYXNzPSJkb21haW5zIj4nK1snQGdtYWlsLmNvbScsJ0BvdXRsb29rLmNvbScsJ0BpY2xvdWQuY29tJ10ubWFwKGQ9Pic8YnV0dG9uPicrZCsnPC9idXR0b24+Jykuam9pbignJykrJzwvZGl2PicpCmxldCBlbD0kKCcjZW1haWwnKQpkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcuZG9tYWlucyBidXR0b24nKS5mb3JFYWNoKGJ0bj0+YnRuLm9uY2xpY2s9KCk9PntsZXQgbmFtZT1lbC52YWx1ZS5zcGxpdCgnQCcpWzBdO2lmKCFuYW1lKXtlbC5mb2N1cygpO2Vyci50ZXh0Q29udGVudD0nVnVsIGVlcnN0IGhldCBkZWVsIHbDs8OzciBkZSBAIGluLic7cmV0dXJufWVsLnZhbHVlPW5hbWUrYnRuLnRleHRDb250ZW50O2VsLmRpc3BhdGNoRXZlbnQobmV3IEV2ZW50KCdpbnB1dCcse2J1YmJsZXM6dHJ1ZX0pKTtkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcuZG9tYWlucyBidXR0b24nKS5mb3JFYWNoKGI9PmIuY2xhc3NMaXN0LnRvZ2dsZSgncGlja2VkJyxidG49PT1iKSk7YW5pbWF0ZShlbCxbe3RyYW5zZm9ybTonc2NhbGUoLjk2KSd9LHt0cmFuc2Zvcm06J3NjYWxlKDEpJ31dKTtpZighbmFtZSl7ZWwuZm9jdXMoKTtlbC5zZWxlY3QoKTtlcnIudGV4dENvbnRlbnQ9J1Z1bCBlZXJzdCBoZXQgZGVlbCB2w7PDs3IgZGUgQCBpbi4nO2VsLnZhbHVlPScnO2VsLmRpc3BhdGNoRXZlbnQobmV3IEV2ZW50KCdpbnB1dCcse2J1YmJsZXM6dHJ1ZX0pKX19KQokKCcjZW1haWwnKS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsKCk9PmRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5kb21haW5zIGJ1dHRvbicpLmZvckVhY2goYj0+Yi5jbGFzc0xpc3QudG9nZ2xlKCdwaWNrZWQnLGVsLnZhbHVlLmVuZHNXaXRoKGIudGV4dENvbnRlbnQpKSkpCn0KaWYoc3RlcD09PTEpeyQoJyNhZ2FpbicpLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywoKT0+e2lmKEQuYWdhaW4ubGVuZ3RoPT09Nil7aWYoRC5jb2RlIT09RC5hZ2Fpbil7ZXJyLnRleHRDb250ZW50PSdEZSBwaW5jb2RlcyBrb21lbiBuaWV0IG92ZXJlZW4uJzthbmltYXRlKCQoJyNhZ2FpbicpLnBhcmVudE5vZGUsWy03LDYsLTUsMywwXS5tYXAoeD0+KHt0cmFuc2Zvcm06J3RyYW5zbGF0ZVgoJyt4KydweCknfSkpKTskKCcjYWdhaW4nKS5zZWxlY3QoKX1lbHNlIGFuaW1hdGUoJCgnI2FnYWluJykucGFyZW50Tm9kZSxbe3RyYW5zZm9ybTonc2NhbGUoLjk3KSd9LHt0cmFuc2Zvcm06J3NjYWxlKDEpJ31dKX19KX0KaWYoc3RlcD09PTIpeyQoJ2FydGljbGUnKS5jbGFzc0xpc3QuYWRkKCduYW1lcycpO3BhbmVsLnF1ZXJ5U2VsZWN0b3JBbGwoJ2lucHV0JykuZm9yRWFjaChlbD0+ZWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCgpPT5hbmltYXRlKCQoJyNpbml0JyksW3t0cmFuc2Zvcm06J3NjYWxlKC45NCknfSx7dHJhbnNmb3JtOidzY2FsZSgxKSd9XSwxODApKSl9CmlmKHN0ZXA9PT0zKXByb2ZpbGUoKQppZihzdGVwPT09NSl7bGV0IHRhbGx5PSgpPT57bGV0IGM9JCgnI2NvdW50Jyk7Yy5pbm5lckhUTUw9JzxlbT4nK2RheXMuc2l6ZSsnPC9lbT4gJysoZGF5cy5zaXplPT09MT8nYXZvbmQnOidhdm9uZGVuJykrJyBnZWtvemVuJzthbmltYXRlKGMuZmlyc3RDaGlsZCxbe29wYWNpdHk6LjEsdHJhbnNmb3JtOid0cmFuc2xhdGVZKDhweCknfSx7b3BhY2l0eToxLHRyYW5zZm9ybTondHJhbnNsYXRlWSgwcHgpJ31dKX07dGFsbHkoKTskKCcuZ3JpZCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJyx0YWxseSl9CmlmKHN0ZXA9PT03KXskKCcuYXJ0Jykub3V0ZXJIVE1MPSc8ZGl2IGNsYXNzPSJyaW5nIj48c3ZnIHZpZXdCb3g9IjAgMCAxNjQgMTY0IiBmaWxsPSJub25lIiBzdHJva2Utd2lkdGg9IjkiPjxjaXJjbGUgY3g9IjgyIiBjeT0iODIiIHI9IjcwIiBzdHJva2U9IiM0MzI1MzYxNiIvPjxjaXJjbGUgY3g9IjgyIiBjeT0iODIiIHI9IjcwIiBzdHJva2U9IiM1MTI0M2YiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWRhc2hhcnJheT0iNDQwIi8+PC9zdmc+PHNwYW4+MCU8L3NwYW4+PC9kaXY+JztsZXQgc3RhcnQ9cGVyZm9ybWFuY2Uubm93KCk7ZnVuY3Rpb24gdGljayh0KXtsZXQgej0kKCcucmluZyBzcGFuJyk7aWYoIXopcmV0dXJuO2xldCBrPU1hdGgubWF4KDAsTWF0aC5taW4oMSwodC1zdGFydC0xMDApLzExNTApKTt6LnRleHRDb250ZW50PU1hdGguZmxvb3IoMTAwKigxLSgxLWspKiozKSkrJyUnO2lmKGs8MSlyZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayl9cmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spfQpzdGF0ZSgpCn0KZnVuY3Rpb24gcHJvZmlsZSgpewpsZXQgcmFpbD0kKCcjcmFpbCcpLGZpbGU9JCgnI2ZpbGUnKSxjb2xvcnM9WycjZTZjNmY0JywnI2ZmYmY5YicsJyNhYjkxY2YnLCcjZTViZmM0JywnIzQ2MjczNyddLGlkcz1bJ0luaXRpYWxlbicsJ1BhZGVsYmFsJywnUmFja2V0JywnUGFkZWxiYWFuJywnTmFjaHRiYWwnXQokKCcjd2hvJykudGV4dENvbnRlbnQ9RC5maXJzdC50cmltKCkrJyAnK0QubGFzdC50cmltKCkKZnVuY3Rpb24gcmVuZGVyKCl7CnJhaWwucmVwbGFjZUNoaWxkcmVuKCkKaWYodXJsKWlkc1s1XT0nRWlnZW4gZm90bycKaWRzLmZvckVhY2goKG5hbWUsaSk9PnsKbGV0IGI9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7Yi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLG5hbWUpO2Iuc3R5bGUuYmFja2dyb3VuZD1jb2xvcnNbaV18fCcjZmZmJwppZighaSliLnRleHRDb250ZW50PShELmZpcnN0LnRyaW0oKVswXStELmxhc3QudHJpbSgpWzBdKS50b1VwcGVyQ2FzZSgpCmVsc2UgaWYoaT09PTUpe2IuaW5uZXJIVE1MPSc8aW1nIGFsdD0iRWlnZW4gZm90byIgZHJhZ2dhYmxlPSJmYWxzZSI+JztiLmZpcnN0Q2hpbGQuc3JjPXVybH0KZWxzZSBiLmlubmVySFRNTD0nPHN2ZyB2aWV3Qm94PSIwIDAgMTIwIDEyMCI+JysoaT09PTI/JzxnIHRyYW5zZm9ybT0icm90YXRlKDMyIDYwIDYwKSI+PHJlY3QgeD0iNTQiIHk9IjY1IiB3aWR0aD0iMTIiIGhlaWdodD0iNDYiIHJ4PSI0IiBmaWxsPSJ3aGl0ZSIvPjxwYXRoIGQ9Ik0zNyA2N0w2MCA4NiA4MyA2NyIgc3Ryb2tlPSIjM2IxYjM4IiBmaWxsPSJub25lIiBzdHJva2Utd2lkdGg9IjciLz48cmVjdCB4PSIyNyIgeT0iOSIgd2lkdGg9IjY2IiBoZWlnaHQ9IjY4IiByeD0iMzIiIGZpbGw9IiMzYjFiMzgiLz4nK0FycmF5LmZyb20oe2xlbmd0aDoyNX0sKF8sayk9Pic8Y2lyY2xlIGN4PSInKyg0MCtrJTUqMTApKyciIGN5PSInKygyMitNYXRoLmZsb29yKGsvNSkqMTApKyciIHI9IjIuOCIgZmlsbD0iI2Q5YWNlNSIvPicpLmpvaW4oJycpKyc8L2c+JzppPT09Mz8nPGcgdHJhbnNmb3JtPSJyb3RhdGUoMjYgNjAgNjApIiBzdHJva2U9IiNmZmY0ZTUiIHN0cm9rZS13aWR0aD0iMyI+PHJlY3QgeD0iMjciIHk9IjAiIHdpZHRoPSI2NiIgaGVpZ2h0PSIxMjAiIGZpbGw9IiM5MDQwNjEiLz48cGF0aCBkPSJNMjcgMjFIOTNNMjcgOTlIOTNNNjAgMjFWOTlNMjcgNjBIOTMiLz48Y2lyY2xlIGN4PSI3NyIgY3k9IjM2IiByPSIxMCIgZmlsbD0iI2RjZWU1OSIgc3Ryb2tlPSJub25lIi8+PC9nPic6JzxkZWZzPjxyYWRpYWxHcmFkaWVudCBpZD0iYmFsbCcraSsnIiBjeD0iLjI3IiBjeT0iLjIiIHI9Ii44Ij48c3RvcCBzdG9wLWNvbG9yPSIjZmNmZmE4Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYThiZDI3Ii8+PC9yYWRpYWxHcmFkaWVudD48L2RlZnM+PGcgdHJhbnNmb3JtPSJyb3RhdGUoJysoaT09PTE/MzI6LTQwKSsnIDYwIDYwKSI+PGNpcmNsZSBjeD0iNjAiIGN5PSI2MCIgcj0iNDAiIGZpbGw9InVybCgjYmFsbCcraSsnKSIvPjxwYXRoIGQ9Ik0zNSAzMFE3NSA2MCAzNSA5ME04NSAzMFE0NSA2MCA4NSA5MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmZmVlIiBzdHJva2Utd2lkdGg9IjQiLz48L2c+JykrJzwvc3ZnPicKYi5vbmNsaWNrPSgpPT57aWYoRGF0ZS5ub3coKT5ibG9jaylzZWxlY3QoaSl9O3JhaWwuYXBwZW5kKGIpCn0pO3NlbGVjdChhdmF0YXIpfQpsZXQgYmxvY2s9MCx4CmZ1bmN0aW9uIHNlbGVjdChpKXthdmF0YXI9KGkraWRzLmxlbmd0aCklaWRzLmxlbmd0aDtbLi4ucmFpbC5jaGlsZHJlbl0uZm9yRWFjaCgoZWwsaik9PntsZXQgbj1pZHMubGVuZ3RoLGQ9KGotYXZhdGFyK24pJW47aWYoZD5uLzIpZC09bjtlbC5zdHlsZS50cmFuc2Zvcm09J3RyYW5zbGF0ZVgoJysoZCpNYXRoLm1pbigxMTYscmFpbC5jbGllbnRXaWR0aCouMzA0KSkrJ3B4KSBzY2FsZSgnKyhkPy42MzoxKSsnKSc7ZWwuc3R5bGUub3BhY2l0eT0hZD8xOk1hdGguYWJzKGQpPT09MT8uNTQ6MDtlbC5zdHlsZS5wb2ludGVyRXZlbnRzPU1hdGguYWJzKGQpPjE/J25vbmUnOidhdXRvJztlbC50YWJJbmRleD1NYXRoLmFicyhkKT4xPy0xOjA7ZWwuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLGo9PT1hdmF0YXIpfSk7cmFpbC5jbGFzc0xpc3QucmVtb3ZlKCdzcGluJyk7dm9pZCByYWlsLm9mZnNldFdpZHRoO3JhaWwuY2xhc3NMaXN0LmFkZCgnc3BpbicpfQpyYWlsLm9ucG9pbnRlcmRvd249ZT0+e3g9ZS5jbGllbnRYO2UudGFyZ2V0LnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKX0KcmFpbC5vbnBvaW50ZXJ1cD1lPT57bGV0IGR4PWUuY2xpZW50WC14O2lmKE1hdGguYWJzKGR4KT4yNSl7YmxvY2s9RGF0ZS5ub3coKSszNTA7c2VsZWN0KGF2YXRhci1NYXRoLnNpZ24oZHgpKX19CnJhaWwub25rZXlkb3duPWU9PntpZihlLmtleT09PSdBcnJvd1JpZ2h0J3x8ZS5rZXk9PT0nQXJyb3dMZWZ0Jyl7c2VsZWN0KGF2YXRhcisoZS5rZXk9PT0nQXJyb3dSaWdodCc/MTotMSkpO3JhaWwuY2hpbGRyZW5bYXZhdGFyXS5mb2N1cygpfX0KJCgnI2Nob29zZScpLm9uY2xpY2s9KCk9PmZpbGUuY2xpY2soKQpmaWxlLm9uY2hhbmdlPWFzeW5jKCk9PntsZXQgZj1maWxlLmZpbGVzWzBdO2lmKCFmKXJldHVybjtpZihmLnNpemU+MjUwMDAwMDB8fCFbJ2ltYWdlL3BuZycsJ2ltYWdlL2pwZWcnLCdpbWFnZS93ZWJwJywnaW1hZ2UvYXZpZicsJ2ltYWdlL2hlaWMnLCdpbWFnZS9oZWlmJ10uaW5jbHVkZXMoZi50eXBlKSl7ZXJyLnRleHRDb250ZW50PSdLaWVzIGVlbiBmb3RvIHRvdCAyNSBNQi4nO3JldHVybjt9bmV4dC5kaXNhYmxlZD10cnVlO2xldCB1PVVSTC5jcmVhdGVPYmplY3RVUkwoZiksaW09bmV3IEltYWdlKCk7aW0uc3JjPXU7dHJ5e2F3YWl0IGltLmRlY29kZSgpO2lmKCFyYWlsLmlzQ29ubmVjdGVkKXtVUkwucmV2b2tlT2JqZWN0VVJMKHUpO3JldHVybn1pZih1cmwpVVJMLnJldm9rZU9iamVjdFVSTCh1cmwpO3VybD11O2F2YXRhcj01O3JlbmRlcigpfWNhdGNoe1VSTC5yZXZva2VPYmplY3RVUkwodSk7ZXJyLnRleHRDb250ZW50PSdLaWVzIGVlbiBhbmRlcmUgYWZiZWVsZGluZy4nfWZpbmFsbHl7bmV4dC5kaXNhYmxlZD1mYWxzZX19CnJlbmRlcigpCn0KZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsZT0+e2lmKGUua2V5PT09J0VzY2FwZScpe2UucHJldmVudERlZmF1bHQoKTt3aW5kb3cuZ29CYWNrMjIoKX19KQpwYW5lbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsc3RhdGUpO3BhbmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJyxzdGF0ZSkKCnBhaW50KCkKPC9zY3JpcHQ+PC9odG1sPgo='),c=>c.charCodeAt(0)))
 startPM.append(frame);frame.focus()
}
