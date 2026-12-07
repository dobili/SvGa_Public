# Auftrag: Spieltest ohne den Autor (7.12.2026)

Wunsch des Autors (7.12.2026): Das Schach-Abenteuer so gründlich durchspielen und prüfen, wie es ein
Mensch täte, verteilt auf viele Chats (jeder Chat hat eigene Kerne). Rechenzeit ist billig,
Modellzeit nicht: Skripte machen die Masse, ein Modell sieht nur Szenenkarten an.

Grundlagen (auf beta, zuerst lesen):

- `docs/spiel/MENSCHLICHES_AUGE.md`: Fehlertypen B, G, S, F, W, X, P mit Status, Reihenfolge,
  Prüfliste für das Modell.
- `docs/spiel/HARDWAREMESSUNG.md`: Schwellen, Bremsstufen, Messstrecken, Eichung.
- `pipeline/abenteuer/anwesenheit-lauf.cjs`: Vorbild für Prüfungen im Spielverlauf (Mitleser am Haken
  `st.leser` der Gesamtsimulation, Funde je Stelle, Liste GEPRUEFT mit Grund).
- CLAUDE.md (Regeln, Befehle, Spieler-Durchlauf, aktstand.cjs).

## Regeln für alle Pakete

1. Jedes Paket auf einem eigenen Zweig `spieltest-<paket>` ab beta. **Nicht nach beta oder main
   pushen**; WIP-Pushes auf den eigenen Zweig sind erwünscht (Schutz vor Containerverlust). Der
   Hauptchat führt zusammen.
2. Jede neue Prüfung: Dateikopf und Kommentare auf Deutsch, Verweis auf die Nummer im Katalog
   („Regel: MENSCHLICHES_AUGE G3“), Liste GEPRUEFT mit Grund für Ausnahmen, Dauertest in pytest
   (Obergrenze, die nur sinkt) oder Vitest, Dateien unter 400 Zeilen.
3. **Funde nicht selbst beheben**, außer sie sind eindeutig und klein (Tippfehler, eine Bedingung).
   Sonst als Liste im Bericht: Fehlertyp, Stelle, Satz in der Sprache des Spielers, Gewissheit.
   Buchbefunde und Geschmacksfragen gehen an den Hauptchat.
4. **Öffentlich ist alles auf GitHub.** Fotos, Videos, Protokolle mit Paketbildern und Berichte nur
   nach `buch/arbeit/spieltest/` (lokal) oder ins private Repository
   `schach-abenteuer-inhalte` (Ordner `spieltest/`, eigener Zweig). Nie ins öffentliche Repository.
5. Nie zwei Messläufe (Browser, Hardware) gleichzeitig im selben Container.
6. Ende jedes Pakets: Nachricht an den Hauptchat mit Zweig, Commit, Prüfergebnis (`npm run pruefen`,
   pytest), Zahl der Funde und den 10 wichtigsten.
7. **Paket für Browserläufe:** `ABENTEUER_PRIVAT` zeigt auf `PRIVAT/spiel`, nicht auf `PRIVAT`
   (sonst nur Platzhalter; Befund P1, 7.12.2026).

## Pakete

### P1 Spielprotokoll und Szenenkarten (Grundlage für Stufe 3)

Der Spieler-Durchlauf (`playwright.durchlauf.config.ts`) schreibt mit `DURCHLAUF_PROTOKOLL=ORDNER`
ein Protokoll: je Dialogzeile Foto (hoch, 390 × 844), Sprecher, Text, Karte und Kartenfassung, Figuren
im Kameraausschnitt (Name, Feld, Blickrichtung), Uhr, Licht, Questschritt, gewählte Antwort; je
Partie Anfangs- und Endstellung, Züge, Ergebnis; je Kartenwechsel Dauer. Daraus ein Werkzeug
`szenenkarten`: je Szene (Gespräch oder Abschnitt zwischen zwei Kartenwechseln) eine Karte mit
2 bis 3 Fotos, den Zeilen, Anwesenden, den letzten 3 Szenen in einem Satz. Probe an Akt 1.

### P2 Prüfungen im Spielverlauf (Gesamtsimulation, nur Rechenzeit)

