# Schlussrunde: Freigabestand vorbereiten (Helfer, 8.12.2026)

Zweig `schluss/release` (von beta 0.3.159). Keine Versionsnummer erhöht, nichts nach main.
Laufende Liste: erledigt / offen mit Grund.

## B Cloudflare-Bau „schach-von-grund-auf“

**Befund:** Seit dem 7.12.2026, 18:09 Uhr, meldet fast jeder Push auf beta `failure`
(24 von etwa 30 Bauten; zuletzt 0.3.158). Erfolgreich waren dazwischen nur einzelne
Vorschaubauten (beta, paketbau-moebelwurzel). Die Prüfmeldung in GitHub enthält nur die Build-ID,
kein Protokoll; das Protokoll sieht nur der Autor im Dashboard von Cloudflare. Der Bau von
`chessfare` (gleiches Repository, ohne Privatgrafik) läuft weiter grün. main (0.3.55) ist
unberührt und grün.

**Wahrscheinliche Ursache (aus dem Repository):** `skripte/hole-privatgrafik.mjs` klonte bei
jedem Bau das ganze private Repository `schach-abenteuer-inhalte`. Es ist auf etwa 3,3 GB
gewachsen (1,5 GB Git-Daten, 944 MB Rohbilder in `ki-roh`, Hörproben, Editor, 53 000 Dateien).
Das kostet Bauzeit und Platte im Bau-Container und passt zeitlich: Seit dem 7.12. kamen viele
Rohbilder und Spieltest-Fotos dazu. Den genauen Abbruchgrund (Zeit, Platte, Speicher) kann nur das
Protokoll bestätigen.

**Behoben:** Der Bau holt jetzt ohne Dateiinhalte (`--filter=blob:none`) und checkt nur die
Ordner aus, die der Paketbau liest (`spiel`, `modern-exteriors`, `modern-interiors`,
`modern-farm`, `modern-office`, `hafen-16`): 1,2 GB statt 3,3 GB, 30 s statt mehrerer Minuten.
Geht das nicht, folgt der volle Klon wie bisher. Geprüft: Paket aus Teilklon und vollem Klon
gleich (`0.3.159-4b459452`, 3026 Dateien). Dauertest `paket/privatgrafik.test.ts`: Jeder Ordner,
auf den ein Möbel zeigt, ist dabei.

**Nachtrag 10:30 Uhr:** Auch der Bau dieses Zweigs mit Teilklon (`e1fe6126`) scheiterte, nach
etwa 6 Minuten. Der Klon war also höchstens ein Teil der Ursache; der Teilklon bleibt als
Verbesserung (2 GB weniger, schneller). Lokal weiter geprüft, ohne Befund:
- Speicher: Paketbau 0,6 GB, `tsc` 1,7 GB, `vite build` 4 s (Cloudflare gibt 8 GB).
- Bau gesamt grün, Größenbudget 31,4 von 35 MB, `dist/` 3878 Dateien, 494 MB, größte Datei
  15 MB (Grenzen: 20 000 Dateien, 25 MiB je Datei).
- `wrangler deploy --dry-run` (Wrangler 4.150) liest Konfiguration und Dateien ohne Fehler.
- Der Befehl der Vorschauen `wrangler preview` ist bei Cloudflare noch „open beta“.
Muster: Fehlgeschlagene Bauten haben in GitHub einen Link ohne Vorschau
(`…/production/builds/ID`), erfolgreiche einen mit (`…/production/previews/beta/builds/ID`). Der
Bau scheitert also vor oder beim Anlegen der Vorschau, vermutlich im Schritt `wrangler preview`
(Hochladen von rund 500 MB, Grenze für Vorschauen, Zeit). Klären kann das nur das Protokoll.

**Beim Autor (Rückfrage in AUFGABEN_AUTOR Teil 2, Q-CF1):** im Dashboard das Protokoll eines
fehlgeschlagenen Baus öffnen und die letzten Zeilen schicken; Empfehlung mit Möglichkeiten dort.

