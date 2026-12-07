# Woher die Zahlen kommen

## Die App in Zahlen (Version 0.3.143, 7.12.2026)

| Was                                                                        | Anzahl                                                                                                |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Abbildungen des Buches in der App                                          | 765 in 13 Kapiteln (0 bis 12)                                                                         |
| Werkzeuge des Buches                                                       | 34                                                                                                    |
| Trainer                                                                    | 20 (seit 0.3.118 mit Blindschach)                                                                     |
| Kapiteltests                                                               | 12 (Kapitel 1 bis 12), je bis zu 10 Aufgaben, bestanden ab 80 %                                       |
| Abbildungen mit Ziel zum Ausspielen                                        | 175 (107 nach der Tablebase, 68 nach Stockfish)                                                       |
| Vorgefertigte Bots                                                         | 84: 80 in zehn Stufen (acht je Stufe) und 4 Spaß-Bots, alle mit Pixelporträt                          |
| Porträts zur Wahl für Profil und eigene Bots                               | 120 in fünf Altersgruppen, dazu die Porträts besiegter Bots                                           |
| Stufen der Engine                                                          | 10                                                                                                    |
| Stufen der Erfahrung                                                       | 10 (von „Erster Zug“ bis „Meisterplan“)                                                               |
| Texte der Oberfläche                                                       | rund 6 200, auf Deutsch und Englisch mit denselben Schlüsseln                                         |
| Dateien im App-Code (ohne Tests, Messungen und erzeugte Typen, ohne Spiel) | rund 1 220 mit zusammen etwa 152 000 Zeilen                                                           |
| Dazu das Schach-Abenteuer (`app/src/abenteuer/`)                           | rund 480 Dateien mit etwa 59 000 Zeilen                                                               |
| Testdateien neben dem Code (Vitest)                                        | rund 420 für die App und 290 für das Spiel; zusammen 4 918 Komponententests im letzten vollen Lauf    |
| Oberflächentests (Playwright)                                              | 172 Dateien, davon 65 für das Spiel                                                                   |
| Datenformat auf dem Gerät                                                  | Version 12 (neue Felder wie Kapiteltests, Monatsturnier und erster Sieg kamen ohne neue Version dazu) |
| Größenbudget der App                                                       | 35 MB für alles, was die App ausliefert; das Spielpaket wird eigens gezählt                           |

Gezählt am 7.12.2026 mit `find` und `wc` im Ordner `app/src/`. Die Zahlen schwanken mit jeder
Version; die Größenordnung bleibt.

## Gemessene Tabellen

Viele Dateien mit `-daten.ts` am Ende sind Ergebnisse von Messungen und Auswertungen, nicht von
Hand geschrieben:

- **Bot-Stärken** (`botstaerke-daten.ts`, `botstaerke-maia-daten.ts`, `gruppenstaerke-daten.ts`,
  `reinestufen-daten.ts`): Tausende Partien der Bots gegeneinander und gegen Ankerstufen, bewertet
  von Stockfish in Tiefe 18 (Skripte `app/skripte/messe-*.sh`, Auswertung
  `engine/botstaerke.messung.ts`).
- **Menschliches Verhalten** (`menschenprofil-daten.ts`, `zeitnot-daten.ts`, `bedenkzeit-daten.ts`,
  `spielerbereiche-daten.ts`, `zeitklassenabstand-daten.ts`): aus Lichess-Partien echter Spieler.
- **Wahlmodell** (`wahlmodell-daten.ts` aus 180 000 Stellungen von 6 147 Lichess-Partien,
  `wahlmodell-maia-daten.ts` mit Maia aus rund 330 000 Stellungen): wie Menschen einer Wertung
  zwischen mehreren Zügen wählen.
- **Elo-Modell und Vergleiche** (`spiel/elomodell-daten.ts`, `spiel/umrechnung-daten.ts`,
  `spiel/zugklassenvergleich-daten.ts`): aus 77 000 gewerteten Lichess-Partien von 3 900 Spielern;
  seit 0.3.0 alle zehn Zugklassen mit der Regel der App gemessen (`spiel/zugklassen.messung.ts`).
- **Praxisbuch** (`app/public/daten/praxisbuch.json`): ein Monat Lichess-Partien, gezählt je
  Zeitklasse und Stärke.
- **Eröffnungen nach Spielstärke** (`app/public/daten/eroeffnungsbaender.json`): die häufigsten
  Eröffnungen echter Menschen je 200er-Band, aus der Lichess-Datenbank vom September 2026.
- **Praxisfallen** (in `inhalte/de/trainer/falle.json`, Herkunft `praxis`): Köderzüge aus den
  Zählungen des Praxisbuchs, auf die Menschen von 600 bis 1799 häufig mit einem verlierenden Schlag
  antworten, von Stockfish geprüft (`python -m pipeline.trainer.falle_praxis`). Es sind 4; mehr
  gibt der Baum des Praxisbuchs nicht her.
- **Ziele der Abbildungen** (`inhalte/de/trainer/abbildungsziele.json`): „Gewinne“, „Halte Remis“
  oder „Setze matt in N“, bis sieben Steine nach der Lichess-Tablebase, sonst nach Stockfish in
  zwei Tiefen, die übereinstimmen müssen (`python -m pipeline.trainer.abbildungsziele`).
- **Stärke der Variantenbots** (`spiel/varianten/variantenstaerke.ts`): gemessen am 4.12.2026,
  beschrieben in `docs/MESSUNG_VARIANTENBOTS.md`.

Wie diese Zahlen entstanden sind und warum, steht in `docs/ENTSCHEIDUNGEN.md`.

---

Zurück zur [Übersicht](README.md) · Diese Seite bearbeiten: auf GitHub oben rechts das Stift-Symbol.
