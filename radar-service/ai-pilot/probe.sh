#!/usr/bin/env bash
# One bounded paid-model test with synthetic calendar screenshots. No live club,
# Cloud Run deployment, Firebase or account/IAM changes.
set -euo pipefail
PROJECT="${1:-}"
[[ "$PROJECT" =~ ^padelmaten-radar-test[a-z0-9-]*$ && ${#PROJECT} -le 30 ]] || { echo "Gebruik alleen het afzonderlijke radar-testproject."; exit 2; }
cd "$(dirname "$0")"
command -v python3 >/dev/null || { echo "Python 3 ontbreekt."; exit 2; }
python3 run.py --self-test
echo "Eenmalige proef met twee fictieve kalenderbeelden via Gemini 3.5 Flash-Lite."
echo "Mogelijke kosten: maximaal twee modelaanvragen, geen automatische retries. Geen echte club, boekingen of Firebase."
echo "Als de Vertex AI API nog uitstaat, wordt uitsluitend deze API in $PROJECT geactiveerd."
read -r -p "Typ AI om dit toe te staan: " confirm
[[ "$confirm" == AI ]] || exit 2
if ! gcloud services list --enabled --project="$PROJECT" --filter="config.name=aiplatform.googleapis.com" --format='value(config.name)' | grep -Fxq aiplatform.googleapis.com; then
  gcloud services enable aiplatform.googleapis.com --project="$PROJECT" --quiet
fi
python3 run.py "$PROJECT" --one-shot
