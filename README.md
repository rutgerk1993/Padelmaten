# PadelMaten

Padelplanner voor een vriendengroep. Site: https://rutgerk1993.github.io/Padelmaten/

## Waar staat wat?

| Map of bestand | Wat zit erin |
|---|---|
| `index.html` | Het begin van de app. Hier staat ook het versienummer. |
| `js/` | De app, één bestand per scherm. `kern.js` laadt als eerste, `start.js` als laatste. |
| `css/` | De opmaak. De volgorde van de vier bestanden is belangrijk. |
| `assets/` | Foto's, racket, bal en lettertypes. |
| `automation/` | De robot die meldingen verstuurt en elke nacht een reservekopie maakt. `installeer.sh` zet hem bij Google. |
| `tests/` | De controles die bij elke upload draaien. |
| `.github/workflows/` | De taken die GitHub uitvoert. |

## Nieuwe versie maken

1. Pas het versienummer aan in `index.html` (overal) en in `firebase-messaging-sw.js`.
2. Zet de bestanden op de tak `klaar`. De controles draaien vanzelf.
3. Pas bij een groen vinkje gaat dezelfde versie naar `main`. Zo komt een versie met een fout niet live.

Zet bij Settings, Pages de bron op "GitHub Actions". Dan houdt GitHub zelf ook elke versie tegen die niet door de controles komt.

## De robot

De robot draait bij Google, naast de banenradar. Hij kijkt meteen als iemand in de app iets wijzigt, overdag ook elk kwartier en 's nachts elk uur. Staat hij stil, dan neemt de taak "PadelMaten meldingen" op GitHub het na een paar uur over.

Is er iets in `automation/` veranderd? Voer dan `automation/installeer.sh` opnieuw uit in Google Cloud Shell. In de app staat bij Beheer, Robot voor meldingen hoe dat gaat.

## Reservekopie terugzetten

Ga naar Actions, kies "PadelMaten reservekopie" en klik op "Run workflow". Kies eerst `proef`: die zet de kopie op een lege plek terug, vergelijkt alles en ruimt weer op. Kies `terugzetten` alleen als er echt iets kwijt is.

De kopieën staan in dezelfde database. Ze helpen tegen fouten en gewiste gegevens, niet als het hele Firebase-project verdwijnt. Bewaar daarom af en toe zelf een back-up via Beheer, Groepsinstellingen.
