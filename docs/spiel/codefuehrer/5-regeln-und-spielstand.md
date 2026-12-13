# Codeführer: Regeln und Spielstand

Die Spielregeln sind reine Funktionen in `app/src/abenteuer/regeln/`, ohne React und ohne
Phaser, jede mit Vitest-Tests. Fachliche Quelle ist das Regelwerk (`docs/spiel/06_Regelwerk.md`,
Regeln R1 ff.).

## Speicherung

- Der Spielstand ist das Feld `abenteuer` in den Nutzerdaten der App (Entscheidung A3). Damit
  gelten Sicherung, Import, „Alle Daten löschen“ und der dauerhafte Speicher der App auch fürs
  Spiel. Das Paket kann fehlen oder neu geladen werden, der Spielstand bleibt.
- Typen in `schnittstelle/spielstand.ts`: Quests (`Queststand`), Clubs mit Nadel
  (`Clubstand`), Figuren mit Zustand, Steckbrief und Dialogvariablen (`Figurenstand`), Position
  in der Welt (`Weltposition`), Handlung (Akt, Szene, Liga), Karten, Funde, Münzen. Der Stand hat
  eine eigene Versionsnummer (`ABENTEUER_VERSION`), unabhängig vom Format der App.
- Lesen und leer anlegen: `regeln/spielstand.ts` (`abenteuerstandAus`, `leererAbenteuerstand`).
- Auch Ort und Position liegen im Spielstand, nicht in Phaser, damit Zurück-Taste, Neuladen und
  Gerätewechsel sie behalten.
- Weitere Spielstände ruhen in `abenteuerplaetze`; Erfolge liegen in einem eigenen Bereich über
  allen Spielständen (`abenteuererfolge`), damit sie Neues Spiel+ und Löschen überstehen.
- Seit Anfang Dezember neu im Spielstand: `farbbilanz` (Weiß minus Schwarz für den
  Farbausgleich), `vorstellungen` (betretene Karten je Fassung), das Gedächtnis der Aufgaben (wann
  jede Aufgabe zuletzt kam) und in den Dialogvariablen Ort und Lehrer gelernter Varianten
  (`variantenort.<kennung>`, `variantenlehrer.<kennung>`).
- Solange es keine echten Leser gibt, darf sich das Format des Spielstands ändern (Beta-Ausnahme
  in Regel 9 der Arbeitsregeln).

## Die Regeln

- **Wertung und Stärke**: `wertung.ts` (Abenteuerwertung, mit Aufholmodus nach R2b; Messlauf
  `aufholen.messung.ts`), `selbsteinschaetzung.ts` (zwei Fragen und eine Probe am Brett beim ersten
  Gespräch mit Ambrose legen die Startstärke fest, R2a), `gegnerstaerke.ts` (Stufe und
  Fehlerhäufigkeit aus Zielstärke, Zustand und Wertung), `staerkewechsel.ts` (Stärke ändert sich
  durch Dialog). `appwertung.ts`: Partien gegen Bots der App zählen seit 8.12.2026 auch für die
  Wertung der App, wenn keine mittlere oder starke Karte gespielt wurde; `wertungshinweis.ts` sagt
  das auf der Ergebniskarte.
- **Quests**: `quests.ts` hält Ereignisse der Welt gegen die Questdaten und schreibt den
  Spielstand fort; `bedingung.ts` rechnet `wenn`-Ausdrücke; `figurbedingung.ts`,
  `dialogvariablen.ts`, `abwesenheit.ts` (wann Ambrose spricht).
- **Partie und Rückweg**: `rueckweg.ts` baut aus Ergebnis und Spieldaten den neuen Spielstand
  (Nadel, Wiedereinstieg, `wiedereinstieg.ts`); `zugerraten.ts`, `gelegenheiten.ts`.
