# Messlauf „Maia ab dem ersten Zug in Abbildungen“

Stand 4.12.2026 · Messskript `app/src/engine/maia-frueh.messung.ts` (nicht in `npm run pruefen`) ·
Anlass: Änderung von `vorMaiaBereich` in `app/src/engine/maia.ts` (Befund 18.11.2026, Abb. 8.2)

## Kurz gesagt

- **Die Eichung passt, keine Korrektur nötig.** Mit der neuen Regel spielen die Stufen in den
  ersten zehn Halbzügen einer Partie aus einer Abbildung etwas genauer als mit der alten: mittlerer
  Verlust 8 bis 20 Centipawn weniger (Stufe 6 unverändert), Patzerquote höchstens 3 Prozentpunkte
  niedriger.
- **Die neue Regel bringt die Abbildungen näher an die Eichung, nicht weiter weg.** Der Zahlensatz
  „mit Maia“ (`engine/botstaerke-maia-daten.ts`) ist an Partien ab der Grundstellung gemessen, in
  denen Maia ab Halbzug 10 in jedem Mittel- und Endspielzug mitwählt. Mit der alten Regel spielten
  die Bots die ersten fünf Züge einer Abbildung (Mittel- oder Endspiel) ohne Maia, also in der
  Stärke des Zahlensatzes „ohne Maia“; der Unterschied von gut 200 Elo-Äquivalent passt zu den
  etwa 200 Elo, die Maia laut Plan C (25.10.2026) ab Stufe 4 ausmacht.
- **Partien ab der Grundstellung sind nicht betroffen:** In 640 Zügen der Stichprobe (Halbzug 2
  bis 11) stand nie eine Stellung mit weniger als 28 Steinen vor Halbzug 10; alte und neue Regel
  spielten Zug für Zug gleich.

## Vorgehen

- **Startstellungen:** alle Abbildungen aus `app/public/daten/de/a1/kap*.json`, in denen sich die
  Regeln unterscheiden (spielbar, vor Halbzug 10 laut FEN, unter 28 Steinen): 219 Stellungen,
  vom Mattbild mit wenigen Steinen bis zum Mittelspiel. Dazu acht Grundstellungs-Partien nach den
  Anfängen der Stufenmessung (1. e4 e5, 1. d4 d5 usw.).
- **Spieler:** Stufen 2, 4, 6 und 8 mit Zusatzfehlern und Maia („Nm\*“ der Stufenmessung), beide
  Seiten dieselbe Stufe, Schnellschach, ohne Praxisbuch. Je Startstellung und Stufe zehn
  Halbzüge, einmal mit der alten Regel (Maia vor Halbzug 10 immer aus) und einmal mit der neuen
  (aus nur mit mindestens 28 Steinen).
- **Gepaart:** Beide Regeln bekommen dieselbe Zufallssaat, und die Engine-Analysen der Zugwahl
  werden zwischengespeichert, sodass beide Regeln dieselben Kandidaten sehen. Unterschiede kommen
  damit nur aus der Maia-Karte. Die alte Regel entsteht ohne Eingriff in die App: Die
  Maia-Laufzeit wirft vor Halbzug 10 einen Fehler, und `maiaabfrage` wählt dann wie in der App
  ohne Maia (je Regel eine eigene Laufzeit, weil `maiawerte` Ergebnisse je Laufzeit merkt).
- **Bewertung:** Stockfish 17.1 (nativ, Tiefe 14) bewertet jede Stellung vor und nach dem Zug.
  Verlust = Wert vorher minus Wert nachher aus Sicht des Ziehenden, Werte auf ±10 Bauern gekappt
  (Matt zählt als 10). Patzer ab 3 Bauern Verlust, Fehler ab 1 Bauer. Die Bots rechnen mit
  derselben nativen Engine wie die bisherigen Messläufe (`MESSUNG_ENGINE_PFAD`).
- **Umfang:** 16 582 bewertete Züge, gut 2000 je Stufe und Regel, vier Läufe parallel in etwa
  zwölf Minuten. Rohdaten nur lokal in `buch/arbeit/maia-frueh/`.
- **Elo-Äquivalent:** Aus den vier Stufen mit alter Regel eine Gerade ln(Verlust) gegen die
  gemessene Elo-Zahl mit Maia (733, 1323, 1834, 2166): Der mittlere Verlust halbiert sich etwa
  alle 970 Elo. Der Unterschied je Stufe ist ln(neu/alt) durch die Steigung; das 95-%-Intervall
  kommt aus einem Bootstrap über die Startstellungen.
