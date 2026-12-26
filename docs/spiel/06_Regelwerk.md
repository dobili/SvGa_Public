# Schach-Abenteuer – Regelwerk (Schritt 2)

Stand: 07.11.2026, Helfer mittel-2. Grundlage: `01_Konzeptsammlung.md` (Entwurf Regelwerk), `02_Pruefung_Vorschlaege_Projektplan.md` (Abschnitte 2.7 und 5), `04_Architektur.md` (Abschnitte 3 bis 5), `ENTSCHEIDUNGEN.md` (A2, A5, A6, A7, A8, B1, B2, C1, C3, C6, C7), die Verträge in `app/src/abenteuer/schnittstelle/` und die Beispieldaten in `inhalte/abenteuer/`. Es gilt als abgesegnet, solange der Autor nicht widerspricht (CLAUDE.md, Regel 9).

Grundsatz (Konzept): Es wird immer reguläres Schach gespielt. Hilfen ändern Informationen, Züge oder die Startstellung, nie die Zugregeln. Gegner werden nie heimlich geschwächt; jede Schwächung ist vor der Partie sichtbar.

Jede Regel hat eine Kennung (R1, R2 …). Code und Tests nennen sie im Kommentar („Regel: Regelwerk R12, Clubnadel aus Karten“). Zahlen, die nach den Testpartien des Autors noch wandern dürfen, sind als **Startwert** markiert; sie stehen später an einer Stelle im Code (`gegnerstaerke.ts`, `clubnadel.ts` usw.) als benannte Konstanten.

## Begriffe

| Begriff      | Bedeutung                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| A            | Aktuelle Wertung des Lesers für das Abenteuer (R2)                                                                               |
| E            | Eingangswertung beim Start des Abenteuers, nach 10 Partien eingefroren (R3)                                                      |
| Z            | Zielstärke (Ziel-Elo) eines Gegners für eine bestimmte Partie (R4, R5)                                                           |
| s            | Stufe der Engine der App, 1 bis 10 (`engine/stufen.ts`), geeicht auf 300 · s Elo                                                 |
| h            | Fehlerhäufigkeit der Partieeinstellung, 1 = wie Menschen der Stufe                                                               |
| Begegnung    | Ein Versuch gegen einen Gegner, mit eigener Kennung `ort.name.n`; ein Wiedereinstieg gehört zur Begegnung, aus der er hervorgeht |
| Ganze Partie | Format `partie` aus der Grundstellung oder mit Vorgabe                                                                           |
| Clubkampf    | Ganze Partie gegen den Clubchef um die Clubnadel                                                                                 |

## 1. Spielstärke

### R1 Ablauf der Stärkeberechnung

Vor jeder Partie rechnet eine reine Funktion in dieser Reihenfolge:

1. Bezugswert nach Rolle (R4): A oder E.
2. Zielstärke Z = Bezugswert + Versatz des Profils (`Gegnerprofil.staerke`) + Post-Game-Aufschlag (R10) + Liga-Aufschlag (R22).
3. Stufe s und Grundhäufigkeit h₀ aus Z (R6).
4. Stufe je Phase = s + `phasenversatz` der Phase, begrenzt auf 1 bis 10 (R7).
5. Zustandsfaktor f aus „abgelenkt“ und „überheblich“ (R8, R9).
6. h = h₀ · f, begrenzt auf 0,5 bis 2,5 (R7).

Ergebnis ist ein `Gerechnetestaerke` (zielElo = Z, stufenJePhase, haeufigkeit = h), das der `Partieauftrag` trägt.

### R2 Aktuelle Wertung A

- A ist die **Abenteuerwertung** im Spielstand, nicht direkt die Wertung der App. Grund: Story-Partien zählen nicht für die Elo-Wertung der App (Entscheidung A2). Ein Kind, das nur das Abenteuer spielt, hätte sonst eine Wertung, die nie steigt, und die Straßengegner würden nie stärker. Seit 8.12.2026 (Wunsch des Autors, mit dem App-Chat abgestimmt) zählen Partien gegen **Bots der App** (Herausforderer, `gegner.json` `staerke.art` „bot“) auch für die Wertung der App, wenn sie ganz aus der Grundstellung ohne mittlere oder starke Karte gespielt werden (R37, `regeln/appwertung.ts`); Story-Gegner bleiben draußen.
- Start: A = Wertung der App in Schnellschach (`Appdienste.wertung`, Kette „rapid“; bis 8.12.2026 der letzte Punkt jeder Zeitklasse), wenn vorhanden; sonst **600** (`A_START`) oder der Wert der Selbsteinschätzung im ersten Gespräch mit Ambrose (R2a). Die Schätzung aus den Zügen wirkt in den ersten zehn Partien (R2c).
- Nach jeder gewerteten Partie der App: A += Änderung der Schnellschach-Wertung der App seit dem letzten Lesen (`mitAppWertung`, beim Aufbau der Oberwelt und bei jedem Schreiben des Spielstands in der Oberwelt, damit eine im Hintergrund ausgewertete Partie gegen einen Bot der App bald ankommt). Liest das Spiel zum ersten Mal eine App-Wertung und hat noch keine Story-Partie für A gezählt, übernimmt A sie ganz (ersetzt den Startwert).
- Nach jeder Story-Partie, die R38 als „zählt für A“ einstuft, außer einer Partie gegen einen Bot der App, die die App in Schnellschach wertet (sie zählt für A nur über `mitAppWertung`, sonst doppelt; wertet die App sie in Blitz oder Klassisch, rechnet A sie wie bisher selbst, weil `mitAppWertung` nur die Schnellschach-Kette liest): A += K · (S − W), mit S = 1 / 0,5 / 0 für Sieg / Remis / Niederlage, W = 1 / (1 + 10^((Z − A) / 400)), K = 32 in den ersten 10 solchen Partien und im Aufholmodus (R2b), sonst 20 (wie `spiel/wertung.ts`). Z ist die Zielstärke **vor** dem Zustandsfaktor.
- A ist nie kleiner als 100 (`A_MIN`).
- Umsetzung (Schritt 8h, `regeln/wertung.ts`): Felder im Spielstand `wertung` (A), `appWertungZuletzt` (zuletzt gelesene App-Wertung, null ohne), `wertungPartien` (für A gezählte Story-Partien, steuert K) und `laufendeWertung` (Zielstärke Z vor dem Zustandsfaktor, ob die Partie nach R38 zählt, sichtbarer Zustand; beim Start gesetzt, beim Rückweg gelesen). Straße, Clubmitglieder und Aufgabenrunden rechnen mit A; das Tagebuch zeigt A als „Deine Spielstärke im Abenteuer“.

### R2a Selbsteinschätzung im ersten Gespräch (Wunsch des Autors, 7.12.2026; kindgerecht seit 8.12.2026)

