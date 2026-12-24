# PadelMaten 24.1 — testbranch, NIET publiceren
Deze branch is gebaseerd op de werkelijk gepubliceerde 24.0, met kleuren en logo terug naar 23.0. Geen Cloud Run, Firebase, gebruikersdata, notificaties of live GitHub Pages gewijzigd.

## Controlelijst
- [x] Originele hex-kleuren en logo identiek aan 23.0 (lokale vergelijking).
- [x] Home redundant radar/WhatsApp verwijderd; weeknavigatie behouden; datumpijlen onder speeldag weg, swipen blijft.
- [x] Vier urgente eigen kaarten, geboekte avonden groepsbreed op Home, agenda voor deelnemers.
- [x] Speeldag zonder kijkhoekknoppen, perspectief, focus/hover en reduced motion; boekingsgegevens pas na boeking.
- [x] Persoonlijke speelvoorkeuren: standaard 1x/week en geen opeenvolgende dagen, instelbaar, speelhand en baanpositie.
- [x] Beschikbaarheid/definitieve bevestiging/boeking afzonderlijk; opnieuw bevestigen bij gewijzigd tijdstip; aanbod op basis van schaarste, andere groepen behouden.
- [x] Eén gast per uitnodiger, naam en label, gezamenlijke bevestiging, kosten op uitnodiger; geen eigen account.
- [x] Kosteninzicht per baan, ontvangst via de boeker, geen terugdraaien, afrekening vergrendeld, Vandaag gespeeld verdwijnt na afronding.
- [x] Radar: echte klikroute, direct starten, 18–20, datum/duur/aantal/filters, tussentijdse resultaten, hergebruik verse scan; expliciet geen tijden/bronfout/handmatige bron.
- [ ] Autorisatie Firestore-regels (server-side). Clientcontrole alleen is geen beveiligingsgarantie; bestaande regels zijn niet beschikbaar in de repo.
- [ ] Mobiele CI, screenshots en review door Rutger. Browsertest op deze branch gebruikt uitsluitend fictieve data, externe aanvragen worden onderschept.
- [ ] Geauthenticeerde productiezoekopdracht na afzonderlijke toestemming; de eerdere login/access check bewijst geen beschikbaarheid.
- [ ] Meldingen: huidige worker ongewijzigd. Controleer voordat deze planning live gaat dat 4 beschikbaar niet als 4 definitief wordt aangekondigd. Nieuw schema en worker moeten gezamenlijk worden getest.
- [ ] End-to-end test met emulator/afzonderlijke testdatabase voor twee accounts, betaling en reserve-promotie, incl. gelijktijdige updates. Geen echte data testen.

## Nieuwe velden (additief; geen migratie van oude betaaldata)
- players: playPrefs25 (max, rest, hand, side); confirmationLedger25 (actuele match-ID en datum) voor conflicten.
- matches: confirmed25 (uid -> baan -> afgesproken tijd/duur), proposal25 (baan -> time/duration), guests25 (uid -> name/at), bookedRoster25 (sleutels en aanmeldtijd).
- publicMatches: guests25, confirmed25, proposal25, bookedRoster25. Geen persoonlijke speelvoorkeuren of betaaldata publiek.
- De regels moeten eigenaarschap per veld en baan valideren, spookgasten/UID-impersonatie, overschrijven bevestigingen van anderen, delete/rollback van betaaldata, twee-court transacties en onbevoegde mirrors weigeren. Een compatibiliteits-/securitytest met de bestaande echte regels is vereist vóór publicatie.
- Scorebord met gast staat voorlopig niet open: gast heeft geen eigen account/scoreprofiel. Tikkie met afwijkend bedrag (gast/afrondingscent) moet handmatig worden overgemaakt aan boeker; één standaard-Tikkie is niet automatisch dubbel.
- Automatische radar werkt alleen voor de eerder ondersteunde drie Meet & Play-bronnen; overige zeven verwijzen naar hun officiële clubpagina. AI controleert alleen gevonden tijden. Geen boeking of betaling bij de club.

## Lokale tests
8 bestaande hersteltests met echte lokale HTTP-handler en fictieve kanalen: groen (inclusief oorspronkelijke kleuren en progressieve resultaten).
5 standalone producttests op inline JS, fictieve groepsdata: groen. Geen browser- of echte Firebase-test. CI gebruikt Chromium met geblokkeerde externe verkeer en genereert previews.

## Aanvullende afronding
De 24.1-worker is aangepast voor definitieve bevestigingen, gastkosten en retry per apparaat. De front-end en worker hebben twaalf lokale tests doorstaan. De Firestore-patch is voorbereid als expliciete beveiligingswijziging op de actuele regels; `firestore24/deploy.py --publish` leest en bewaart de actieve regels, eist alle lokale emulatortests én Google-compilatie, en publiceert uitsluitend naar het bekende project PadelMaten. Zolang dit niet uitgevoerd en bevestigd is, is publicatie van 24.1 niet veilig. Er worden geen gebruikersgegevens of betalingen gewijzigd door de scriptmatige test.
