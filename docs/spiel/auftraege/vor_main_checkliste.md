# Vor dem Schritt nach main: Prüfung der Leserfassung und Checkliste (20.11.2026, nachgeprüft 3.12. und 8.12.2026)

Auftrag des Hauptchats vom 20.11.2026 (Vorbereitung, nichts nach main). Das Spiel geht auf main,
wenn der Autor nach seinem Durchspielen freigibt. Dieses Blatt hat drei Teile:

- Neu vorn: Nachprüfung am 8.12.2026 (Schlussrunde) auf Stand 0.3.159, Ergebnis je Punkt.
- Darunter: Nachprüfung am 3.12.2026 auf Stand 0.3.84.
- A: Was ich am 20.11.2026 am Bau für die Leser geprüft habe (Stand 0.3.56).
- B: Die Checkliste für den Schritt selbst.

Die Versionsnotizen stehen in `versionsnotizen_entwurf.md`.

## Nachprüfung 8.12.2026 (Schlussrunde, beta 0.3.159, Zweig `schluss/release`)

Ausgeführt im Klon von beta mit dem privaten Paket (Liste aller Schritte:
`schluss_release.md`). **Kurz: Alles, was nicht nur der Autor kann, ist erledigt. Offen sind B1
(Durchspielen), F1 (sichtbar oder verborgen) mit B4 (Cloudflare), der Schritt selbst (B5, nur auf
Zuruf des Hauptchats) und danach B8 bis B10.**

| Punkt | Stand 8.12.2026 | Ergebnis |
| ----- | --------------- | -------- |
| A1 Testhilfen | erledigt | Leserbau „ohne Aufgabenseite und ohne Testhilfen des Spiels“, Leserfassungstest 2 von 2 grün. |
| A2 Zugang | **beim Autor (F1)** | unverändert: Der Reiter „Abenteuer“ erscheint in jeder Fassung außer der Leserfassung. Baut Cloudflare main mit `npm run build`, sieht jeder Leser das Spiel. Empfehlung unten bei F1. |
| A3 Fassung auf main | **beim Autor (F1, B4)** | hängt an F1. |
| A4 Spielpaket | erledigt | 362,4 MB (Musik in zwei Formaten), `dist/` 3878 Dateien, 494 MB, größte Datei 15 MB; Grenzen von Cloudflare passen. Neu: Der Bau holt die Privatgrafik als Teilklon (1,2 statt 3,3 GB), seitdem bauen die Vorschauen wieder grün (siehe B4). |
| A5 beta gegen main | erledigt | main steht auf 0.3.55 (7bae5b35) und ist in beta enthalten (`git log HEAD..origin/main` leer, nach vollem Holen der Geschichte). |
| A6 Speicherstände | erledigt, verstärkt | main Format 10, beta Format 12. Neuer Test mit einem gefüllten Stand, den der Code von main geschrieben hat: kein Wert geht verloren (`format10.test.ts`, `testdaten/format10-main.json`). |
| A7 Lizenzen | erledigt | Neuzugänge seit 3.12. geprüft, kein Befund (Gemini-Schnittstelle auf der Lizenzseite, 442 von 442 Geräuschen in HERKUNFT, Fairy-Stockfish, Grafikpakete). Offen wie bisher nur Winterwald (Maru). |
| B1 Freigabe | **beim Autor** | Durchspielen steht aus. Empfehlung: mit dem Spieltest-Stand 0.3.159 und `DURCHLAUF_STAND` je Akt, Befunde wie bisher als Text. |
| B2 F1 und F2 | F2 erledigt, **F1 beim Autor** | Empfehlung weiter „verborgen lassen“, dann vor dem Schritt den Reiter in der Fassung für main verbergen (ein Schalter, umsetzbar in wenigen Minuten, sobald F1 entschieden ist). |
| B3 main nach beta | erledigt (Nachtrag) | main bekam am 8.12. ef30d9f1 (Buchseiten 0.3.56); auf `schluss/release` eingemischt, beta-Fassung bei Konflikten. `pruefe-vor-main` mit 0.3.160: alles „ok“. |
| B4 Cloudflare | **beim Autor** | `GRAFIK_TOKEN` für die Produktion prüfen, Build-Befehl nach F1, `NODE_VERSION` 22. Neu: Die roten Bauten von beta seit 7.12. kamen sehr wahrscheinlich vom vollen Klon des privaten Repositorys (3,3 GB); mit Teilklon liefen die Bauten von `schluss/release` grün. Rückfrage Q-CF1 in AUFGABEN_AUTOR. |
| B5 Versionsnummer | offen (Schritt) | Empfehlung weiter 0.4.0; in dieser Runde bewusst nicht erhöht. Versionsnotizen bis 0.3.159 im Entwurf. |
| B6 Prüfungen | erledigt bis auf CI | `npm run build` und `build:veroeffentlichung` grün, Leserfassungstest grün, Typen grün. CI auf dem Freigabestand ganz grün abwarten. |
| B7 Werkzeug | erledigt | `pruefe-vor-main.mjs` auf dem eingecheckten Stand: siehe `schluss_release.md` (letzter Lauf). |
| B8 Update am Handy | **beim Autor** | nach dem Push. |
| B9 Spiel auf main | **beim Autor** | nach dem Push. |
| B10 Nachher | offen | nach dem Schritt. |

