# AI-proef Banenradar — bewust apart van productie

Deze proef test de stap ná het handmatig uitlezen van Padelhal Joure:
Google Gemini ontvangt alleen een afbeelding (geen browserbediening) en
structureert de zichtbare kalender. De twee meegeleverde beelden zijn geheel
fictief, met bekende juiste antwoorden; er wordt geen nieuwe club bezocht.
De modelopdracht wordt gevalideerd tegen onafhankelijk uitgelezen datum,
duur, aantal, oppervlak en zichtbare tijd/prijslijst. Bij afwijking of
ambiguïteit geen automatische vrijgave. AI heeft geen boekingsfuncties.

## Uitvoeren in de bestaande Cloud Shell

Vanaf ~/padelmaten-radar-test (Python 3 standaardbibliotheek, geen Node.js of pip nodig):

```bash
git pull --ff-only
bash radar-service/ai-pilot/probe.sh padelmaten-radar-test
```

Pas het project-ID zo nodig aan met de bestaande radar-testproject-ID.
Na expliciete bevestiging wordt alleen de Vertex AI API in dat testproject
ingeschakeld als nodig. Maximaal twee modelaanvragen, geen retry. De
bestaande Cloud Run- en Firebase-configuratie worden niet aangepast;
authenticatie via de huidige Cloud Shell-sessie. Geen API-sleutel delen.
Kopieer uitsluitend de regels AI_PROEF. Model- en netwerkresponstijd zijn
gemeten; de kosten zijn afhankelijk van Google's actuele tarieven.
De proef stuurt geen persoonlijke of echte clubgegevens naar de (globale)
model-endpoint. Europese verwerking moet vóór productie worden beoordeeld.

## Vrijgavevoorwaarden

- Bij 2/2 goede resultaten is alleen de modelherkenning op fixtures bewezen,
  niet de automatische live koppeling of snelheid van de hele radar.
- Integreer daarna dezelfde foto-naar-JSON-functie in een geïsoleerde Cloud
  Run-test. Houd de browserbediening deterministisch en op alleen lezen.
  Activeer de passende minimale modelpermissies uitsluitend na toestemming.
- De eerdere Bookaball/PadelOS-bronfouten zijn niet opgelost door AI:
  de browser moet veilig en toegestaan de kalender kunnen laden.
  Geen verruiming van onbekende POST-routes, geen login, slot-holds of
  boekingen. Model kan nooit die routes openen of acties uitvoeren.
- Een all-AI modus mag worden vergeleken met gewone uitlezing. De uitkomst
  moet ten minste de datum, speelduur, baanfilter en zichtbare prijs/tijd
  onafhankelijk bevestigen. Wachtlijst, bezet en onbekend blijven gescheiden.
  Geen indicatie als geverifieerde vrije baan tonen zonder bewijs.
- Eerst alleen expliciet toegestane bronproeven. Geen deploy naar main.

Documentatie:
https://docs.cloud.google.com/gemini/platform/models/guides/gemini-3-5-flash-lite
https://docs.cloud.google.com/gemini/platform/models/capabilities/control-generated-output

## Na 2/2 juiste fixture-uitkomsten: eenmalige Cloud Run-proef

De volgende stap gebruikt de bestaande afgeschermde container (geen nieuwe
build). Voer uitsluitend na expliciete toestemming uit:

```bash
git pull --ff-only
bash radar-service/ai-pilot/live-probe.sh padelmaten-radar-test 2027-01-03
```

Typ exact AI-LEZEN om een nieuwe aparte job en tijdelijke Vertex AI-rol toe
te staan. Controleert alleen T.V. Joure om 19:00 gedurende 60 minuten.
De bestaande provideradapter blijft ongewijzigd: alleen reeds geteste
zoekfilters. AI ontvangt maximaal twee openbare baanvelden (naam, tijd/duur,
prijs, Toevoegen-knop) als kleine schermafbeeldinguitsneden; geen andere
pagina-inhoud, persoonsgegevens, login, boeking of Firebase. EU-modelendpoint;
de modeluitkomst wordt vergeleken met de onafhankelijke brondata. Indien
geen passende vrije tijd zichtbaar is, geen modeloproep. Bij afwijking
of fout is de proef niet geslaagd. Model/Cloud Run kunnen kosten veroorzaken.
De tijdelijke Vertex AI-rol op de speciale testidentiteit wordt verwijderd
na de uitvoering. De eenmalige job blijft als logbewijs en wordt nooit
automatisch opnieuw uitgevoerd. Geen productie- of providerconfiguratie
gewijzigd. De werkelijke providerdekking blijft een afzonderlijke kwestie.
