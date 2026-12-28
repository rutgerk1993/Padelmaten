# PadelMaten

Padelplanner voor een vriendengroep. Site: https://rutgerk1993.github.io/Padelmaten/

## Waar staat wat?

| Map of bestand | Wat zit erin |
|---|---|
| `index.html` | Het begin van de app. Hier staat ook het versienummer. |
| `js/` | De app, één bestand per scherm. `kern.js` laadt als eerste, `start.js` als laatste. |
| `css/` | De opmaak. De volgorde van de drie bestanden is belangrijk. |
| `assets/` | Foto's, racket, bal en lettertypes. |
| `automation/` | De robot die elk kwartier meldingen verstuurt en elke nacht een reservekopie maakt. |
| `tests/` | De controles die bij elke upload draaien. |
| `firestore24/` | Hulpbestanden voor de databaseregels. |
| `.github/workflows/` | De taken die GitHub uitvoert. |

## Nieuwe versie maken

1. Pas het versienummer aan in `index.html` (overal) en in `firebase-messaging-sw.js`.
2. Upload de bestanden. De taak "controle en live zetten" draait vanzelf.
3. Een groen vinkje betekent dat alles klopt.

## Reservekopie terugzetten

Ga naar Actions, kies "PadelMaten reservekopie" en klik op "Run workflow". Kies eerst `proef`: die zet de kopie op een lege plek terug, vergelijkt alles en ruimt weer op. Kies `terugzetten` alleen als er echt iets kwijt is.

De kopieën staan in dezelfde database. Ze helpen tegen fouten en gewiste gegevens, niet als het hele Firebase-project verdwijnt. Bewaar daarom af en toe zelf een back-up via Beheer, Groepsinstellingen.