## Nachprüfung 3.12.2026 (beta 0.3.84, Commit 86a87e4a)

Ausgeführt im eigenen Klon von beta mit dem privaten Paket:

- `npm run build:veroeffentlichung`: grün. Größenbudget eingehalten: 27,7 MB von 35 MB (vorab
  geladen höchstens 21,2 MB, Sprachpakete 6,5 MB). Zusatzpakete: Maia 91,7 MB, Schach-Abenteuer
  361 MB. `pruefe-veroeffentlichung.mjs`: „ohne Aufgabenseite und ohne Testhilfen des Spiels“.
- `python -m pipeline.pruefen.daten --veroeffentlichung app/public/daten/de/a1`: grün, keine
  Entwürfe.
- `LESERFASSUNG=1 … npx playwright test abenteuer-leserfassung` nach dem Leserbau: 2 von 2 grün
  (keine Aufgabenseite, keine Spielkarte vor dem Laden; Partie über `#abenteuer` ohne
  Testleiste).
- `node skripte/pruefe-vor-main.mjs` nach `git fetch origin main`: Versionsnummer steigt (0.3.84
  gegen 0.3.55 auf main), alles von main enthalten (`git log HEAD..origin/main` leer), Spielpaket
  `0.3.84-37fcf7f3` mit 2899 Dateien passend zur App-Version, echte Grafik. Einziges „FEHLT“:
  ungespeicherte Änderungen (dieser Auftrag), auf dem Freigabestand erneut ausführen.
- Lizenzen gegen die Neuzugänge seit dem 19.11.2026 geprüft (siehe A7 unten).

