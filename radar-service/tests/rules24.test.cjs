'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {audit}=require('../audit-outbox-rules.cjs');
const source=s=>"rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { "+s+" } }";
test('closed client access to new notification paths even with sibling allows',()=>{
 const s=source("match /padelV6/{g} { allow read: if request.auth != null; match /players/{u} { allow read: if true; } match /notificationOutbox24/{doc} { allow read, write: if false; } match /automationStatus/{doc} { allow write: if (false); } } // match /{all=**} { allow read: if true; }\n");
 assert.deepEqual(audit(s),[true,true]);
});
test('any matching non-false allow, including hard-coded group, recursive wildcard and single document, blocks release',()=>{
 assert.deepEqual(audit(source("match /padelV6/{g}/{doc=**} { allow read: if request.auth != null; }")),[false,false]);
 assert.deepEqual(audit(source("match /padelV6/group001/notificationOutbox24/specific { allow get: if isAdmin(); }")),[false,true]);
 assert.deepEqual(audit(source("match /padelV6/{g}/automationStatus/worker { allow read: if true; }")),[true,true]);
 assert.deepEqual(audit(source("match /{all=**} { allow read, write: if (false || true); }")),[false,false]);
});
