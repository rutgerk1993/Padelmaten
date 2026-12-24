#!/usr/bin/env bash
# Production radar only, no deployment of frontend or Firebase production rules.
set -euo pipefail
PROJECT=padelmaten-radar-test
REGION=europe-west4
SERVICE=padelmaten-radar24
DB=radar-quota24
RUNNER="radar24-runtime@$PROJECT.iam.gserviceaccount.com"
BUILDER="radar-health-builder@$PROJECT.iam.gserviceaccount.com"
[[ "${1:-}" == KOPPEL24 ]] || { echo "Gebruik KOPPEL24 als bevestiging van afzonderlijke Cloud Run-dienst, modelverbruik en quota-opslag."; exit 2; }
cd "$(dirname "$0")"
[[ "$(gcloud projects describe "$PROJECT" --format='value(projectId)')" == "$PROJECT" ]] || exit 2
[[ "$(gcloud billing projects describe "$PROJECT" --format='value(billingEnabled)')" == True ]] || { echo "BILLING_DISABLED in radarproject; niets gewijzigd."; exit 2; }
gcloud iam service-accounts describe "$BUILDER" --project="$PROJECT" --format='value(email)' >/dev/null
echo "Bestaande Firebase-project padelmaten, Spark, groepsgegevens, regels en livewebsite worden NIET gewijzigd."
echo "Aparte openbare HTTPS-ingang met verplichte bestaande Firebase-ID-token + actief groepslid. Max 40 nieuwe zoekopdrachten/dag, 1 modelverzoek per zoekopdracht, 0 minimum / 1 maximum instance."
echo "Cloud Build, Cloud Run, Vertex AI en Firestore in het aparte project kunnen kosten veroorzaken. De daglimiet beperkt echte zoekopdrachten, niet alle inkomende HTTP-verzoeken."
# Use a named database exclusively for quota/cache, not for players.
gcloud services enable firestore.googleapis.com --project="$PROJECT" --quiet
if info="$(gcloud firestore databases describe --database="$DB" --project="$PROJECT" --format=json 2>&1)"; then
 printf '%s' "$info" | python3 -c 'import json,sys;d=json.load(sys.stdin);assert d["name"]==sys.argv[1] and d["locationId"]=="europe-west4" and d["type"]=="FIRESTORE_NATIVE"' "projects/$PROJECT/databases/$DB"
else
 [[ "$info" == *NOT_FOUND* || "$info" == *"not found"* || "$info" == *"does not exist"* ]] || { printf '%s\n' "$info" >&2; exit 2; }
 gcloud firestore databases create --database="$DB" --location="$REGION" --type=firestore-native --project="$PROJECT" --quiet
fi
# Narrow dedicated runtime; IAM grants remain only in the billed radar project.
if info="$(gcloud iam service-accounts describe "$RUNNER" --project="$PROJECT" --format=json 2>&1)"; then :
else
 [[ "$info" == *NOT_FOUND* || "$info" == *"not found"* || "$info" == *"does not exist"* ]] || { printf '%s\n' "$info" >&2; exit 2; }
 gcloud iam service-accounts create radar24-runtime --project="$PROJECT" --display-name="PadelMaten 24 publieke baankalender" --quiet
 info=""
 for _ in {1..6}; do
  if info="$(gcloud iam service-accounts describe "$RUNNER" --project="$PROJECT" --format=json 2>/dev/null)"; then break; fi
  sleep 10
 done