- Beim ersten Gespräch auf dem Dachboden (`maple-falls-dachboden.ink`, Knoten `ambrose_fragt`) stellt Ambrose Fragen und legt eine Probe aufs Brett. Seit 26.12.2026 (Wunsch des Autors) stehen bei den Wissensfragen auch falsche Antworten, die richtige an wechselnder Stelle, aber unter den ersten zwei (im kleinen Querformat sind nur zwei sichtbar). Wer „Ja.“ auf „Kennst du die Regeln?“ antwortet, bekommt die Prüffrage „Wie schlägt der Bauer?“: richtig → weiter; falsch oder „Weiß ich nicht.“ → Erklärung und Regelmenü wie bei „Ein bisschen.“ (Start 500). Die Rochade-Frage gibt keine Punkte, eine falsche Antwort bringt nur die Erklärung.
  1. „Was heißt ‚en passant‘?“ – richtig („Ein Bauer schlägt einen, der eben zwei Felder zog.“) 1, falsch oder „Weiß ich nicht.“ 0.
  2. „Gegen wen spielst du?“ – „Kaum gegen andere.“ (0) / „Gegen Freunde, Familie oder den Computer.“ (1, auch Schach-AG) / „Online gegen Menschen, mit Wertung.“ (2) / „Im Verein, mit DWZ oder Turnieren.“ (3).
  3. Probe am Brett als Aufgabenrunde mit fester Aufgabe (`runden.json`, `aufgaben`, `einmal`): erst `mapleFalls.ambroseMatt` (Grundreihenmatt in einem Zug, `taktik-l-gBG5o`, FEN `6k1/2p3pp/p1q5/3R4/4rr2/1Q5P/PP3PP1/6K1 w - - 0 25`, Lösung Td8#), nur wenn gelöst dann `mapleFalls.ambroseGrundreihe` (Matt in zwei, `taktik-l-hxAD8`, FEN `1R3rk1/2Q2ppp/4p3/8/P7/4n2P/6PK/5q2 w - - 5 38`, Lösung Txf8+ Kxf8 Dd8#). Beide Stellungen haben genau eine Lösung (python-chess, `pipeline/tests/test_abenteuer.py`). Keine gelöst 0, eine 2, beide 4 Punkte. Wer einen Hinweis holt, bekommt die Aufgabe nur halb (`mitHilfe`, nicht bestanden); Proben haben kein „Noch einmal“, bringen keine Münzen, zählen nicht für das Tagesrätsel und nicht für die Sammlung. Eine abgebrochene Probe bietet das Brett wieder an (`probeOffen`, Knoten `probe_fortsetzen`).
- Summe 0 bis 8 → Startwert von A und E (`STAERKE_JE_PUNKTE`, `regeln/selbsteinschaetzung.ts`): 0 und 1 → 600, 2 → 700, 3 → 800, 4 → 900, 5 → 1000, 6 → 1100, 7 → 1300, 8 → 1500. Spielertypen: Kind mit Opa (0/1/0) 600, Schach-AG (0–1/1/eine Aufgabe) 800 bis 900, online (1/2/eine) 1000, Verein Jugend und Erwachsene (1/3/beide) 1500. Ohne gelöste Aufgabe höchstens 1000 (es sind dann höchstens 4 Punkte, also 900). Ink ruft `schaetzeStaerke(punkte)` im Knoten `probe_schluss` vor `beginnePartie`; die Punkte stehen auch in der Dialogvariable `selbsteinschaetzung` (−1, solange nicht gefragt).
- Starke Leser (25.12.2026): Wer „Online …“ oder „Im Verein …“ antwortet **und** beide Aufgaben löst, bekommt eine dritte, schwere Aufgabe (`mapleFalls.ambroseSchwer`, `lichess:2ybqN`, Lichess etwa 1900, FEN `5rk1/ppp2ppp/1q6/4N3/1Q1n4/8/PPP5/2K1R3 w - - 4 27`, Lösung Dxf8+ Kxf8 Sd7+ Kg8 Te8#) und die Frage nach seiner ungefähren Wertung. Start: unter 1400 → nach Punkten, höchstens 1400 (die beiden leichten Aufgaben löst oft auch ein 900er), 1400 bis 1700 → 1550, 1700 bis 2000 → 1800, über 2000 → 2000; die letzten beiden nur mit gelöster dritter Aufgabe, sonst 1600. „Weiß ich nicht“ behält die Punkte (`WERTUNGSANGABE`, Ink übergibt 9 bis 13). Alle anderen merken nichts davon.
- Vorrang: Eine übernommene App-Wertung (`appWertungZuletzt` gesetzt) und eine schon für A gezählte Partie gehen vor; dann ändert die Einschätzung nichts. Eine später erstmals gelesene App-Wertung ersetzt die Einschätzung (R2). Die Eingangsphase (R3, K = 32) und der Aufholmodus (R2b) korrigieren eine falsche Einschätzung.
- Im Neuen Spiel+ fragt Ambrose nicht. Wer immer die erste Antwort nimmt (Simulation, eiliger Spieler), verfehlt die Prüffrage und startet mit 500. Ein ehrliches „Weiß ich nicht.“ zu Bauer oder en passant gibt `ambroseVertrauen` + 1.

### R2b Aufholmodus (Wunsch des Autors, 8.12.2026)

- K = 32 (`K_ANFANG`) gilt wieder für die nächsten 10 gezählten Partien, wenn (a) seit der letzten für A gezählten Partie mehr als 30 Tage vergangen sind (`AUFHOL_PAUSE_TAGE`; dann rechnet schon diese Partie mit 32), oder (b) 4 Siege mit Erwartung ≤ 0,5 in Folge, oder (c) 4 Niederlagen mit Erwartung ≥ 0,5 in Folge (`AUFHOL_SERIE`; die zehn Partien danach rechnen mit 32, die Serie beginnt von vorn). Seit 8.12.2026 abends unterbrechen erwartete Ergebnisse die Serie nicht: Nur ein Ergebnis gegen ihre Richtung (S − W mit anderem Vorzeichen) beendet sie; Remis gegen einen Stärkeren lässt eine Siegserie stehen.
- Gleitende Abweichung (8.12.2026 abends): Σ (S − W) der letzten 10 gezählten Partien (`AUFHOL_FENSTER`). Ist |Σ| ≥ 2,5 (`AUFHOL_SCHWELLE`), gilt K = 32; ist |Σ| ≥ 3 (`AUFHOL_SCHWELLE_STARK`), gilt K = 64 (`K_AUFHOL_STARK`). Grund: Mit K = 32 allein braucht ein Rückkehrer 400 über A mindestens 33 Partien bis ±100 (Messung: K immer 32), weil die Erwartung kurz vor dem Ziel kaum Abstand lässt. Ein Spieler, dessen A stimmt, kommt selten auf |Σ| ≥ 3 (Streuung der Summe etwa 1,6).
- Felder im Spielstand: `letzteWertungspartie` (Ende der letzten gezählten Partie, ISO), `aufholserie` (positiv Überraschungssiege, negativ Überraschungsniederlagen in Folge), `aufholPartien` (offene Partien mit K = 32), `aufholverlauf` (S − W der letzten 10 gezählten Partien, drei Nachkommastellen). Alte Stände: das Laden ergänzt das Datum aus dem letzten Protokolleintrag (wenn schon eine Partie für A zählte), Serie und Aufholpartien 0, Verlauf leer. Das Neue Spiel+ nimmt die Felder mit.
- `E_NACHFUEHRUNG_ABSTAND` (200, R3a) bleibt; E selbst ändert der Aufholmodus nicht.
- Messung (`app/src/abenteuer/regeln/aufholen.messung.ts`, 2000 Folgen zu 100 Partien, Gegner A ± 150, Partien bis A erstmals ±100 an der wahren Stärke, Median ohne/mit): Rückkehrer +400 nach 60 Tagen 55/26, Kind 500 zu hoch eingestuft 60/30, normal 200 unterschätzt 24/21; stabile Spieler: Standardabweichung von A 37,7/39,6 (+5 %). Zum Vergleich die erste Fassung (nur Pause und strenge Serie): 47, 58, 24; mit weicher Serie und K = 32 ab |Σ| ≥ 2,5, aber ohne K = 64: 37, 45, 21. Dauertest in `wertung.test.ts`: Rückkehrer und Kind höchstens 30, Stabile höchstens +10 %.

### R2c Startwertung in den ersten zehn Partien (25.12.2026)

- Grund: Ein Leser mit 2200, der bei 1500 beginnt, stand nach fünf gezählten Partien bei 1567 und bekam viel zu leichte Gegner. Umsetzung: `regeln/anfangsurteil.ts`, Feld `anfang` im Spielstand.
- Nach jeder gezählten Partie macht A zuerst den Elo-Schritt (R2). Ab der dritten Partie entsteht ein Urteil U: der wahrscheinlichste Wert aus Startwert (Streuung 300), Schätzung aus den Zügen (`spiel/elomodell.ts`, Schnellschach, Streuung = Spanne / 1,645, nur Partien, deren Züge zählen) und Ergebnissen gegen die Zielstärke der Gegner (dieselbe Zahl wie im Elo-Schritt).
- Liegt U mehr als 100 von A entfernt, rückt A bis auf 100 heran, höchstens um 300 je Partie und nur, wenn die Ergebnisse in dieselbe Richtung zeigen (nach oben wie nach unten). E geht mit (R3).
- Züge zählen nur in ganzen Partien aus der Grundstellung ab 15 gezählten eigenen Zügen, ohne Karte in der Partie, ohne Rücknahme, nicht im Blitz. Blitz zählt bei den Ergebnissen halb.
- Die App wertet die Züge im Hintergrund aus. A rückt erst, wenn das fertig ist, und nie in einer laufenden Partie. Dann steht auch `geschaetzteStaerke` im Protokoll.
- Kommt während der ersten zehn Partien eine App-Wertung dazu, geht der Startwert mit jeder Änderung mit. Wer schon mit einer App-Wertung beginnt, bekommt kein Urteil (sie stammt schon aus den Zügen). Nach der zehnten Partie fällt das Feld weg, dann gilt R2b.
- Alte Spielstände ohne das Feld behalten ihre Zahlen; wer schon gezählte Partien hat, spielt nach der alten Regel weiter.
- Rechnung (`anfangsurteil.messung.ts`, je 600 Verläufe), A nach 3, 5 und 10 Partien, heute gegen neu: 2200 mit Start 1500: 1540/1567/1660 gegen 1772/1902/2009. 1500 mit Start 1500: 1494/1490/1480 gegen 1484/1478/1469. 700 mit Start 1000: 961/935/857 gegen 840/781/722. 800 und 600 richtig eingestuft liegen nach zehn Partien 21 und 39 unter heute, nicht darüber. Der Preis ist mehr Schwankung (Streuung nach zehn Partien etwa 80 bis 110 statt 30 bis 60).

### R3 Eingangswertung E

- Hat die App beim Start mindestens 10 gewertete Partien, ist E = A beim Start und sofort fest (`eingangPartien` = 10).
- Sonst gilt E = A, bis `eingangPartien` 10 erreicht; gezählt werden gewertete Partien der App und Story-Partien, die für A zählen (R38). Danach ist E fest (Entscheidung A6, Ergänzung des Autors).
- Umsetzung (Schritt 8h): Nach jeder Story-Partie, die für A zählt, folgt E dem neuen A und `eingangPartien` steigt um 1 (`nachStoryPartie`). Bekannte Abweichung: Gewertete Partien der App zählen noch nicht für `eingangPartien`, und eine Änderung der App-Wertung verschiebt A, aber nicht das noch laufende E.
- Clubchefs, die vor dem Einfrieren gespielt werden, rechnen mit dem vorläufigen E. Eine schon gewonnene Clubnadel bleibt, auch wenn E später steigt.

### R3a Nachführen von E (Balance, 15.11.2026)

- Alle Gegner, die auf E rechnen (Clubchefs, Story, Turnier), nehmen als Bezugswert max(E, A − 200) (`E_NACHFUEHRUNG_ABSTAND`, Startwert, `regeln/gegnerstaerke.ts`).
- Grund: E friert nach zehn Partien ein. Ein Leser, der im Buch lernt und im Spiel 600 bis 800 Elo zulegt, bekäme sonst immer leichtere Clubchefs; die gewollte Steigerung (R5) fiele für ihn weg. Für Leser, deren A nicht mehr als 200 über E steigt, ändert sich nichts.
- Beispiel: E = 650, A = 1250 → Bezug 1050, Clubchef 8 (+640) → 1690 statt 1290.

### R4 Zielstärke je Rolle

| Rolle (`Gegnerrolle`)                 | Bezugswert  | Versatz im Profil                   | Beispiel E = A = 800       |
| ------------------------------------- | ----------- | ----------------------------------- | -------------------------- |
| `strasse`                             | A           | −150 bis 0, üblich −100             | 700                        |
| `clubmitglied`                        | A           | −100 bis +50, üblich 0              | 800 (Sam: −50 → 750)       |
| `clubmitglied` mit Clubpartie, Club n | E           | genau 80 + 30 · n (halber Clubchef) | Club 1: 910 (Sam: +110)    |
| `clubchef` Club n                     | E           | genau 160 + 60 · n                  | Club 1: 1020, Club 8: 1440 |
| `story`                               | E oder fest | frei, Begründung in der Story-Bibel | Victor am Anfang: E + 500  |
| `turnier`                             | E           | nach Liga (R22)                     | Silber-Liga: 1450 bis 1600 |

Die Versatzbereiche sind Prüfregeln: Der Test `test_abenteuer.py` meldet Profile außerhalb (Schritt 8h, Vorschlag V9). Der Clubchef-Versatz folgt aus der Clubnummer in `orte.json` (Coach Delgado, Club 1: 220 ✓).

Clubpartie (Auftrag des Autors, 14.12.2026): In jedem Club spielt man vor dem Clubchef eine Pflichtpartie gegen einen Rätselsteller (Begegnung `<ort>.<name>Partie`, gewonnen oder remis). Dieser Rätselsteller rechnet mit E und genau dem halben Clubchef-Versatz (80 + 30 · n), liegt also zwischen den Clubmitgliedern auf A und dem Clubchef. Der Test prüft: Ein Clubmitglied auf E braucht eine solche Begegnung und genau diesen Versatz.

### R4a Kleinerer Vorsprung bei starken Lesern (25.12.2026)

- Der Versatz jedes Gegners auf E (Clubchef, Clubpartie, Story, Turnier) gilt voll bis E 1400 (`VORSPRUNG_VOLL`), sinkt bis E 1900 (`VORSPRUNG_HALB`) gleichmäßig auf die Hälfte und bleibt darüber halb. Beispiel Clubchef 8 (+640): E 1200 → 1840, E 1650 → 2130, E 2200 → 2520. Ein höheres E gibt immer auch einen stärkeren Gegner.
- Grund: Starke Gegner spielen seit R6a so stark, wie ihre Zahl sagt. Siegchance gegen Clubchef 1, 4 und 8 (Rechnung mit Maia, `gegnerzahl.messung.ts`), vorher gegen nachher: 1200: 18/9/3 % und 18/11/3 %; 1600 mit Start 1500: 28/16/9 % und 35/17/6 %; 2000 mit Start 1500: 72/55/27 % und 79/53/28 %; 2200 mit Start 2000: 66/45/9 % und 56/40/25 %.

### R5 Bezugspunkt für Akt und Durchlauf

- Clubchefs rechnen mit E (nachgeführt nach R3a), nie direkt mit A: Die Lücke wächst von +220 (Club 1) auf +640 (Club 8) und wird durch Lernen, Vorbereitung und Karten geschlossen (`04_Architektur.md`, Abschnitt 4).
- Straße und Clubmitglieder rechnen immer mit A: Sie wachsen mit dem Leser und bleiben fair.

### R6 Umrechnung Z → Stufe und Grundhäufigkeit

- s = Z / 300, kaufmännisch gerundet (x,5 nach oben), begrenzt auf 1 bis 10.
- Abstand d = Z − 300 · s (liegt zwischen −150 und +150, außer an den Rändern).
- h₀ = 1,4^(−d / 150). Also: 150 unter dem Eichpunkt h₀ = 1,4 (mehr Fehler), auf dem Eichpunkt 1,0, 150 darüber etwa 0,71 (weniger Fehler).
- Startwerte: Eichpunkt 300 · s, bis die gemessenen Stärken aus `engine/botstaerke-daten.ts` übernommen werden; Basis 1,4 je 150 Elo. Beides wird mit einem Test gegen die gemessenen Bot-Stärken geeicht.

Umgesetzt in `regeln/gegnerstaerke.ts` (Schritt 8h, Vorschlag V2); `04_Architektur.md`, Abschnitt 4 ist angepasst. Ohne jede Wertung rechnet die Umrechnung mit 600 (`WERTUNG_OHNE`).

Beispiele ohne Zustand (Stufe s, Häufigkeit h):

| Gegner                               | E = 600         | E = 800         | E = 1200        |
| ------------------------------------ | --------------- | --------------- | --------------- |
| Straße (A − 100, A = E)              | 500: s 2, 1,25  | 700: s 2, 0,80  | 1100: s 4, 1,25 |
| Clubmitglied (A)                     | 600: s 2, 1,00  | 800: s 3, 1,25  | 1200: s 4, 1,00 |
| Victor zu Beginn (E + 500)           | 1100: s 4, 1,25 | 1300: s 4, 0,80 | 1700: s 6, 1,25 |
| Clubchef 1 (E + 220)                 | 820: s 3, 1,20  | 1020: s 3, 0,76 | 1420: s 5, 1,20 |
| Clubchef 2 (E + 280)                 | 880: s 3, 1,05  | 1080: s 4, 1,31 | 1480: s 5, 1,05 |
| Clubchef 4 (E + 400)                 | 1000: s 3, 0,80 | 1200: s 4, 1,00 | 1600: s 5, 0,80 |
| Clubchef 8 (E + 640)                 | 1240: s 4, 0,91 | 1440: s 5, 1,14 | 1840: s 6, 0,91 |
| Finale Victor (E + 800, Silber, R22) | 1400: s 5, 1,25 | 1600: s 5, 0,80 | 2000: s 7, 1,25 |

Mit Zustand „abgelenkt“ 1,4: Clubchef 1 bei E = 800 → h = 0,76 · 1,4 = 1,06.

### R6a Gemessene Stärke ab Zielstärke 1500 (25.12.2026)

- Ab Z = 1500 (`GEMESSEN_AB`) wählt das Spiel Stufe und Häufigkeit so, dass die gemessene Stärke des Gegners Z entspricht (`regeln/gemessenestaerke.ts`): Z wird erst in den Wert der Leiter übersetzt, dann gilt R6. Grundlage sind die Messungen der Stufen mit Maia (`engine/botstaerke-maia-daten.ts`), dazwischen gleichmäßig. Die Gegner der Geschichte spielen wegen Stil, Fehlergewichten und festen Eröffnungen etwa 90 schwächer als ihre reine Stufe (`EIGENHEITEN_KOSTEN`, gemessen an neun Zellen zu je 40 Partien, `zielstaerke.messung.ts`); so viel kommt auf das Ziel. Beispiel: Z = 2200 → gesucht 2290 → Leiter etwa 2635, Stufe 9.
- Darunter bleibt die Leiter „300 je Stufe“, wie sie erprobt ist. Die Zahl ist dort eher ein Schwierigkeitsregler: Würde auch dort die gemessene zählen, gewönne ein 800er auf der Straße 43 statt 49 von 100 Partien.
- Gerechnet wird immer mit Maia. Maia lädt im Abenteuer von selbst mit; ohne Maia läuft höchstens die erste Partie, bis das Laden fertig ist.

### R7 Phasen und Grenzen

- Stufe je Phase = s + `phasenversatz[phase]` (fehlend 0), begrenzt auf 1 bis 10. Beispiel Coach Delgado (Endspiel −1) bei Z = 1020: Eröffnung 3, Mittelspiel 3, Endspiel 2.
- Der Zustandsfaktor (abgelenkt · überheblich) ist höchstens 2,0; h wird danach auf 0,5 bis 2,5 begrenzt (Startwerte, `gegnerstaerke.ts`). Grund: Unter 0,5 und über 2,5 sind die Fehler der Engine nicht mehr menschlich glaubhaft.

### R8 Zustand „abgelenkt“

- Setzt eine Begegnungs-Quest über `setzeZustand(gegner, faktor, grund)`; erlaubte Faktoren 1,3, 1,4, 1,5 (Entsprechung grob 100 bis 200 Elo, `04_Architektur.md`).
- Vorhanden: Sternennacht (Mrs. Okafor, Club 2, 1,3), Feier in der Kantine (Big Joe, Club 4, 1,4), Haraldsens Studie (Großmeisterin Ward, Club 8, 1,4; seit 15.11.2026, weil die Lücke zum Clubchef dort am größten ist).
- Sichtbar: Der Dialog vor der Partie nennt den Grund, und die Kartenleiste unter dem Brett zeigt eine Zeile aus Name und Grund („Mrs. Okafor hat schlecht geschlafen.“, Textschlüssel `zustand.*`). Ist ein Gegner abgelenkt und überheblich zugleich, nennt die Zeile nur „abgelenkt“; beide Faktoren wirken trotzdem.
- Gilt für die nächste Begegnung mit diesem Gegner einschließlich ihres Wiedereinstiegs; danach wird `Figurenstand.abgelenkt` auf null gesetzt („Revanche, wenn ich ausgeschlafen bin!“).
- Nicht für Story-Partien mit festem Verlauf (R33).

### R9 Zustand „überheblich“ nach Niederlagen

- Faktor ü = 1 + 0,15 · n, höchstens 1,6. n = Zahl der verlorenen ganzen Partien gegen diesen Gegner seit dem letzten Sieg oder Remis (aus dem Partieprotokoll gezählt, Ausgang `niederlage`, Format `partie`). Ein verlorener Wiedereinstieg zählt nicht extra; abgebrochene Partien zählen nicht.
- Umsetzung (Schritt 8h, Vorschlag V8): eigenes Feld `Gegnerzustand.ueberheblich`, berechnet von `ueberheblichkeit` in `oberwelt/auftraege.ts`. Bekannte Abweichung: Der Code prüft das Format nicht; auch verlorene Stellungsduelle gegen Clubmitglieder zählen als Niederlage.
- Gilt für Rollen `clubchef`, `clubmitglied` und `turnier`; nicht für `strasse` (dort ohnehin unter A) und nicht für `story`.
- Sichtbar vor der Partie: Zeile des Gegners im Dialog („Na, schon wieder da?“) und die Zeile in der Kartenleiste unter dem Brett („Coach Delgado ist überheblich geworden.“, Textschlüssel `zustand.ueberheblich`).
- Zustandsfaktor gesamt f = abgelenkt · ü, höchstens 2,0 (Startwert), dann R7.
- Beispiel: Coach Delgado, E = 800, zwei Niederlagen → ü = 1,30; h = 0,76 · 1,30 = 0,99.

### R9a Nachlass in Pflichtpartien (24.12.2026)

- Gilt für jede Partie der Hauptquest, die eine Niederlage nicht weiterbringt (quests.json: Schritt mit `partie`, dessen `ausgang` „niederlage“ nicht nennt). Fernpartie und Finale zählen bei jedem Ausgang und bekommen keinen Nachlass; Miss Odile und die Wegsperren haben ihren eigenen Ausweg.
- Ab der vierten Niederlage in Folge sinkt die Zielstärke Z je weiterer Niederlage um 200 (`NACHLASS_JE_NIEDERLAGE`, bis 25.12.2026 um 100), also ab der fünften Partie. Untergrenze: aktuelle Wertung A − 100 (`NACHLASS_GRENZE`). „Überheblich“ (R9) gilt daneben weiter.
- Die Serie kommt aus dem Partieprotokoll, je Begegnung, bis zum letzten Ausgang, der weiterbringt. Ein Remis, das nicht weiterbringt (Halbfinale), unterbricht sie nicht. Ein verlorener Wiedereinstieg zählt nicht extra. Das Speicherformat bleibt gleich.
- Grund: „Überheblich“ endet nach der vierten Niederlage bei etwa 210 Elo; das Halbfinale liegt bei E + 650 und verlangt einen Sieg. Umsetzung: `regeln/pflichtnachlass.ts`, eingebunden in `oberwelt/auftraege.ts`.
- Gemessen (24.12.2026, je 20 Partien, Leser mit 800 ohne Karten, Siege/Remis/Niederlagen). Halbfinale ohne Niederlage zuvor 4/1/15, nach vier Niederlagen ohne Nachlass 6/2/12, mit Nachlass 200 12/1/7, 400 7/2/11, 600 13/1/6. Ward nach vier Niederlagen ohne Nachlass 2/1/17, mit Nachlass 200 4/2/14, 400 9/1/10. Je Zelle schwankt eine Quote um etwa ±10 Prozentpunkte.
- Schritt 200 statt 100 (25.12.2026, je 30 Partien mit überheblichem Gegner, Siege/Remis/Niederlagen bei Z 1450, 1250, 1050, 850, 700). Leser mit Stärke 500, von der App mit 800 geführt: Halbfinale 4/0/26, 9/3/18, 7/4/19, 17/1/12, 11/6/13; Ward 1/2/27, 2/3/25, 5/0/25, 7/1/22, 11/5/14. Leser mit echten 800: Halbfinale 10/2/18, 16/3/11, 15/4/11, 20/1/9, 24/2/4; Ward (Z je 10 niedriger außer 700) 3/1/26, 7/5/18, 16/2/12, 14/7/9, 19/4/7. Daraus gerechnet (Remis wie eine Niederlage, Zwischenwerte linear):

  | Leser, Partie   | Mittel Versuche, Schritt 100 → 200 | geschafft bis Partie 8 |
  | --------------- | ---------------------------------- | ---------------------- |
  | 500, Halbfinale | 5,0 → 4,7                          | 84 → 92 %              |
  | 500, Ward       | 8,4 → 7,2                          | 49 → 70 %              |
  | 800, Halbfinale | 2,8 → 2,7                          | 99 → 100 %             |
  | 800, Ward       | 5,4 → 4,9                          | 88 → 96 %              |

  Die ersten vier Partien sind unverändert; die Untergrenze A − 100 auch (ein tieferer Boden brachte weniger als der größere Schritt).

- Beispiel: Kade, E = A = 800, Z = 1450: Partie 1 bis 4 gegen 1450, Partie 5 gegen 1250, Partie 6 gegen 1050, Partie 7 gegen 850, ab Partie 8 gegen 700.

### R10 Post-Game

- Im zweiten Durchlauf (`handlung.durchlauf` ≥ 2) bekommt jeder Gegner +300 auf Z, auch Straße und Clubmitglieder (`POST_GAME_AUFSCHLAG`, umgesetzt). Zustände und Grenzen gelten weiter.
- Den zweiten Durchlauf beginnt „Neues Spiel+“ nach dem Abspann (Erweiterung L, 5.12.2026, `regeln/durchlauf.ts`; was bleibt: ENTSCHEIDUNGEN). Ausnahme vom Aufschlag: Herausforderer (Bots der App, fest wie dort). Aufgabenrunden rechnen ihre Schwierigkeit mit A + 300.
- Ab dem dritten Durchlauf +600 (eine Stufe je Durchlauf, höchstens zwei: `aufschlagImDurchlauf`, `HOECHSTER_AUFSCHLAG`, 6.12.2026). Kartenregel beim Start (`regeln/kartenregel.ts`): alle Karten mitnehmen (Deck 5), neu sammeln (Besitz leer, Deck 5), höchstens 3 im Deck, ganz ohne Karten; freie Karten einer Begegnung (R29) kommen immer dazu.
- Clubnadeln des zweiten Durchlaufs werden getrennt geführt (Vorschlag V5, offen bis Staffel 2). Freie Karten im Halbfinale (R29, Vorschlag V6) bleiben offen bis Akt 3.

### R11 Zustand „analysiert“

- Ändert die Stärke nicht. Der Leser sieht im Partiefenster die freigeschalteten Steckbriefzeilen des Gegners (Entscheidung C7); `Clubstand.steckbrief` hält, welche.
- Freigeschaltet durch Vorbereitungs-Quests (`schalteSteckbrief`) in der Reihenfolge von `Gegnerprofil.steckbrief`.

## 2. Partieformate

### R12 Ganze Partie

- Start aus der Grundstellung oder mit Vorgabe (R26). Ohne Uhr (R16).
- Farbe des Lesers: im Clubkampf Weiß beim ersten Versuch, danach abwechselnd; Straße zufällig; Story und Turnier legt die Begegnung fest. Grund: Weiß ist für Kinder leichter, Abwechseln verhindert, dass ein Clubchef nur mit einer Farbe geübt wird.
- Ende nur nach den Regeln: Matt, Aufgabe, Patt, dreifache Wiederholung, 50-Züge-Regel, ungenügendes Material. Remisangebote gibt es im Abenteuer nicht (sonst ließe sich Bronze gegen den Clubchef billig holen).

### R13 Stellungsduell (Entscheidung C1)

| Feld                | Regel                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Rollen              | vor allem `strasse`, Rätsel-Quests, Clubmitglieder als Abwechslung; nie Clubkampf                                             |
| Startvorteil        | Leser am Zug, Bewertung +0,8 bis +2,5 Bauern aus Sicht des Lesers (Auswertungs-Engine, Tiefe 12), kein Matt in 3 oder weniger |
| `zuege`             | Straße 10, Clubmitglied 12, Rätsel-Quest 8 bis 15 (Startwerte)                                                                |
| `mindestvorteil`    | 1,0 Bauern (Startwert); höchstens der Startvorteil                                                                            |
| Sieg                | Leser setzt matt, oder nach `zuege` eigenen Zügen Bewertung ≥ `mindestvorteil`                                                |
| Remis               | Remis nach den Regeln, oder nach `zuege` Zügen Bewertung zwischen 0 und `mindestvorteil`                                      |
| Niederlage          | Leser wird matt oder gibt auf, oder nach `zuege` Zügen Bewertung ≤ 0                                                          |
| Gegnerstärke        | wie die Rolle (R4); `eroeffnung` spielt keine Rolle                                                                           |
| Karten              | erlaubt außer Vorgaben und Zeitbonus                                                                                          |
| Kein Wiedereinstieg | Das Duell ist kurz; nach einer Niederlage wird es neu gestartet                                                               |

Quellen der Stellungen (`Startstellung`): `abbildung` (Buchabbildung des Clubkapitels), `meisterpartie` (Meisterpartien des Trainers „Zug erraten“, `inhalte/zusatzpartien`), `fen` (Lichess-Eröffnungen; später Bot-gegen-Bot-Stellungen passend zur Stärke). Die Pipeline prüft jede vorgemerkte Stellung einmal auf den Startvorteil; die App rechnet ihn nicht zur Laufzeit.

### R13a Endspiel (Wunsch des Autors, 17.11.2026)

| Feld       | Regel                                                                                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Rollen     | `strasse`, Nebenbegegnungen, Wegsperren; nie Clubkampf                                                                           |
| Stellung   | Endspiel aus Kapitel 8 oder 9 des Buches (Abbildung), Leser am Zug                                                               |
| `ziel`     | `sieg`: Start +1,5 bis +8 ohne Matt in drei; `remis`: Start −1,5 bis +0,3                                                        |
| `zuege`    | 15 bis 20 (Startwert), höchstens 40                                                                                              |
| Sieg       | `sieg`: Matt, oder nach `zuege` Bewertung ≥ +3,0; `remis`: Remis nach den Regeln, oder nach `zuege` Bewertung ≥ −1,5 (gehalten)  |
| Remis      | nur bei `sieg`: Remis nach den Regeln, oder nach `zuege` Bewertung zwischen −1,5 und +3,0                                        |
| Niederlage | Leser wird matt oder gibt auf, oder nach `zuege` Bewertung darunter                                                              |
| Karten     | erlaubt außer Vorgaben und Zeitbonus (wie R13); Remisangebot zählt beim Ziel `remis` nicht als Erfolg, es beendet nur die Partie |

### R13b Vorteil herausarbeiten

| Feld                    | Regel                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Rollen                  | `strasse`, Nebenbegegnungen, Wegsperren; nie Clubkampf                                     |
| Stellung                | ausgeglichene Mittelspielstellung (Abbildung, Meisterpartie oder Eröffnung), −0,5 bis +0,5 |
| `zuege`                 | 10 bis 12 (Startwert)                                                                      |
| `mindestvorteil`        | 1,0 Bauern (Startwert)                                                                     |
| Sieg, Remis, Niederlage | wie R13: ≥ Mindestvorteil Sieg, ab 0 Remis, darunter Niederlage                            |
| Karten                  | erlaubt außer Vorgaben und Zeitbonus                                                       |

### R13c Eröffnung fremd

- Keine eigene Siegbedingung, sondern eine Startstellung (`startstellung: eroeffnung`): Die Partie
  beginnt nach 6 bis 12 Halbzügen einer Eröffnung, danach gilt das Format der Begegnung (R12 ganze
  Partie oder R13b Vorteil herausarbeiten). Der Einstieg zeigt die Züge der Eröffnung.
- Auswahl: Die Begegnung nennt eine Eröffnung und optional `alternativen`. Gewählt wird die, die
  der Leser in seinen Partien der App (aus der Grundstellung) am seltensten mit denselben ersten
  zwei Halbzügen hatte, bei Gleichstand zufällig (`regeln/fremdeEroeffnung.ts`). Ein eigenes
  Eröffnungsprofil gibt es in der App nicht; die Partienliste genügt. Die Auswahl nach den
  Schwächen des Lesers (Fehlerdatenbank) ist nicht gebaut: Sie bräuchte eine Zuordnung von
  Fehlerarten zu Eröffnungen, die es noch nicht gibt.
- Karten: wie das Format; keine Vorgaben (R24: nur aus der Grundstellung, sonst passt die Eröffnung nicht mehr; Entscheidung vom 25.12.2026).

### Gemeinsam für R13 bis R13c

- **Wertung:** nach `zuege` eigenen Zügen und der Antwort des Gegners, Auswertungs-Engine Tiefe 12
  (`app/src/abenteuer/regeln/kurzform.ts`, `anbindung/useKurzform.ts`). Das Ende heißt in der App
  „ziel“ (mit Sieger) oder „zielRemis“.
- **Erzählter Einstieg:** Feld `erzaehlung` der Begegnung (`vorher`, optional `verlauf` als Züge,
  `nachher` je Ausgang), Texte unter `erzaehlung.*` in `inhalte/abenteuer/texte/de.json`. Die
  Spielhülle zeigt den Einstieg vor dem ersten eigenen Zug, das Ziel mit den restlichen Zügen
  während der Partie und den Satz je Ausgang danach.
- **Vorrat Bot gegen Bot (Wunsch des Autors, 17.11.2026, seit 18.11.2026 mit App-Bots):**
  Startstellung `vorrat` mit `format` `stellungsduell`, `vorteil`, `endspielSieg` oder
  `endspielRemis`. Je Stärkeband (bis 900, 900 bis 1200, 1200 bis 1500, 1500 bis 1800, ab 1800)
  spielen vorgefertigte Bots der App mit verschiedenen Stilen gegeneinander, über den Zugweg der
  App: Stufen je Phase, Fehlerarten mit Gewichten, Stil, Maia und Eröffnung aus dem Praxisbuch
  (`app/src/abenteuer/vorratspartien.messung.ts`, Bots je Band in `vorratsbots.ts`). Damit sehen
  die Stellungen menschlich aus, mit typischen Fehlern statt der Ungenauigkeiten einer gedrosselten
  Engine. Geprüfte Übernahmepunkte (Fenster wie oben, Phase nach Material: Endspiel bis 26 Punkte
  ohne Bauern, kein Matt in drei, höchstens eine Stellung je Partie und Format) liegen mit
  Zugfolge und Herkunft (Bots, Stile, Halbzug) in `inhalte/abenteuer/stellungsvorrat.json`
  (`python -m pipeline.abenteuer.stellungsvorrat --aus-partien`, `--pruefen`; Rückfall ohne
  App-Bots: `--erzeugen` mit Stockfish und Skill Level). Die App wählt nach der Zielstärke des
  Gegners, zufällig und ohne Wiederholung, bis ein Format durch ist (`vorratGenutzt` im
  Spielstand); der Leser übernimmt die Seite am Zug, der Einstieg zeigt die letzten Züge der
  Vorgeschichte. Erzeugen auf dem Handy entfällt: Schon auf dem Rechner braucht eine Partie mit
  Prüfung einige Sekunden und nicht jede liefert eine passende Stellung; mit der
  WebAssembly-Engine auf einem Kern wäre es ein Vielfaches.
- **Kein Wiedereinstieg** (R14, Punkt 1).
- **Benefiz-Simultan Port Delacroix mit Uhren (25.12.2026):** Brett 1 mit 15, Brett 2 mit 8,
  Brett 3 mit 3 Minuten ohne Zuschlag, weil die anderen Uhren laufen. Zeit abgelaufen heißt: dieses
  Brett ist verloren, weiter am nächsten. Nach dem ersten Durchgang gilt es als gespielt, auch mit
  null Punkten (`mindestens: 0`).
- **Prüfung:** `python -m pipeline.abenteuer.kurzformate` bewertet alle Startstellungen einmal
  mit derselben Engine wie die App (Fenster wie oben, Spielraum 0,1; auch die Simultanbretter).
- **Einsatz (17.11.2026):** Etwa ein Drittel der ganzen Straßen- und Nebenpartien ist kurz:
  Dime auf Weg 3 (Eröffnung fremd mit R13b), Mags am Diner (R13b), Dime in der Kreidenacht (R13a
  gewinnen), dazu wurden zwei Stellungsduelle zu Endspielen (Sol in Summit City: gewinnen; Ruiz
  auf der Fähre: Remis halten). Clubkämpfe, Story-Partien und die Meisterschaft bleiben ganze
  Partien (Balance 15.11.2026).

### R14 Wiedereinstieg am Kipppunkt (Entscheidungen B1, B2)

Bedingungen, alle nötig:

1. Die Begegnung war eine ganze Partie und endete mit `niederlage` (nicht Remis, nicht abgebrochen).
2. Der entscheidende Fehler ist der Zug des Lesers mit dem größten Verlust.
3. Kipppunkt = die letzte Stellung vor diesem Fehler (Leser am Zug), deren Bewertung aus Sicht des Lesers zwischen −1,0 und +1,0 Bauern liegt; rückwärts gesucht, beginnend bei der Stellung vor dem Fehler.
4. Der Kipppunkt liegt nach Zug 10, also Halbzug ≥ 20.
5. Einmal je Begegnung: Ein verlorener Wiedereinstieg bietet keinen weiteren an.
6. Nicht in Story-Partien mit festem Verlauf (R33), nicht im Stellungsduell.

Ablauf: neuer `Partieauftrag` mit `format: wiedereinstieg`, `startstellung: fen` des Kipppunkts, gleichem Profil, gleichem Zustand (keine neue Überheblichkeit), gleichem Deck. Folgen für die Clubnadel: R20. Gegen Straßengegner ohne Folgen.

Umsetzung (Stand Schritt 8, `anbindung/kipppunkt.ts`, `oberwelt/auftraege.ts`): Die Suche geht vom Partieende rückwärts über die Stellungen mit dem Leser am Zug ab Halbzug 20 und nimmt die erste innerhalb ±1,0 Bauern. Bewertet werden höchstens 20 Stellungen mit der Auswertungs-Engine (Tiefe 10, höchstens 0,6 Sekunden je Stellung), damit das Angebot nach wenigen Sekunden kommt. Punkt 2 und 3 sind damit vereinfacht: Gesucht wird nicht ab dem größten Verlust, sondern ab dem Ende; in fast allen verlorenen Partien ist das dieselbe Stellung, weil nach dem entscheidenden Fehler keine Stellung mehr innerhalb ±1,0 liegt. Der Zug aus dieser Stellung ist Ambroses „Hier ist es passiert“ (ab 3 Bauern Verlust ein Patzer). Liegt keine der 20 Stellungen im Fenster, gibt es kein Angebot.

### R15 Karten im Wiedereinstieg

- Karten, die in der verlorenen Partie bis zum Kipppunkt gespielt wurden, zählen für die Nadel weiter; dauerhafte Karten davon sind im Wiedereinstieg nicht noch einmal spielbar.
- Karten, die nach dem Kipppunkt gespielt wurden, zählen nicht. Dauerhafte Karten davon kehren ins Deck zurück und sind im Wiedereinstieg wieder spielbar; verbrauchte Karten bleiben verbraucht (`kartenFuerWiedereinstieg`).
- Kopie für Kopie (seit 6.12.2026): Jede nach dem Kipppunkt gespielte Verbrauchskarte fällt aus dem Deck; vorher lag sie nach dem Wiedereinstieg wieder spielbar im Deck, obwohl sie schon aus dem Besitz abgezogen war. Eine vom Refresh erneuerte Kopie (R24a) kostete nichts und kehrt zurück.
- Refresh (R24a): Lag er vor dem Kipppunkt, gilt seine Erneuerung im Wiedereinstieg weiter; lag er danach, ist er verbraucht und die Erneuerung entfällt.

### R16 Uhr

- Keine Uhr im Hauptspiel (`uhr: null`), auch nicht im Clubkampf (Dokument 02, 2.7).
- Einzige Ausnahme: der Zeitdruck-Spezialist der Landesmeisterschaft, 5 Minuten plus 3 Sekunden je Zug (Startwert). Nur dort ist die Karte Zeitbonus spielbar (R24).

## 3. Clubnadeln (Entscheidung C6)

### R17 Kartenstufe einer Partie

Aus den gespielten Karten (`Partieergebnis.gespielteKarten`, im Wiedereinstieg mit R15) ergibt sich:

| Gespielte Karten                                   | Kartenstufe der Partie |
| -------------------------------------------------- | ---------------------- |
| keine                                              | gold                   |
| eine oder zwei leichte, keine mittlere oder starke | silber                 |
| drei leichte                                       | bronze                 |
| mindestens eine mittlere oder starke               | bronze                 |

Nicht als gespielte Karte zählen: Sanduhr (R25) und Mentor-Zug im Halbfinale (R29).

### R18 Clubnadel aus dem Ausgang

| Ausgang des Clubkampfs               | Clubnadel                                    |
| ------------------------------------ | -------------------------------------------- |
| Sieg, ohne Wiedereinstieg            | Kartenstufe (R17)                            |
| Sieg im Wiedereinstieg, ohne Sanduhr | schlechtere von Kartenstufe und Silber (R20) |
| Sieg im Wiedereinstieg, mit Sanduhr  | Kartenstufe (R17)                            |
| Remis (auch im Wiedereinstieg)       | Bronze, mit Revanche-Angebot (R19)           |
| Niederlage, abgebrochen              | keine                                        |

### R19 Remis

- Gegen den Clubchef: Bronze, unabhängig von den Karten. Der Clubchef bietet sofort eine Revanche an („Das war knapp. Noch einmal?“), die Story geht aber weiter.
- Gegen alle anderen Rollen außer `turnier`: Remis zählt wie ein Sieg (Quest-Schritte mit Ausgang `sieg` sind erfüllt, Belohnungen kommen).
- Im Turnier: Regel der Landesmeisterschaft (Frage F4).

### R20 Wiedereinstieg und Nadel

Ein Sieg im Wiedereinstieg gibt höchstens Silber (Entscheidung B2), mit der Karte Sanduhr ohne diese Grenze. Beispiel: Wiedereinstieg ohne Karten gewonnen → Silber; mit Fluestern gewonnen → Bronze.

### R21 Verbesserung

- `Clubstand.nadel` = beste je erreichte Nadel (Gold > Silber > Bronze); eine schlechtere neue Partie ändert nichts.
- Der Clubchef ist jederzeit erneut spielbar, mit derselben Formel (E ist dann fest). Nach einem Sieg beginnt die Überheblichkeit wieder bei 0 (R9).
- Belohnungen für die erste Nadel eines Clubs (R27) gibt es nur einmal; für die erste Goldnadel eines Clubs gibt es zusätzlich „Ambroses Notiz in Gold“ (Sammelstück ohne Spielwirkung).

### R22 Punkte für die Liga

| Nadel  | Punkte |
| ------ | ------ |
| Gold   | 3      |
| Silber | 2      |
| Bronze | 1      |
| keine  | 0      |

- Höchstwert 24 bei acht Clubs. Liga: Bronze ab 8 Punkten, Silber ab 16, Gold ab 22 (Dokument 02, 2.7).
- Weil die Landesmeisterschaft acht Nadeln voraussetzt, ist die Bronze-Liga immer erreicht; unter 8 Punkte kommt niemand, der dort ankommt.
- Staffel 1 hat vier Clubs (höchstens 12 Punkte): Das Clubtagebuch zeigt die Punkte, eine Liga gibt es erst mit Staffel 2.
- Gezählt wird beim Betreten der Landesmeisterschaft; `handlung.liga` wird dann gesetzt. Bessere Nadeln danach heben die Liga erst im Post-Game (Weltmeisterschaft).

Die Liga bestimmt die Stärke der Landesmeisterschaft (Staffel 2, Frage F3):

| Liga   | Vorrunde und Halbfinale | Finale Victor |
| ------ | ----------------------- | ------------- |
| Bronze | E + 550 bis E + 650     | E + 700       |
| Silber | E + 650 bis E + 750     | E + 800       |
| Gold   | E + 750 bis E + 850     | E + 900       |

Silber entspricht den Werten aus `04_Architektur.md`, Abschnitt 4. Die vier Vorrundengegner steigen in gleichen Schritten innerhalb der Spanne.

## 4. Hilfskarten

### R23 Die neun Sorten

Daten aus `inhalte/abenteuer/karten.json`; Wirkung als Ablauf der Kartenleiste.

| Kennung           | Stufe  | Art       | Zeitpunkt | Wirkung                                                                                                           |
| ----------------- | ------ | --------- | --------- | ----------------------------------------------------------------------------------------------------------------- |
| `fingerzeig`      | leicht | dauerhaft | während   | Markiert das Startfeld des besten Engine-Zuges (Tiefe 12), nicht das Ziel                                         |
| `gefahrenradar`   | leicht | dauerhaft | während   | Markiert eigene Figuren, die angegriffen und nicht ausreichend gedeckt sind (Zählen, Kap. 1.4; Warnsignale W1–W7) |
| `zweiteChance`    | leicht | verbrauch | während   | Nimmt den letzten eigenen Zug und die Antwort des Gegners zurück                                                  |
| `fluestern`       | mittel | verbrauch | während   | Zeigt die drei besten Kandidatenzüge als Pfeile, ohne Reihenfolge und ohne Bewertung                              |
| `mentorzug`       | mittel | verbrauch | während   | Ambrose führt den besten Engine-Zug aus (Tiefe 14)                                                                |
| `bauernvorgabe`   | stark  | verbrauch | vorher    | Gegner startet ohne den f-Bauern (R26)                                                                            |
| `springervorgabe` | stark  | verbrauch | vorher    | Gegner startet ohne den Königsspringer (R26)                                                                      |
| `zeitbonus`       | leicht | verbrauch | vorher    | +120 Sekunden Bedenkzeit, nur gegen den Zeitdruck-Spezialisten (R16)                                              |
| `sanduhr`         | mittel | verbrauch | nachher   | Wiedereinstieg ohne Grenze bei der Nadel (R25); nur im Post-Game                                                  |
| `refresh`         | stark  | verbrauch | während   | Alle in dieser Partie schon gespielten Karten des Decks sind noch einmal spielbar (R24a)                          |

### R24 Spielen von Karten

- Deck (Wunsch des Autors, 6.12.2026): höchstens `DECKGROESSE` = 5 Karten für jeden (vorher 3, mit der Kartentasche 4; die Kartentasche entfällt). Eine Verbrauchskarte für die Partie („während“) darf bis zu `HOECHSTKOPIEN` = 3-mal hinein, so oft der Leser sie besitzt; dauerhafte Karten und Karten vor der Partie (Farbwahl, Vorgaben, Schmeichelei) je Sorte einmal, weil sie ohnehin die ganze Partie oder nur zu Beginn wirken. Höchstens eine Vorgabe, höchstens ein Refresh (R24a). Gewählt vor der Partie im Dialog vor dem Brett. Im Spielstand ist das Deck eine Liste mit Wiederholung.
- Hinweis in der Deckwahl (Prüfrunde 24.12.2026): Wer genau eine Karte besitzt, liest „Du kannst deine Karte mitnehmen: Tippe sie an.“ statt der Deckregeln. Der Satz „Im Clubkampf gibt es Gold nur ohne Karten.“ steht erst ab der Deckwahl des ersten Clubkampfs (Gegner mit Rolle `clubchef` oder `Clubstand.versuche` > 0, im zweiten Durchlauf immer; `regeln/kartenregel.ts`).
- Jede Karte (jede Kopie) einmal je Partie; jede gespielte Kopie zählt für die Nadel wie eine eigene Karte (R17). Dauerhafte Karten bleiben im Besitz, Verbrauchskarten werden beim Spielen abgezogen (sofort im Spielstand, `04_Architektur.md`, Abschnitt 3, Schritt 4).
- Karten „während“: nur wenn der Leser am Zug ist, die Partie läuft und die Engine nicht denkt (`engineDenkt`); höchstens eine Karte je eigenem Zug.
- `zweiteChance` erst ab dem ersten eigenen Zug, nicht nach Partieende.
- „Hier nicht“ (25.12.2026): Gilt das Werkzeug einer Karte in der Stellung nicht, sagt sie nur, warum, und bleibt in der Hand: kein Einsatz, kein Verbrauch, keine gespielte Karte, keine Folge für die Nadel, und im selben Zug darf eine andere Karte folgen. Entscheidung und Satz kommen aus der App (`ui/werkzeuge/leerfall.ts`, dazu Turmbegriffe, Elementarmatt und Erkennungsbilder ohne Treffer); ebenso „Was droht?“ im Schach. Eine echte Auskunft kostet: „keine deiner Figuren in Gefahr“, „kein Warnsignal“, „alle vier Faktoren gleich“ (`anbindung/kartenfazit.ts`).
- Karten „vorher“: werden beim Start angewandt und tragen Halbzug 0 im `Kartenspiel`.
- `zeitbonus` und Vorgaben nur in ganzen Partien aus der Grundstellung (`regeln/karten.ts`, `vorgabeMoeglich`). Sonst liegt die Vorgabe in der Deckwahl grau mit „Nur aus der Grundstellung.“; `oberwelt/partiestart.ts` ersetzt nie eine fremde Startstellung (Kartenprobe 25.12.2026).

### R24a Refresh (Wunsch des Autors, 6.12.2026)

- Verbrauchskarte, Stufe stark, „während“, Kennung `refresh`, im Spiel „Refresh“ (deutsch und englisch). Belegt einen Platz im Deck, höchstens einmal im Deck und damit einmal je Partie.
- Spielbar wie jede Karte „während“ (R24) und erst, wenn in dieser Partie schon eine andere Karte des Decks gespielt ist; sonst grau mit „Spiel erst eine andere Karte.“
- Wirkung: Jede in dieser Partie schon gespielte Karte des Decks kommt noch einmal ins Deck und ist wieder spielbar, Kopie für Kopie: Verbrauchskarten und dauerhafte Karten für die Partie (Wortlaut des Autors: „erneuert die schon gespielten Karten“). Nicht zurück kommen der Refresh selbst, Karten vor der Partie (sie wirken nur zu Beginn) und freie Karten der Begegnung (R29).
- Besitz: Der Refresh gibt nichts in den Besitz zurück. Erneuerte Kopien sind nur in dieser Partie spielbar und werden beim zweiten Spielen nicht noch einmal abgezogen (`Kartenspiel.erneuert`). Grund: Gäbe er den Besitz zurück, wäre er eine Münzmaschine (drei Flüstern zurück wären 120 Münzen wert) und sein Wert hinge am Preis der anderen Karten statt an der Partie.
- Nadel: Der Refresh zählt als starke Karte (Bronze, R17); jede erneut gespielte Kopie zählt wie eine eigene Karte.
- Preis 250 Münzen (Startwert), im Antiquariat Desert Springs (Ende Akt 3) und in der Raststätte Crossroads (Akt 4). Grund: teurer als jede andere Karte (Läufervorgabe 200), aber für den sparsamen Spieler nach dem Abspann (über 500 Münzen) und für den normalen in Akt 4 erreichbar; vor Akt 3 gibt es keine starke Karte im Laden.
- Code: `regeln/karten.ts` (`erneuerbare`, `mitGespielterKarte`), `oberwelt/auftraege.ts` (`kartenFuerWiedereinstieg`), Feld `Partiekarten.erneuert`.
- Balance (6.12.2026): Die Clubchef-Abstände (R4) bleiben. Messlauf `kartenwert.messung.ts`: Punkte des Lesers ohne Karte / mit 3 / mit 6 Rücknahmen grober Fehler: Club 1 bei E 800 62 / 83 / 76 %, Club 4 bei E 800 42 / 61 / 41 %, Club 4 bei E 1200 46 / 35 / 55 % (je 22 bis 24 Partien). Mehr als drei Rücknahmen bringen nichts Messbares.

### R25 Sanduhr

- Wird beim Angebot des Wiedereinstiegs aus dem Besitz gespielt, nicht aus dem Deck. Zählt nicht als gespielte Karte (R17).
- Gebaut am 25.12.2026 (`oberwelt/sanduhr.ts`): Knopf „Mit Sanduhr ab hier“ mit „Gold bleibt möglich“ auf der Ergebniskarte. Er steht nur nach einem verlorenen Clubkampf da, solange die Goldnadel dieses Clubs fehlt und bis zum Kipppunkt keine Karte gespielt ist, die für die Nadel zählt; sonst könnte ein Sieg kein Gold mehr geben, und die Karte wäre umsonst.
- Der Vertrag kennt nur „vorher“ und „während“; nötig ist „nachher“ (Vorschlag V3).

### R26 Vorgaben: Feld und Spiegelung

- Das Feld in `karten.json` (`f2`, `g1`) nennt die Figur aus Sicht eines weißen Gegners. Spielt der Gegner Schwarz, wird die Reihe gespiegelt (Reihe r → 9 − r): `f2` → `f7`, `g1` → `g8`.
- Beispiele (Leser Weiß, Gegner Schwarz ohne Springer g8): `rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`; ohne Bauer f7: `rnbqkbnr/ppppp1pp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`.
- Rochaderechte bleiben, weil weder Turm noch König fehlen. Eröffnungsbuch und Praxisbuch sind in Vorgabepartien aus (`eroeffnung` wird `frei`).
- Hinweis: Der Kommentar in `karten.ts` nennt „f7“, „g8“ als Beispiel, die Daten „f2“, „g1“; die Regel hier gilt für beide Schreibweisen, wenn das Feld als „aus Sicht eines weißen Gegners“ gelesen wird (Vorschlag V4).

### R27 Erhalt

| Anlass                                                   | Karte                                  | Anzahl |
| -------------------------------------------------------- | -------------------------------------- | ------ |
| Ambrose erwacht (Quest `mapleFalls.dasBrett`, Schritt 2) | `fingerzeig`                           | 1      |
| Erste bestandene Aufgabenreihe Club 1                    | `gefahrenradar`                        | 1      |
| Erste bestandene Aufgabenreihe Club 2 bis 8              | `zweiteChance`                         | 1      |
| Erster Sieg gegen einen Straßengegner                    | `zweiteChance`                         | 1      |
| Hilfe-Quest erledigt                                     | `fluestern` (Questdaten dürfen ändern) | 1      |
| Begegnungs-Quest erledigt                                | laut Questdaten (Sam: `zweiteChance`)  | 1–2    |
| Rätsel-Quest erledigt                                    | `fluestern`                            | 1      |
| Erste Clubnadel eines Clubs (jede Stufe)                 | `mentorzug` und „Ambroses Notiz“       | 1      |
| Erinnerung (Zugerraten) mit mindestens 70 Prozent (R31)  | `bauernvorgabe` und ein Partiefragment | 1      |
| Alle Nebenquests einer Stadt erledigt                    | `springervorgabe`                      | 1      |
| Pinewood-Camp-Aufgaben (Staffel 2)                       | `zeitbonus`                            | 2      |
| Post-Game: erste Goldnadel je Club im zweiten Durchlauf  | `sanduhr`                              | 1      |
| Kauf: Antiquariat Desert Springs, Raststätte Crossroads  | `refresh` (250 Münzen)                 | 1      |

- Dauerhafte Karten kommen nur einmal; ein zweiter Erhalt gibt stattdessen eine `zweiteChance`.
- Höchstbestand je Verbrauchskarte 9 (Startwert); darüber sagt Ambrose „Deine Tasche ist voll“ und die Karte verfällt.
- „Ambroses Notiz“ (Stellung des Schlüsselmoments) ist ein Sammelstück im Album ohne Spielwirkung, keine Kartensorte.

### R28 Story-Sperren

| Partie                                                     | Karten                                |
| ---------------------------------------------------------- | ------------------------------------- |
| Erstes Treffen mit Victor (fester Verlauf, R33)            | gesperrt (`kartenErlaubt: false`)     |
| Clubkampf Old Harbor (Tiefpunkt, Held spielt ohne Ambrose) | gesperrt                              |
| Finale gegen Victor                                        | gesperrt                              |
| Halbfinale gegen den ZERO-gestützten Spieler               | erlaubt, Sonderregel Mentor-Zug (R29) |

### R29 Mentor-Zug in Akt 3 und im Halbfinale

- Von der Szene „Tiefpunkt“ (Old Harbor) bis zur Szene „Versöhnung“ (Desert Springs) ist `mentorzug` gesperrt: Er lässt sich nicht ins Deck legen; im Album trägt er ein Schloss mit Ambroses Satz.
- Im Halbfinale liegt der Mentor-Zug ohne Besitz als vierte Karte frei im Deck, einmal spielbar, ohne Verbrauch und ohne Folge für die Wertung („Held und Ambrose spielen gemeinsam“). Wer ihn nicht spielt, bekommt den Extra-Abspann (Dokument 02, 2.7).
- Der Vertrag hat dafür noch kein Feld (Vorschlag V6).

### R29b Ambrose fehlt im Tiefpunkt

- Zwischen „Tiefpunkt“ (`tiefpunktGesehen`) und „Versöhnung“ (`versoehnungGesehen`) ist Ambrose
  nicht da (Wunsch des Haupt-Chats, 13.11.2026): Die Figur `ambrose` steht auf keiner Karte (die
  geladene Karte verliert das Objekt), Partiemomente mit `sprecher: ambrose` fallen weg.
- Seine Karten sind in der Deckwahl grau und nicht wählbar, darunter „Er ist nicht da.“: Karten, in
  denen Ambrose selbst handelt (Mentor-Zug, Schutzengel, Fingerzeig, Flüstern und Klares Flüstern).
  Sprüche und Werkzeugkarten gehören dem Helden und bleiben.
- Code: `regeln/abwesenheit.ts`; R29 (Mentor-Zug) und R29a (Schutzengel) fragen dieselbe Bedingung.

### R29a Schutzengel (K4)

- Verbrauchskarte, Stufe mittel, „während“ (Dokument 11, K4; Wunsch des Autors, 13.11.2026). Gespielt
  wacht sie über die nächsten fünf eigenen Züge (`wirkung.zuege` in `karten.json`).
- Vor jedem dieser Züge bewertet die Engine kurz (250 ms) den besten Wert der Stellung und den Wert
  nach dem Zug. Ein grober Fehler wird nicht ausgeführt: Verlust von zwei Bauerneinheiten oder mehr
  gegenüber dem besten Zug, ein zugelassenes Matt oder ein verpasstes eigenes Matt. Ambrose hält ihn
  mit „Das spielst du besser nicht.“ auf und nennt höchstens die Art des Fehlers („Da hängt etwas.“,
  „Dein König.“, „Da geht mehr.“), nie den besseren Zug. Der Held zieht neu.
- Einmal je Karte: Nach dem ersten Aufhalten wacht sie nicht mehr. Antwortet die Engine nicht, wird
  der Zug gespielt (der Engel blockiert nie).
- Gesperrt ohne Ambrose: zwischen „Tiefpunkt“ und „Versöhnung“ (wie R29) und im Finale; dort lässt
  sie sich nicht ins Deck legen.
- Erhalt: Laden Antiquariat in Desert Springs (90 Münzen) und Szene 69 (Vergabe durch den Dialog).
- Code: `regeln/schutzengel.ts` (Regeln), `anbindung/useSchutzengel.ts` (Prüfung vor dem Zug).

## 5. Aufgabenreihen (Entscheidungen A7, A8)

### R30 Umfang aus dem Zeitbudget

- Zeitbudget T je Club in `orte.json` (`club.aufgaben.minuten`), Richtwert 10 bis 15 Minuten.
- Schwierigkeit aus A (Startwerte):

| A         | Schwierigkeit | Sekunden je Motivaufgabe |
| --------- | ------------- | ------------------------ |
| unter 700 | 1             | 50                       |
| 700–999   | 2             | 60                       |
| 1000–1299 | 3             | 90                       |
| 1300–1599 | 4             | 120                      |
| ab 1600   | 5             | 150                      |

- Buchübungen: alle in `club.aufgaben.buchuebungen` genannten, höchstens 3, je 120 Sekunden.
- Motivaufgaben: (T · 60 − 120 · Zahl der Buchübungen) / Sekunden je Aufgabe, abgerundet, aus den `themen` des Clubs.
- Gesamtzahl begrenzt auf 8 bis 15 (im Prototyp noch nicht umgesetzt; R30a rechnet ohne Grenze).
- Beispiel Club 1 (T = 12, drei Buchübungen), A = 800: 3 Buchübungen + (720 − 360) / 60 = 6 Motivaufgaben = 9 Aufgaben. Mit T = 15: 3 + 9 = 12.
- Das Spiel ist ohne Buch spielbar: Die Buchübungen kommen aus den Daten der App (Abbildung mit FEN), der Leser braucht das Buch nicht.

### R30a Datenformat der Runden (`runden.json`, Schritt 8f)

| Feld           | Bedeutung                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| `kennung`      | Runde, wie sie Ink mit `beginneAufgaben(kennung)` und Quests mit Ereignis `aufgaben` nennen (`cedarCreek.reiheDex`) |
| `ort`          | Ort, dessen Club das Zeitbudget liefert (`club.aufgaben.minuten` in `orte.json`)                                    |
| `steller`      | Figur, die die Aufgaben stellt                                                                                      |
| `reihe`        | `true`: Block der Aufgabenreihe vor dem Clubkampf; `false`: Nebenquest, Rätsel, Erinnerung                          |
| `buchuebungen` | Labels der Buchübungen dieses Blocks, Teilmenge von `club.aufgaben.buchuebungen`                                    |
| `themen`       | Themen der Motivaufgaben (Lichess-Zusatzaufgaben oder Buchmotive des Taktiktrainers); leer: nur Buchübungen         |
| `anzahl`       | Feste Zahl der Motivaufgaben (Rätsel, Erinnerung); fehlt sie, gilt das Zeitbudget                                   |
| `hoechstens`   | Obergrenze der Motivaufgaben aus dem Zeitbudget (ohne `anzahl`); rechnet das Budget weniger, bleibt es dabei        |

- Zeitbudget je Block: Motivaufgaben des Clubs nach R30 (Zeitbudget minus höchstens drei Buchübungen à 120 Sekunden, geteilt durch die Sekunden je Aufgabe), gleichmäßig auf die Blöcke mit `reihe: true` verteilt, abgerundet, mindestens eine. Beispiel Cedar Creek, 15 Minuten, Schwierigkeit 2, zwei Blöcke: (900 − 360) / 60 = 9, also 4 Motivaufgaben je Block plus die Buchübungen des Blocks.
- Obergrenze (Prüfrunde 24.12.2026, schwacher Neuling): `cedarCreek.reiheDex` hat `hoechstens: 3`. Bei Schwierigkeit 1 ergab das Budget 5 Motivaufgaben, mit den zwei Buchübungen sieben Aufgaben am Stück (Grenze 5 Punkte); jetzt sind es fünf (Grenze 3,5). Ab Schwierigkeit 3 rechnet das Budget ohnehin höchstens 3, dort ändert sich nichts.
- Schwierigkeit: aus der Wertung der App (Tabelle R30), bis die Abenteuerwertung A (R2) gebaut ist; ohne Wertung Schwierigkeit 1.
- Grenzen des Prototyps: (1) „Mit Hilfe“ (R31) gibt es seit dem 24.12.2026: gelöst nach Hinweis oder Fehlversuch zählt 0,5 (Taktik- und Endspielaufgaben). (2) Nur Buchübungen mit Lösungszug laufen in der Runde (sie liegen im Taktiktrainer); Zählübungen (`ueb:zaehlen-vorstoss`, `ueb:angriff-zaehlen`) und Mattführungen (`ueb:damenmatt`, `ueb:turmmatt`) fallen heraus. (3) Das Thema `zaehlen` hat noch keinen Trainer in der Runde. (4) Erinnerungen (Zugerraten) laufen vorerst als Mattbilder-Runde mit fester Zahl.

### R31 Verteilung, Bestehen, zweite Runde

- Die Aufgaben kommen in Blöcken von den Figuren, die `runden.json` als `steller` nennt (in der Regel die Clubmitglieder), Buchübungen zuerst. Die Blockgröße folgt aus R30a; Richtwert 4 bis 6.
- Alle Blöcke mit `reihe: true` eines Clubs bestanden → `Clubstand.aufgabenreihe`. Jeder Block wird einzeln bestanden und einzeln wiederholt.
- Wertung je Aufgabe: richtig 1, mit Hilfe 0,5, falsch 0 (Stufen des Trainers der App).
- Bestanden ab 70 Prozent der möglichen Punkte. Beispiel 9 Aufgaben: ab 6,3 Punkten, also etwa 6 richtige und eine mit Hilfe.
- Nicht bestanden: Dasselbe Mitglied stellt eine zweite Runde mit neuen Aufgaben (keine aus der ersten), gleiche Zahl, Schwierigkeit eine Stufe niedriger (mindestens 1). Jeder weitere Versuch eine Stufe leichter als der vorige, mindestens 1, ohne Grenze („Noch eine Runde, eine Stufe leichter“).
- Notausgang (Prüfrunde 24.12.2026: schwacher Spieler hing fest): Ab dem vierten Versuch derselben Runde genügt die Hälfte der möglichen Punkte; wer jede Aufgabe mit Hilfe löst, besteht dann. „Mit Hilfe“ heißt: gelöst nach einem Hinweis oder einem Fehlversuch; „Ich komme nicht drauf“ zählt 0. Proben (`einmal`) und Buchrätsel haben keinen Notausgang.
- Die bestandene Aufgabenreihe ist Voraussetzung für den Clubkampf (`Clubstand.aufgabenreihe`).
- Ergebniskarte einer Runde aus genau einer Aufgabe (Proben, Prüfrunde 24.12.2026): kein Punktesatz, nur „Gelöst!“ oder „Das war es noch nicht.“; Knöpfe und Wertung wie sonst. Ab zwei Aufgaben nennt die Karte Punkte und Grenze.
- Erinnerungen Ambroses (Zugerraten, Entscheidung C3) folgen derselben 70-Prozent-Grenze, gezählt über die Züge der Partie, die der Leser errät.

### R32 Zählen in der App

Jede Aufgabenrunde im Spiel hat `zaehltFuerApp: true`: Sie läuft durch `NACH_DER_RUNDE` der App und zählt für die Wiederholung (Leitner) und das Tagesprotokoll (Entscheidung A8). So sieht der Leser in der App denselben Lernstand.

## 6. Niederlage und Tempo

### R33 Story-Partie mit festem Verlauf: Victor zu Beginn

- Victor (Rolle `story`, E + 500) spielt Weiß; der Leser übernimmt Schwarz in einer schon schlechten Stellung um Zug 12 (Bewertung −2,5 bis −4 Bauern aus Sicht des Lesers, Tiefe 12). Victor begründet die Stellung selbst („Ich spiele nicht von vorn gegen Anfänger. Mein Trainer gibt mir Stellungen.“, `maple-falls-clubraum.ink`, Knoten `victor_wartet`). Die Stellung steht fest: Begegnung `mapleFalls.victor` in `begegnungen.json` (Spanisch, Zug 12, Schwarz am Zug, ein Springer weniger). Die Engine-Prüfung des dritten Auftrags von mittel-2 ergab für die heutige Stellung etwa −6,5 bis −7 (außerhalb); ein Ersatz im Bereich steht im Bericht und wird nach Bestätigung des Haupt-Chats eingetragen.
- Karten gesperrt, kein Wiedereinstieg, keine Überheblichkeit, keine Ablenkung, zählt weder für die App noch für A (`zaehltFuerApp: false`).
- Jeder Ausgang führt die Story weiter, mit zwei Dialogvarianten: Niederlage → Victor herablassend, Ambrose tröstet („Er hat nicht dich besiegt, sondern diese Stellung“). Remis oder Sieg → Victor fassungslos („Glück gehabt“), Dialogvariable `victorUeberrascht` = 1, Sammelstück „Ambroses Notiz“ mit der Stellung.
- Grund: Dokument 02, 2.7 verlangt, dass der Leser die Niederlage nicht als unfair erlebt; die schlechte Stellung erklärt sie, beide Varianten verhindern eine Sackgasse.

### R34 Ablauf nach einer Niederlage

1. Kurzer Ergebnisbildschirm (ein Satz, aufmunternd, keine Zahlen).
2. Ambrose zeigt **einen** Moment: den entscheidenden Fehler (`Kipppunkt.fehler` oder sonst den Schlüsselmoment mit dem größten Verlust des Lesers), mit Buchbezug, wenn erkannt.
3. Angebot, wenn R14 erfüllt: „Ab hier noch einmal“ (Wiedereinstieg), „Ganz von vorn“, „Später“. Mit Sanduhr im Besitz zusätzlich „Mit Sanduhr ab hier“.
4. Der Gegner wird für den nächsten ganzen Versuch sichtbar überheblich (R9).
5. Nach der dritten Niederlage in Folge gegen denselben Gegner schlägt Ambrose eine Hilfe vor: Aufgabenreihe des Clubs noch einmal, eine Begegnungs-Quest (Ablenkung, Steckbrief) oder eine Karte. Nur ein Vorschlag, keine Sperre.

### R35 Abbruch und Aufgabe

- Aufgabe ist eine Niederlage (mit allen Folgen aus R34).
- Verlässt der Leser die Partie ohne Aufgabe (Ausgang `abgebrochen`), zählt sie nirgends: keine Nadel, keine Überheblichkeit, keine Wertung, kein Protokolleintrag für Statistiken; verbrauchte Karten bleiben verbraucht. `laufendePartie` bleibt gesetzt, bis der Leser sie fortsetzt oder neu beginnt.

### R36 Nach einem Sieg

- Ambrose zeigt die zwei Schlüsselmomente (`Partieergebnis.momente`, höchstens zwei).
- Belohnungen nach R27, Nadel nach R18.

## 7. Zählen in der App (Entscheidung A2)

### R37 Was wofür zählt

| Partie oder Runde                                  | `zaehltFuerApp` | Partienliste, Tagesprotokoll, Erfahrung, Rekorde | Elo der App, Rivalen, Duelle | A und E (R2, R3) |
| -------------------------------------------------- | --------------- | ------------------------------------------------ | ---------------------------- | ---------------- |
| Ganze Partie aus der Grundstellung, Story-Gegner   | ja              | ja                                               | nie                          | ja (R38)         |
| Ganze Partie aus der Grundstellung, Bot der App    | ja              | ja                                               | ja, ohne eigene Karte        | ja (R38)         |
| Ganze Partie mit Vorgabe                           | nein            | nein                                             | nie                          | nein             |
| Wiedereinstieg                                     | nein            | nein                                             | nie                          | nein             |
| Stellungsduell                                     | nein            | nein                                             | nie                          | nein             |
| Story-Partie mit festem Verlauf (Victor zu Beginn) | nein            | nein                                             | nie                          | nein             |
| Aufgabenrunde                                      | ja              | Wiederholung und Tagesprotokoll                  | –                            | –                |
| Erinnerung (Zugerraten)                            | ja              | Tagesprotokoll wie der Trainer „Zug erraten“     | –                            | –                |

- `zaehltFuerApp` steht im Partieauftrag, also vor dem Start; deshalb hängt es nicht davon ab, ob in der Partie Karten gespielt werden.
- Ungewertet im Sinn der App (`gewertet: false`) ist jede Story-Partie (`04_Architektur.md`, Abschnitt 3).
- Bots der App (Entscheidung A2, geändert am 8.12.2026, Wunsch des Autors, mit dem App-Chat abgestimmt; `regeln/appwertung.ts`): Eine Herausforderung (`gegner.json` `staerke.art` „bot“) als ganze Partie aus der Grundstellung ohne Variante zählt für die Elo-Wertung der App. `oberwelt/partiestart.ts` setzt `appWertung` im Auftrag und `laufendeWertung.appKlasse` (Zeitklasse nach der Uhr wie `spiel/elomodell.ts` `wertungstempo`, ohne Uhr Schnellschach), `anbindung/partiestart.ts` setzt `gewertet: true`; die App bucht die Partie nach ihrer Auswertung auf demselben Weg wie jede gewertete Partie (`speicher/partien.ts` `mitWerten`, `spiel/wertung.ts` `wertungspunktFuer`), mit der festen Zahl des Bots und in der Zeitklasse der Uhr. Damit zählt ein Sieg auch für „besiegte Bots“ und den Rivalen der App, nicht für Duelle (die lassen Abenteuerpartien aus).
- Karten (Entscheidung des Autors, 8.12.2026: „keine Karte außer freien oder leichten, wie R38“): Freie und leichte Karten lassen die Partie für die App und für A gewertet, mittlere und starke nicht (`kartenLassenWertung` in `regeln/herausforderer.ts`, gleich in `appWertungsklasse` und `herausforderungGewertet`). Eine starke Vorgabe „vorher“ verhindert die App-Wertung schon beim Start, eine mittlere oder starke Karte in der Partie setzt `gewertet: false` in die laufende Partie (`anbindung/appwertung.ts`). Zurücknehmen mit „Zweite Chance“ (leicht) schließt die App-Wertung in der App selbst aus (Rücknahme); A rechnet die Partie dann selbst.
- Keine doppelte Zählung: Wertet die App die Partie in Schnellschach, rechnet der Rückweg keinen eigenen Schritt für A (`zaehltNurUeberApp`); A folgt über `mitAppWertung` (R2).
- Die Ergebniskarte sagt bei einer solchen Partie „Diese Partie zählt auch für deine Wertung in der App.“ (`regeln/wertungshinweis.ts`).

### R38 Zählt für A

Eine Story-Partie zählt für A (R2) und für `eingangPartien` (R3), wenn alle gelten: ganze Partie aus der Grundstellung, `zaehltFuerApp: true`, Ausgang nicht `abgebrochen`, keine mittlere oder starke Karte gespielt. Grund: Mit Mentor-Zug oder Flüstern gewonnene Partien würden A künstlich heben und Straßengegner zu stark machen.

## 8. Spielzeit-Richtwerte

### R39 Clubbesuch (Staffel 1)

| Baustein                                 | Minuten    | Messung im Spielstand                       |
| ---------------------------------------- | ---------- | ------------------------------------------- |
| Ankunft, Laufen, Dialoge der Stadt       | 5–10       | Spielzeit je Ort minus Partien und Aufgaben |
| Nebenquests (2–3) mit Straßenpartien     | 20–30      | Partiedauern Straße und Duelle              |
| Erinnerung Ambroses (Zugerraten)         | 5–8        | Dauer der Runde                             |
| Aufgabenreihe                            | 10–15      | `Aufgabenergebnis.sekunden`                 |
| Clubkampf (ein Versuch)                  | 20–40      | `Partieergebnis.sekunden`                   |
| Wiederholungen nach Niederlagen (Mittel) | 10–20      | Partiedauern mit Ausgang `niederlage`       |
| **Summe Clubbesuch**                     | **70–120** |                                             |

### R40 Staffeln

Gemessen mit dem Zeitmodell der Balance-Analyse (15.11.2026): Gesamtsimulation mit Mitschrift, 130 Wörter je Minute, ganze Partie ohne Uhr 25 Minuten, 10 + 5 18 Minuten, 5 + 3 11 Minuten, Laufen nach `oberwelt/szene.ts`. **Kernpfad** = Pflichtschach und Hauptgeschichte, ohne Wiederholungen; **alles** = jede Nebenquest, jede freiwillige Partie einmal; dazu kommen die Wiederholungen nach Niederlagen (Einsteiger ohne Buch etwa +1 h in Akt 1 und 2, +2 h in Akt 3 und 4).

| Abschnitt                                                      | Kernpfad (h) | Alles (h) |
| -------------------------------------------------------------- | ------------ | --------- |
| Akt 1: Intro, Fund des Bretts, erste Partie, Victor, Clubs 1–2 | 2,5–3        | 5–5,5     |
| Akt 2: Clubs 3–4, Cliffhanger                                  | 2,5          | 4,5–5     |
| **Staffel 1**                                                  | **5–5,5**    | **10**    |
| Akt 3: Clubs 5–7, Port Delacroix, Desert Springs               | 3            | 7–7,5     |
| Akt 4: Club 8, Ghost Town, Landesmeisterschaft (6 Partien)     | 4,5          | 10        |
| **Staffel 2**                                                  | **7,5**      | **17**    |
| Post-Game (zweiter Durchlauf, Weltmeisterschaft)               | 5–10         | –         |

- Grundlage: Dokument 02, 2.1 (18 Stunden Hauptspiel) und `04_Architektur.md`, Abschnitt 5 (Clubbesuch 60 bis 90 Minuten ohne Wiederholungen). Bis 15.11.2026 standen hier 3–4 / 3–4 / 5–6 / 4–5 Stunden; die Messung zeigt, dass der Kernpfad kürzer und das vollständige Spiel deutlich länger ist. Die Minuten liegen vor allem in freiwilligen ganzen Partien; diese tragen deshalb seit 15.11.2026 eine Uhr, wo es zur Figur passt (Schach960 im Musikhaus, Céleste, Prototyp Z-1).
- Schachstrecken (RO5, „nie mehr als 30 Minuten Schach am Stück“): Zwischen zwei Pflichtpartien steht eine Szene ohne Brett (Pause nach Sams Revanche, Pause nach Runde 2 der Vorrunde). Zwei ganze Partien ohne Uhr hintereinander dauern trotzdem etwa 50 Minuten; das bleibt nur in der Vorrunde (Runde 1 und 2).
- Nachmessen: `spielzeitSekunden` gibt die Summe, `spielzeitJeOrt` die Spielzeit je Ort (Vorschlag V7, umgesetzt; beim Verlassen der Welt fortgeschrieben). Liegt ein Testlauf des Autors um mehr als ein Drittel daneben, werden zuerst R30 (Aufgabenzahl) und R13 (Zugzahl der Duelle) angepasst, nicht die Stärke.

## 9. Welt

### R41 Reise zwischen Orten

- Übergänge (`art: uebergang` in `orte.json`) verbinden nur Karten desselben Ortes.
- Zwischen Orten reist der Held über einen Dialog: Die Ink-Szene ruft die externe Funktion `reise(karte, ausloeser)` auf, zum Beispiel an der Bushaltestelle im Park von Maple Falls `reise("cedarCreek.aussen", "bushaltestelle")` und in Cedar Creek am Auslöser `busZurueck` zurück zum Park. So kann die Geschichte die Reise erlauben oder verweigern („Heute fährt er ohne dich“).
- Auslöser dürfen das Feld `karte` tragen, wenn derselbe Name auf mehreren Karten eines Ortes vorkommt oder ein Rückweg eindeutig sein muss; getrennte Namen je Seite (`bibliothekTuer` / `bibliothekAusgang`) gehen weiter.
- Ein Pipeline-Test prüft, dass jedes `reise`-Ziel als Karte und Auslöser existiert.

### R42 Dialogvariablen

Ink-Variablen, die über Szenen hinweg gelten, liegen in `Abenteuerstand.dialogvariablen`. Jede Datei deklariert die Variablen, die sie liest, mit demselben Startwert (`VAR`); keine Variable hat in zwei Dateien verschiedene Startwerte.

- **Von der Hülle gesetzt** (`regeln/dialogvariablen.ts`), nie von einer Ink-Datei:
  - `ausgang<Ort><Begegnung>`: Kennung der Begegnung ohne Punkt, Teile mit großem Anfangsbuchstaben (`mapleFalls.clubkampf` → `ausgangMapleFallsClubkampf`); Text `""` (nicht gespielt), `sieg`, `remis`, `niederlage`, `abgebrochen`. Die Dialoge behandeln `abgebrochen` wie nicht gespielt (R35); für die Quests zählt ein Abbruch als Niederlage.
  - `<runde>Bestanden`: letzter Teil der Rundenkennung (`mapleFalls.reiheSam` → `reiheSamBestanden`), `true` nach Bestehen; nicht bestanden ändert nichts.
  - `nadel<Ort>` (`nadelMapleFalls`): beste Clubnadel, 0 keine, 1 Bronze, 2 Silber, 3 Gold.
  - `held`: Name des Helden aus dem Spielstand, nur gelesen.
- **Von Ink gesetzt:** Merker der Szenen (`…Gesehen`, `…Getroffen`), Zähler wie `ambroseVertrauen`, und die Nachgespräch-Marken `clubkampfBesprochen` (zuletzt gewürdigte Nadel).
- Die Hülle öffnet nach einer Partie oder Runde keinen Dialog von selbst; das Nachgespräch kommt beim nächsten Ansprechen der Figur.
- **Wegsperren S15 bis S17** (`32_Wegsperren.md`): je Sperre `testteam<Ort>Gesehen`, `testteam<Ort>Durch` (öffnet den Übergang für immer), `testteam<Ort>Spielt` (eine Partie ist noch nicht gewertet) und `testteam<Ort>Niederlagen` (Zahl der Fehlversuche, an S17 auch Remis; der dritte öffnet) mit `<Ort>` = `Wald`, `Bruecke`, `Gitter`, gesetzt von der Ink-Datei des Wegs. `testteamStand` (0 bis 3, je Akt eine Stufe) lesen auch `capital-arena-aussen` und `capital-arena-ubahnhof`. Niederlagen zählt eine Variable, weil die App jeden Dialog als neue Geschichte beginnt.

Verzeichnis (Stand Akt 1, aus dem Bericht von mittel-1 vom 08.11.2026; MF = `maple-falls-`, CC = `cedar-creek-`):

| Variable                        | Typ, Start             | Setzt                                           | Liest                                                                                  | Bedeutung                                                                                                      |
| ------------------------------- | ---------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `ausgangCedarCreekClubkampf`    | Text, `""`             | Hülle                                           | CC-bibliothek                                                                          | Ausgang der Begegnung: "" nicht gespielt, sieg, remis, niederlage, abgebrochen (zählt wie nicht gespielt, R35) |
| `ausgangCedarCreekRosaDuell`    | Text, `""`             | Hülle                                           | CC-aussen                                                                              | Ausgang der Begegnung: "" nicht gespielt, sieg, remis, niederlage, abgebrochen (zählt wie nicht gespielt, R35) |
| `ausgangMapleFallsClubkampf`    | Text, `""`             | Hülle                                           | MF-clubraum                                                                            | Ausgang der Begegnung: "" nicht gespielt, sieg, remis, niederlage, abgebrochen (zählt wie nicht gespielt, R35) |
| `ausgangMapleFallsErsteLektion` | Text, `""`             | Hülle                                           | MF-aussen, MF-dachboden, MF-wohnzimmer                                                 | Ausgang der Begegnung: "" nicht gespielt, sieg, remis, niederlage, abgebrochen (zählt wie nicht gespielt, R35) |
| `ausgangMapleFallsSamRevanche`  | Text, `""`             | Hülle                                           | MF-clubraum                                                                            | Ausgang der Begegnung: "" nicht gespielt, sieg, remis, niederlage, abgebrochen (zählt wie nicht gespielt, R35) |
| `ausgangMapleFallsSkaterJo`     | Text, `""`             | Hülle                                           | MF-park                                                                                | Ausgang der Begegnung: "" nicht gespielt, sieg, remis, niederlage, abgebrochen (zählt wie nicht gespielt, R35) |
| `ausgangMapleFallsVictor`       | Text, `""`             | Hülle                                           | MF-clubraum                                                                            | Ausgang der Begegnung: "" nicht gespielt, sieg, remis, niederlage, abgebrochen (zählt wie nicht gespielt, R35) |
| `erinnerungNewYorkBestanden`    | Wahrheitswert, `false` | Hülle                                           | CC-archiv                                                                              | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `nadelCedarCreek`               | Zahl, `0`              | Hülle                                           | CC-archiv, CC-aussen, CC-bibliothek                                                    | beste Clubnadel: 0 keine, 1 Bronze, 2 Silber, 3 Gold                                                           |
| `nadelMapleFalls`               | Zahl, `0`              | Hülle                                           | MF-aussen, MF-clubraum, MF-dachboden, MF-wohnzimmer                                    | beste Clubnadel: 0 keine, 1 Bronze, 2 Silber, 3 Gold                                                           |
| `parkbankRaetselBestanden`      | Wahrheitswert, `false` | Hülle                                           | MF-park                                                                                | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `reiheDexBestanden`             | Wahrheitswert, `false` | Hülle                                           | CC-bibliothek                                                                          | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `reiheJunoBestanden`            | Wahrheitswert, `false` | Hülle                                           | MF-clubraum, MF-dachboden                                                              | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `reiheMaeBestanden`             | Wahrheitswert, `false` | Hülle                                           | CC-bibliothek                                                                          | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `reiheSamBestanden`             | Wahrheitswert, `false` | Hülle                                           | MF-clubraum, MF-dachboden                                                              | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `springerLilyBestanden`         | Wahrheitswert, `false` | Hülle                                           | MF-aussen                                                                              | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `todsuendenBestanden`           | Wahrheitswert, `false` | Hülle                                           | MF-clubraum                                                                            | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `trocknerStellungBestanden`     | Wahrheitswert, `false` | Hülle                                           | CC-waschsalon                                                                          | Runde bestanden (nicht bestanden ändert nichts)                                                                |
| `abernathyBrief`                | Wahrheitswert, `false` | MF-park                                         | MF-park                                                                                | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `abernathyGetroffen`            | Wahrheitswert, `false` | MF-park                                         | MF-park                                                                                | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `ambroseVertrauen`              | Zahl, `0`              | CC-archiv, CC-aussen, MF-clubraum, MF-dachboden | CC-archiv, CC-aussen, MF-clubraum, MF-dachboden                                        | Zähler für Ambroses Vertrauen (für spätere Akte)                                                               |
| `ankunftCedarCreekGesehen`      | Wahrheitswert, `false` | CC-aussen                                       | CC-aussen, MF-park                                                                     | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `ankunftGesehen`                | Wahrheitswert, `false` | MF-wohnzimmer                                   | MF-wohnzimmer                                                                          | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `archivGeordnet`                | Wahrheitswert, `false` | CC-archiv                                       | CC-archiv, CC-bibliothek                                                               | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `aufbruchGesehen`               | Wahrheitswert, `false` | MF-wohnzimmer                                   | MF-park, MF-wohnzimmer                                                                 | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `boatengGetroffen`              | Wahrheitswert, `false` | CC-waschsalon                                   | CC-waschsalon                                                                          | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `boatengLagos`                  | Wahrheitswert, `false` | CC-waschsalon                                   | CC-waschsalon                                                                          | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `brettBeruehrt`                 | Wahrheitswert, `false` | MF-dachboden                                    | MF-dachboden, MF-wohnzimmer                                                            | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `clubBeigetreten`               | Wahrheitswert, `false` | MF-clubraum                                     | MF-aussen, MF-clubraum, MF-dachboden                                                   | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `clubkampfBesprochen`           | Zahl, `0`              | MF-clubraum                                     | MF-clubraum                                                                            | zuletzt gewürdigte Nadel in Maple Falls (Nachgespräch einmal je Verbesserung)                                  |
| `clubkampfCedarCreekBesprochen` | Zahl, `0`              | CC-bibliothek                                   | CC-bibliothek                                                                          | dasselbe für Cedar Creek                                                                                       |
| `dexGetroffen`                  | Wahrheitswert, `false` | CC-bibliothek                                   | CC-bibliothek                                                                          | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `endeAkt1Gesehen`               | Wahrheitswert, `false` | CC-aussen                                       | CC-aussen, MF-dachboden                                                                | Ende von Akt 1 am Steg gesehen                                                                                 |
| `ersteLektionBesprochen`        | Wahrheitswert, `false` | MF-dachboden                                    | MF-dachboden                                                                           | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `ersterAbendGesehen`            | Wahrheitswert, `false` | MF-wohnzimmer                                   | MF-wohnzimmer                                                                          | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `erzaehlung1858Gesehen`         | Wahrheitswert, `false` | CC-archiv                                       | CC-archiv, CC-bibliothek                                                               | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `held`                          | Text, `"Du"`           | Hülle (Spielstand)                              | CC-archiv, CC-aussen, CC-bibliothek, MF-clubraum, MF-dachboden, MF-park, MF-wohnzimmer | Name des Helden (setzt die Hülle aus dem Spielstand, nur gelesen)                                              |
| `joGetroffen`                   | Wahrheitswert, `false` | MF-park                                         | MF-park                                                                                | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `junoGetroffen`                 | Wahrheitswert, `false` | MF-aussen                                       | MF-aussen                                                                              | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `kenntHale`                     | Wahrheitswert, `false` | MF-clubraum                                     | CC-archiv, MF-clubraum, MF-dachboden, MF-wohnzimmer                                    | Victor-Szene gesehen, der Name Hale ist gefallen                                                               |
| `lilyGeholfen`                  | Wahrheitswert, `false` | MF-aussen                                       | MF-aussen                                                                              | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `lilyGetroffen`                 | Wahrheitswert, `false` | MF-aussen                                       | MF-aussen                                                                              | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `maeEingeladen`                 | Wahrheitswert, `false` | CC-bibliothek                                   | CC-aussen, CC-bibliothek                                                               | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `maeGetroffen`                  | Wahrheitswert, `false` | CC-bibliothek                                   | CC-bibliothek                                                                          | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `okaforGetroffen`               | Wahrheitswert, `false` | CC-bibliothek                                   | CC-archiv, CC-bibliothek                                                               | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `parkbankBrettGefunden`         | Wahrheitswert, `false` | MF-park                                         | MF-park                                                                                | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `rosaGetroffen`                 | Wahrheitswert, `false` | CC-aussen                                       | CC-aussen                                                                              | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `samGetroffen`                  | Wahrheitswert, `false` | MF-clubraum                                     | MF-clubraum                                                                            | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `samKlagt`                      | Wahrheitswert, `false` | MF-clubraum                                     | MF-clubraum                                                                            | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `samVersoehnt`                  | Wahrheitswert, `false` | MF-clubraum                                     | MF-clubraum                                                                            | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `sternennachtGesehen`           | Wahrheitswert, `false` | CC-aussen                                       | CC-aussen, CC-bibliothek                                                               | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `victorCedarCreekGesehen`       | Wahrheitswert, `false` | CC-aussen                                       | CC-aussen                                                                              | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `victorGesehen`                 | Wahrheitswert, `false` | MF-clubraum                                     | MF-clubraum                                                                            | Merker der Szene (gesehen, getroffen, erledigt)                                                                |
| `victorUeberrascht`             | Zahl, `0`              | MF-clubraum                                     | MF-clubraum                                                                            | 1, wenn Victors Trainingsstellung nicht verloren ging (R33)                                                    |

### R43 Hauptweg ohne Pfeil (Grundsatz des Autors, 11.12.2026)

„Für die Hauptstory sollte immer klar sein, wo ich als Nächstes hinmuss, aus Dialogen oder aus
Gegenständen, die man angeschaut oder gefunden hat. Man darf nicht auf die Pfeile im Tagebuch
angewiesen sein. Bei Nebenaufgaben darf man rätseln. Und am Ort muss deutlich sein, wo ich stehen
muss, oder es ist ein größerer Bereich, sodass es nicht vom Zufall abhängt.“

- **Wegweisung:** Der Text, der einen Hauptschritt abschließt (Dialog, Rückmeldung nach Runde oder
  Partie, angesehener oder gefundener Gegenstand, eine sichere Zeitbrücke, der Eingang der nächsten
  Karte), nennt das nächste Ziel so, dass man es ohne Pfeil findet: einen Raum oder eine Karte („im
  Clubraum“, „am Steg in Cedar Creek“), eine Person mit ihrem Ort, oder er startet den Schritt selbst.
  Nur der Name einer Person, die woanders steht, reicht nicht. Der Tagebuchtext zählt nicht.
- **Zielfläche:** Ist das Ziel ein Ding (keine Figur), löst der ganze sichtbare Gegenstand aus
  (mehrere Auslöserfelder mit demselben Namen), mindestens 3 Felder, oder eine sichtbare Figur
  daneben führt denselben Dialog. Türen und Übergänge und Auslöser im Vorbeigehen (`vorbei`) zählen
  als deutlich. Negativbeispiel des Autors: der Bahnsteig in Desert Springs mit einem Feld.
- **Aktende:** Nach jedem Aktende nennt der Dialog das erste Ziel des nächsten Akts.
- Nebenquests dürfen rätseln. Prüfung: `python -m pipeline.abenteuer.hauptweg` mit Dauertest
  (Obergrenze je Akt, die nur sinkt); Ausnahmen mit Grund in `hauptweg_geprueft.py`.

## 10. Offene Fragen an den Autor

| Nr. | Frage                                                                                           | Empfehlung (schon so ins Regelwerk geschrieben, Widerspruch genügt)                                                                                                                  |
| --- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| F1  | Eigene Abenteuerwertung A statt der App-Wertung (R2)?                                           | Ja. Ohne sie steigen Straßengegner bei Kindern, die nur das Abenteuer spielen, nie mit; die Elo der App bleibt unberührt (A2).                                                       |
| F2  | Umrechnung Z → Stufe mit Runden und Eichpunkt in der Mitte (R6) statt „aufrunden, 1,4 bis 0,7“? | Ja; die alte Formel lässt Gegner am oberen Stufenrand zu stark spielen. Endgültig nach dem Test gegen die gemessenen Bot-Stärken.                                                    |
| F3  | Liga bestimmt die Stärke der Landesmeisterschaft (R22)?                                         | Ja, ±100 je Liga um die Werte der Architektur; das macht Gold wertvoll, ohne die Bronze-Liga unschaffbar zu machen.                                                                  |
| F4  | Wie zählt Remis in der Landesmeisterschaft?                                                     | Vorrunde mit Punkten (Sieg 1, Remis ½), weiter mit 2 von 4; Halbfinale und Finale bei Remis ein Stellungsduell aus der Schlussstellung mit vertauschten Farben. Kommt mit Staffel 2. |
| F5  | Bestandene Aufgabenreihe als Voraussetzung für den Clubkampf, auch in Club 1?                   | Ja, Club 1 bleibt mit 9 bis 12 leichten Aufgaben kurz; so lernt der Leser die Regel gleich am Anfang.                                                                                |
| F6  | Remisangebote ganz weglassen (R12)?                                                             | Ja; sonst wäre Bronze gegen den Clubchef billig, und die Engine der App müsste Angebote bewerten.                                                                                    |
| F7  | Höchstens eine Vorgabe je Partie (R24)?                                                         | Ja; Bauer und Springer zusammen wären über 400 Elo und machen den Clubkampf beliebig.                                                                                                |
