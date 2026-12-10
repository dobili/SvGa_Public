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

**Nachtrag 10:40 Uhr:** Die beiden folgenden Bauten dieses Zweigs mit Teilklon liefen grün
(10:33 und 10:36, Vorschau `schluss-release`, etwa 4 Minuten nach dem Push). Der eine
gescheiterte Bau (10:29) lief zeitgleich mit einem Bau von beta (52d6b44, noch voller Klon,
ebenfalls gescheitert um 10:26). Das spricht für Platte, Zeit oder Netz beim Holen des großen
Repositorys, verstärkt durch parallele Bauten. Sobald der Teilklon auf beta ist, sollte beta
wieder grün bauen; bleibt es rot, hilft nur das Protokoll.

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

## A Freigabestand vorbereiten

- **`npm run build` (Fassung des Autors, erledigt):** grün, Größenbudget 31,4 von 35 MB (vorab
  höchstens 22,9 MB, Sprachpakete 8,1 MB), Maia 91,7 MB, Spielpaket 362,4 MB.
- **`npm run build:veroeffentlichung` (erledigt):** grün, 31,3 MB, „ohne Aufgabenseite und ohne
  Testhilfen des Spiels“; `pipeline.pruefen.daten --veroeffentlichung`: Daten passen.
- **Leserfassungstest (erledigt):** `LESERFASSUNG=1 … abenteuer-leserfassung` 2 von 2 grün.
- **Speicherformat main → beta (erledigt, verstärkt):** main schreibt Format 10, beta Format 12.
  Der alte Test baute „Format 10“ aus den leeren Daten von beta nach und hätte einen Verlust in
  Feldern, die es auf main gibt, nicht bemerkt. Neu: `speicher/testdaten/format10-main.json`, mit
  dem Code von main (7bae5b35) erzeugt und von main gelesen (Einstellungen, Lernstand,
  Fortschritt, Partie mit Fehlerzug, Wiederholungskarte, Fehler, Lernsammlung, Profil, Variante);
  `format10.test.ts` prüft jeden Wert darin nach dem Umwandeln: nichts verloren.
- **Lizenzen gegen Neuzugänge seit 3.12. (erledigt, ohne Befund):** Gemini-Schnittstelle steht auf
  der Lizenzseite der App (Porträts, Profilschmuck, Bot-Porträts: „aistudio.google.com
  (Gemini-Schnittstelle)“) und in `docs/spiel/LIZENZEN.md` (Gemini API Additional Terms). Alle 442
  Tondateien in `spiel/klang` haben eine Zeile in `HERKUNFT.md` (Abgleich per Skript). Neue
  Gemini-Bilder fallen unter dieselbe Zeile. Fairy-Stockfish: Lizenz und Autoren liegen im Bau
  unter `engine-varianten/`, Nennung auf der Lizenzseite und in `docs/LIZENZEN.md`. Neu im
  privaten Paket seit 3.12. sind die Lizenzdateien von Small Town, Modern Exteriors und Interiors
  (schon genannt); Modern Farm und Office (Möbel) stehen in der LimeZu-Zeile. Offen wie bisher:
  Winterwald (Maru) ohne Lizenzangabe.
- **Versionsnotizen (erledigt):** `versionsnotizen_entwurf.md` bis 0.3.159 nachgeführt, dazu ein
  Abschnitt „Schach-App: neu seit 0.3.55“, weil Leser beim Schritt beides bekommen.
- **`pruefe-vor-main.mjs` (erledigt):** auf dem eingecheckten Stand nach `npm run build` alle
  Punkte „ok“ (eingecheckt, 0.3.159 über 0.3.55, alles von main enthalten, Spielpaket
  0.3.159-34bfd776 mit 3026 Dateien, echte Grafik, Fassung des Autors).
- **CI (erledigt bis auf den Lauf des Freigabestands):** Auf beta 0.3.159 war der Oberflächentest
  „Profil: Wertung in drei Kacheln“ in Chromium und WebKit rot: Er erwartete bei FIDE unter der
  Tabelle noch „–“, seit 0.3.159 steht dort „unter 1660“. Test angepasst, lokal grün.
- **Checkliste (erledigt):** `vor_main_checkliste.md` mit Stand 8.12. und Tabelle; Autorpunkte
  B1, B4, B8, B9 und F1 als „beim Autor“ mit Empfehlung, gesammelt in AUFGABEN_AUTOR Q-REL1.
- **AUFGABEN Teil 1 durchgesehen (erledigt):** 54 Punkte ohne Vorprüfung; selbst prüfbar und jetzt
  vorgeprüft (N3400): N3034, N3020, N2997, N3026. Die übrigen brauchen Gerät, Ohr oder Geschmack
  des Autors (Musik, Kamera, Joystick, Safari, Schwierigkeit, Bilder ansehen) oder sind
  „Schon umgesetzt, Widerspruch genügt“. N3041 nennt veraltete Zahlen, N3403 korrigiert sie.

