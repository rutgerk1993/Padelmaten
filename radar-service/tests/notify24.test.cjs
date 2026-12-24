const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {deliverDevices24}=require(process.env.PADEL_NOTIFY_PATH||path.join(__dirname,'../../automation/notify.cjs'));
const phone={token:'fiction-phone'},desktop={token:'fiction-desktop'};
test('per-device notification delivery retries only transient failures, never resends successful targets',async()=>{
 const delivered=new Set(),calls=[],persisted=[];
 const run=fail=>deliverDevices24([phone,desktop],delivered,{send:async d=>{calls.push(d.token);if(fail&&d===phone)throw Error('offline')},record:async k=>persisted.push(k),revoke:async()=>{}});
 assert.deepEqual(await run(true),{sent:1,failed:1,noDevice:false,complete:false});
 assert.deepEqual(await run(false),{sent:1,failed:0,noDevice:false,complete:true});
 assert.deepEqual(calls,['fiction-phone','fiction-desktop','fiction-phone']);
 assert.equal(persisted.length,2);assert.ok(persisted.every(k=>/^[a-f0-9]{32}$/.test(k)));
});
test('invalid tokens are removed; all-invalid or zero-device remain retryable',async()=>{
 const deleted=[]; const io={send:async()=>{throw Object.assign(Error(),{code:'messaging/registration-token-not-registered'})},record:async()=>{},revoke:async d=>deleted.push(d)};
 assert.equal((await deliverDevices24([phone],new Set(),io)).complete,false);
 assert.equal((await deliverDevices24([],new Set(),io)).noDevice,true);assert.deepEqual(deleted,[phone]);
});