## C Feinschliff

- **Eröffnungsnamen in der Lupe (erledigt):** Die Lupe vor der Partie zeigte die englischen
  Lichess-Namen („Eröffnung: French Defense“). Jetzt deutsche Namen über die Spieltexte
  (`steckbrief.eroeffnungsname.*`, englisch weiter die Lichess-Namen), Test: jede Eröffnung aller
  Gegner hat einen deutschen Namen.
- **Namen der Stufen nach Messung (erledigt):** Stufe 9 hieß „Großmeister“, gemessen sind 2050
  (Lichess-Schnellschach, etwa FIDE 1800), Stufe 8 „Meister“ bei 1977. Nach der Titelregel (ab
  2400) heißen sie jetzt: 7 „Erfahrener Vereinsspieler“ (1746, vorher „Experte“), 8
  „Turnierspieler“ (1977), 9 „Starker Turnierspieler“ (2050); englisch „Experienced club player“,
  „Tournament player“, „Strong tournament player“. Dauertest in `engine/titelregel.test.ts`: kein
  „Meister“/„Master“ in Stufennamen unter 2400. Großmeisterin Ward im Spiel bleibt (Figur der
  Geschichte, kein Bot der App).
- **Bot-Beschreibungen (erledigt):** alle 81 Bots der App gegen gemessene Stärke, Persönlichkeit
  und Stil gelesen. Persönlichkeit und Text passen überall (Damenfans greifen mit der Dame an,
  Königswanderer lassen den König in der Mitte, Hektiker ziehen schnell …). Zu stark klangen nur
  Holger (994, „grundsolide“, „Fehler seiner Stufe“), Lars („die Stufe verstanden“) und Nele (1012,
  „verzeiht noch seltener“): deutsch und englisch neu gefasst. Henry (478, Angreifer mit kräftigem
  Stil) passt: Er will sofort matt setzen und vergisst den eigenen König.
- **Wirtschaft: Rest am Ende (erledigt):** `test_wirtschaft_ziele` (ABENTEUER_SIMULATION=1) meldete
  925 Münzen Rest beim sparsamen Spieler (Ziel höchstens 600). Ursache (Vergleich mit dem Stand
  vom 6.12., a5709247): Die Einnahmen sind gleich, die Ausgaben fielen in Akt 3 um 110 und in Akt 4
  um 300. Seit den zusammengelegten Karten (7.12.) schenkt Ward die Endspielfibel, die Turmregel,
  Opposition und Schlüsselfelder ersetzt (früher kaufte der sparsame Spieler Opposition und
  Schlüsselfelder für 300), und der geschenkte Bauernkompass enthält die schwachen Felder (früher
  110 im Laden). Dazu fielen Kartentasche und Reisebrett weg.
  Umsetzung, ohne Pflichtkäufe und leichte Karten vor den Clubkämpfen zu berühren:
  - Dauerkarten ab Akt 3 teurer, weil dort die Münzen auflaufen: Silicon Bay Warnsignale 160→200,
    Taktikspürnase 140→180; Port Delacroix Figurenplatz 120→160; Summit City Elementarmatt
    150→220, Endspielkompass 80→120; Crossroads Erkennungsbild 180→260, Planfinder 120→180;
    Capital Arena Phasenblick 90→140, Elementarmatt 150→220.
  - Lohn der Nachspiel-Abenteuer halbiert (nach dem Abspann gibt es nichts mehr zu kaufen):
    Kiste sieben 20→10, Was hängt 15→10, Übrige Säcke 30→15, Pacht 25→15, Bitte klopfen 15→10,
    Kellerclub 30→15.
  Ergebnis: Rest 455 (beim Abspann 155), mindestens Silber in jedem Clubkampf, leichte Karte vor
  jedem Clubkampf kaufbar, alle Dauerkarten erreichbar, normaler Spieler 150 beim Abspann.
