# PadelMaten 24.0 — éénmalige Cloud Run-integratietest
Op release/24.0. Voert dezelfde HTTP-handler, browseradapters, parallelle
zoekactie en Gemini-beeldcontrole uit als release 24.0. De private bestaande
health-dienst wordt hergebruikt voor de containerbuild; de exacte image wordt
eenmalig uitgevoerd in een afgeschermde Cloud Run Job. HTTP-authenticatie en
opslag in de proef zijn synthetisch/in-memory; geen echte Firebase of accounts.
Er wordt geen openbare website gepubliceerd en geen club benaderd.
De enige echte externe leesacties zijn drie Meet & Play-kalenders en ten hoogste
één Gemini 3.5 Flash-Lite-aanvraag naar de EU-modelendpoint. Een bronfout of
onbevestigde AI-uitkomst telt niet als succesvolle integratie. Geen automatische
herhaling, geen echte reservering, geen scheduler; tijdelijke modelrol wordt
na afloop verwijderd. Cloud Build, Cloud Run, Vertex en registry kunnen kosten
geven. De dienst is geschaald naar nul en max één instance.

In Google Cloud Shell:

```bash
git clone --single-branch --branch release/24.0 https://github.com/rutgerk1993/Padelmaten.git ~/padelmaten24-cloud && bash ~/padelmaten24-cloud/radar-service/stage24-cloud.sh padelmaten-radar-test 2027-01-03 TEST24
```

Wanneer de job bestaat, toont herhalen van alleen het script uitsluitend logs.
Stuur alleen de regel STAGE24_RESULT terug of STAGE24_ERROR; geen tokens,
accountsleutels of IAM-policy's. Bij pass:false moeten bron/AI concreet worden
geanalyseerd; dat is geen reden voor automatisch opnieuw proberen.
Bij succesvolle proef is alsnog een afzonderlijke productieautorisatie en
configuratie nodig: Firebase-Auth, regels, backend URL en Vertex runtime-IAM.
