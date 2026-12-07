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

Dazu misst `app/tests/e2e/abenteuer-zeitlupe.spec.ts` mit `ABENTEUER_ZEITLUPE=1` das Tempo nach
einem Kartenwechsel bei gedrosselter CPU.
