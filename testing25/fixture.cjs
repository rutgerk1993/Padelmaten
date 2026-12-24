'use strict';
// Exercise the real inline logic from the tagged release in an isolated runtime.
// Only replace startup/auth with synthetic group data. The HTTP handler is real.
// No keys, no cloud, no real provider. Renderer is a string sink, not a browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {test}=require('node:test');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
const mobile=read('./mobile25.browser.cjs');
const data=mobile.split('const fixture=`')[1].split('`;')[0].replace('logo20(3);render();','render();');
const prod='https://padelmaten-radar24-bm2so3yxjq-ez.a.run.app/radar';
function dbFake(){
 let row,tail=Promise.resolve();
 const ref={get:async()=>({data:()=>structuredClone(row)})};
 return {collection:()=>({doc:()=>ref}),runTransaction(fn){const run=tail.then(async()=>{let writes;const result=await fn({get:ref.get,set:(r,v)=>{writes=structuredClone(v)}});if(writes)row=writes;return result});tail=run.catch(()=>{});return run}};
}
async function env(t, folder='../../release24',{noConfig=false,fail=false,initial='',slots=true,offline=false}={}){
 const html=read(folder+'/index.html'),config=read(folder+'/radar-config.js');
 const script=html.split('<script>').at(-1).split('</script>')[0];
 assert.ok(script.includes('\nlaunch20()\nvar logo20Ready=true'));
 const listeners={},elements={},frames=[],calls=[],events=[],requests=[];
 const origin='https://rutgerk1993.github.io',uid='demo1',group='a'.repeat(32);
 const noop=()=>{};
 function element(id){let str='';return {id,style:{setProperty:noop,removeProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:noop,getAttribute:()=>null,setAttribute:noop,querySelector:()=>null,querySelectorAll:()=>[],getContext:()=>({}),scrollIntoView:()=>events.push('scroll'),get innerHTML(){return str},set innerHTML(v){str=v;if(id==='view')frames.push(v)}}}
 const getElementById=id=>elements[id]??=element(id);
 const document={addEventListener(type,fn){(listeners[type]??=[]).push(fn)},querySelector:s=>s.includes('canvas')||/ink27|chalk27/.test(s)?getElementById('canvas'):null,querySelectorAll:()=>[],body:element('body'),documentElement:element('html'),getElementById,createElement:()=>element(''),head:element('head')};
 const window={matchMedia:q=>({matches:q.includes('reduced-motion: reduce'),addEventListener:noop}),addEventListener:noop,scrollTo:noop,innerWidth:390,scrollY:0};
 const location=new URL(origin+'/Padelmaten/?groep='+group);
 const c={confirm:()=>true,prompt:()=>'',window,location,document,URL,URLSearchParams,console,Date,TextDecoder,Intl,AbortController,performance,navigator:{onLine:true},innerWidth:390,innerHeight:844,setInterval:noop,clearInterval:noop,requestAnimationFrame:noop,localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},setTimeout:(fn,ms)=>ms<1000?undefined:setTimeout(fn,ms),clearTimeout,fetch:async(url,opt)=>{
 throw Error('Network disabled for product tests');
 }};
 vm.createContext(c); if(!noConfig)vm.runInContext(config,c);
 vm.runInContext((offline?script.replace('online=!!group','online=false&&!!group').replace('if(!online||!validGroup()||params.getAll("groep").length!==1)gate172();','if(false)gate172();'):script).replace('\nlaunch20()\nvar logo20Ready=true', '\n'+data+'\n'+initial+'\nwindow.evaluate25=code=>eval(code);window.readStatus=()=>({scan21,tab,status21,day11});'),c,{filename:folder+'/index.html'});
 return {evaluate:code=>window.evaluate25(code),view:()=>elements.view.innerHTML};
}
module.exports={env};
