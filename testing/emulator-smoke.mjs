import assert from 'node:assert/strict';

const project = 'demo-padelmaten';
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;
if (authHost !== '127.0.0.1:9098' || firestoreHost !== '127.0.0.1:8089') {
  throw new Error('Afgebroken: Auth en Firestore moeten op de verwachte lokale emulatorpoorten draaien.');
}
if (process.env.GCLOUD_PROJECT && process.env.GCLOUD_PROJECT !== project) {
  throw new Error('Afgebroken: onverwacht Firebase-project.');
}

// Synthetic account, emulator only. Network URLs are literal loopback addresses.
const authResponse = await fetch('http://127.0.0.1:9098/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ returnSecureToken: true }),
  signal: AbortSignal.timeout(10000),
});
assert.equal(authResponse.status, 200, 'Local Auth emulator must issue a synthetic login');
const auth = await authResponse.json();
assert.ok(auth.localId && auth.idToken);

const url = 'http://127.0.0.1:8089/v1/projects/demo-padelmaten/databases/(default)/documents/smoke/probe';
for (const headers of [{}, { Authorization: 'Bearer ' + auth.idToken }]) {
  const deniedRead = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  assert.equal(deniedRead.status, 403, 'The fixture must deny reads, even with a demo login');
  const deniedWrite = await fetch(url, {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { probe: { stringValue: 'synthetic-only' } } }),
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(deniedWrite.status, 403, 'The fixture must deny writes, even with a demo login');
}
console.log('PASS: lokale Auth-emulator bereikbaar; Firestore weigert lezen en schrijven met en zonder demo-account.');
