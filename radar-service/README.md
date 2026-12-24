# PadelMaten — Banenradar 24 kandidaat B (24 december 2026)

Basis: rutgerk1993/Padelmaten main d74e3e37b3549b1c882062b0d9334da39eda6b87.
De GitHub-testbranch is uitsluitend bedoeld voor fixturetests en expliciet goedgekeurde beperkte leesproeven; geen deploy of wijziging
van main, Firebase, billing, accounts, echte reserveringen, meldingen of betalingen.

## Wat is nu daadwerkelijk gebouwd?
- Directe Cloud Run zoekdienst: parallel per club, streaming via bestaande
  Firestore-resultaatcollectie, per-club states, resultaten op deelcontroles,
  35s brontimeout, cache, vastgelegde groeps-/gebruikersquota, lease per groep.
- Zoekkey omvat datum, 60/90/120 minuten, één/twee dubbelbanen, starttijdvakken
  en binnen/buiten. De oude wachtrij kan deze nieuwe keys niet overschrijven.
- Bookaball: native filter één/twee banen. Meet & Play: individuele beschikbare
  dubbelbanen, exacte speelduur en starttijd, afzonderlijke baanidentiteit,
  daadwerkelijke prijs. Twee banen telt alleen bij twee verschillende IDs/namen.
- PadelOS: selecteer 60/90/120 en Double; één dubbelbaan op zichtbare aangeboden
  tijden. Per-tijdvak baan-aantal en exacte prijs nog niet openbaar bewezen.
  Twee banen bij PlayPDL blijft expliciet 'niet automatisch ondersteund'.
- Playtomic: vier clubkalenders publiek bekeken, experimentele rendereradapter
  achter expliciete toestemming (PLAYTOMIC_AVAILABILITY_APPROVED staat standaard
  UIT). Geen scraping van privédata of private API's, geen clubcredentials.
  Activatie alleen met aantoonbare toestemming voor hergebruik in PadelMaten;
  eventueel vervangen door een officiële beschikbaarheidsfeed.
- Sportstad Heerenveen: op verzoek Rutger alleen 'Kijken bij club'.
- UI: per bron direct status en tijden, ≥aantal indien alleen ondergrens bekend,
  prijs voor de gevraagde hoeveelheid banen, fouten onderscheiden van vol.
- Radardienst blijft uit (RADAR_URL24 leeg). Bij uitschakelen blijft de oude
  wachtrij werken. De bestaande automatische meldingen blijven op main intact.

## Broncontrole 24-12-2026
Manuele, uitsluitend lezende controles op de openbare clubkalenders:
| Locatie | Bron | Observatie |
| --- | --- | --- |
| Padelhal Joure | https://padelhaljoure.bookaball.com/nl/bookings/create?club=103 | native aantal 1/2, dubbelbaan, actuele tijdvakken, totaalprijs twee banen zichtbaar |
| TV Joure | https://meetandplay.nl/club/07450?sport=padel | twee onderscheiden dubbelbanen, 60 min, prijs bij 19:00; 90 min fallback expliciet gemeld |
| Ready Again | https://meetandplay.nl/club/07807?sport=padel | afzonderlijke dubbelbanen met prijs |
| De Vliegende Bal | https://meetandplay.nl/club/08706?sport=padel | afzonderlijke dubbelbanen met prijs |
| PlayPDL | https://player.padelos.co/club/216900?courtSize=Double | 60/90/120-minutenfilters en aangeboden starttijden; geen per-tijdvak baanaantal zichtbaar |
| Padelclub Lemmer | https://playtomic.com/clubs/padelclub-lemmer | openbare kalender toont dubbel-, single- en niet-padelbanen; specifieke tijd/duur |
| Padelclub Sneek | https://playtomic.com/clubs/padelclub-sneek | openbare kalender, drie indoor dubbelbanen |
| Plaza Sneek | https://playtomic.com/clubs/plaza-padel-sneek | openbare kalender, negen indoor dubbelbanen |
| Allied Sneek | https://playtomic.com/clubs/allied-sportsclub | openbare padelkalender, vier indoor en twee outdoor dubbelbanen |
| Sportstad | https://www.sportstad.nl/padel-reserveren/ | FOYS, inlog vóór kalender; bewuste handmatige uitzondering |

De waarnemingen gelden voor de getoonde kalenders, niet gegarandeerd voor alle
speeldata. Geen live reservatie aangemaakt, geen slot geboekt of betaald.
Playtomic voorwaarden https://playtomic.com/legal-conditions, §3 beperkt
opslag/verspreiding; contact: https://playtomic.com/connect. Vraag uitsluitend
toestemming of een feed met publieke beschikbare dubbelbanen, datum, duur, prijs
en link — niet de clubbeheerders-API met persoons-/betaaldata.
PadelOS heeft een officiële koppeling met Meet & Play:
https://www.padelos.co/partners. Vraag PlayPDL of ze die willen/kunnen aanbieden
of een publieke per-baan beschikbaarheidsfeed beschikbaar stellen.
Sportstad is bewust uitgezonderd; andere fouten worden nooit als vol gemeld.

## Teststatus per 24-12
20 softwaretests en 5 Chromium-fixturetests geslaagd op GitHub Actions:
https://github.com/rutgerk1993/Padelmaten/actions/runs/51573198020
De frontendpatch is tegen de exacte index.html-basis succesvol toegepast en
de volledige script-syntax is gecontroleerd. De Docker-image is nog niet gebouwd.
De fixturetests draaien op loopback zonder Firebase, secrets of echte clubdata.