- **Farben**: `farbausgleich.ts` (10.12.2026, Befund „fast immer Weiß“): Partien mit Farbe
  „zufall“ gleichen nach `farbbilanz` aus; feste Farben bleiben und zählen mit. Dazu spielt
  `anbindung/spiegelung.ts` ein wiederholtes Stellungsduell jedes zweite Mal gespiegelt, aber nur
  Duelle aus `inhalte/abenteuer/spiegelduelle.json` (erzeugt von `spiegelduelle.py`: Ansage und
  Rückmeldung ohne Farbwort und Feldnamen). Zählung über die Simulation: `farbzaehlung.cjs`.
- **Ortsereignis**: `ortsereignis.ts` (9.12.2026): Ein Auslöser mit Dialog meldet das
  Quest-Ereignis „Ort“ erst, wenn sein Dialog sich öffnet, damit kein Tagebucheintrag entsteht,
  bevor jemand etwas gesagt hat. Prüfung `auftragsherkunft.py`, Probe `ortsereignisprobe.spec.ts`.
- **Spielkarten**: `kartendauer.ts` (seit 7.12.2026: wie lange eine Karte wirkt, Einsätze,
  Anzeige an oder aus), `kartenvorstellung.ts` (neue Karte einmal einblenden). `karten.ts` und
  `kartenzustand.ts` rechnen Deck,
  Besitz und Wirkung der Karten; `kartenregel.ts` sagt, wie viele Karten in Neues Spiel+
  mitkommen; `kartenlehre.ts`, wann Ambrose eine Kartensorte erklärt. Die Oberfläche dazu liegt in
  `anbindung/` (Kartenleiste, Kartenfächer, Spielkarte). Einzelheiten stehen im Regelwerk.
- **Am Brett**: `partiemomente.ts`, `stellungsmerkmale.ts`, `tischereignisse.ts`,
  `tischgespraech.ts`. `vorauszug.ts` (10.12.2026): Vorauszüge in schnellen Partien (Bullies), am
  Brett über `anbindung/useVorauszug.ts`. `ansagemerkmale.ts`: zählbare Merkmale einer Partie
  (früher Damenzug, Schachs, Abtausch, Gabel, gespielte Linie), damit sich prüfen lässt, ob ein
  Gegner spielt, wie er es ankündigt (Daten `inhalte/abenteuer/ansagen.json`, Texte `ansage.py`,
  Partien `ansagen.messung.ts`).
- **Bullies**: `bullies.ts` rechnet Siege, Niederlagen und den Abschluss der Blitz-Clique aus dem
  Protokoll der Partien als Dialogvariablen.
- **Runden und Partieformen**: `aufgabengedaechtnis.ts` (10.12.2026: erst alle ungesehenen
  Aufgaben aus Thema und Stärkeband, dann die am längsten nicht gesehenen), `aufgaben.ts` (Umfang, Schwierigkeit, Bestehen ab 70 Prozent),
  `gedaechtnis.ts`, `simultan.ts`, `kurzform.ts` (kurze Partieformen mit fester Zugzahl, auch für
  die Wegsperren), `vorrat.ts` (Startstellungen aus dem Stellungsvorrat), `freiestart.ts` (nach
  dem ersten Sieg ganze Partien statt fester Stellung).
- **Sammeln**: `funde.ts`, `finchjagd.ts`, `muenzen.ts`, `sammlung.ts`, `sammlungfunde.ts`
  (Sammelziele im Tagebuch), `erfolge.ts` und `erfolgsliste.ts`.

## Welt nach der Uhr

- `spieluhr.ts`: die Spieluhr (ein Spieltag = zwei echte Stunden, ungleich verteilt).
- `tagesablauf.ts`: wo eine Figur zu welcher Stunde ist; wer für die Geschichte gebraucht wird,
  bleibt am Platz der Szene (`fest_wenn`). Seit 12.12.2026 hält `fest_auf` (Liste aus `wenn` und
  `karte`) eine Person nur auf einer bestimmten Karte fest; auf allen anderen fehlt sie dann
  (Odile stand vorher im Musikhaus-Saal und in der Turnhalle zugleich). `zeitraffer.ts`: Warten
  und Schlafen.
