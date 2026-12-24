"""One-time, exact-project rules release. Only modifies Firebase rules after offline tests."""
import json, os, pathlib, subprocess, sys, tempfile, urllib.request, urllib.error
from patch import patch
ROOT=pathlib.Path(__file__).resolve().parent
PROJECT='padelmaten'
RELEASE='projects/'+PROJECT+'/releases/cloud.firestore'
API='https://firebaserules.googleapis.com/v1/'
def api(path,method='GET',body=None):
    token=subprocess.check_output(['gcloud','auth','print-access-token'],text=True).strip()
    req=urllib.request.Request(API+path,method=method,headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'},data=None if body is None else json.dumps(body).encode())
    try:
        with urllib.request.urlopen(req,timeout=60) as f:return json.load(f)
    except urllib.error.HTTPError as e:
        print(e.read().decode()[:2500],file=sys.stderr);raise
if '--publish' not in sys.argv:
    raise SystemExit('Gebruik --publish om deze specifieke regelsupdate uit te voeren.')
previous=api(RELEASE)
old=previous['rulesetName']
source=api(old)['source']
if len(source['files'])!=1: raise SystemExit('Onverwacht aantal rulesbestanden. Niets gewijzigd.')
f=source['files'][0]
new=patch(f['content'])
backup=pathlib.Path.home()/('padelmaten-firestore-backup-'+old.split('/')[-1]+'.rules')
backup.touch(mode=0o600,exist_ok=True)
backup.write_text(f['content'])
print('Oude regels opgeslagen:',backup,flush=True)
with tempfile.TemporaryDirectory(prefix='padelmaten24-') as td:
    dest=pathlib.Path(td)
    (dest/'firestore.rules').write_text(new)
    (dest/'firebase.json').write_text(json.dumps({'firestore':{'rules':'firestore.rules'},'emulators':{'firestore':{'host':'127.0.0.1','port':8089},'ui':{'enabled':False},'singleProjectMode':True}}))
    # No production token to tests; only local loopback emulator and demo project.
    import shutil
    shutil.copy(ROOT/'rules.test.mjs',dest/'rules.test.mjs')
    subprocess.run(['npm','install','--prefix',str(dest),'--no-audit','--no-fund','firebase-tools@14.27.0','firebase','@firebase/rules-unit-testing'],check=True)
    subprocess.run([str(dest/'node_modules/.bin/firebase'),'emulators:exec','--only','firestore','--project','demo-padelmaten24','--config',str(dest/'firebase.json'),'node rules.test.mjs'],cwd=dest,check=True)
# Google validates actual source before any active release is changed.
compiled=api('projects/'+PROJECT+'/rulesets','POST',{'source':{'files':[{'name':f['name'],'content':new}]}})
if api(RELEASE)['rulesetName']!=old: raise SystemExit('De actieve regels zijn gewijzigd tijdens de test. Niets gepubliceerd.')
api(RELEASE,'PATCH',{'release':{'name':RELEASE,'rulesetName':compiled['name']},'updateMask':'rulesetName'})
if api(RELEASE)['rulesetName']!=compiled['name']: raise SystemExit('Publicatie niet bevestigd.')
print('PADEL24_RULES_OK',compiled['name'],flush=True)
print('Originele regels beschikbaar als:',old,flush=True)
