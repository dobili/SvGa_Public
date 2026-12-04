# Prüfung der Schach-App auf `beta` (4.12.2026)

Auftrag des Autors: beta (0.3.88, `bca751889`) gegen den veröffentlichten Stand main 0.3.55
(`7bae5b35`) prüfen, aus Sicht der Schach-App und der Schachprogrammierung. Geprüft von dem Chat,
der die Schach-App gebaut hat, mit vier Prüfhelfern (Speicher und Fassungen; Regeln, Engine, Bots;
Trainer und Auswertung; Spiel aus Schachsicht). Korrekturen liegen auf dem Zweig
`pruefung-schachapp` (auf beta), zum Zusammenführen durch den Spiel-Chat.

Stand von beta selbst: `npm run pruefen` grün (639 Testdateien, 4175 Tests), `tsc` fehlerfrei.

## 1. Was fehlte (auf dem Zweig nachgetragen)

- **Zweig `uebernahme-welle2` (8.11.2026) war nie in beta.** Darin: „App weitergeben“
  (Teilen-Blatt mit QR-Code ohne Abhängigkeit, Teilen-Menü, WhatsApp, Mail, Link kopieren),
  Oberflächentests der Vorprüfung (`vorpruefung-neu.spec.ts`, `vorpruefung-alt.spec.ts`),
  Zahlen im Codeführer. Übernommen per cherry-pick; der Test zu N2137 war auf beta schon in
  ähnlicher Form da (Fassung von beta behalten). Testpunkte neu als N2905/N2906 (N2605/N2606
  sind auf beta vergeben). Die Aufräumung der Testliste aus demselben Zweig ist überholt (beta
  hat die Liste am 3.12. selbst aufgeräumt) und wurde nicht übernommen.
- Offen, aber nicht verloren: die Rückfragen der Entscheidungsseite vom 8.11.
  (Phasenkarten Q15-1, „Nochmal versuchen“ Q5-1a, Abbildung gegen die Engine Q5-1c, Fallen Q3-2);
  der Autor hat sie noch nicht beantwortet.

## 2. Kaputt – auf dem Zweig behoben

| Befund                                                                                                                                                                                                                            | Datei                                                                                                             | Korrektur                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Taktikmotive: Ein Zug, der nur droht, beendete die Kombination; nach „Dh5 g6 Dxe5+“ ging der Doppelangriff verloren. Kapitel 7, Schritt 2 nennt Drohungen ausdrücklich. Wirkt im normalen Werkzeug, nicht nur in der Besprechung. | `app/src/schach/taktikmotive.ts` (`erzwungen`)                                                                    | Drohung nach der Röntgen-Regel (`drohungenVon`: Schlag mit Gewinn oder Matt) zählt als erzwingend; „Txg3 a4 Tg4“ meldet weiter keine Gabel. Test.                                         |
| Jede Abenteuerpartie zählte für Tagesprotokoll, Rekorde, Ziele; Begegnungen mit App-Bots (tom, marie …) auch für die Duellbilanz. Widerspricht A2 (`zaehltFuerApp`, „Duelle nie“).                                                | `app/src/speicher/partieprotokoll.ts`, `app/src/training/duelle.ts`, `app/src/abenteuer/anbindung/partiestart.ts` | `zaehltFuerApp` reist in `einstellung.abenteuer` mit (auch im Leser `abenteuerteilLesen.ts`); ohne Angabe zählt eine Abenteuerpartie nicht; Duelle nie. Test `abenteuerzaehlung.test.ts`. |
| Entenschach: en passant auf das Feld der Ente erlaubt (Bauer und Ente danach auf einem Feld; Fairy-Stockfish verbietet es).                                                                                                       | `app/src/abenteuer/varianten/freistellung.ts` (`bauernziele`)                                                     | Sperre auch von den Schlagzielen abziehen. Test, der ohne die Korrektur fehlschlägt.                                                                                                      |
| Besprechung: Umwandlung nicht gezählt; „b8D?? Txb8“ hieß „kostet dich die Dame“.                                                                                                                                                  | `app/src/abenteuer/anbindung/besprechungsmaterial.ts`                                                             | Umwandlung: Bauer weg, neue Figur dazu. Test.                                                                                                                                             |
| Wiki-Migration löscht die Tabelle `wiki`; Beta-Vorschau und Chessfare-Worker teilen die D1 mit main, dessen Worker `wiki` noch liest und schreibt (Wiki-Reiter auf main leer, Ping-Pong).                                         | `app/worker/datenbank.ts` (`MIGRATION_WIKI`)                                                                      | Kein `DROP` mehr; löschen erst, wenn main diesen Stand hat.                                                                                                                               |
| Test prüfte nichts mehr: `EXTRAS[6]` ist seit `brett-pavillon` nicht mehr „Taktiker“.                                                                                                                                             | `app/src/training/extras.test.ts`                                                                                 | Eintrag über die Kennung.                                                                                                                                                                 |

## 3. Kaputt – Empfehlung an den Spiel-Chat (nicht selbst geändert)

