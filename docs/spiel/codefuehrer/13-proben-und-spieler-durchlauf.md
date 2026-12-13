# Codeführer: Proben und Spieler-Durchlauf

Die Gesamtsimulation spielt die Logik des Spiels durch, aber ohne Bildschirm. Ob man eine Figur
wirklich erreicht, ob ein Knopf erscheint, ob die Kamera zeigt, was der Text sagt, sieht man nur im
echten Spiel. Dafür gibt es seit dem 18.11.2026 eigene Läufe mit Playwright im Browser. Sie spielen
nur mit den Eingaben eines Spielers: Steuerung, Aktionsknopf, Dialogknöpfe, Brett per Antippen. Kein
Wert im Spielstand wird von Hand gesetzt.

## Wo der Code liegt

- `app/tests/durchlauf/`: alle Läufe und ihre Bausteine (Welt lesen, Wege suchen, Fenster
  bedienen, Partien und Runden spielen, messen).
- `app/playwright.durchlauf.config.ts`: eigene Einstellung, getrennt von den gewöhnlichen
  Oberflächentests. Diese Läufe dauern lange und laufen nie in CI.
- Vorher `npm run build`; für Bilder des Spiels mit dem privaten Paket. Den Pfad zum Browser nennt
  `CHROMIUM_PFAD` (siehe Arbeitsumgebung in `CLAUDE.md`). Fotos und Berichte bleiben lokal.

## Stände aus der Simulation

Viele Läufe beginnen nicht beim Dachboden, sondern mit einem Stand, den die Gesamtsimulation
erspielt hat:

- `node pipeline/abenteuer/aktstand.cjs --akt 2|3|4 --ziel DATEI.json` (oder `--bis VARIABLE`).
- `node pipeline/abenteuer/blickstaende.cjs --ziel ORDNER`: ein Stand je Blickpunkt.
- `app/tests/durchlauf/simstand.ts` macht daraus einen Spielstand der App.

## Spieler-Durchlauf

`durchlauf.spec.ts` spielt das ganze Spiel und misst je Akt Spielzeit, Lesemenge, Partien und
Ladezeiten. Er läuft in Etappen: Der Browser behält sein Profil in `DURCHLAUF_ORDNER`, jeder
Aufruf spielt `DURCHLAUF_MINUTEN` weiter. Einstellungen:

- `DURCHLAUF_STAND=DATEI` beginnt bei einem Aktstand.
- `DURCHLAUF_FORMAT=quer` spielt im Querformat.
- `DURCHLAUF_SPIELER=schwach` verliert jede Partie und Runde beim ersten Versuch, so zeigt sich,
  ob jede Niederlage einen Weg weiter hat.
- `DURCHLAUF_SPIELER=eilig` tippt doppelt, nimmt die erste Antwort, bricht Läden und Tagebuch ab
  und dreht nach Kartenwechseln um; eine Wache (`wache.ts`) meldet dabei Wettläufe im Code.
- `DURCHLAUF_NUR_HAUPTQUEST=1` geht gleich zur nächsten Hauptquest.
- Seit Dezember: `DURCHLAUF_NACH_ABSPANN=1` spielt nach dem Abspann weiter, `DURCHLAUF_NUR_ORT=…`
  folgt nur Zielen in einem Ort (`ortssperre.ts`), `DURCHLAUF_OHNE_PFEIL=1` steuert Ziele der
  Hauptquest nur an, wenn gelesene Zeilen sie nennen, sonst meldet er „verloren“ (`ohnepfeil.ts`,
  Grundsatz R43), `DURCHLAUF_REISEPLAN=…` reist mit der Monatskarte der Reihe nach in Städte
  (`reise.ts`).

## Spielprotokoll und Szenenkarten

Seit dem Spieltest P1 (7.12.2026) schreibt der Durchlauf mit `DURCHLAUF_PROTOKOLL=ORDNER` ein
Protokoll (`protokoll.ts`, `protokolltypen.ts`): je Dialogzeile ein Foto 390 × 844, Sprecher,
Karte, Figuren im Ausschnitt mit Feld und Blick (aus `oberwelt/protokollhaken.ts`), Uhr, Licht,
Questschritt und Antwort; je Partie Stellung und Züge; je Kartenwechsel die Dauer.
`node app/skripte/szenenkarten.mjs ORDNER ZIEL [--akt N]` macht daraus je Szene eine Markdown-Karte
mit 2 bis 3 Fotos, den Zeilen, den Anwesenden und den letzten drei Szenen in einem Satz. Ein
Modell sieht nur diese Karten an und prüft sie nach der Prüfliste `docs/spiel/MENSCHLICHES_AUGE.md`
(Rechenzeit ist billig, Modellzeit nicht). Fotos und Karten enthalten Paketbilder und bleiben lokal
oder im privaten Repository.

## Proben

Eine Probe prüft eine Stelle oder eine Sorte von Stellen, mit `PROBE_STAND` als Ausgang:

- **Ansprechprobe** (`ansprechprobe.spec.ts`): auf einer Karte jede Figur und jeden
  Dialog-Auslöser aufsuchen und prüfen, ob der Aktionsknopf erscheint.
- **Neuladeprobe** (`neuladeprobe.spec.ts`): mitten im Gespräch neu laden, wieder ansprechen und
  bis zum Ziel weiterspielen.
- **Blickprobe** (`blickprobe.spec.ts`): jeden Blickpunkt ablaufen. Löst er im Vorbeigehen aus,
  erscheint Ambrose neben dem Helden, verschwindet er danach, und kommt nichts doppelt?
- **Gesprächsprobe** (`gespraechsprobe.spec.ts`): ein Gespräch, jede Zeile von Ambrose
  fotografiert.