Na expliciete toestemming van Rutger is één beperkte, alleen-lezen proef
uitgevoerd op vijf openbare bronnen. Zoekopdracht 29 december 2026,
90 minuten, één dubbelbaan, start tussen 18:00–20:00. Geen herhaling,
Playtomic, boeking, login, betaling of persoonsdata.
https://github.com/rutgerk1993/Padelmaten/actions/runs/51573849767

| Club | Uitkomst | Tijd |
| --- | --- | --- |
| T.V. Joure | Broncontrole afgerond, geen passende tijden teruggegeven | 4,7 s |
| Ready Again Lemmer | Broncontrole afgerond, geen passende tijden teruggegeven | 4,7 s |
| De Vliegende Bal Sneek | Broncontrole afgerond, geen passende tijden teruggegeven | 4,7 s |
| Padelhal Joure | Bronfout (timeout of kalenderelement niet geladen) | 11,4 s |
| PlayPDL Heerenveen | Bronfout (timeout of kalenderelement niet geladen) | 12,9 s |

Totale parallelle duur 12,9 s. Drie van vijf bronnen gaven een geldige
technische uitkomst; er waren geen positieve beschikbaarheidsresultaten.
Dit bewijst niet dat de vijf automatische koppelingen betrouwbaar zijn voor
alle data/duurcombinaties, noch dat de onvolledige bronnen volledig bezet zijn.
De gerichte diagnose (https://github.com/rutgerk1993/Padelmaten/actions/runs/51574379448) bevestigt HTTP 200 voor beide bronnen, maar de speelduurfilter werd niet geladen. In de reeds geopende openbare kalenders zijn de duurfilters wel aangetroffen. De Bookaball-link gebruikt nu de daadwerkelijk geselecteerde club (club=103); PlayPDL krijgt de geselecteerde duur mee en uitsluitend GET/HEAD/OPTIONS voor het eigen i18n-subdomein. Onbekende POST-verzoeken blijven geblokkeerd. De laatste gerichte proef (https://github.com/rutgerk1993/Padelmaten/actions/runs/51586894475) toonde opnieuw twee bronfouten op dezelfde filterstap, na 11,3 s (PlayPDL) en 11,5 s (Padelhal Joure). PlayPDL probeert een niet-geclassificeerde POST naar api.padelos.co; Bookaball probeert onder meer POST /api/bookings/create. De verzoeken zijn geblokkeerd en de kalender leverde geen verifieerbare tijdvakken. Niet aannemen dat POST alleen-lezen is of beveiliging ruimer maken. Het is geen bewijs dat een club vol is of dat een boeking zou zijn gemaakt. De twee aanvullende goedgekeurde leesproeven zijn nu voltooid. Geen verdere automatische externe proef zonder nieuw akkoord.

**Werkbare officiële route:** Bookaball heeft een eigen Bookings API voor actuele beschikbaarheid bij partners (https://bookaball.com/nl/product/integrations/bookings-api); vraag een beschikbaarheids-only koppeling die geen boeking, persoonsgegevens of betaalgegevens ontsluit. PadelOS heeft een eigen Meet & Play-integratie (https://www.padelos.co/partners); vraag de club naar publicatie van beschikbaarheid of een gelijkwaardig goedgekeurd endpoint. Playtomic Connect biedt een officieel integratietraject (https://playtomic.com/connect); vraag expliciet toegang tot vrije-tijdvakken, niet tot de brede clubbeheer-API. Kosten en permissies zijn nog niet bevestigd.
Geen vrijgave of claim van een werkende productie-Banenradar.
De productie-meldingenworkflow blijft op main ongewijzigd.

## Testen
Vanaf de ongewijzigde basisrepo:
  git apply --check radar-service/24-banenradar.patch
  git apply radar-service/24-banenradar.patch
  cd radar-service
  npm ci --ignore-scripts
  npm test
  npx playwright-core install --with-deps chromium
  npm run test:browser
De patch blijft apart: alleen de CI-werkkopie krijgt de kandidaatindex.
Geen test branch rechtstreeks mergen. Maak na groen licht een schone releasebranch.

## Vrijgavevoorwaarden en kosten
1. Playtomic: expliciete toestemming/geschikte beschikbaarheidsfeed; PlayPDL:
   twee-banenbewijs via officiële bron, of gebruiker moet deze uitzondering
   afzonderlijk accepteren. Check ook gebruiksvoorwaarden van alle providers.
2. Firebase-regels op omgeving verifiëren (firestore.rules staat niet in de
   repository-root). Actieve leden mogen alleen de juiste groepsresultaten
   lezen, geen clientwrites naar radarResults23 / _padelRadarLimits24.
   Admin SDK omzeilt regels: minimale runtime-IAM, geen productie JSON-key.
3. Pas na afzonderlijke toestemming een afgeschermde cloudtest. Liefst testproject
   met fictieve leden; request-based billing, min instances 0, max aanvankelijk
   1, concurrency 1, CPU/RAM op basis van metingen, budgetmelding (geen harde cap).
   Geen Blaze of productieconfiguratie voor de gebruiker wijzigen.
4. Meet warme en koude start, negen bronnen parallel, exacte datum/duur, een
   versus twee dubbelbanen, vrij/vol/gesloten/bronsysteemfout, binnen/buiten,
   prijzen (totaal, nooit bedacht), bronverversing, timeouts, authenticatie.
   Eerste resultaten binnen 5–10 s is een meetdoel, geen huidige garantie.
5. Pas als betrouwbare brondata en snelheid zijn bewezen, bundel alle
   overeengekomen wijzigingen in PadelMaten 24. Vraag akkoord voor deployment.
