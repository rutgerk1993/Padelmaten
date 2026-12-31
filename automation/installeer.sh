#!/usr/bin/env bash
# Zet de robot van PadelMaten bij Google. Je kunt dit gerust nog een keer uitvoeren, bijvoorbeeld na een update.
# Hij komt in hetzelfde Google-project als de banenradar. Aan de radar, de website en de gegevens van de groep verandert niets.
set -euo pipefail
RADAR=padelmaten-radar-test
GROEP_PROJECT=padelmaten
REGIO=europe-west4
KLOK_REGIO=europe-west1
DIENST=padelmaten-robot
DRAAIT="padelmaten-robot@$RADAR.iam.gserviceaccount.com"
WEKKER="padelmaten-wekker@$RADAR.iam.gserviceaccount.com"
BOUWER="radar-health-builder@$RADAR.iam.gserviceaccount.com"
stap(){ printf '\n\033[1m%s\033[0m\n' "$1"; }
stop(){ printf '\n%s\n' "$1" >&2; exit 1; }
cd "$(dirname "$0")"

stap "1 van 6  Toegang controleren"
for p in "$RADAR" "$GROEP_PROJECT"; do
 [[ "$(gcloud projects describe "$p" --format='value(projectId)' 2>/dev/null)" == "$p" ]] || stop "Je bent niet ingelogd met het Google-account dat bij project $p hoort. Kies rechtsboven het juiste account en probeer het opnieuw."
done
[[ "$(gcloud billing projects describe "$RADAR" --format='value(billingEnabled)')" == True ]] || stop "Bij project $RADAR is geen betaalkaart gekoppeld. Er is niets gewijzigd."
echo "Goed."

stap "2 van 6  De groep"
herken(){ grep -oE '(^|[^a-f0-9])[a-f0-9]{32,64}([^a-f0-9]|$)' <<<"$1" | grep -oE '[a-f0-9]{32,64}' | head -1 || true; }
PADEL_GROUP="$(herken "${PADEL_GROUP:-}")"
[[ -n "$PADEL_GROUP" ]] || echo "Plak de groepslink van PadelMaten en druk op Enter. Het hele bericht uit WhatsApp plakken mag ook."
while [[ -z "$PADEL_GROUP" ]]; do
 # regel voor regel lezen: in een bericht staat de link vaak pas op de tweede of derde regel
 read -r invoer || { [[ -n "${invoer:-}" ]] || stop "Er is geen groepslink ingevuld. Kopieer hem in de app bij Profiel, Groepslink delen."; }
 PADEL_GROUP="$(herken "$invoer")"
 if [[ -z "$PADEL_GROUP" ]] && ! read -r -t 0.3 rest; then echo "Hier staat geen groepslink in. Kopieer hem in de app bij Profiel, Groepslink delen, en plak hem hier."
 elif [[ -z "$PADEL_GROUP" ]]; then PADEL_GROUP="$(herken "$rest")"; fi
done
# wat er nog van het bericht over is, hoort niet bij de volgende vragen
while read -r -t 0.2 rest; do :; done || true
echo "Groepslink herkend."

stap "3 van 6  Onderdelen aanzetten"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com cloudscheduler.googleapis.com firestore.googleapis.com fcm.googleapis.com --project="$RADAR" --quiet
maak(){ gcloud iam service-accounts describe "$1" --project="$RADAR" >/dev/null 2>&1 || gcloud iam service-accounts create "${1%%@*}" --project="$RADAR" --display-name="$2" --quiet; }
maak "$DRAAIT" "PadelMaten robot"
maak "$WEKKER" "PadelMaten wekker"

stap "4 van 6  De robot mag bij de planning en mag meldingen sturen"
for rol in roles/datastore.user roles/firebasecloudmessaging.admin; do
 gelukt=""
 for _ in 1 2 3 4 5 6; do
  if gcloud projects add-iam-policy-binding "$GROEP_PROJECT" --member="serviceAccount:$DRAAIT" --role="$rol" --condition=None --quiet >/dev/null 2>/tmp/padel-fout; then gelukt=ja; break; fi
  sleep 10
 done
 [[ -n "$gelukt" ]] || { cat /tmp/padel-fout >&2; stop "Het recht $rol kon niet worden gegeven."; }