| Punkt | Stand 3.12.2026 | Ergebnis |
| ----- | --------------- | -------- |
| A1 Testhilfen | erledigt | Leserfassung ohne Testleiste und ohne „Bestehen“/„Verfehlen“ (Bündelprüfung und Browsertest grün). |
| A2 Zugang | offen (F1) | Leserfassung: kein Reiter, keine Karte, keine Aufgabenseite. **Neu seit 27.11.:** Der Reiter „Abenteuer“ in der Leiste erscheint in jeder Fassung außer der Leserfassung (`reiterDerLeiste(!__VEROEFFENTLICHUNG__)`, `Leiste.tsx`). Baut Cloudflare main weiter mit `npm run build`, sieht jeder Leser den Reiter: Das Spiel wäre damit nicht mehr verborgen. Vor dem Schritt entscheiden (F1, A3). |
| A3 Fassung auf main | offen (Autor) | main baut weiter die Fassung des Autors. Testleiste nur am Autorgerät (F2, umgesetzt). Siehe A2: Mit dem Reiter reicht „Fassung des Autors“ nicht mehr, um das Spiel zu verbergen. |
| A4 Spielpaket | erledigt, Größe neu bewerten | 2899 Dateien, 361 MB (20.11.: 1394 Dateien, 126 MB). Musik 276 MB, davon jedes Stück doppelt (AAC 189 MB, Opus 147 MB; ein Gerät lädt nur eine Fassung). Geräusche 47 MB, Grafik 12 MB, Porträts 9 MB. Ein Leser lädt mit Maia rund 280 bis 320 MB. Ganzer Bau 3336 Dateien, größte Datei 15 MB (Maia-Teile), Grenzen von Cloudflare passen. `GRAFIK_TOKEN` für die Produktion sieht nur der Autor (B4). |
| A5 beta gegen main | erledigt | main steht weiter auf 0.3.55 (7bae5b35, „Das Buch ist erschienen“) und ist in beta enthalten. Versionsnummer: beta 0.3.84; Empfehlung für den Schritt weiter 0.4.0. |
| A6 Speicherstände | erledigt | main Format 10, beta Format 11; `format10.test.ts` (Übernahme ohne Verlust) liegt vor, grün im Lauf vom 3.12. |
| A7 Lizenzen (neu) | erledigt bis auf Nennungstext | Neue Bibliotheken seit 19.11.: nur `ffish-es6` 0.7.10 und Fairy-Stockfish (beide GPL-3.0, in `docs/LIZENZEN.md`, `lizenzbausteine.ts`, Lizenzseite, Lizenztext im Bau unter `engine-varianten/`). PixelLab (neue Figuren, 61 Tierarten, Bots): gleiche Bedingungen, Zeile ergänzt. Gemini über die Schnittstelle (seit 26.11.) hat eigene Bedingungen (Gemini API Additional Terms): Zeile neu in `docs/spiel/LIZENZEN.md`; die Lizenzseite der App nennt als Herkunft bisher nur gemini.google.com. Geräusche: alle 221 seit 15.11. neu hinzugekommenen Dateien stehen in `HERKUNFT.md` (Opus-Fassungen bekannter Geräusche). Musik: weiter nur eigene Stücke mit CC0-Instrumenten (VCSL, VSCO 2, FreePats). Offen wie bisher: Winterwald (Maru) ohne Lizenzangabe (Autor fragt beim Urheber). |
| B1 Freigabe | beim Autor | Durchspielen des Autors steht aus. |
| B2 F1 und F2 | F2 erledigt, F1 beim Autor | F1 jetzt dringlicher wegen des Reiters (A2). |
| B3 main nach beta | erledigt | `git log HEAD..origin/main` leer (3.12.2026). |
| B4 Cloudflare | beim Autor | `GRAFIK_TOKEN` für die Produktion, Build-Befehl je nach F1, `NODE_VERSION` 22. |
| B5 Versionsnummer | offen | beim Schritt 0.4.0 setzen; Versionsnotizen bis 0.3.84 im Entwurf. |
| B6 Prüfungen | offen (CI) | Leserbau und Leserfassungstest grün. `npm run pruefen` am 3.12.: Typen, ESLint, Prettier grün; in Vitest nur Zeitgrenzen gerissen (Last 15 auf 4 Kernen durch parallele Helfer, einzeln alle grün bis auf die 50-ms-Grenze von k4-prueffragen in `alleAbbildungen.test.ts`). Auf dem Freigabestand CI ganz grün abwarten. |
| B7 Werkzeug | erledigt bis auf den sauberen Stand | alle Punkte „ok“ außer dem eingecheckten Arbeitsstand (siehe oben). |
| B8 Update am Handy | beim Autor | nach dem Push. |
| B9 Spiel auf main | beim Autor | nach dem Push. |
| B10 Nachher | offen | nach dem Schritt. |

## A Befunde (20.11.2026, Stand 0.3.56)

Grundlage: Stand `uebergabe/innenraeume` nach dem Merge mit beta (20.11.2026, Version 0.3.56).
Seitdem ist dort auch main eingemischt (Commit „Das Buch ist erschienen“), siehe A5.
Gebaut habe ich beide Fassungen:

- `npm run build`: die Fassung des Autors, wie main und beta heute bauen;
- `npm run build:veroeffentlichung`: die Fassung für die Leser, geplant für 1.0.

### A1 Testhilfen: in der Leserfassung nicht drin