- Aufruf (im Ordner `app/`, je Teil ein Lauf):
  `MESSUNG_ENGINE_PFAD=<stockfish> MESSUNG_STUFEN=2,4,6,8 MESSUNG_TEIL=0/4 npx vitest run --config vitest.messung.config.ts src/engine/maia-frueh.messung.ts`

## Ergebnis Abbildungen (erste zehn Halbzüge)

| Stufe | Züge alt / neu | Verlust alt (cp) | Verlust neu (cp) | Differenz (95 %) | Patzer alt / neu | Fehler alt / neu | Elo-Äquivalent (95 %) |
| ----- | -------------- | ---------------- | ---------------- | ---------------- | ---------------- | ---------------- | --------------------- |
| 2     | 2039 / 1985    | 132              | 112              | −20 (−36 … −4)   | 17,0 / 14,1 %    | 24,1 / 22,3 %    | +237 (+44 … +451)     |
| 4     | 2037 / 1960    | 89               | 77               | −12 (−22 … −1)   | 10,7 / 9,6 %     | 18,7 / 15,3 %    | +199 (+18 … +405)     |
| 6     | 1979 / 1963    | 62               | 63               | +1 (−9 … +12)    | 7,0 / 7,9 %      | 13,2 / 12,6 %    | −26 (−245 … +222)     |
| 8     | 1999 / 1980    | 47               | 40               | −8 (−15 … 0)     | 4,7 / 4,3 %      | 9,6 / 8,4 %      | +249 (+5 … +529)      |

Weniger Züge mit der neuen Regel: Die kurzen Partien enden öfter vor zehn Halbzügen (153 statt 122
von 876 Partien je Regel; 112 der 153 beginnen mit höchstens acht Steinen und enden schneller mit
Matt oder Remis). Der erste Zug war in knapp der Hälfte der Startstellungen derselbe (88 bis 112
von 219).

## Ergebnis Grundstellung

Alle Stufen: alte und neue Regel gleich (Verlust 123 / 54 / 41 / 25 cp für Stufe 2 / 4 / 6 / 8,
Unterschied 0). Kein Zug der Stichprobe fiel unter die neue Ausnahme; Partien mit fünf oder mehr
geschlagenen Steinen vor Halbzug 10 sind selten.

## Bewertung und Empfehlung

- Die Abweichung je Stufe liegt mit etwa +200 Elo-Äquivalent über der Daumenregel von 100, aber
  **in Richtung der Eichung**: Sie beseitigt den Abschlag, den die alte Regel in Abbildungen
  machte. Gemessen wurde der Zahlensatz mit Maia an Mittel- und Endspielzügen mit Maia; genau so
  spielen die Bots jetzt auch in Abbildungen. Eine Stufenkorrektur für Abbildungen würde die Bots
  dort wieder schwächer machen als ihre angezeigte Zahl.
- Für die ganze Partie ist der Effekt kleiner als in der Tabelle: Nur die ersten fünf Züge je
  Seite unterscheiden sich, danach spielen beide Regeln gleich.
- Die Schwelle von 28 Steinen bleibt: Sie trennt in der Stichprobe Eröffnungen und Abbildungen
  sauber (alle 219 betroffenen Abbildungen unter 28, kein Grundstellungszug darunter).
- **Empfehlung:** keine Änderung. Ohne Maia-Paket gilt weiter der Zahlensatz „ohne Maia“; dort
  ändert die Regel nichts.

## Zwei verworfene Anläufe (für spätere Messungen)

1. Die erste Zufallssaat (Summe aus Stufe, Namenslänge und FEN-Länge) gab beim LCG allen
   Stellungen einer Stufe fast denselben ersten Wurf. Jetzt: Streuwert (FNV-1a) über Saat, Stufe
   und Stellung.
2. Eine gemeinsame Maia-Laufzeit für beide Regeln ließ die alte Regel Karten der neuen aus dem
   Zwischenspeicher von `maiawerte` lesen (Stufen derselben Wertungsklasse). Jetzt: je Regel eine
   eigene Laufzeit. Erkennbar war der Fehler daran, dass einzelne Stufen in allen Stellungen
   denselben ersten Zug spielten.
