#!/usr/bin/env bash
# One bounded paid-model test with synthetic calendar screenshots. No live club,
# Cloud Run deployment, Firebase or account/IAM changes.
set -euo pipefail
PROJECT="${1:-}"
[[ "$PROJECT" =~ ^padelmaten-radar-test[a-z0-9-]*$ && ${#PROJECT} -le 30 ]] || { echo "Gebruik alleen het afzonderlijke radar-testproject."; exit 2; }
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node.js ontbreekt."; exit 2; }
node -e 'if (+process.versions.node.split(".")[0]<20) process.exit(1)' || { echo "Node.js 20+ vereist."; exit 2; }
echo "Eenmalige proef met twee fictieve kalenderbeelden via Gemini 3.5 Flash-Lite."
echo "Mogelijke kosten: maximaal twee modelaanvragen, geen automatische retries. Geen echte club, boekingen of Firebase."
echo "Als de Vertex AI API nog uitstaat, wordt uitsluitend deze API in $PROJECT geactiveerd."
read -r -p "Typ AI om dit toe te staan: " confirm
[[ "$confirm" == AI ]] || exit 2
if ! gcloud services list --enabled --project="$PROJECT" --filter="config.name=aiplatform.googleapis.com" --format='value(config.name)' | grep -Fxq aiplatform.googleapis.com; then
  gcloud services enable aiplatform.googleapis.com --project="$PROJECT" --quiet
fi
node run.cjs "$PROJECT" --one-shot