- In der Fassung des Autors gibt es diese Testhilfen:
  - Testleiste unter jeder Partie des Spiels („Gewinnen“, „Remis“, „Verlieren“);
  - bei Rätseln, Aufgabenrunden, Erinnerungen und Gedächtnisstellungen „Bestehen“ und „Verfehlen“.
- Die Testleiste hängt an `TESTKNOEPFE_AN = !__VEROEFFENTLICHUNG__` (`anbindung/testende.ts`).
- Im Bündel der Leserfassung steht keine Spur davon. Geprüft im Bündel und im Browser.
- Weitere Testhilfen im Spiel habe ich nicht gefunden.
  - Die Kachelanzeige (`abenteuer-kachel`) ist ein verstecktes Feld für die Tests.
  - Der Testschalter `__abenteuerOhneMaia` setzt nur Playwright; im Spiel setzt ihn niemand.

### A2 Zugang über das Adminmenü: in der Leserfassung gesperrt

- In der Leserfassung fehlt die Aufgabenseite samt Karte „Schach-Abenteuer“ („Spiel öffnen“).
  - Drei Sekunden auf „Profil“ öffnen nichts.
  - Die Adresse `/app/#aufgaben` öffnet nichts.
- Damit bleibt für Leser nur ein Weg ins Spiel: die Adresse `/app/#abenteuer`.
- Die Karte auf „Spielen“ erscheint erst, wenn das Paket geladen ist oder ein Spielstand besteht.
  Das war der Wunsch des Autors vom 8.11.2026: ohne Spiel sieht die App aus wie bisher.
- **Folge:** In der Leserfassung finden Leser das Spiel nicht von selbst. Das ist so gewollt,
  solange das Spiel verborgen bleiben soll. Soll es mit dem Schritt nach main sichtbar werden,
  fehlt noch der sichtbare Einstieg. FORTSCHRITT nennt ihn „Einstieg über die Seite Spielen“ als
  nötig vor der Veröffentlichung; das ist Frage F1 unten.

### A3 main baut heute die Fassung des Autors

- Cloudflare baut main mit `npm ci && npm run build` (`docs/VEROEFFENTLICHUNG.md`). Die Leserfassung
  ist erst für 1.0 vorgesehen, und der Autor testet auf main mit der Aufgabenseite.
- Kommt das Spiel so auf main, sieht jeder, der `/app/#abenteuer` öffnet, die Testleiste.
- Das schadet niemandem: Wer sie nutzt, gewinnt nur das eigene Spiel. Es wirkt aber unfertig.
- Siehe Frage F2. Seit dem 20.11.2026 umgesetzt: Die Testleiste zeigt nur noch das Gerät des
  Autors.

### A4 Spielpaket: liegt in beiden Fassungen bereit

- `dist/abenteuer/` hat 1394 Dateien und 126 MB, Paketversion `0.3.56-ad13f4a3`.
  - Die Paketversion ist die App-Version plus ein Hash über den Inhalt.
  - Jede Änderung am Inhalt ergibt also eine neue Paketversion, und die Startkarte meldet
    „neue Version des Spiels“.
- Großbilder, Figuren und Musik kommen aus dem privaten Repository.
- Maia (91,7 MB) liegt daneben unter `/maia/`. Beide sind nicht vorab im Service Worker
  (`globIgnores`) und laden erst auf Wunsch.
- Grenzen von Cloudflare passen: 1824 Dateien im ganzen Bau, keine Datei über 20 MB, die
  Maia-Netze sind in Teile zu 15 MB zerlegt.
- **Risiko:** Bei Cloudflare holt der Bau die gekaufte Grafik mit `GRAFIK_TOKEN`. Ohne Schlüssel
  baute er bisher still mit Platzhaltern weiter, auch auf main.
  - Neu: `skripte/hole-privatgrafik.mjs` bricht beim Bau von main (`WORKERS_CI_BRANCH=main`) ab,
    wenn Schlüssel oder Holen fehlen. Dann bleibt die alte Fassung online, und das Protokoll
    nennt den Grund.
  - Vorschauen und beta bauen weiter mit Platzhaltern.
  - Ob `GRAFIK_TOKEN` auch für die Produktion eingetragen ist, sieht nur der Autor im
    Cloudflare-Dashboard (B4).

