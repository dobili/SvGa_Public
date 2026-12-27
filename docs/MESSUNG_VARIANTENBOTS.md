# Messung der Variantenbots (4.12.2026, Zweig eichung-variantenbots)

Die Gegner in den Regelvarianten des Schach-Abenteuers ziehen über Fairy-Stockfish. Ihre Staffel
war ungemessen. Diese Messung eicht sie je Ziel-Elo für Drei-Schach (`3check`), Atom (`atomic`),
König der Hügel (`kingofthehill`), Räuber (`antichess`) und Ente (`duck`). Rohdaten und Protokolle
liegen nur lokal unter `buch/arbeit/variantenbots/` (je Variante eine JSONL-Zeile je Partie).

## Vorgehen

- **Engine:** dieselbe einkernige Fairy-Stockfish wie in der App
  (`app/public/engine-varianten/fairy-stockfish-einkernig.*`), in Node über die Anbindung der App
  (`engine/fairyEngine.ts` mit einem Node-Worker). Regeln und Partieende: ffish (`ffish-es6`), im
  Entenschach die Regeln der App (`abenteuer/varianten/ente.ts`) mit dem echten Entenbot.
- **UCI_Elo:** Die Engine kennt `UCI_LimitStrength`/`UCI_Elo` (500 bis 2850). Die Zahl ist aber nur
  für normales Schach geeicht und setzt intern auch nur das Skill Level; für Varianten taugt sie
  nicht als Referenz.
- **Partien:** Bots gegeneinander und gegen einen Zufallsspieler, Farben im Wechsel, höchstens 300
  Halbzüge (dann Remis), insgesamt 2 320 Partien in den vier Varianten und etwa 230 im Entenschach.
  Rechenzeit wie in der App (alte Bots 600 ms, Ente 400 ms; neue Bots Tiefe begrenzt, Notanker
  1 500 ms). Etwa 60 Minuten auf vier Kernen.
- **Elo:** Bradley-Terry über alle Partien einer Variante (je Paarung ein gedachtes Remis gegen
  Ausreißer), verankert wie die Schachstufen: Der Zufallsspieler hat 380 (`engine/stufen.ts`: fast
  zufällig, 1x100, etwa 390). Die Elo einer Variante ist also der Abstand zum Zufall in Partien
  der Bots. Im Entenschach schlägt der Anker einen König, der zu schlagen ist (reiner Zufall lässt
  ihn stehen und verliert gegen jeden; er liegt bei etwa 160).
- **Zugqualität:** Ein Schiedsrichter (Fairy-Stockfish, Tiefe 8; Ente Tiefe 2) bewertet jede
  Stellung. Verlust je Zug in Centipawns (Werte auf ±10 Bauern begrenzt), Patzer ab 3 Bauern.
  Der Verlust hängt stark vom Gegner ab (gegen schwache Gegner wird es wild) und dient nur als
  Nebenzahl.
- **Genauigkeit:** 16 bis 98 Partien je Bot, Standardfehler etwa 60 bis 120 Elo.
- **Messskript:** `app/src/spiel/varianten/variantenbots.messung.ts` (nicht in `npm run pruefen`;
  Aufruf im Dateikopf). Spieler: `Z` Zufall, `A<elo>` alte Formel, `N<stufe>` Grundleiter,
  `V<elo>` neue Formel, `EA`/`EN` alter/neuer Entenbot.

## Befund vorher (bis 0.3.97)

Skill Level von Fairy-Stockfish aus der Elo (unter 600 bis −20, Tiefe 1 bis 9). Skill Level wählt
(wie in Stockfish) immer unter den vier besten Zügen der Suche; auch auf −20 und Tiefe 1 stellt
der Bot kaum etwas ein. Folge: Der schwächste Bot (300) lag schon bei 480 bis 910, die Stufen
sprangen um bis zu 490 Elo (Drei-Schach 500 → 700), und oben war die Reihenfolge nicht monoton
(Atom und Hügel: 1300 stärker als 1600). Ente, Tandem und Nebel spielten in jeder Stufe mit voller
Tiefe unter den vier besten Zügen (nur der Spielraum änderte sich): Im Entenschach lagen alle
Stufen von 500 bis 1600 zwischen etwa 800 und 1600, ohne Ordnung.

## Tabelle: gemessene Elo je Ziel-Elo

| Variante    | Fassung | 300/400 | 500  | 700  | 900  | 1100 | 1300 | 1600 |
| ----------- | ------- | ------- | ---- | ---- | ---- | ---- | ---- | ---- |
| Drei-Schach | vorher  | 911     | 1218 | 1705 | 1952 | 2082 | 1998 | 2308 |
| Drei-Schach | nachher | 357     | 472  | 677  | 785  | 1025 | 1235 | 1431 |
| Atom        | vorher  | 553     | 920  | 1320 | 1418 | 1465 | 1786 | 1745 |
| Atom        | nachher | 412     | 502  | 605  | 948  | 1219 | 1382 | 1809 |
| Hügel       | vorher  | 828     | 980  | 1375 | 1566 | 1701 | 1866 | 1818 |
| Hügel       | nachher | 439     | 593  | 703  | 943  | 1152 | 1350 | 1633 |
| Räuber      | vorher  | 479     | 607  | 725  | 760  | 1255 | 1235 | 1388 |
| Räuber      | nachher | 358     | 425  | 621  | 720  | 1011 | 1368 | 1617 |
| Ente        | vorher  | –       | 791  | –    | 1209 | 1490 | 1588 | 922  |
| Ente        | nachher | 485     | 565  | 727  | 828  | 1108 | 1206 | 1303 |

