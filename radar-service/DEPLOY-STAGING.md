# Aparte Cloud Run-testomgeving — géén productie
De exacte runtime-image is gebouwd, opgestart en getest in GitHub Actions:
https://github.com/rutgerk1993/Padelmaten/actions/runs/51589958425.
Alleen fictieve browserfixtures, geen echte bronnen. De normale software- en
browsertest is ook groen: https://github.com/rutgerk1993/Padelmaten/actions/runs/51589958316.

De bestaande Firebase Spark-omgeving `padelmaten` blijft onaangeraakt.
De Google Cloud-console was niet toegankelijk voor de assistent; er is geen
deployment, accountkoppeling of betaalactivatie uitgevoerd.

## Eenmalige handeling door Rutger als hij de cloudtest wil uitvoeren
1. Maak uitsluitend een nieuw leeg Google Cloud-project met ID
   `padelmaten-radar-test` (of een suffix wanneer de ID bezet is), via
   https://console.cloud.google.com/projectcreate. Koppel alleen daar, indien
   akkoord met mogelijke kosten, een Cloud Billing-account. Instellen van een
   budgetmelding is verstandig; dit is geen harde kostenlimiet. Vooraf geen
   bevestigde maandprijs. De bestaande Firebase-app hoeft voor deze test niet
   van Spark naar Blaze.
2. Open Cloud Shell (https://shell.cloud.google.com/) en voer uit:
   ```bash
   git clone --single-branch --branch test/banenradar-24 https://github.com/rutgerk1993/Padelmaten.git padelmaten-radar-test
   cd padelmaten-radar-test
   bash radar-service/stage-cloud-run.sh padelmaten-radar-test
   ```
   Vervang de laatste project-ID als deze een ander suffix heeft. Lees de
   getoonde bevestiging: het script bouwt de container, maakt twee beperkte
   service-identiteiten aan en maakt één afgeschermde Cloud Run-dienst.
   Geen publieke toegang, minimum 0 / maximum 1 instance, Nederlands datacentrum.
   Alleen de aparte buildidentiteit krijgt de gedocumenteerde Cloud Run Builder-rol.
   Geen Firestore- of Auth-toegang en geen echte kalenders in deze test.
   Deel uitsluitend de health-uitkomst (geen token/sleutel).
3. Na de test kan de dienst worden verwijderd:
   ```bash
   gcloud run services delete padelmaten-radar-health --project=padelmaten-radar-test --region=europe-west4
   ```
   De build-image en registry kunnen daarna nog opslagkosten geven. Verwijder
   desgewenst het uitsluitend voor deze test gemaakte project via de console,
   nadat is gecontroleerd dat er geen andere resources in zitten.

Het script is lokaal syntactisch gecontroleerd, niet op Google Cloud uitgevoerd.
De live beschikbaarheid vereist apart aantoonbare alleen-lezen toegang of
toestemming van de bron voor Joure Bookaball, PlayPDL en Playtomic. Cloud Run
vervangt geen toestemming of beschikbare gegevens; een werkende health-check
is nog geen werkende Banenradar. Geen productie- of Firebase-koppeling voordat
die ontbrekende bronnen en de toegangsregels getest zijn.

Officiële documentatie:
https://docs.cloud.google.com/run/docs/deploying-source-code
https://docs.cloud.google.com/run/docs/configuring/services/build-service-account
https://docs.cloud.google.com/billing/docs/how-to/modify-project

## Volgende stap: één publieke beschikbaarheidstest op Cloud Run
Na een succesvolle health-check (de eindregel "Dit valideert alleen de deployment.")
kan Rutger vrijwillig de bestaande container één keer gebruiken om de drie reeds
geteste Meet & Play-bronnen uit te lezen. Geen nieuwe build, bestaande
service-identiteit zonder Firebase-rollen, één Cloud Run-job zonder retries of
schema. De job start uitsluitend nadat Rutger `LEZEN` invoert. De proef
rapporteert beschikbare starttijden, aantallen en openbare prijzen; een bronfout
wordt nooit als geen vrije baan weergegeven. Bookaball, PadelOS en Playtomic
blijven buiten deze proef. De job en logging kunnen kleine kosten veroorzaken;
er is geen gegarandeerd tarief.

```bash
git pull --ff-only
bash radar-service/stage-availability-once.sh padelmaten-radar-test 2027-01-03
```

Pas de datum/project-ID aan als nodig. Bij een eerdere uitvoering toont het
script alleen de bestaande logs; het start geen tweede proef. Is de uitvoer
nog niet compleet, lees dan de bestaande logs zonder opnieuw uit te voeren:

```bash
gcloud run jobs logs read radar-availability-once --project=padelmaten-radar-test --region=europe-west4 --limit=20 --log-filter='textPayload:"RADAR_PROEF"'
```

Het shellscript is syntactisch gecontroleerd; de logica is ook met geïsoleerde
fictieve bronresultaten getest. De Cloud Run-job zelf is door de assistent niet
uitgevoerd; de gebruiker heeft zelf de cloudtoegang en dient de specifieke
proef te bevestigen. De proef is geen toestemming om andere bronnen te testen.
