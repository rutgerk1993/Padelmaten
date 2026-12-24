# PadelMaten 24 — releasechecklist (na goedgekeurde Banenradar)

Hersteld uit de afspraken van 23–24 december en de watchdogbevindingen.
Nog niet geïmplementeerd in deze radarkandidaat.

## Interface
- Rustige moderne blauwtinten, bestaande huisstijl/logo, hoogwaardige beelden.
  Subtiele functionele Motion-animaties en reduced-motion; niet meer knoppen.
- Home: maand/weekplanning met grote speeldagkaart, groepstatus, 2×2 urgente
  eigen aankomende avonden; eerste vier relevante avonden en meer; behoud
  swipe/weekoverzicht, verwijder dubbele datumnavigatie onder speeldagplaatje.
- Home/Planning/Kosten onderaan; één dynamische hoofdactie per speelavond,
  duidelijke beschikbaarheid, reserve en boekingsregistratie.
- Interactieve 3D-speeldag, vereenvoudigde kalender, visuele eenheid en rustige
  hiërarchie; geen letterlijke kopieën van andere apps.
- Bestaande spel-/scorelogica niet onbedoeld wijzigen (best-of-3, eerste tot 3,
  bestaande speelmodus en gewenste partnerregel afzonderlijk verifiëren).

## Planning en bezetting
- Eén centrale berekening van deelnemers, reserve, volle groepen en twee banen.
- Vier spelers = groep compleet wanneer nog ongeboekt; bij afmelding na boeking
  bevestiging en correcte reserve doorschuiven. Twee groepen/avonden behouden.
- Bestaande rollen en boekingsregels respecteren. Gast-/reserveregels
  toetsen op bestaande wensen en regressies voordat gewijzigd wordt.
- Banenradar als directe, onafhankelijke zoekfunctie; tijd, prijs, speelduur,
  echte beschikbaarheid, link en foutstatus, vlot incrementeel.

## Kosten
- Per speelavond groeperen. Openstaande kosten blijven onafhankelijk van
  archiveren of oude avonden. Eén Tikkielink per gelijk spelersbedrag en
  juiste bedragverdeling. Geen automatische echte betaalacties.
- Rechten en reminders correct, herinnering niet onbedoeld stoppen na 9 dagen.

## Notificaties
- 'Groep compleet' alleen 4 spelers en ongeboekt; afhandeling van race waarin
  inmiddels geboekt is en gebruiker niet meer relevant is.
- Niet-deelnemers geen groep-compleetmelding; respecteer categorievoorkeuren
  en 22:00–08:00 stille uren.
- Event niet voortijdig definitief als verzonden markeren bij nul apparaten of
  tijdelijke FCM-fout. Idempotente retries, onderscheid sent/failed/no devices.
- Browserpermissie ingetrokken: status herijken. Annulering en gewijzigde/verwijderde
  boeking afzonderlijk behandelen, geen generieke verkeerde compleetmelding.
- Betrouwbare vrije-banenmelding op echte nieuwe wijziging; geen melding voor
  verouderde of mislukte bron. Speeldag, uitslag en kostenmeldingen auditen.
- Pure simulaties en staging testdata, geen echte pushes.

## Vrijgave
- Verifieer alle overeengekomen items nogmaals tegen broncode en eerdere
  beslissingen. Nieuwe ideeën eerst aan Rutger voorleggen.
- Mobiele Playwright/WebKit, desktop, accessibility, performance, Firestore
  rules/emulator, security privacy, booking/reserve/payment/push regressietests.
- Geen publicatie, productiegegevens, billing of merge zonder akkoord.