### A5 beta gegen main

- main hat einen Commit, der beta fehlt: `7bae5b35` vom 17.11.2026, „Startseite: Das Buch ist
  erschienen – Thalia, Amazon und ISBN, Version 0.3.55“.
- Ein Ersetzen von main durch beta nähme die Links zum erschienenen Buch zurück. Deshalb main
  zuerst nach beta mergen. **Erledigt auf `uebergabe/innenraeume` (20.11.2026):**
  - Version und Lockfile wie beta (0.3.56).
  - Startseite und Texte wie main.
  - In AUFGABEN_AUTOR steht N2607 jetzt vor dem Abschnitt zum Spiel.
  - In FORTSCHRITT steht der Stand vom 17.11. jetzt bei seinem Datum.
- Geprüft per `git merge-tree`: Konflikte nur in `app/package.json` und `app/package-lock.json`
  (Versionsnummer) sowie in `docs/AUFGABEN_AUTOR.md` und `docs/FORTSCHRITT.md`.
  - Startseite (`app/index.html`, CSS) und Texte (`de.json`, `en.json`) gehen ohne Konflikt durch.
- **Versionsnummer:** beta steht seit dem 8.11.2026 auf 0.3.56, main auf 0.3.55. Für den Schritt
  braucht es eine neue Nummer.
  - Empfehlung: 0.4.0, weil das Spiel ein großer Schritt ist.
  - Sonst meldet die installierte App kein Update, und das Paket hieße weiter `0.3.56-…`.

### A6 Speicherstände der Leser

- main speichert in Format 10, beta in Format 11 (mit Spielstand, Ton und Steuerkreuz des Spiels).
- Ab dem Schritt haben echte Leser Daten. Die Ausnahme der Beta („Speicherstände dürfen verloren
  gehen“) gilt für sie nicht mehr.
- Neu: `app/src/speicher/format10.test.ts` prüft, dass Daten aus Format 10 verlustfrei
  übernommen werden. Nur der leere Spielstand und die Vorgaben des Spiels kommen dazu. Grün.

## B Checkliste „Vor dem Schritt nach main“ (Stand je Punkt: Tabelle oben)

In dieser Reihenfolge. **(Autor)** heißt: nur der Autor kann es tun.

- **B1 Freigabe:** Der Autor hat durchgespielt und gibt frei (**Autor**). Offene Punkte aus seinem
  Durchspielen sind erledigt oder bewusst verschoben.
- **B2 Entscheidungen F1 und F2:** F2 ist umgesetzt. F1 („verborgen lassen“) hat der Autor
  bestätigt oder geändert.
- **B3 main nach beta mergen:** Auf `uebergabe/innenraeume` schon geschehen (20.11.2026). Bei
  einem neuen Commit auf main wiederholen: `git fetch origin main beta`, dann auf einem Zweig von beta
  `git merge origin/main`.
  - Konflikte in Version und docs von Hand lösen. Die Startseite muss „Das Buch ist erschienen“
    mit Thalia, Amazon und ISBN zeigen.
  - Prüfen: `git log HEAD..origin/main` ist leer.
- **B4 Cloudflare (Autor):** Workers & Pages › `schach-von-grund-auf` › Settings.
  - Ist `GRAFIK_TOKEN` für die Produktion (main) eingetragen und gültig? Ohne ihn bricht der Bau
    von main jetzt ab (A4).
  - Build command der Produktion bleibt `npm ci && npm run build`, außer F2 entscheidet für die
    Leserfassung.
  - `NODE_VERSION` 22.
- **B5 Versionsnummer:** in `app/package.json` und `app/package-lock.json` erhöhen (Empfehlung
  0.4.0, A5).
  - Die Paketversion des Spiels folgt von selbst: App-Version plus Hash.
  - Versionsnotizen aus `versionsnotizen_entwurf.md` dort eintragen, wo die App ihre Neuerungen
    zeigt.
- **B6 Prüfungen:**
  - `npm run pruefen`, `npm run build`, `npm run build:veroeffentlichung`.
  - CI ganz grün.
  - Dazu die Leserfassung im Browser: `LESERFASSUNG=1 PLAYWRIGHT_NUR_CHROMIUM=1 CHROMIUM_PFAD=…
    npx playwright test abenteuer-leserfassung` nach `npm run build:veroeffentlichung`.