done
echo "Goed."

stap "5 van 6  De robot bouwen en starten (dit duurt een paar minuten)"
map="$(mktemp -d)"; trap 'rm -rf -- "$map"' EXIT
mkdir "$map/bron"; cp Dockerfile package.json notify.cjs planning25.cjs leden.cjs reservekopie.cjs server.cjs "$map/bron/"
( umask 077; printf 'PADEL_GROUP: "%s"\nWEKKER: "%s"\n' "$PADEL_GROUP" "$WEKKER" > "$map/instellingen.yaml" )
bouwer=(); gcloud iam service-accounts describe "$BOUWER" --project="$RADAR" >/dev/null 2>&1 && bouwer=(--build-service-account="projects/$RADAR/serviceAccounts/$BOUWER")
gcloud run deploy "$DIENST" --project="$RADAR" --region="$REGIO" --source="$map/bron" "${bouwer[@]}" --service-account="$DRAAIT" \
 --env-vars-file="$map/instellingen.yaml" --allow-unauthenticated \
 --min-instances=0 --max-instances=1 --concurrency=20 --cpu=1 --memory=512Mi --timeout=120s --cpu-throttling --quiet
adres="$(gcloud run services describe "$DIENST" --project="$RADAR" --region="$REGIO" --format='value(status.url)')"
[[ "$adres" =~ ^https://[a-z0-9.-]+\.run\.app$ ]] || stop "Het adres van de robot is niet herkend."
[[ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 60 "$adres/gezond")" == 200 ]] || stop "De robot geeft geen antwoord."
[[ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 60 -X POST -H 'Content-Length: 0' "$adres/ronde")" == 401 ]] || stop "De robot is niet goed afgeschermd. Laat dit aan Claude zien."

stap "6 van 6  De wekker"
wek(){ # naam, tijden
 local doe=create; gcloud scheduler jobs describe "$1" --project="$RADAR" --location="$KLOK_REGIO" >/dev/null 2>&1 && doe=update
 gcloud scheduler jobs "$doe" http "$1" --project="$RADAR" --location="$KLOK_REGIO" --schedule="$2" --time-zone=Europe/Amsterdam \
  --uri="$adres/ronde" --http-method=POST --attempt-deadline=120s --oidc-service-account-email="$WEKKER" --oidc-token-audience=padelmaten-robot --quiet >/dev/null
}
wek padelmaten-overdag '*/15 8-21 * * *'
wek padelmaten-nacht '5 0-7,22,23 * * *'
sinds="$(date -u +%Y-%m-%dT%H:%M:%SZ)"; sleep 5
gcloud scheduler jobs run padelmaten-overdag --project="$RADAR" --location="$KLOK_REGIO" --quiet
goed=""
for _ in $(seq 1 18); do
 sleep 5
 if [[ -n "$(gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=$DIENST AND httpRequest.requestUrl:\"/ronde\" AND httpRequest.status=200 AND timestamp>=\"$sinds\"" --project="$RADAR" --limit=1 --format='value(timestamp)' 2>/dev/null)" ]]; then goed=ja; break; fi
done
if [[ -n "$goed" ]]; then
 printf '\n\033[1mKlaar. De robot draait bij Google.\033[0m\nKijk in de app bij Profiel, Beheer, Robot voor meldingen. Daar staat dat hij bij Google draait.\n'
else
 printf '\nDe robot staat klaar, maar de eerste ronde is nog niet gezien.\nKijk over een kwartier in de app bij Profiel, Beheer, Robot voor meldingen. Staat daar nog steeds GitHub? Stuur dan de laatste regels hieronder naar Claude.\n'
 gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=$DIENST AND timestamp>=\"$sinds\"" --project="$RADAR" --limit=10 --format='value(httpRequest.status,textPayload)' 2>/dev/null || true
fi
