#!/usr/bin/env bash
# Deploy only the existing private radar health service; run a single bounded
# integration job using that exact revision. No production or Firebase data.
set -euo pipefail
PROJECT="${1:-}"
DATE="${2:-}"
CONFIRM="${3:-}"
REGION=europe-west4
SERVICE=padelmaten-radar-health
JOB=radar24-release-once
HEALTH="radar-health-runner@$PROJECT.iam.gserviceaccount.com"
BUILDER="radar-health-builder@$PROJECT.iam.gserviceaccount.com"
RUNNER="radar-ai-runner@$PROJECT.iam.gserviceaccount.com"
[[ "$PROJECT" == padelmaten-radar-test && "$CONFIRM" == TEST24 ]] || { echo "Gebruik alleen padelmaten-radar-test met bevestiging TEST24."; exit 2; }
[[ "$DATE" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ && "$(date -d "$DATE" +%F 2>/dev/null || true)" == "$DATE" ]] || { echo "Ongeldige datum."; exit 2; }
today="$(TZ=Europe/Amsterdam date +%F)"
limit="$(TZ=Europe/Amsterdam date -d '+31 days' +%F)"
[[ "$DATE" < "$today" || "$DATE" > "$limit" ]] && { echo "Datum buiten de komende 31 dagen."; exit 2; }
cd "$(dirname "$0")"
logs(){ gcloud run jobs logs read "$JOB" --project="$PROJECT" --region="$REGION" --limit=40 --log-filter='textPayload:"STAGE24_"'; }
# Existing job means never rebuild or execute a second real search.
if prior="$(gcloud run jobs describe "$JOB" --project="$PROJECT" --region="$REGION" --format='value(metadata.name)' 2>&1)"; then
 echo "24.0 testjob bestaat al. Uitsluitend bestaande logs, geen herhaling."
 logs
 exit 0
elif [[ "$prior" != *"NOT_FOUND"* && "$prior" != *"not found"* && "$prior" != *"does not exist"* && "$prior" != *"Cannot find job"* ]]; then
 printf '%s\n' "$prior" >&2; exit 2