„vorher“ in der ersten Spalte ist 300, „nachher“ 400 (Ente: 300, gemessen mit 85 statt jetzt 95 %
Anfängerzügen; 500 mit 60 statt 75 %, die neuen Werte liegen zwischen den gemessenen Punkten). Ente
vorher je 4 Partien (sehr unsicher), 1600 vorher lag gegen nachher 1600 klar zurück.

Zugqualität nachher (Verlust cp / Patzer je 100 Züge), Beispiel Hügel: 400 565/53, 500 463/47,
700 370/39, 900 232/27, 1100 209/23, 1300 181/21, 1600 126/16. Räuber: 446/44 bis 85/10. Rechenzeit
je Zug auf dem Messrechner (etwa dreimal so schnell wie ein Handy): bis 1300 unter 40 ms, 1600 im
Räuberschach 455 ms, in Atom 230 ms.

## Änderungen

- **Neue Wahl der Variantenbots** (`app/src/spiel/varianten/variantenstaerke.ts`, eingebunden in
  `ui/komponenten/partie/variantenbotzug.ts`): wie die geeichten Schachstufen. Die Engine bewertet
  in begrenzter Tiefe alle legalen Züge (MultiPV, ab Tiefe 8 die besten acht), der Bot wählt
  gewichtet mit (1 + Verlust/tau)^(−1). Die **Grundleiter** (`GRUNDLEITER`) übernimmt Tiefe und tau
  der Schachstufen und mischt unter Stufe 300 zufällige Züge bei (Stufe 0: nur Zufall).
  **Je Variante** bildet `VARIANTENSKALEN` die Ziel-Elo auf eine Leiterstufe ab, aus der
  gemessenen Leiter (`N100` bis `N2400`). Dieselbe Leiterstufe ist in Drei-Schach und Atom viel
  stärker (ein Schach, eine Explosion entscheidet sofort), im Räuberschach schwächer (Schlagzwang;
  auch Zufall verliert dort langsam). Rennen (damals ungemessen, seit 27.12.2026 eigene Skala, unten) nahm die Skala des Hügels, die dem
  Schach am nächsten kommt; Falke und Bison und Drache sind seit 13.12.2026 gemessen (unten). Rechenzeit 1 500 ms als Notanker (vorher 600 ms).
- **Ente, Tandem, Nebel** (`abenteuer/varianten/botwahl.ts`, `STAFFEL_SONDERFORMEN`): je Elo Zahl
  der Varianten, Spielraum, Suchtiefe (neu, über den Zugbewerter an Fairy-Stockfish bzw. die
  App-Engine) und Anteil der Anfängerzüge (neu): Ente irgendein Zug mit der Ente irgendwo
  (`entenbot.ts`, `anfaengerzug`), Nebel und Tandem ihr Notplan (wertvollsten Stein schlagen,
  sonst irgendein Zug). 300 Elo: 95 % Anfängerzüge, 700: 35 %, ab 1300 keine. Im Entenschach
  gemessen; Tandem und Nebel folgen derselben Staffel ungemessen.
- **Grenzen:** Ente oben ist durch die Rechenzeit von 400 ms gedeckelt (1600 und 2000 liegen
  beide bei etwa 1250 bis 1300). Drei-Schach 1600 liegt mit 1431 etwas unter, Atom 1600 mit 1809
  etwas über dem Ziel; beides innerhalb von zwei Standardfehlern bei 16 Partien.
- **Tests:** `app/src/spiel/varianten/variantenstaerke.test.ts` (Monotonie je Variante: nie
  flacher, nie mehr Zufall bei mehr Elo; Ränder; Stützpunkte; Zufallsanteil bis 500 Elo; Staffel
  der Sonderformen monoton; Anfängerzug nur mit Anteil).

## Für Kinder

Mit der neuen Staffel liegen die Bots für 400 und 500 Elo in allen Varianten nahe am
Zufallsspieler (360 bis 590): Sie ziehen meist zufällig und sehen nichts voraus.
Ein Kind mit 400 bis 700 Elo im Schach kann sie schlagen; vorher lag schon der schwächste Bot bei
etwa 500 bis 900.

## Nachtrag 13.12.2026: Falke und Bison, Drache

Anlass: Der Spiel-Chat baut je vier wiederholbare Gegner mit Versatz zur Abenteuerwertung
(Rückfrage des Autors). Beide Varianten nahmen bis dahin die Skala des Hügels. Messung wie oben,
Leiter `N100` bis `N2400`, 16 Partien je Paarung (18 Paarungen), Schiedsrichter Tiefe 8. Der
Messlauf lädt für `drache` den eigenen Abschnitt der variants.ini.