- **Auftrittsprobe**, **Flohmarktprobe**, **Figurenwahlprobe**: einzelne Fälle aus Befunden des
  Autors (Figur doppelt, Aktionsknopf nach abgebrochener Runde, Heldin und Rivalin mit fehlenden
  Bildern).
- **Ortsereignisprobe** (`ortsereignisprobe.spec.ts`, 9.12.2026): Der Held geht an einen Auslöser
  mit Dialog heran, ohne den Knopf zu drücken; die Quest darf erst nach dem Dialog im Tagebuch
  stehen (`regeln/ortsereignis.ts`).
- **Gehwegprobe** (`gehwegprobe.spec.ts`, Spieltest P7): Der Held geht im Gespräch selbst
  (`#gehe:held>…`); gemessen werden Flackern, Hängen und Nähe zur Begleiterin
  (`oberwelt/gehwegmessung.ts`).
- **Radprobe**, **Radmessung**, **Rennprobe** (9.12.2026): Fahrrad fahren, absteigen, neu laden;
  welche Animation Held und Begleiter beim Gehen und Rennen zeigen (`oberwelt/rennmessung.ts`).
- **Randprobe** (10.12.2026): Mit Begleitern an den Kartenrand und zurück; stehen zwei auf einem
  Feld?
- **Oberflächenprobe** (Spieltest P4): misst bei jeder Dialogzeile und am Brett Überlauf,
  Überlappung, Tippflächen und Platzhalter.

## Fotos aus dem Spiel

Wie etwas aussieht, beurteilt Claude an Fotos aus dem echten Spiel:

- `kartenfoto.spec.ts`: jede Karte und jede Fassung belebt bei Tageslicht, ganz und in
  Ausschnitten in Handygröße.
- `lichtfoto.spec.ts`: dieselbe Stelle zu mehreren Stunden der Spieluhr.
- `tagebuchfoto.spec.ts`: jede Seite des Tagebuchs.
- `tierfoto.spec.ts`: jede Tierart an einer Stelle, wo sie lebt (Liste und Übersichtsseite mit
  `python -m pipeline.abenteuer.pixellab_tierfotos`).
- `verdeckungsfoto.spec.ts`: Sitzende und Liegende mit dem Möbel davor, zu den Stellen der Prüfung
  `verdeckung.py`.
- `verkehrsfoto.spec.ts` (11.12.2026): je Karte mit Verkehr ein Foto nach einer Wartezeit, dazu Halt
  und Zug (`window.__verkehrSofort` lässt das erste Fahrzeug gleich losfahren).

## Hardwaremessung

`hardware.spec.ts` (Spieltest P5) lässt das Spiel in einer Bremsstufe der CPU über Messstrecken
laufen und sichert Bildzeiten, Tempo, Kartenwechsel, Engine-Zeit und Speicher (nur mit
`HARDWARE_STUFE`, nie in CI). `app/skripte/hardware-auswertung.mjs` führt die Stufen zu einer
Tabelle mit Klassen zusammen; Schwellen und Ergebnis in `docs/spiel/HARDWAREMESSUNG.md`.

## Messläufe mit der Engine

Mit Vitest und der echten Engine (`app/vitest.messung.config.ts`) messen eigene Läufe, wie schwer
etwas ist:

- `src/abenteuer/wegsperren.messung.ts`: jede Wegsperre und jede kurze Begegnung gegen einen Bot in
  Lesestärke 800, 1200 oder 1600.
- `src/abenteuer/kartenwert.messung.ts`: wie viel Spielkarten im Clubkampf helfen, als Grundlage für
  die Abstimmung der Karten.
- `src/abenteuer/besprechung.messung.ts`: Partiebesprechungen echter Partien.
- `src/abenteuer/vorratspartien.messung.ts`: Partien App-Bot gegen App-Bot für den Stellungsvorrat
  der kurzen Partieformen.
- `src/abenteuer/ansagen.messung.ts` (8.12.2026): Spielt ein Gegner so, wie er es im Dialog
  ankündigt? Je Gegner aus `inhalte/abenteuer/ansagen.json` Partien gegen einen Leser, Ergebnis je
  Ankündigung „erfüllt“ oder „VERFEHLT“.
- `src/abenteuer/regeln/aufholen.messung.ts`: wann die Abenteuerwertung mit und ohne Aufholmodus
  die wahre Stärke trifft.

## Spieltest-Prüfungen in der Pipeline

Zum Spieltest vom 7.12.2026 gehören Prüfungen auf den Daten, je mit einem Punkt der Prüfliste
`docs/spiel/MENSCHLICHES_AUGE.md` (Seite „Werkzeuge: Spieltest (menschliches Auge)“): `tueren.py`
(B5 Tür ohne Ziel), `anfassbares.py` und `ansehdinge.py` (B6 bedienbar aussehende Dinge haben einen
Ansehen-Satz), `gegenstandswechsel.py` (X3), `tierort.py` (X4), `fassungsfiguren.py` (X16),
`anrede.py` (G12 du oder Sie je Figurenpaar), `zweitloesung.py` (Rätsel mit zweiter Lösung, mit
Stockfish), `stellungspruefung.py` (Stellungen legal, Seite am Zug passt zum Text),
`schachbegriffe.py` (S7). Gemeinsame Datenzugriffe in `spieltest_daten.py`; die Läufe auf der
Simulation stehen im Codeführer „Simulation und Lesefassung“.

Dazu misst `app/tests/e2e/abenteuer-zeitlupe.spec.ts` mit `ABENTEUER_ZEITLUPE=1` das Tempo nach
einem Kartenwechsel bei gedrosselter CPU.
