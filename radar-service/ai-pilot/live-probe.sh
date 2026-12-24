#!/usr/bin/env bash
# One actual public-calendar image proof; reuse exact existing Cloud Run image.
set -euo pipefail
PROJECT="${1:-}"
DATE="${2:-}"
REGION=europe-west4
SERVICE=padelmaten-radar-health
JOB=radar-ai-live-once
RUNNER="radar-ai-runner@$PROJECT.iam.gserviceaccount.com"
[[ "$PROJECT" =~ ^padelmaten-radar-test[a-z0-9-]*$ && ${#PROJECT} -le 30 ]] || { echo "Alleen de aparte radar-testomgeving."; exit 2; }
[[ "$DATE" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ && "$(date -d "$DATE" +%F 2>/dev/null || true)" == "$DATE" ]] || { echo "Ongeldige datum."; exit 2; }
TODAY="$(TZ=Europe/Amsterdam date +%F)"
LIMIT="$(TZ=Europe/Amsterdam date -d '+31 days' +%F)"
[[ "$DATE" < "$TODAY" || "$DATE" > "$LIMIT" ]] && { echo "Datum buiten de komende 31 dagen."; exit 2; }
cd "$(dirname "$0")"
logs(){ gcloud run jobs logs read "$JOB" --project="$PROJECT" --region="$REGION" --limit=25 --log-filter='textPayload:"AI_LIVE"'; }
if gcloud run jobs describe "$JOB" --project="$PROJECT" --region="$REGION" >/dev/null 2>&1; then
 echo "Job bestaat al: uitsluitend bestaande logs, geen herhaling."
 logs
 exit 0
fi
REV="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format='value(status.latestReadyRevisionName)')"
[[ -n "$REV" ]] || { echo "Bestaande afgeschermde testdienst ontbreekt."; exit 2; }
IMAGE="$(gcloud run revisions describe "$REV" --project="$PROJECT" --region="$REGION" --format='value(status.imageDigest)')"
if [[ "$IMAGE" =~ ^sha256:[a-f0-9]{64}$ ]]; then
 TAGGED="$(gcloud run revisions describe "$REV" --project="$PROJECT" --region="$REGION" --format='value(spec.containers[0].image)')"
 BASE="${TAGGED%@*}"; BASE="${BASE%:*}"
 IMAGE="$BASE@$IMAGE"
fi
[[ "$IMAGE" == "europe-west4-docker.pkg.dev/$PROJECT/"* && "$IMAGE" =~ @sha256:[a-f0-9]{64}$ ]] || { echo "Exacte bestaande container-image niet herkenbaar."; exit 2; }
echo "Eenmalige alleen-lezen proef: T.V. Joure, $DATE, 19:00, 60 min, één dubbelbaan."
echo "Een tijdelijke AI-identiteit met Vertex AI User in uitsluitend $PROJECT; deze modelrol wordt na de proef verwijderd."
echo "Geen boeking, geen login, geen Firebase, geen nieuwe containerbuild; één Gemini-aanvraag met kleine publieke baanvelden, geen automatische retries."
echo "Cloud Run en modelgebruik kunnen kosten veroorzaken. De job wordt niet gepland."
read -r -p "Typ AI-LEZEN om deze specifieke proef en tijdelijke rol toe te staan: " confirm
[[ "$confirm" == AI-LEZEN ]] || exit 2
# Resume a previous incomplete setup, but only with the exact dedicated
# account and no pre-existing project IAM bindings. Never reuse another identity.
display="Eenmalige Banenradar AI-proef"
if account="$(gcloud iam service-accounts describe "$RUNNER" --project="$PROJECT" --format=json 2>&1)"; then
 echo "Bestaande AI-testidentiteit gevonden; de proef wordt hervat."
else
 if [[ "$account" != *"NOT_FOUND"* && "$account" != *"does not exist"* && "$account" != *"not found"* ]]; then
  printf '%s\n' "$account" >&2; exit 2
 fi
 gcloud iam service-accounts create radar-ai-runner --project="$PROJECT" --display-name="$display"
 account=""
 for i in 1 2 3 4 5 6; do
  if account="$(gcloud iam service-accounts describe "$RUNNER" --project="$PROJECT" --format=json 2>/dev/null)"; then break; fi
  echo "Wacht op Google IAM ($i/6) ..."; sleep 10
 done
fi
if ! printf '%s' "$account" | python3 -c 'import json,sys; a=json.load(sys.stdin); assert a.get("email")==sys.argv[1] and a.get("displayName")==sys.argv[2] and not a.get("disabled",False)' "$RUNNER" "$display"; then
 echo "De aparte AI-identiteit kon niet veilig worden bevestigd."; exit 2
fi
# Do not later remove a binding that already existed before this test.
policy="$(gcloud projects get-iam-policy "$PROJECT" --format=json)"
if ! printf '%s' "$policy" | python3 -c 'import json,sys; p=json.load(sys.stdin); assert not any(sys.argv[1] in b.get("members",[]) for b in p.get("bindings",[]))' "serviceAccount:$RUNNER"; then
 echo "Deze identiteit heeft al projectrollen. Gestopt zonder bestaande rechten te wijzigen."; exit 2
fi
role_added=0
cleanup(){
 if [[ "$role_added" == 1 ]]; then
  gcloud projects remove-iam-policy-binding "$PROJECT" --member="serviceAccount:$RUNNER" --role=roles/aiplatform.user --condition=None --quiet >/dev/null 2>&1 || echo "LET OP: tijdelijke Vertex AI-rol kon niet automatisch worden verwijderd. Controleer IAM in het testproject."
 fi
}
trap cleanup EXIT
# Newly created service accounts can take time to appear in the policy
# backend. Retry only this particular setup error, never a live source or AI call.
for i in 1 2 3 4 5 6; do
 if out="$(gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$RUNNER" --role=roles/aiplatform.user --condition=None --quiet 2>&1)"; then
  role_added=1; break
 fi
 if [[ "$out" != *"does not exist"* || "$i" == 6 ]]; then printf '%s\n' "$out" >&2; exit 2; fi
 echo "Google IAM synchroniseert nog ($i/6) ..."; sleep 12
done
# Role propagation is also eventually consistent. This is setup only, not
# end-user search latency. Once the job starts, do not repeat it.
echo "Tijdelijke modelrol toegevoegd; wachten op synchronisatie (60 seconden)."
sleep 60
payload="$(base64 -w0 live-meet-ai.cjs)"
runner="eval(Buffer.from('$payload','base64').toString('utf8'))"
gcloud run jobs create "$JOB" --project="$PROJECT" --region="$REGION" --image="$IMAGE" \
 --service-account="$RUNNER" --command=node --args="^|^-e|$runner" \
 --set-env-vars="RADAR_AI_LIVE=once,RADAR_PROJECT_ID=$PROJECT,RADAR_PROBE_DATE=$DATE" \
 --tasks=1 --parallelism=1 --max-retries=0 --task-timeout=85s --cpu=1 --memory=1Gi
status=0
gcloud run jobs execute "$JOB" --project="$PROJECT" --region="$REGION" --wait || status=$?
echo "=== AI LIVE RESULTATEN (alleen openbare baangegevens) ==="
for i in 1 2 3; do
 out="$(logs 2>/dev/null || true)"
 if [[ "$out" == *'totalSeconds'* || "$out" == *'AI_LIVE FOUT'* || "$i" == 3 ]]; then printf '%s\n' "$out"; break; else sleep 5; fi
done
exit "$status"