## Offen mit Grund

- **„Doppelte Meldungen, Banner“ (C):** Kein konkreter Befund in Docs und Spieltestberichten
  gefunden; Rückfrage an den Hauptchat gestellt. Die doppelte Münzmeldung ist seit 0.3.153
  behoben.
- **Schritt nach main, Versionsnummer:** bewusst nicht erhöht (Auftrag), beim Autor (Q-REL1).
- **Cloudflare-Protokoll:** nur einsehbar für den Autor; nötig nur, wenn beta nach der Übernahme
  des Teilklons weiter rot baut (Q-CF1).

## C Nachtrag: Spieltest Akt 4, Bündel H „Kleines“ (Auftrag des Hauptchats, 8.12.2026)

Quelle: `arbeit/spieltest-0812/p6akt4/akt4-buendel.md` im privaten Paket (Bündel H) und die
Kinderberichte mit den Szenennummern.
- **Doppelte Meldungen (erledigt):** „Neu im Tagebuch: …“ (Szenen 158, 175, 248) und „Simultan
  beendet“ (222) kamen zweimal direkt hintereinander. Wahrscheinliche Ursache ist dieselbe wie bei
  der doppelten Münzmeldung (behoben in 0.3.153: ein Effekt setzte den Stand zurück, Ereignisse
  wurden zweimal ausgewertet); der Spieltest lief auf dem Stand davor. Zusätzlich jetzt im
  Meldungsstau: Dieselbe Meldung wie die zuletzt gezeigte oder wartende fällt weg
  (`meldungsstau.ts`, Test).
- **Banner „STATE CHAMPIONSHIP“ (erledigt):** Das Bild zeigt die englische Aufschrift über der
  Bühne (Name, nach RO53.6 englisch). Der Text sagte „Über den Tribünen … ‚Landesmeisterschaft‘“;
  jetzt „Über der Bühne hängt ein langes Banner: ‚STATE CHAMPIONSHIP‘, die Landesmeisterschaft.“
  (de und en).
- **Goldnadel gegen Silber (erledigt):** Das Fenster nennt die erspielte Stufe (Gold, Silber,
  Bronze), der Text beschrieb Wards Nadel fest als „Berggipfel aus Silber“. Jetzt „ein kleiner
  Berggipfel aus Metall“ und „der kleine Gipfel“ (de und en).
- **Stern am Tresen (erledigt):** Das Abzeichen in Ghost Town (Saloon, `gt10Abzeichen`) lag nach
  dem Aufheben weiter da. Jetzt mit `wenn: nicht abzeichenGefunden`, Karte neu gebaut.
- **Ambrose-Porträt wechselt (erledigt, Bildwunsch offen):** Auf Ambroses Porträtblatt ist das
  Feld „nachdenklich“ deutlich älter gezeichnet (Falten, graue Schläfen, Hand am Kinn) als die
  anderen fünf. Neu im Porträtblatt: `abweichungen` je Figur (Schema, `blattfeld`); für Ambrose
  zeigt „nachdenklich“ (auch „still“, „ernst“ …) die Grundfassung. Ein neues Feld „nachdenklich“
  im Stil der übrigen bleibt als Bildwunsch (Gemini), dann die Abweichung streichen.
- **Mamas Rückansicht:** schon erledigt (Bericht r155c, Etappe 1). **Erzähler du/ich** (179) und
  die übrigen Punkte aus Akt 4 bearbeitet laut Hauptchat „Schluss 2“.
- **Nachtrag des Hauptchats zu H (erledigt):** (a) Das Ergebnisfenster nannte „Goldnadel für …“,
  während der Text die Nadel aus Glas (Silicon Bay, Akt 3 Nr. 15) oder als Gipfel beschreibt.
  Gold, Silber und Bronze sind Stufen, kein Material: Fenster und Tagebuch sagen jetzt „Clubnadel
  für …, Stufe Gold!“ bzw. „Nadel, Stufe Gold“, Sammlung und Erfolg „Nadel der Stufe Gold“
  (de und en). Gesprochene Sätze wie Coach Delgados „Goldnadel, ganz ohne Hilfe!“ bleiben. (b)
  Schneeturnier (Akt 4 Nr. 6, Szene 149): Die Turnierleiterin nennt den Preis („die Karte Kühler
  Kopf“); besaß man die Karte schon, kam keine Meldung. Ebenso beim Strandturnier („die Karte
  Auszeit“). (c) Saloon: „Hinter dem Tresen ist nichts mehr“ statt „nur noch Staub“ (Pruitt hat
  bis in die Ecken gefegt).

## Vorrang: Spaß-Bots ziehen ohne Not den König (Gesamtspieltest Akt 1, Bündel A)

- **Befund:** In 46 von 62 Herausfordererpartien zogen Spaß-Bots per Zufallszug früh den König
  (1. e4 e5 2. Sf3 Ke7); `engine/zufallszug.ts` wählte gleichverteilt.