fi
printf '%s' "$info" | python3 -c 'import json,sys;a=json.load(sys.stdin);assert a["email"]==sys.argv[1] and a.get("displayName")=="PadelMaten 24 publieke baankalender" and not a.get("disabled",False)' "$RUNNER"
condition="expression=resource.name==\"projects/$PROJECT/databases/$DB\",title=radar24-quota-only"
# Reject unexpected pre-existing project roles rather than silently widening access.
policy="$(gcloud projects get-iam-policy "$PROJECT" --format=json)"
printf '%s' "$policy" | python3 -c 'import json,sys;p=json.load(sys.stdin);m=sys.argv[1];expr=sys.argv[2];assert all((b["role"]=="roles/aiplatform.user" and not b.get("condition")) or (b["role"]=="roles/datastore.user" and b.get("condition",{}).get("expression")==expr) for b in p.get("bindings",[]) if m in b.get("members",[]))' "serviceAccount:$RUNNER" "resource.name==\"projects/$PROJECT/databases/$DB\""
grant_role() {
 local role="$1" restriction="$2" output
 for _ in {1..6}; do
  if output="$(gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$RUNNER" --role="$role" --condition="$restriction" --quiet 2>&1)"; then return 0; fi
  if [[ "$output" != *"does not exist"* || "$output" != *"$RUNNER"* ]]; then printf '%s\n' "$output" >&2; return 2; fi
  sleep 10
 done
 printf '%s\n' "$output" >&2; return 2
}
grant_role roles/aiplatform.user None
grant_role roles/datastore.user "$condition"
# The website uses a Firebase token, not Google Cloud IAM. The public transport
# is intentionally reachable but protected by the application auth/membership.
build="$(mktemp -d)"
trap 'rm -rf -- "$build"' EXIT
for f in Dockerfile package.json package-lock.json core.cjs providers.cjs evidence.cjs vision.cjs server.cjs store.cjs production.cjs stage24-check.cjs; do cp -- "$f" "$build/$f"; done
# Deploy only from the reviewed checkout. A rerun with the same commit just verifies the existing service.
commit="$(git rev-parse --short=12 HEAD)"
existing="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format=json 2>/dev/null || true)"
if [[ -n "$existing" ]]; then
 printf '%s' "$existing" | python3 -c 'import json,sys;s=json.load(sys.stdin);assert s["spec"]["template"]["spec"]["serviceAccountName"]==sys.argv[1]' "$RUNNER"
 deployed="$(printf '%s' "$existing" | python3 -c 'import json,sys;print(json.load(sys.stdin)["metadata"].get("labels",{}).get("padel-release",""))')"
else deployed=""; fi
if [[ "$deployed" != "$commit" ]]; then
 echo "IAM synchronisatie (60 sec; geen zoektijd) ..."
 sleep 60
 gcloud run deploy "$SERVICE" --project="$PROJECT" --region="$REGION" --source="$build" \
  --build-service-account="projects/$PROJECT/serviceAccounts/$BUILDER" --service-account="$RUNNER" \
  --allow-unauthenticated --invoker-iam-check \
  --labels="padel-release=$commit" \
  --set-env-vars="RADAR_PRODUCTION=yes,RADAR_PROJECT_ID=$PROJECT,RADAR_ALLOWED_ORIGIN=https://rutgerk1993.github.io,RADAR_AI_ENABLED=yes,RADAR_AI_PROJECT_ID=$PROJECT" \
  --min-instances=0 --max-instances=1 --concurrency=4 --cpu=1 --memory=1Gi --timeout=90s --cpu-throttling --cpu-boost --quiet
else
 echo "Deze release is al gedeployed; geen nieuwe build."
fi
url="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format='value(status.url)')"
[[ "$url" =~ ^https://[a-z0-9-]+(\.[a-z0-9-]+)*\.run\.app$ ]] || { echo "Onherkenbare service-URL."; exit 2; }
# Public smoke checks only: no user token, club requests or production writes.
health="$(curl --fail --silent --show-error --max-time 60 "$url/health")"
printf '%s' "$health" | python3 -c 'import json,sys;assert json.load(sys.stdin).get("ok") is True'
origin=https://rutgerk1993.github.io
wrong="$(curl --silent --show-error --max-time 30 -o /dev/null -w '%{http_code}' -X POST -H 'Origin: https://different.invalid' -H 'Content-Type: application/json' --data '{}' "$url/radar/access")"
missing="$(curl --silent --show-error --max-time 30 -o /dev/null -w '%{http_code}' -X POST -H "Origin: $origin" -H 'Content-Type: application/json' --data '{}' "$url/radar/access")"
cors="$(curl --silent --show-error --max-time 30 -o /dev/null -w '%{http_code}' -X OPTIONS -H "Origin: $origin" -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization,content-type' "$url/radar/access")"
[[ "$wrong" == 403 && "$missing" == 401 && "$cors" == 204 ]] || { echo "RADAR24_SECURITY_FAILED origin=$wrong token=$missing cors=$cors. Niet publiceren."; exit 3; }
printf 'RADAR24_URL=%s/radar\n' "$url"
echo "RADAR24_SECURITY_OK health=true wrongOrigin=403 noToken=401 preflight=204"
echo "Geen echte speler of kalender geraadpleegd. De aparte ingelogde toegangscontrole en mobiele preview moeten nog slagen voordat de liveapp verandert."