- `zeitbruecken.ts` (9.12.2026): Wo die Geschichte Tage braucht, erzählt eine Bildfolge die Zeit,
  und das Ereignis (Joes Anruf, Mama am Bahnhof) kommt erst nach etwa einer Minute freiem Spiel.
  Daten in `inhalte/abenteuer/zeitbruecken.json` (`kennung`, `wenn`, `dialog`, `sekunden`, `klang`,
  `karte`), Prüfung `zeitbruecken.py`, in der Simulation `gesamtsimulation-zeitbruecken.cjs`.
- `vorstellungen.ts`: Eine Vorstellung beim Betreten einer Karte (Dialog, der nur beschreibt,
  `dialog/vorstellung.ts`) läuft je Karte und Fassung nur einmal.
- `ortstreue.ts`: Werte für den Dialog (`amplatz`, `ablauf`, `tageszeit`).
- `auftritt.ts`, `vorbeilauf.ts`, `sichtsperre.ts`: Figuren kommen und gehen sichtbar; wer im Bild
  ist, springt nicht weg. `ortsvorbei.ts`: Auslöser im Vorbeigehen.
- `ansprechen.ts`: Hauptfiguren sprechen den Helden an. `verfolgung.ts`: zu welcher Aufgabe der
  Zielpfeil zeigt.
- `gefolge.ts` (Begleiter), `begleiter.ts`, `geist.ts`, `blickpunkte.ts`: Juno geht mit, Ambrose
  erscheint neben dem Helden und kommentiert Blickpunkte.

## Figuren der Geschichte

- `heldfigur.ts`: Held oder Heldin. `rivalform.ts`: Rivale Victor oder Rivalin Victoria.
- `herausforderer.ts`: die Bots der App als Gegner in der Welt (`docs/spiel/33_Botbegegnungen.md`).
- `gegnergalerie.ts`, `revanche.ts`: Bilanz je Gegner und Revanche ohne Folgen.
- `besprechung.ts`, `besprechungsmomente.ts`: Partiebesprechung mit Ambrose.
- `rueckblick.ts`: „Was bisher geschah“ im Tagebuch.
- `variantenbuch.ts` (12.12.2026): Jede Schachvariante hat eine Dialogvariable
  `variante<Name>Gelernt`, die Ink setzt, wenn ein Lehrer sie erklärt. Gemerkt werden Ort und Lehrer
  beim ersten Lernen; das Tagebuch zeigt die Liste. Seit demselben Tag lernt man Varianten früher:
  Königsrennen bei Jo in Akt 1, Räuberschach bei Priya in Akt 2, Atomschach und Königsrennen in
  Akt 3.

## Nach dem Abspann und Zusätze

- `durchlauf.ts`: Neues Spiel+ (was bleibt, was neu beginnt, wie viel stärker die Gegner werden).
- `tagesgegner.ts`, `tageskalender.ts`: Gegner des Tages. `tagesraetsel.ts`: das Tagesrätsel.
  `saison.ts`: Saisonturniere nach dem Kalender des Geräts. `buchraetsel.ts`: fällige
  Wiederholungen aus dem Taktiktrainer der App als Rätsel im Diner.
- `maerchenfaelle.json`: Testfälle für die Märchenfiguren der Varianten (Falke, Bison, Drache),
  erzeugt mit `python -m pipeline.abenteuer.maerchenfaelle`. Die Zugregeln selbst liegen in der
  App (`app/src/spiel/varianten/maerchenregeln.ts`), die Tische des Spiels in `varianten/`.

## Warum reine Funktionen

Die Gesamtsimulation in `pipeline/abenteuer/` spielt die Welt mit denselben Regeln durch. Reine
Funktionen lassen sich dort und in Vitest ohne Oberfläche prüfen.