fi
[[ "$(gcloud projects describe "$PROJECT" --format='value(projectId)')" == "$PROJECT" ]] || exit 2
[[ "$(gcloud billing projects describe "$PROJECT" --format='value(billingEnabled)')" == True ]] || { echo "BILLING_DISABLED in testproject, niets gewijzigd."; exit 2; }
# Reuse the known private test service and existing builder. Stop if it is
# public, has an unexpected identity, or was not previously deployed.
service="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format=json)"
printf '%s' "$service" | python3 -c 'import json,sys;s=json.load(sys.stdin);assert s["metadata"]["name"]==sys.argv[1];assert s["spec"]["template"]["spec"]["serviceAccountName"]==sys.argv[2];assert s["metadata"].get("annotations",{}).get("run.googleapis.com/invoker-iam-disabled")!="true"' "$SERVICE" "$HEALTH"
policy="$(gcloud run services get-iam-policy "$SERVICE" --project="$PROJECT" --region="$REGION" --format=json)"
printf '%s' "$policy" | python3 -c 'import json,sys;p=json.load(sys.stdin);assert not any(set(b.get("members",[]))&{"allUsers","allAuthenticatedUsers"} for b in p.get("bindings",[]))'
gcloud iam service-accounts describe "$BUILDER" --project="$PROJECT" --format='value(email)' >/dev/null
# Previous AI proof has already created this dedicated test identity.
# Do not create a replacement or modify existing unexpected roles.
account="$(gcloud iam service-accounts describe "$RUNNER" --project="$PROJECT" --format=json)"
printf '%s' "$account" | python3 -c 'import json,sys;a=json.load(sys.stdin);assert a["email"]==sys.argv[1] and a.get("displayName")=="Eenmalige Banenradar AI-proef" and not a.get("disabled",False)' "$RUNNER"
policy="$(gcloud projects get-iam-policy "$PROJECT" --format=json)"
printf '%s' "$policy" | python3 -c 'import json,sys;p=json.load(sys.stdin);assert not any(sys.argv[1] in b.get("members",[]) for b in p.get("bindings",[]))' "serviceAccount:$RUNNER"
echo "=== 24.0: private testcontainer, drie openbare Meet & Play-kalenders, maximaal één Gemini-aanvraag ==="
echo "Testproject $PROJECT; datum $DATE; 60 minuten; 18:00–20:00. Geen boeking, Firebase, productie, nieuwe planning of publieke endpoint. Cloud Build/Run/Vertex kunnen kosten opleveren."
# Upload a whitelist of source files only (no .git, local data, credentials, etc.).
build="$(mktemp -d)"
role_added=0
cleanup(){
 if [[ "$role_added" == 1 ]]; then
  gcloud projects remove-iam-policy-binding "$PROJECT" --member="serviceAccount:$RUNNER" --role=roles/aiplatform.user --condition=None --quiet >/dev/null 2>&1 || echo "LET OP: tijdelijke modelrol niet verwijderd; controleer IAM van $PROJECT."
 fi
 [[ -n "${build:-}" ]] && rm -rf -- "$build"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
for f in Dockerfile package.json package-lock.json core.cjs providers.cjs evidence.cjs vision.cjs server.cjs store.cjs production.cjs stage24-check.cjs; do cp -- "$f" "$build/$f"; done
# Existing service remains health-only: AI executes in a separate ephemeral job.
gcloud run deploy "$SERVICE" --project="$PROJECT" --region="$REGION" --source="$build" \
 --build-service-account="projects/$PROJECT/serviceAccounts/$BUILDER" --service-account="$HEALTH" \
 --no-allow-unauthenticated --invoker-iam-check \
 --set-env-vars="RADAR_PROJECT_ID=$PROJECT,RADAR_ALLOWED_ORIGIN=https://example.invalid" \
 --min-instances=0 --max-instances=1 --concurrency=1 --cpu=1 --memory=1Gi --timeout=90s --cpu-throttling --no-cpu-boost --quiet
url="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format='value(status.url)')"
curl --fail --silent --show-error --max-time 60 -H "Authorization: Bearer $(gcloud auth print-identity-token)" "$url/health"
echo
rev="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format='value(status.latestReadyRevisionName)')"
image="$(gcloud run revisions describe "$rev" --project="$PROJECT" --region="$REGION" --format='value(status.imageDigest)')"
if [[ "$image" =~ ^sha256:[a-f0-9]{64}$ ]]; then
 tagged="$(gcloud run revisions describe "$rev" --project="$PROJECT" --region="$REGION" --format='value(spec.containers[0].image)')"
 base="${tagged%@*}"; base="${base%:*}"; image="$base@$image"
fi
[[ "$image" == "europe-west4-docker.pkg.dev/$PROJECT/"* && "$image" =~ @sha256:[a-f0-9]{64}$ ]] || { echo "Exacte testimage niet herkenbaar; geen zoekproef."; exit 2; }
# Temporary project-local model role on the single dedicated identity only.
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$RUNNER" --role=roles/aiplatform.user --condition=None --quiet >/dev/null
role_added=1
echo "Tijdelijke modeltoegang toegekend; wacht 60 sec op IAM (geen zoektijd)."
sleep 60
gcloud run jobs create "$JOB" --project="$PROJECT" --region="$REGION" --image="$image" --service-account="$RUNNER" \
 --command=node --args=stage24-check.cjs --set-env-vars="RADAR_STAGE24=once,RADAR_PROJECT_ID=$PROJECT,RADAR_PROBE_DATE=$DATE" \
 --tasks=1 --parallelism=1 --max-retries=0 --task-timeout=100s --cpu=1 --memory=1Gi --quiet
status=0
gcloud run jobs execute "$JOB" --project="$PROJECT" --region="$REGION" --wait || status=$?
echo "=== PADELMATEN 24.0 RESULTATEN ==="
for i in 1 2 3; do
 out="$(logs 2>/dev/null || true)"
 if [[ "$out" == *"STAGE24_RESULT"* || "$out" == *"STAGE24_ERROR"* || "$i" == 3 ]]; then printf '%s\n' "$out"; break; else sleep 5; fi
done
echo "Testtaak wordt niet herhaald of ingepland. De tijdelijke modelrol wordt verwijderd."
exit "$status"