- **Umsetzung (erledigt):** gewichtete Wahl (`GEWICHT`): Königszug ohne Schach, ohne Rochade und
  außerhalb des Endspiels 0,02; Rochade, Entwicklung einer Leichtfigur von der Grundreihe und
  Schlagzug je 3; sonst 1. Im Schach und im Endspiel (höchstens 4 Figuren außer Bauern und Königen)
  zieht der König normal.
- **Test:** Gewichte je Zugart; über 20 zufällige Partien zu 30 Halbzügen (über 10 000 Züge) sind
  Königszüge ohne Not unter 1 % (gleichverteilt gut 5 %).
- **Messlauf** (`engine/zufallszug.messung.ts`, Stockfish, alle Züge bewertet, Verlust je Zug
  höchstens 10 Bauern): 200 Stellungen, Tiefe 10: Verlust je Zufallszug gleichverteilt 4,53 Bauern,
  gewichtet 4,29 Bauern (−5 %); 60 Stellungen, Tiefe 8: 4,19 gegen 4,02. Die Stärke der Spaß-Bots
  bleibt damit etwa gleich (Grenze im Messlauf ±25 %).

## Nach 0.3.160 (beta e5771777 eingemischt)

- **Teilklon holt `werbung/` (erledigt):** Die neuen Webseiten setzen ihre Bilderreihen aus
  `werbung/` im privaten Repository ein; der Teilklon checkte den Ordner nicht aus, die Seiten
  hätten bei Cloudflare ohne Bilder gebaut. Ordner ergänzt (22 Dateien), Dauertest ergänzt.
- **B3 main nach beta (erledigt auf `schluss/release`):** main hat seit dem 8.12. den Commit
  ef30d9f1 (Buchseiten, 0.3.56). Fast alle Dateien sind in beta gleich oder neuer; bei Konflikten
  gilt die Fassung von beta (Spiel in der App, Version 0.3.160). Neu kommt nur
  `skripte/hole-werbebilder.mjs` (auf main statt des Teilklons, auf beta ungenutzt).
  `pruefe-vor-main.mjs` danach: alle Punkte „ok“ (0.3.160 über 0.3.56, alles von main enthalten,
  Spielpaket 0.3.160-20468f12, echte Grafik).
- **Größenbudget 0.3.160:** 33,0 von 35 MB (vorab höchstens 24,6 MB); vorher 31,4.

## B Nachtrag: beta weiter rot (Vorrang des Hauptchats, 8.12.2026 nachmittags)

- Rot: 3a0455e1 (0.3.155), 52d6b440 (0.3.159), e5771777 (0.3.160), 00f9419d (0.3.161). Grün:
  `schluss/release` viermal (f5b021e1, 7cf11ec1, c2d9e3bb, ac4840c6; ac4840c6 enthält beta 0.3.160
  und main), main ef30d9f1, chessfare auf jedem beta-Stand.
- Lokal nachgestellt am Stand 00f9419d, frischer Checkout, `WORKERS_CI_BRANCH=beta`,
  `GRAFIK_TOKEN` gesetzt, ohne lokales Paket: `npm ci` 14 s, `npm run build` 114 s, grün;
  Teilklon mit `werbung/`, Spielpaket 0.3.161-3f6e73ee (3030 Dateien), Budget 33,0 von 35 MB,
  `dist/` 3831 Dateien, 496 MB, größte Datei 15 MB. Keine Abfrage im Bau unterscheidet beta von
  anderen Nicht-main-Zweigen (`hole-privatgrafik.mjs` prüft nur `main`, `vite.config.ts` nur
  „nicht main“).
- Schluss: Nicht der Inhalt, sondern die Vorschau „beta“ selbst. Cloudflare Workers Previews:
  höchstens 100 Deployments je Vorschau (developers.cloudflare.com/workers/previews). Die Beta
  bekommt seit dem 7.11. bei jedem Push ein Deployment; neue Vorschauen (`schluss-release`) und
  chessfare (seit 3.12.) liegen darunter. Abhilfe beim Autor: Vorschau „beta“ löschen (Q-CF2).

## Oberflächentests Chromium gegen 0.3.160 (Auftrag des Hauptchats)

Alle 680 Tests lokal (mit privatem Paket, also auch mit Werbebildern und echter Grafik): 656 grün,
21 übersprungen, 3 rot, alle behoben und einzeln grün nachgeprüft:
- **Barrierefreiheit hell und dunkel:** Die neuen Bilderreihen der Webseiten lassen sich wischen,
  waren aber nicht mit der Tastatur erreichbar (axe „scrollable-region-focusable“). Jetzt
  `tabindex="0"`, `role="region"` und ein Name („Bilder der App, waagerecht wischen“). In CI fiel
  das nicht auf, weil dort die Werbebilder fehlen.