| Stufe | Hügel (Annahme) | Falke und Bison (`seirawan`) | Drache (`drache`) |
| ----- | --------------- | ---------------------------- | ----------------- |
| N300  | 513             | 588                          | 457               |
| N500  | etwa 660        | 787                          | 546               |
| N700  | etwa 810        | 1008                         | 683               |
| N900  | 961             | 1208                         | 848               |
| N1100 | 1144            | 1410                         | 1130              |
| N1300 | 1257            | 1701                         | 1328              |
| N1600 | 1446            | 2067                         | 1639              |
| N2000 | 1702            | 2414                         | 2100              |

- **Falke und Bison** spielte auf derselben Stufe 170 bis 450 Elo stärker als angenommen (mehr
  Figuren, mehr Taktik, der Schwächere verliert schneller). Ein Gegner mit Ziel 1200 lag bisher
  bei etwa 1370. Jetzt eigene Skala.
- **Drache** lag nahe an der Annahme (unten etwas schwächer, oben etwas stärker). Jetzt eigene
  Skala; N100 (345) lag im Rauschen unter dem Zufallsspieler und fehlt in der Skala.
- **Menschen:** Diese Elo ist ein Abstand unter Bots. Wer die Märchenfiguren nicht kennt, spielt
  anfangs schwächer, als seine Abenteuerwertung sagt. Dafür spielt der Gegner in den ersten fünf
  Partien je Märchenvariante 150 Elo schwächer (`abenteuer/regeln/varianteneingewoehnung.ts`), und
  die Versätze der acht Gegner liegen unsymmetrisch bei −300, −100 (−50), 0, +100.

## Nachtrag 27.12.2026: Königsrennen

Anlass: Varianten kommen schon in Akt 1 vor, Skater Jo spielt Königsrennen. Es nahm bis dahin die
Skala des Hügels. Messung wie oben, Leiter `N100` bis `N2400`, 16 Partien je Paarung (18 Paarungen,
288 Partien), Schiedsrichter Tiefe 8.

| Stufe | Hügel (Annahme) | Königsrennen (`racingkings`) |
| ----- | --------------- | ---------------------------- |
| N100  | etwa 440        | 498                          |
| N300  | 513             | 509                          |
| N500  | etwa 660        | 480                          |
| N700  | etwa 810        | 524                          |
| N900  | 961             | 794                          |
| N1100 | 1144            | 913                          |
| N1300 | 1257            | 1176                         |
| N1600 | 1446            | 1355                         |
| N2000 | 1702            | 1894                         |
| N2400 | 2041            | 2199                         |

- **Unten fast Zufall:** `N100` bis `N700` liegen dicht beieinander, die Partien dauern im Mittel 160
  bis 240 Halbzüge. Nichts verliert sofort, und ohne Vorausschau läuft kein König zielstrebig.
- **In der Mitte zu schwach:** Ein Gegner mit Ziel 800 spielte bisher wie etwa 520. Jetzt eigene Skala.
- **Eingewöhnung für alle Regelvarianten:** Drei-Schach, Atom, Hügel, Rennen und Räuber bekommen in
  den ersten fünf Partien denselben Abschlag von 150 Elo wie Drache sowie Falke und Bison.
- **Gegenprobe:** 128 weitere Partien mit der neuen Skala. Ziel 400, 500, 600, 700, 900 und 1100 ergaben
  339, 464, 557, 771, 877 und 1029.

## Nachtrag 27.12.2026: Lehrpartie der ersten Begegnung

Idee des Autors: Bei der ersten Begegnung mit einer Variante schont die Figur den Leser. Eine sehr
niedrige Elo taugt dafür nicht, denn dort zieht der Bot fast nur zufällig. Der Lehrgegner
(`app/src/spiel/varianten/lehrpartie.ts`) wählt stattdessen Züge, mit denen die Stellung nach Plan zum
Leser kippt: bis Halbzug 8 ausgeglichen, bei 30 vier Bauern im Nachteil, ab 60 ganz verloren.

| Variante        | gegen V400 (Sieg / Remis / Niederlage des Schülers) | gegen V600 |
| --------------- | --------------------------------------------------- | ---------- |
| Atomschach      | 15 / 1 / 0                                          | 16 / 0 / 0 |
| Räuberschach    | 22 / 0 / 2                                          | 23 / 0 / 1 |
| Drache          | 9 / 7 / 0                                           | 16 / 0 / 0 |
| Königsrennen    | 3 / 13 / 0                                          | 11 / 5 / 0 |
| Falke und Bison | 5 / 11 / 0                                          | 15 / 1 / 0 |

- V400 zieht selbst fast zufällig. Die Remis entstehen, weil dieser Schüler weder mattsetzt noch
  ins Ziel läuft (Abbruch nach 300 Halbzügen), nicht weil der Lehrgegner sich wehrt.
- Suchtiefe 6, höchstens etwa 30 ms je Zug. Mit Tiefe 2 gewann der Lehrgegner im Räuberschach noch
  12 von 48 Partien (Schlagzwang), mit Tiefe 6 noch 5 von 96.