- **B7 Werkzeug:** `node skripte/pruefe-vor-main.mjs` nach `git fetch origin main` und einem Build
  (im Ordner `app/`). Prüft:
  - Arbeitsstand eingecheckt;
  - die Versionsnummer liegt über der von main;
  - nichts von main fehlt;
  - Spielpaket gebaut, passend zur App-Version und mit echter Grafik.
  Es nennt auch, welche Fassung in `dist/` liegt. Alle Punkte müssen „ok“ sein.
- **B8 Service-Worker-Update:** Nach dem Push wartet `pipeline.wartung` bis zu 15 Minuten, bis
  Cloudflare ausliefert. Dann auf dem Handy die installierte App öffnen (**Autor**):
  - sie meldet „Neue Version“ (`registerType: prompt`);
  - nach dem Tippen zeigt sie die neue Nummer (Einstellungen › Über die App);
  - Daten und Lernstand sind noch da (A6).
  - Ein schon geladenes Spiel meldet auf der Startkarte „neue Version des Spiels“ und lädt nur,
    was sich geändert hat. Maia bleibt im Speicher `maia-1`.
- **B9 Spiel auf main (Autor, iPhone und Android):**
  - `/app/#abenteuer` öffnen, Spiel laden, Einleitung bis ins Wohnzimmer.
  - Eine Partie und ein Rätsel spielen. Je nach F2 gibt es keine Testleiste.
  - Flugmodus an, App neu öffnen, weiterspielen.
- **B10 Nachher:**
  - `docs/FORTSCHRITT.md` und `docs/ENTSCHEIDUNGEN.md` nachtragen.
  - Erledigte Testpunkte aus `docs/AUFGABEN_AUTOR.md` löschen.
  - `docs/spiel/31_Veroeffentlichung.md` (rechtliche Punkte, Sensibilitätslesung J6) gilt weiter
    für die Veröffentlichung des Spiels an alle Leser, nicht für diesen Schritt allein.

## Fragen an Hauptchat und Autor

- **F1 Sichtbar oder verborgen?** Entscheidung des Hauptchats (20.11.2026): verborgen lassen; geht
  als Rückfrage mit dieser Empfehlung an den Autor. Soll das Spiel mit dem Schritt nach main für Leser sichtbar sein
  oder weiter nur über `#abenteuer` und das Adminmenü erreichbar?
  - **Empfehlung: verborgen lassen**, bis die offenen Punkte zur Veröffentlichung in
    `31_Veroeffentlichung.md` geklärt sind: Sensibilitätslesung J6, Lizenzen L4 und L5, Prüfung
    der Datenschutzerklärung.
  - Danach eine Karte auf „Spielen“ auch ohne Paket („Schach-Abenteuer: das Spiel zum Buch,
    einmal 216 MB laden“). Das ist ein kleiner Schritt in `Abenteuerkarte.tsx`.
  - Noch nicht umgesetzt, weil es die Veröffentlichung betrifft (Regel 9, Ausnahme).
- **F2 Testleiste auf main:** **Umgesetzt** (Entscheidung des Hauptchats, 20.11.2026).
  - Die Testleiste und „Bestehen“ und „Verfehlen“ erscheinen in der Fassung des Autors nur auf
    einem Gerät, auf dem die Aufgabenseite einmal geöffnet wurde. Das merkt sich das Gerät im
    Gerätespeicher unter `svga.autorgeraet` (`app/src/autor/autorgeraet.ts`, `testknoepfeAn` in
    `abenteuer/anbindung/testende.ts`).
  - Leser auf main sehen sie nie. Der Autor sieht sie nach einmal drei Sekunden auf „Profil“, auf
    main wie auf beta. „Alle Daten löschen“ entfernt den Merker mit.
  - Die Oberflächentests setzen den Merker in `ladeAbenteuerpaket` (`alsAutorgeraet`).
  - Rückbau: `testknoepfeAn` wieder auf `!__VEROEFFENTLICHUNG__`.