- **„Karten wirken über mehrere Züge“ (Abenteuer):** Der Test tippte fest auf den Bauern e4; in
  diesem Lauf hatte der Gegner ihn schon geschlagen, der Test wartete bis zur Frist. Jetzt tippt
  er eine eigene Figur an, die noch steht.

## Spieltest Akt 3, Bündel A: Nachtlicht draußen (Auftrag des Hauptchats)

- **Nachgestellt:** Lichtfotos Desert Springs, Silicon Bay, Port Delacroix (Stand Akt 3) beim
  Betreten um 12, 20, 22 Uhr: das Nachtlicht stimmt (mittlere Helligkeit etwa halb so groß wie
  mittags). Die hellen 20-Uhr-Fotos des Spieltests stammen von 0.3.159, vor dem Winterlicht
  (c80903e4, seit 0.3.160).
- **Behoben 1 (Nachtzeile hell):** Setzt eine Gesprächszeile das Licht (`#licht:nacht`), blendete
  der Schleier in zwei Sekunden ein; die Zeile „In der Nacht sitzt du am Rand des Schwimmbeckens …“
  stand selbst im Tageslicht. Licht aus einer Gesprächszeile gilt jetzt sofort
  (`toenungsschicht.setze(…, sofort)`, `szene.setzeToenung`, `useBuehne.ts`); Wechsel der Uhr
  blenden weiter weich über. Gesprächsprobe Motel: Foto der Nachtzeile vorher hell (132, 103, 90),
  jetzt dunkel (82, 74, 78), wie die Zeilen danach.
- **Behoben 2 (Cedar Creek):** `orte.json` hielt `cedarCreek.aussen` nach `endeAkt1Gesehen` fest
  auf „abend“, zu jeder Stunde (Lichtfotos 12, 19, 20, 22 Uhr gleich). Die Endszene setzt Uhr und
  Licht selbst (`#uhr:abend #licht:abend`); der Zustand und das wirkungslose `licht: tag` sind
  entfernt. Danach folgt das Licht der Uhr (12 Uhr hell, 22 Uhr Nacht).

## Spieltest Akt 3, Bündel G: Gegner wie angekündigt (Auftrag des Hauptchats)

Die Clubchefs haben keine Zufallszüge; ihre Patzer kommen aus der Stärke, die dem Leser folgt
(`staerke: eingang`), und bleiben. Angepasst sind Eröffnung, Ansage und Ambroses Kommentar:
- **Mira (Desert Springs):** „Ich opfere früh“, im Spieltest tauschte sie im 8. Zug die Damen, und
  Ambrose sprach trotzdem von ihrem Opfer (Moment fest ab Zug 8). Jetzt spielt sie ihre Gambits
  ohne Abweichung und als Systemeröffnung, mit Schwarz das Lettische, das Elefanten- oder das
  Englund-Gambit (`alsSchwarz`, bisher fiel sie mit Schwarz ins Praxisbuch). Ambroses „Sie opfert,
  weil es schön ist“ kommt nur noch, wenn der Held tatsächlich im Material vorn liegt (neues
  Partiemerkmal `materialPlus1`, Schema und Test). Ihre Zeile: „Ich opfere früh. Meistens kannst du
  es nicht verhindern.“
- **Dr. Lin (Silicon Bay):** „Ich spiele, was die Theorie sagt“, dann 6. Lg5? mit Figurverlust.
  Eröffnung ohne Abweichung und als System; Zeile jetzt „In der Eröffnung spiele ich, was die
  Theorie sagt“ (danach patzt sie auf ihrer Stärke, das darf sie).
- **Miss Odile (Port Delacroix):** „Ich spiele langsam … Hör auf die Bauern“, dann h5, h4 und ein
  Läuferopfer. Die Bauernzüge vor dem König passen zu ihrem Steckbrief (Königsschild); Eröffnung
  ohne Abweichung und als System, Zeile jetzt „Ich will langsam spielen“.

## Spieltest Akt 4, Bündel B: Ward (Auftrag des Hauptchats)

- **Stärke:** Ward steht 640 über dem Einstieg des Lesers, der höchste Abstand aller Clubchefs
  (Kurve Lin 460, Odile 520, Mira 580, Ward 640); keine Zufallszüge. Gegen einen schwachen
  Durchlauf-Spieler (um 600) spielt sie also um 1240 und kann eine Dame einstellen. Die Kurve bleibt.