- **Abenteuer überschreibt die laufende Partie der Schach-App ohne Rückfrage.**
  `app/src/abenteuer/anbindung/dienste.ts` (`legePartieAn`: `mitLaufender(d.spiel, partie)`).
  Eine offene Partie gegen die Engine ist danach weg (steht nicht in `spiel.partien`). Die
  Schach-App fragt an derselben Stelle („Partie ersetzen?“, `BeginnenKnopf.tsx`). Mit den zwei
  Android-Apps auf demselben Speicher trifft das Leser beider Apps. Vorschlag: vor dem Start
  prüfen, ob `spiel.laufend` ohne `einstellung.abenteuer` existiert, und fragen (oder die Partie
  in einem eigenen Feld zurückstellen und nach der Begegnung zurückholen). Nicht selbst
  geändert, weil es eine Rückfrage im Spiel braucht.

## 4. Risiken

- **Partienliste geteilt:** Abenteuerpartien und eigene Partien teilen die Grenze von 50
  (`speicher/partien.ts`, `legeAb`); viele kurze Begegnungen verdrängen die Partien des Lesers
  samt Auswertung, „Muster aus Partien“ und Phasenschwäche. Vorschlag: beim Kürzen
  Abenteuerpartien zuerst entfernen oder eigene Grenze.
- **Variantenpartien in der Auswertung der App:** `ui/bildschirme/Partie.tsx` startet die
  Auswertung ohne die Sperre `besprechbarePartie`; Atom-/Räuberstellungen ohne König gehen an
  Stockfish (vermutet).
- **Leiste:** Reiter „Abenteuer“ fehlt nur mit `VEROEFFENTLICHUNG=1`; main baut bis 1.0 ohne
  den Schalter → nach dem Merge sechs Reiter für alle Leser (`rahmen/Leiste.tsx`).
- **Sicherung:** Einspielen einer älteren Sicherung löscht den Abenteuerstand ohne Hinweis.
- **Maia früher:** `engine/maia.ts` (`vorMaiaBereich`) rechnet jetzt auch vor Halbzug 10 mit, wenn
  weniger als 28 Steine stehen: Partien aus Abbildungen spielen ab Zug 1 mit Maia. Begründet,
  aber die Stufeneichung ist dafür nicht nachgemessen.
- **Kopplung:** `schach/weiterspielen.ts`, `spiel/ergebnis.ts`, `spiel/partie.ts` laden über
  `spiel/varianten/alle.ts` Abenteuer-Code (`abenteuer/varianten/sonderformen`); der Speicher
  liest den Abenteuerstand mit Spielregeln. Die Buch-Fassung hängt so am Spielcode.
- **Variantenbots für Einsteiger zu stark:** `variantenbotzug.ts` Skill (Elo−600)/70 auf 0–20,
  alle bis 600 Elo gleich (Skill 0, Tiefe 2); Ente, Tandem, Nebel immer Skill 20
  (`abenteuer/varianten/botwahl.ts`, `zugbewerter.ts`). Die Engine kann Skill bis −20 und
  `UCI_Elo` ab 500. Staffel messen.
- **Fairy-Worker:** kein `onerror`, kein Neustart; scheitert das Laden, wartet jeder Botzug 15 s
  (`engine/fairyEngine.ts`); ein verspätetes `bestmove` kann die nächste Frage beantworten.
  JS und WASM ohne Fassung im Namen (`sw/variantenengine.ts`).
- **Nebel:** vermuteter König kann auf einem angegriffenen Feld stehen → ungültige Stellung an
  Stockfish (`abenteuer/varianten/nebel.ts`, vermutet).
- **Märchenpartien ohne Remis durch Wiederholung oder 50 Züge** (`maerchenregeln.ts`,
  `isGameOver()` ohne Remisanspruch).
- **Größe:** ffish (0,9 MB WASM) liegt im Kern-Precache für alle Buchleser
  (`vite.config.ts` globIgnores); Kern etwa 30,2 von 35 MB.
- **Testpunkte doppelt:** N2638 und N2645 standen zweimal in `docs/AUFGABEN_AUTOR.md`; erledigt
  (zusammengelegt, nur noch je einmal, geprüft 4.12.2026).

## 5. Geprüft und in Ordnung

- Regeln für normales Schach (Rochade auch Schach960, en passant, Umwandlung, Matt, Patt,
  Wiederholung, 50 Züge, Material), Notation, FEN, UCI unverändert; Stockfish-Stufen, MultiPV,
  Zeit, Lebenszyklus unverändert; Bots ohne `abenteuer` ziehen wie vorher.
- Trainer, Wiederholungsplan, Buchbezug, Auswertung, Variationsbrowser, Lernsammlung unverändert
  (Änderungen nur hinter `useImSpiel()`); i18n de/en gleich (je 5601 Schlüssel); keine Tests
  gelöscht.
- Speicher: Migration 10 → 11 rein additiv, kein Datenverlust beim Update von 0.3.55; ältere
  Sicherungen lesbar; Abgleich mehrerer Tabs und Notstand besser als vorher; Fassung ohne
  Parameter „voll“; Startseite mit Thalia, Amazon, ISBN erhalten.
- Spiel: Regelschicht stimmt mit Fairy-Stockfish überein (rund 21 000 Zufallsstellungen in
  sieben Varianten ohne Abweichung, Schach960 7126 Stellungen); kein Bot spielt illegal, weil
  jeder Engine-Zug geprüft wird; Besprechung schließt Varianten sauber aus.
