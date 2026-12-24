# PadelMaten | veilige testomgeving

Dit is een aparte ontwikkelomgeving. Er is geen wijziging aan index.html,
de bestaande meldingenworkflow, firebase-config.js of de live groepsgegevens.

## Benodigdheden
Node.js 24, npm, en voor de Firestore-emulator Java JDK 25+.
Geen Firebase-login of productiecredentials nodig.

Start vanuit de map `testing`:

```sh
npm ci --ignore-scripts
npx playwright install chromium webkit
npm test
npm run lighthouse
npm run emulator:test
```

Open interactief het Playwright-rapport met `npm run test:ui`.
Op Linux zijn eventueel browserafhankelijkheden nodig:
`npx playwright install --with-deps chromium webkit`.

## Wat wordt getest?
- Playwright: publieke groepsingang, in Chrome en iPhone/WebKit-emulatie.
  Controle op labels, ongeldige invoer, linkvalidatie, horizontaal scrollen
  en isolatie van de live Firebase-configuratie.
- Lighthouse CI: twee lokale mobiele metingen van de publieke groepsingang,
  met waarschuwingen voor toegankelijkheid, prestaties en best practices.
  De HTML/JSON-rapporten blijven lokaal of in GitHub Actions-artifacts;
  dit is geen meting van de ingelogde app of productieverbinding.
- Firebase Emulator: Auth en Firestore op loopback met het uitsluitend
  lokale demo-project `demo-padelmaten`. De smoke test meldt een fictief
  account aan en controleert dat de testregels alle Firestore-reads en -writes
  weigeren. De app is nog niet op deze emulator aangesloten.
- Dependabot: configuratie voor wekelijkse npm- en Actions-updates.
  GitHub gebruikt de configuratie pas op de standaardbranch; deze testbranch
  activeert Dependabot voor de productiebranch niet.

## Veiligheidsgrenzen
De testserver bindt alleen aan 127.0.0.1, weigert geldige groepscodes,
serveert geen Firebase- of pushconfiguratie, en blokkeert netwerkverbindingen
met CSP. Playwright weigert ieder verzoek naar een andere origin.
Er worden geen bestaande gebruikers, echte reserveringen, pushberichten, Tikkies
of betalingen benaderd. Gebruik nooit echte groepscodes in tests.

`emulator-only.rules` is een deny-all testfixture, géén ontwerp of vervanging
van de productiebeveiligingsregels. Nooit deployen. Er is geen deployscript.
Om volledige login-, reserverings- en betaalflows te testen moeten we in
een volgende stap de daadwerkelijke regels beoordelen en de app expliciet
aan een lokale emulator met uitsluitend fictieve data koppelen.

## Rapporten
GitHub Actions draait bij push op `tooling/quality-checks`, met read-only
repo-toegang en zonder secrets. Bekijk de jobresultaten en download het
rapport-artifact. Er is geen merge of deployment ingesteld.

## Motion-proef (geen productie-integratie)

Na `npm ci --ignore-scripts` start je `npm run serve` en open je
http://127.0.0.1:4173/motion-demo/ in je browser. Stop de server daarna met Ctrl+C.

Motion is versie-vast geïnstalleerd als ontwikkelafhankelijkheid. De demo
gebruikt de lokaal geïnstalleerde distributie, niet een CDN. Fictieve kaarten
demonstreren subtiele tabovergangen, een spring-animatie bij aan-/afmelden
en het openen van een speeldagdetail. Geen Firebase, backend of gegevensopslag.
Het systeemvoorkeur `prefers-reduced-motion` en de schakelaar in de demo
schakelen beweging uit; de functionaliteit blijft gelijk.
Playwright controleert de demo in beide browsers, inclusief de reduced-motion
modus. De demo is géén wijziging van de echte interface of het boekingsproces.
De huidige distributiebundel is alleen voor de proef; voor productie moet
een slanke bundel en integratie in de bestaande interface worden beoordeeld.
Sentry vereist nog een privacy- en configuratiekeuze.