- **Fehlerprofil (geändert):** Als Endspielspielerin, die vereinfacht, lässt sie seltener eine Figur
  hängen und übersieht seltener eine Drohung (`gewichte` figurHaengen 0,5, drohungIgnoriert 0,5;
  dazu weiter tempoverlust 1,6). Die Gewichte vervielfachen die Häufigkeit dieser Fehlerarten; Ward
  wird dadurch etwas stärker, bleibt aber die Clubchefin mit dem größten Abstand. Wer den Dameneinsteller
  aus dem Spieltest sah (…Df4 und Dd8#), sieht ihn jetzt etwa halb so oft.
- **Nachtext (geändert):** „Sie war makellos“ von Ambrose kommt nur nach einer Partie ab 20 Zügen
  (`zuegeSummitCityClubkampf`, wie die kurze Partie auf dem Dachboden); nach einer kürzeren:
  „Kurz war sie. Sie hat sich einmal verrechnet, und du hast es gesehen. Das ist nicht wenig.“
  (de und en). Wards eigener Satz unterscheidet schon Matt und Endspiel (`endeSummitCityClubkampf`).

## B, Stand 8.12.2026 nachmittags: Q-CF2 widerlegt, zweiter Bau gefunden

Der Autor sah im Dashboard: Alle Vorschauen „beta“ bis 0.3.162 sind „Ready“. Die Vorschau ist also
nicht voll (Q-CF2 widerlegt und entfernt). Die Check-Suite der Cloudflare-App an fcdb22b2 zeigt
**zwei** Bauten von `schach-von-grund-auf` für denselben Push: 0bf2157f (Vorschau beta, grün) und
9e753d16 (ohne Vorschau, rot, 10 Minuten später fertig). Beide melden unter demselben Check-Namen;
GitHub zeigt den letzten. Seit 66a85263 (7.12., 18:09) gibt es den zweiten Bau bei jedem Push auf
beta; Pushes auf andere Zweige (`schluss/release`, `spieltest-p4`) bekommen nur die Vorschau.
Schluss: eine zweite Bau-Einstellung für den Zweig beta im Dashboard. Rückfrage Q-CF3 (Protokoll von
9e753d16 und den zweiten Eintrag entfernen).

## Spieltest Akt 4, Teil 2: Victor im Finale (Auftrag des Hauptchats)

- **Stärke:** Victor steht im Finale 700 über dem Einstieg des Lesers, mehr als jeder Clubchef;
  keine Zufallszüge. Die Kurve bleibt.
- **Fehlerprofil (geändert, wie Ward):** `capitalArena.victor` bekommt `figurHaengen` 0,5 und
  `drohungIgnoriert` 0,5 (dazu weiter `ungenau` 0,6): Eine eingestellte Figur wie nach 4…a6 im
  Spieltest kommt etwa halb so oft. Die anderen Victor-Partien (Maple Falls bis Ghost Town) bleiben.
- **Nachtext (geändert):** Nach einem Sieg mit Matt hieß es „{rivale} legt seinen König mit einem
  Finger um“ (Bündel G, 009). Jetzt nach Matt: „Matt. {rivale} sieht lange auf seinen König, der
  kein Feld mehr hat.“, nach einer Niederlage durch Matt „Matt. Dein König hat kein Feld mehr.“,
  sonst wie bisher (`endeCapitalArenaFinale`, de und en).

## Messlauf Ansagen über alle Gegner (Auftrag des Hauptchats, 0.3.163)

`ANSAGE=alle ANSAGE_PARTIEN=10 ANSAGE_E=800`: 32 Ansagen, 30 erfüllt, 2 verfehlt, beide behoben
(Stärke unverändert):
- **Frau Demir** („Am Brett tausche ich ab, was stört“): 0,2 Abtausche je Partie (Grenze 0,4). Sie
  spielte das Praxisbuch ihres Bandes; jetzt feste Abtauschvarianten (Weiß: Damengambit und
  Französisch, Abtauschvariante; Schwarz: Philidor, Abtauschvariante), ohne Abweichung, als System.
  Nachmessung: 0,6 bei 800, 1,1 bei 1200.
- **Holger** („die üblichen Fehler, und ab und zu einen großen“): Damenverlust 0,0 (früherer Lauf
  0,3; bei zehn Partien zu wacklig für eine feste Grenze). Zeile jetzt „Ich mache die üblichen
  Fehler, mal kleine, mal größere.“ (de und en); der Eintrag in ansagen.json entfällt, die Zeile
  trifft keines der Prüfmuster (`ansage`: 88 Zeilen, 0 Befunde).
- **Stichprobe 1200** (`ANSAGE_E=1200`, 10 Partien je Gegner): 29 von 31 erfüllt. Verfehlt: Pia
  „Sobald der Weg frei ist, greift sie an“ (0,6 Schachs je Partie, Grenze 1,0; gegen 800: 1,4) und
  Leyla „Taktik sehe ich sofort … Gabel, Spieß“ (Gabel in 0,3 der Partien, Grenze 0,4; gegen 800:
  0,6). Gegen stärkere Leser kommen beide seltener dazu; ihre Stärke bleibt. Zeilen ehrlicher:
  Pia „Wenn der Weg frei ist, greift sie an. Bumm. Gegen starke Leute ist er selten frei.“, Leyla
  „Taktik sehe ich schnell … zack, wenn eine da ist.“ (de und en); Grenzen nach beiden Messungen
  (Pia 0,5, Leyla 0,25), beide erfüllt.

## Spieltest Punkt 4: Spaß-Bots und Clubchefs, mit Messlauf (Auftrag des Hauptchats, 18 Uhr)

Messlauf: `ansagen.messung.ts` mit neuem `ANSAGE_ZUSATZ` (Gegner ohne Ansage) und neuem Merkmal
`figurEingestellt` (Figur ab Leichtfigur ohne Rückschlag verloren, erste 40 Halbzüge, Test in
`ansagemerkmale.test.ts`). „Vorher“ ist der Spieltest-Stand 0.3.159 (52d6b440) in einem eigenen
Arbeitsbaum, „nachher“ der aktuelle Stand; Lesestärke 800.

| Gegner | König früh vorher → nachher | Figur eingestellt vorher → nachher (30 Partien) |
| --- | --- | --- |
| Kiki, Onkel Otto, Tante Hilde, Bodo (10 Partien je) | 0,2 · 0,2 · 0,4 · 0,1 → 0,2 · 0,2 · 0,0 · 0,0 | – |
| Dr. Lin | 0,07 → 0,10 | 0,20 → 0,30 |
| Miss Odile | 0,17 → 0,13 | 0,27 → 0,20 |
| Ward | 0,07 → 0,07 | 0,27 → 0,20 |
| Victor im Finale (+700) | 0,07 → 0,03 | 0,23 → 0,23 |
| Victor im Finale (+900, neu) | – | 0,23 → **0,13** |

- **Spaß-Bots:** Die Zufallszüge sind seit 0.3.161 gewichtet; Königszüge ohne Not unter den
  Zufallszügen fielen von gut 5 % auf unter 1 % (Test über 10 000 Züge). In ganzen Partien sinkt der
  Anteil mit frühem Königszug von 0,23 auf 0,10 im Mittel; was bleibt, kommt aus ihren normalen
  Zügen auf Stufe 3 bis 6.
- **Fehlergewichte wirken kaum:** Die halben Gewichte für `figurHaengen` und `drohungIgnoriert`
  (Ward, Victor, jetzt auch Lin und Odile) ändern den Anteil eingestellter Figuren nicht messbar
  (Unterschiede im Rauschen von 30 Partien, ±0,08). Bei Victor (menschlich, Maia) greifen sie
  vermutlich gar nicht. Die Gewichte bleiben als Beschreibung des Profils, die Aussagen in N3409 und
  N3410 („lässt seltener hängen“) sind damit nicht belegt (Korrektur N3411).
- **Victor im Finale ernst (geändert):** Der wirksame Hebel ist die Stärke: Abstand zum Leser
  +900 statt +700. Eingestellte Figuren 0,23 → 0,13. Das Finale wird damit schwerer; es ist die
  letzte Partie, und Victor soll ernst spielen (Auftrag). Ward, Lin und Odile bleiben bei ihrer
  Stärke.

## Ansprechen über die Theke (Auftrag des Hauptchats, teilweise)

- **Gebaut:** `ueberDieTheke` (gefuehrterweg.ts, Test mit Theke, offenem Raum und Gehendem auf der
  Verkäuferseite): Geht eine Figur oder der Held geführt zu einer Figur (`fuehre`, also `#gehe:X>Figur`
  und Auftritte), und liegt zwischen ihr und einem freien Feld zwei Felder davor ein gesperrtes
  Feld (Theke, Tresen, Schalter), endet der Weg dort, wenn er um mehr als drei Schritte kürzer ist
  als der Weg neben die Figur. Sonst wie bisher.
- **Offen:** In den Dialogen von Antiquariat (Okoro), Raststätte (Darlene) und Wartesaal gibt es
  keinen `#gehe` des Helden oder der Begleiter zur Figur; das Ansprechen (ansprechschicht.ts) lässt
  nur die Figur zum Helden gehen. Welcher Ablauf den Helden hinter die Theke führt, ist ohne
  Szenennummern nicht sicher; Rückfrage an den Hauptchat.

## Theke: Ansprechen über den Tresen (8.12.2026, Spieltest S1, Hector)

Ursache: Hector steht auf 6,3 hinter der Theke, das Feld davor (6,4) ist Theke; erreichbar war er
nur von der Seite (7,3), Kopf an Kopf. Abhilfe in `oberwelt/ausloeserebene.ts` (`ueberTheke`):
Ist das Feld vor dem Helden gesperrt (Sperrkarte, `kachel` = frei), trifft er eine Figur oder einen
Statisten zwei Felder weit. Dinge (Typ `ausloeser`) nicht, damit man nicht über Möbel hinweg Bretter
oder Türen auslöst. `szene.ts` gibt `this.sperren.kachel` an `meldeschritt`. Drei neue Tests in
`ausloeserebene.test.ts`; oberwelt 127 Dateien, 748 Tests grün, tsc und eslint sauber.

## Partiebesprechung: Ambrose bleibt stehen (8.12.2026, Wunsch des Autors)

Vorher erschien der Kasten mit Ambrose nur an Halbzügen mit eigenem Satz, das Brett sprang.
Jetzt (`anbindung/Besprechungsblase.tsx`, `besprechung.css`): Die Blase steht immer, mit Porträt;
ohne eigenen Satz zeigt sie gedämpft den Zug in Worten („3. Lc4“), am Anfang „…“. Die Höhe folgt
dem längsten Satz der Besprechung (unsichtbar in derselben Rasterzelle, `laengsterSatz` in
`besprechungstexte.ts`), höchstens vier Zeilen, längere rollen in der Blase. Dazu hält ein
unsichtbarer Platzhalter den Platz von „Soll ich es dir zeigen?“, damit die Seite (hoch rollt sie)
nicht kürzer wird. Tests: `Besprechungsblase.test.tsx` (gleicher Maßsatz mit und ohne Satz),
E2E `abenteuer-besprechung.spec.ts` misst die Lage des Bretts über Halbzug 4 bis 6 (hoch und quer,
Chromium grün).

## Partiebesprechung: Wartesätze beim Auswerten (8.12.2026, Wunsch des Autors)

`anbindung/besprechungswarten.ts`: Solange die Auswertung läuft und Ambrose spricht, alle 3,5 s
ein neuer Satz, abwechselnd Abschnitt (Fortschritt gedrittelt, unter 50 Halbzügen halbiert) und
Floskel, je Gruppe ohne Wiederholung (zieheAus). Texte `besprechung.ambrose.wartet.<eroeffnung|
mittelspiel|endspiel|floskel>.<n>` in de/en (6/6/6/8). Ohne Ambrose bleibt `rechnet`. Die Höhe
der Blase rechnet alle Wartesätze mit. Testpunkt N3420. Tests `besprechungswarten.test.ts`.

## Begleiter verdecken den Helden im Gespräch nicht (8.12.2026, Akt-2-Nachprüfung S2)

Juno stand im Gespräch auf oder direkt vor dem Feld des Helden und wurde über ihm gezeichnet.
Ursache: Fand die Wahl „nicht über oder unter jemandem“ kein Feld (enge Stellen), fiel `folgeziel`
auf das Spurfeld zurück, und das liegt nach dem Gehen zum Gesprächspartner direkt vor dem Helden.
Jetzt (`regeln/gefolgeplatz.ts`, `verdecktHelden`): Steht der Held, nimmt der Begleiter nie sein
Feld oder das Feld eine Zeile darunter, solange irgendein anderes Feld beim Helden frei ist.
Ist gar nichts frei, zeichnet `oberwelt/gefolgeschicht.ts` ihn hinter den Helden. Tests in
`gefolgeplatz.test.ts` (enge Stelle, Wiese, unterwegs unverändert); der Test der engen Stelle
schlägt ohne die Änderung fehl.

## CI-Oberfläche grün (9.12.2026, Stand schluss/logik-akt12)

- `auswertung-nochmal:35`, `auswertung-zeitleiste:48`: Seit der Karte „Partie entschieden“
  (dcdc62260, N3411) hat die Opernpartie 7 statt 6 Momente; Zählung im Test angepasst. Auf
  320 × 568 war die neue Karte die höchste der Reihe (346 px) und hob die Reihe über 60 % des
  Fensters: Text und Zusatz gekürzt (`auswertungneu.entschieden.*`, de/en), Reihe wieder 338 px.
- `tour:171`: Die Buch-Tour hat seit „WIP Tour“ (051d16580) den Schritt „Dein Weg durchs Buch“
  vorn, also 5 statt 4 Schritte; Test angepasst.
- `abenteuer-portraet:113`: Ursache im Spiel. Vor dem Ansprechen stellt sich der Held vor das
  Gesicht der Figur (heldplatz.ts, `stelleVorsGesicht`), den Blick zur Figur setzte er erst nach
  dem Weg. Baute sich die Welt mitten im Weg neu auf (Sprung „#abenteuer“), sicherte die Szene das
  Ziel mit dem Blick des laufenden Schritts (unten), und der Aktionsknopf vor Mama fehlte. Jetzt
  trägt das Feldziel den Blick (`Wegziel.blick`), die Heldführung merkt ihn (`zielfeldMit`,
  `zielblick`), und `szene.position()` sichert ihn. Test heldfuehrung.test.ts.

## Rennen mit Fahrrad (9.12.2026, Befund des Autors „immer noch nur Gehen statt Rennen“)

Ursache: Mit Fahrrad (ab Riverton) setzte useWeltladen.ts draußen `rennenErlaubt: false` und
`tempofaktor: 2`. Die Heldin lief dann immer doppelt so schnell mit Gehbildern, auch beim großen
Ausschlag. Die Rennprobe davor lief mit einem Stand ohne Fahrrad. Jetzt: Rennen draußen auch mit
Fahrrad; `tempofaktor` ist der Faktor beim Rennen (Fahrrad 2, sonst RENNFAKTOR 1,8), Gehen bleibt 1.
Rennprobe mit Fahrrad: klein lauf@24 60 px/s, groß renn@120/132 112 bis 119 px/s, Juno ebenso.

## Rad: abgestiegen merken, Kollision, Paketbau (9.12.2026)

- Abgestiegen bleibt abgestiegen, auch nach dem Neuladen: Dialogvariable `radAbgestiegen`
  (radfahrt.ts, RAD_VARIABLE; useWeltladen.ts liest sie beim Aufbau und hinterlegt das Schreiben
  für den Radknopf). Kein neues Speicherformat. Test radfahrt.test.ts, Radprobe im Spiel.
- Kollision auf dem Rad: nicht nötig. Gemessen am Radbogen der Heldin: seitlich etwa 21 Pixel
  breit (Körper 12), also rund 4 Pixel Überstand je Seite; von vorn 11, schräg 17. Durch schmale
  Lücken passt das Rad wie der Fuß; fährt man waagrecht gegen eine Wand, ragt höchstens das
  Vorderrad 4 Pixel hinein (Schönheitsfrage).
- skripte/baue-abenteuerpaket.mjs 411 → 371 Zeilen: Ton in abenteuerpaket-ton.mjs; Paket gebaut,
  musik/ und klang/ unverändert (660 Dateien).
- Radprobe (tests/durchlauf/radprobe.spec.ts, Stand aktstand.cjs --akt 3, ironwood.aussen):
  langsam und schnell Fahrbilder für Heldin und Juno, zu Fuß Rennbilder, nach dem Neuladen
  abgestiegen, wieder aufgestiegen.

## Funde S5, Spieltest 0.3.181 (9.12.2026)

- (1) Begleiter auf einem Feld bei Ankunft vom Kartenrand: Im Spiel nicht nachgestellt (direkter
  Start auf ghostTown.aussen 0,21 und capitalArena.aussen 0,40 und 37,36 stellt Juno und Mama auf
  eigene Felder; der Weg über wegGhostCapital endet an Ambroses Turmspiel). Im Code fielen
  `stelleNeben` (Feld des Helden) und `folgeziel`/die Vergabe je Bild (das besetzte Feld) zurück,
  wenn in drei Schritten nichts frei war. Jetzt sucht `freiesFeldWeit` (regeln/gefolgeplatz.ts)
  bis acht Schritte weit, bevor es den Notbehelf nimmt. Tests gefolgeplatz.test.ts.
- (8) Ambrose als Geist: zuerst nur Kacheln ganz ohne Möbel (`z.frei`), die Standkarte eines Stegs
  nur noch als Notbehelf (begleiterschicht.ts); nie das Feld direkt südlich vor dem Helden
  (regeln/begleiter.ts). Test begleiter.test.ts.
- (9) Nach dem Absteigen zeigte Juno beim Rennen etwa 40 % Gehbilder, bis ihr gleitendes Tempo die
  Rennschwelle erreichte. Jetzt Rennbilder auch, solange der Held rennt (gefolgeschicht.ts,
  heldRennt). Radprobe: zu Fuß rennend Juno nur noch Rennbilder.

## Rad im Gespräch, Abstand, Glasbrücke (9.12.2026, S5 Akt 3)

- Abstand auf dem Rad: zwei Felder je Begleiter (regeln/gefolge.ts, spurplatz), damit sich die
  Räder nicht berühren; zu Fuß wie bisher.
- (A) Im Gespräch zu Fuß: kern.ts meldet das Gespräch an radfahrt.ts (setzeRadImGespraech);
  sollFahren ist dann false, der Wunsch im Spielstand bleibt. heldbild.ts steigt sofort ab, ohne
  Animation; danach steigt der Held wieder auf, wenn er vorher fuhr. Juno folgt dem Helden.
- (B) Glasbrücke: Ursache gefunden. Der Ankunftsdialog öffnet, sobald die Kartendaten da sind; die
  neue Szene startet erst danach (außerhalb des Takts, Bilder laden). `#stelle:held>72,11` der
  ersten Zeile traf die alte Szene, der Held blieb an der Ankunft 138,18. Jetzt wartet eine Zeile
  mit `#stelle` oder `#gehe`, bis die Szene steht (szenebereit.ts, höchstens 3 s; oberweltspiel.ts
  setzt den Zustand). Probe im Spiel: vorher 138,18, nachher 72,11. „Spiel geladen“ war die Meldung
  „Ton fertig geladen“ (paket/aktton.ts), kein Neuladen; sie erscheint nicht mehr im Gespräch.
- Lagerfeuer Pinewood (Juno mit Rad auf dem Baumstamm): durch (A) zu Fuß; die Platzwahl dort nicht
  eigens geprüft.
