#!/usr/bin/env bash
# Reuse the deployed image; no new build, no public endpoint or Firebase roles.
set -euo pipefail
PROJECT="${1:-}"
DATE="${2:-}"
REGION=europe-west4
SERVICE=padelmaten-radar-health
JOB=radar-availability-once
if [[ ! "$PROJECT" =~ ^padelmaten-radar-test([a-z0-9-]*)$ || "$PROJECT" == padelmaten || ${#PROJECT} -gt 30 ]]; then
  echo "Gebruik alleen het afzonderlijke radar-testproject." >&2; exit 2
fi
if [[ ! "$DATE" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || [[ "$(date -d "$DATE" +%F 2>/dev/null || true)" != "$DATE" ]]; then
  echo "Geef een geldige toekomstige zoekdatum mee (JJJJ-MM-DD)." >&2; exit 2
fi
TODAY="$(TZ=Europe/Amsterdam date +%F)"
LIMIT="$(TZ=Europe/Amsterdam date -d '+31 days' +%F)"
if [[ "$DATE" < "$TODAY" || "$DATE" > "$LIMIT" ]]; then echo "Datum buiten de komende 31 dagen."; exit 2; fi
cd "$(dirname "$0")"
REV="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format='value(status.latestReadyRevisionName)')"
[[ -n "$REV" ]] || { echo "Geen bestaande afgeschermde testdienst gevonden."; exit 2; }
IMAGE="$(gcloud run revisions describe "$REV" --project="$PROJECT" --region="$REGION" --format='value(status.imageDigest)')"
if [[ "$IMAGE" =~ ^sha256:[a-f0-9]{64}$ ]]; then
  TAGGED="$(gcloud run revisions describe "$REV" --project="$PROJECT" --region="$REGION" --format='value(spec.containers[0].image)')"
  BASE="${TAGGED%@*}"; BASE="${BASE%:*}"
  IMAGE="$BASE@$IMAGE"
fi
if [[ "$IMAGE" != "europe-west4-docker.pkg.dev/$PROJECT/"* || ! "$IMAGE" =~ @sha256:[a-f0-9]{64}$ ]]; then
  echo "Exacte bestaande container-image niet herkenbaar; gestopt zonder nieuwe job." >&2; exit 2
fi
if gcloud run jobs describe "$JOB" --project="$PROJECT" --region="$REGION" >/dev/null 2>&1; then
  echo "De eenmalige job bestaat al. Geen nieuwe proef gestart."
  gcloud run jobs logs read "$JOB" --project="$PROJECT" --region="$REGION" --limit=20 --log-filter='textPayload:"RADAR_PROEF"'
  exit 0
fi
echo "Eén publieke alleen-lezen zoekproef: T.V. Joure, Ready Again en De Vliegende Bal."
echo "Datum $DATE, 60 min, 1 dubbelbaan, start tussen 18:00 en 20:00."
echo "Geen boeking, geen login, geen Firebase of Playtomic. Geen herhaling. De korte Cloud Run-job en logopslag kunnen kosten veroorzaken."
read -r -p "Typ LEZEN om deze specifieke eenmalige proef te starten: " confirm
[[ "$confirm" == LEZEN ]] || exit 2
payload="$(base64 -w0 stage-availability.cjs)"
runner="eval(Buffer.from('$payload','base64').toString('utf8'))"
gcloud run jobs create "$JOB" --project="$PROJECT" --region="$REGION" --image="$IMAGE" \
  --service-account="radar-health-runner@$PROJECT.iam.gserviceaccount.com" \
  --command=node --args="^|^-e|$runner" \
  --set-env-vars="RADAR_PROBE_IN_CLOUD=once,RADAR_PROBE_DATE=$DATE" \
  --tasks=1 --parallelism=1 --max-retries=0 --task-timeout=60s --cpu=1 --memory=1Gi
status=0
gcloud run jobs execute "$JOB" --project="$PROJECT" --region="$REGION" --wait || status=$?
echo "=== RADARRESULTATEN (uitsluitend openbare tijden) ==="
# Cloud Logging can be delayed; read the logs, never execute again.
for i in 1 2 3; do
  out="$(gcloud run jobs logs read "$JOB" --project="$PROJECT" --region="$REGION" --limit=20 --log-filter='textPayload:"RADAR_PROEF"' 2>/dev/null || true)"
  if [[ "$out" == *'wallSeconds'* ]]; then printf '%s\n' "$out"; break; fi
  if [[ "$i" == 3 ]]; then printf '%s\n' "$out"; echo "Log nog onvolledig. Bekijk de bestaande joblogs; niet opnieuw uitvoeren."; else sleep 5; fi
done
exit "$status"