Nach dem Vorbild anwesenheit-lauf.cjs, in dieser Reihenfolge: G3 Vorwissen, G4 zweite Erstbegegnung,
G8 Doppelgänger, G6 Zeitangaben, G7 Gegenstände, G5 erledigt aber verlangt, G10 Wiederholung,
X1 Angesprochene, X8 Reaktion nach Kauf und Fund, X15 Tagebuch, P13 Belohnung durch Neuladen,
P2 Spieler „vorneweg“. Je Prüfung Läufe mit den Spielern gruendlich, eilig, launisch und mehreren
Startwerten.

### P3 Prüfungen auf den Daten (nur Rechenzeit)

S2 Rätsel mit zweiter Lösung (Stockfish MultiPV über alle Aufgaben, Rätsel, Wegsperren, Simultan,
Gedächtnis), X9 Stellungen legal und Seite am Zug passt zum Text, B5 Türen ohne Ziel, B6 Anfassbares
ohne Auslöser, X3 Gegenstände erscheinen ohne Erzählung, X4 Tiere am falschen Ort, G12 Anrede du/Sie
und Namensformen, S7 Schachbegriffe.

### P4 Oberfläche, Barrierefreiheit, Sprachen, Browser (Playwright)

B15 Überlappungen und Überlauf, B16 Tippflächen (44 pt häufig, 28 pt Minimum), P8 Kontrast nach WCAG
und axe je Fenster, Farbsehschwäche (Gefahrenradar, Abzählen), P9 englische Fassung (Überlauf,
sichtbare Platzhalter wie {held}), P5 Drehen hoch/quer in jedem Fenster, P4 zwei Tabs, P10 Firefox.

### P5 Hardwaremessung

Nach HARDWAREMESSUNG.md: Messlauf mit Bremsstufen 1, 2, 4, 6, 8, 12, 16 über die sechs
Messstrecken, Leistungsprobe in der App (verborgen, kleiner Rechen- und Grafiktest mit Zahl),
Speicherkurve im Dauerlauf. Je Bremsstufe ein Chat. Ergebnis: Tabelle je Stufe und Strecke,
Vorschlag der Klassen.

### P6 Szenenkarten ansehen (Stufe 3, nach P1)

Je Akt und Rolle (Kind 600, Einsteiger, Vereinsspieler 1600) ein Chat: Szenenkarten des Akts mit der
Prüfliste aus MENSCHLICHES_AUGE.md, dazu die Funde aus P2 bis P4 zu diesen Szenen bestätigen oder
verwerfen. Ergebnis: Spieltagebuch in der Sprache des Spielers plus Fundliste. Bericht ins private
Repository.

## Ablauf

1. P1 bis P5 gleichzeitig. P2 und P3 dürfen in mehrere Chats geteilt werden (je Prüfung einer).
2. P6, sobald P1 die Szenenkarten von Akt 1 liefert: zuerst Akt 1 mit einer Rolle als Probe
   (Kosten und Nutzen ansehen), dann alle Akte und Rollen.
3. Der Hauptchat führt zusammen, behebt Funde, leitet aus neuen Funden Regeln ab und meldet dem
   Autor den Stand.

## Welches Modell wofür (Wunsch des Autors, 7.12.2026: wo es reicht, kleinere Modelle als Opus)

| Aufgabe | Modell | Warum |
| --- | --- | --- |
| P1 bis P5 bauen (Skripte, Tests, Messläufe) | Sonnet | klar beschriebene Programmierarbeit nach Vorbildern im Repository |
| Läufe starten, Ergebnisse sammeln, Berichte zusammenfassen | Haiku | mechanisch, kein Urteil |
| Skriptfunde vorsortieren (doppelt, offensichtlich falsch, nur Text) | Haiku | einfache Textvergleiche; bei Zweifel „unklar“ statt Urteil |
| P6 Szenenkarten ansehen (Bild und Text, Prüfliste) | Sonnet | sieht Bilder zuverlässig, versteht Geschichte und Schach ausreichend |
| Funde „neu“ und „unklar“ aus P6 bestätigen, daraus Regeln ableiten | Opus | Urteil über Geschichte, Widersprüche, Geschmack; wenige Fälle |
| Schachliche Urteile (Besprechung, Rätsel mit zweiter Lösung) | Stockfish entscheidet, Sonnet formuliert | die Engine ist die Quelle, nicht das Modell |

Eichung in der Probe (P6, Akt 1): dieselben 20 Szenenkarten von Sonnet und Opus ansehen lassen und
die Funde vergleichen. Findet Sonnet mindestens neun von zehn der Funde von Opus, bleibt es bei Sonnet;
sonst Opus für die Szenenkarten und Sonnet nur für die Vorsortierung.
