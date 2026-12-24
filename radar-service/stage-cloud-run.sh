#!/usr/bin/env bash
# Run yourself in Google Cloud Shell only after creating and funding a
# separate empty test project. This script deliberately cannot target padelmaten.
set -euo pipefail
PROJECT="${1:-}"
REGION=europe-west4
SERVICE=padelmaten-radar-health
if [[ ! "$PROJECT" =~ ^padelmaten-radar-test([a-z0-9-]*)$ || "$PROJECT" == padelmaten || ${#PROJECT} -gt 30 ]]; then
  echo "Gebruik uitsluitend de ID van een nieuw, leeg padelmaten-radar-test-project." >&2
  exit 2
fi
cd "$(dirname "$0")"
gcloud projects describe "$PROJECT" --format='value(projectId)'
if [[ "$(gcloud billing projects describe "$PROJECT" --format='value(billingEnabled)')" != True ]]; then
  echo "Billing is niet actief in het testproject. Geen resources aangemaakt." >&2
  exit 2
fi
echo "Testproject: $PROJECT. Cloud Build, Artifact Registry en Cloud Run kunnen kosten veroorzaken."
echo "Er wordt geen toegang tot bestaande Firebase-gegevens of echte clubkalenders gegeven."
read -r -p "Typ $PROJECT om de afgeschermde testdienst aan te maken: " confirm
[[ "$confirm" == "$PROJECT" ]] || exit 2

gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com iam.googleapis.com --project="$PROJECT"
runtime="radar-health-runner@$PROJECT.iam.gserviceaccount.com"
builder="radar-health-builder@$PROJECT.iam.gserviceaccount.com"
for name in radar-health-runner radar-health-builder; do
  if ! gcloud iam service-accounts describe "$name@$PROJECT.iam.gserviceaccount.com" --project="$PROJECT" >/dev/null 2>&1; then
    gcloud iam service-accounts create "$name" --project="$PROJECT" --display-name="$name"
  fi
done
# Only grant the documented source-build role to the dedicated builder, not
# to the runtime identity. No Firestore/Auth roles, no service-account keys.
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$builder" --role=roles/run.builder --condition=None
gcloud run deploy "$SERVICE" --project="$PROJECT" --region="$REGION" \
  --source=. --build-service-account="projects/$PROJECT/serviceAccounts/$builder" \
  --service-account="$runtime" --no-allow-unauthenticated \
  --set-env-vars="RADAR_PROJECT_ID=$PROJECT,RADAR_ALLOWED_ORIGIN=https://example.invalid" \
  --min-instances=0 --max-instances=1 --concurrency=1 --cpu=1 --memory=1Gi \
  --timeout=90s --cpu-throttling --no-cpu-boost
url="$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format='value(status.url)')"
echo "Afgeschermde testdienst: $url"
echo "Health-check (alleen met jouw IAM-identiteit; token wordt niet getoond):"
curl --fail --silent --show-error --max-time 60 -H "Authorization: Bearer $(gcloud auth print-identity-token)" "$url/health"
echo
echo "Geen beschikbaarheidsoproepen of Firebase-gegevens getest. Dit valideert alleen de deployment."
