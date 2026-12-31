'use strict';
/* De rekenregels van de app zonder browser: alle bestanden uit js/ achter elkaar, met verzonnen gegevens */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{map}=require('./hulp.cjs');
const lees=f=>fs.readFileSync(path.join(map,'js',f+'.js'),'utf8');
const data=fs.readFileSync(path.join(__dirname,'schermen.browser.cjs'),'utf8').split('const fixture=`')[1].split('`;')[0].replace('logo20(3);render();','render();');
async function env(t,_,{initial='',offline=false}={}){
 const kern=lees('kern'),lijst=JSON.parse(kern.match(/for\(const naam of (\[[^\]]+\])/)[1]);
 let s=kern.slice(0,kern.indexOf('const VERSIE='))+'\nconst VERSIE="30";\n'+lijst.map(lees).join('\n');
 if(offline)s=s.replace('online=!!group','online=false&&!!group');
 const el={},frames=[],niets=()=>{};
 const maak=id=>{let h='';return {id,dataset:{},style:{setProperty:niets,removeProperty:niets},classList:{add:niets,remove:niets,toggle:niets,contains:()=>false},addEventListener:niets,getAttribute:()=>null,setAttribute:niets,append:niets,prepend:niets,remove:niets,querySelector:()=>null,querySelectorAll:()=>[],getContext:()=>({}),scrollIntoView:niets,showModal:niets,close:niets,get innerHTML(){return h},set innerHTML(v){h=v;if(id==='view')frames.push(v)}}};
 const vind=id=>el[id]??=maak(id);
 const document={addEventListener:niets,querySelector:q=>q.includes('canvas')||/ink27|chalk27/.test(q)?vind('canvas'):null,querySelectorAll:()=>[],body:maak('body'),documentElement:maak('html'),getElementById:id=>id==='netbalk30'?null:vind(id),createElement:()=>maak(''),head:maak('head'),visibilityState:'visible'};
 const window={matchMedia:q=>({matches:q.includes('reduced-motion: reduce'),addEventListener:niets}),addEventListener:niets,scrollTo:niets,innerWidth:390,scrollY:0};
 const c={crypto:require('node:crypto').webcrypto,confirm:()=>true,prompt:()=>'',window,document,location:new URL('https://rutgerk1993.github.io/Padelmaten/?groep='+'a'.repeat(32)),URL,URLSearchParams,console,Date,TextDecoder,Intl,AbortController,performance,navigator:{onLine:true},innerWidth:390,innerHeight:844,scrollY:0,setInterval:niets,clearInterval:niets,requestAnimationFrame:niets,localStorage:{getItem:()=>null,setItem:niets},sessionStorage:{getItem:()=>null},setTimeout:(f,ms)=>ms<1000?undefined:setTimeout(f,ms),clearTimeout,fetch:async()=>{throw Error('geen net in tests')}};
 vm.createContext(c);if(!/\nlaunch20\(\)/.test(s))throw Error('start niet gevonden');
 vm.runInContext(s.replace(/\nlaunch20\(\)/,()=>'\n'+data.replace('var logo20Ready=true;','')+'\n'+initial+'\nwindow.reken=code=>eval(code);'),c);
 return {evaluate:x=>window.reken(x),view:()=>el.view.innerHTML}
}
module.exports={env};
