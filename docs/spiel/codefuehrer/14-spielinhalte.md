# Codeführer: Spielinhalte neben der Hauptgeschichte

Neben den vier Akten hat das Spiel seit Mitte November einiges bekommen, das man unterwegs oder
nach dem Abspann findet. Diese Seite sagt je Inhalt, wo Daten und Code liegen. Die Konzepte mit
allen Einzelheiten stehen auf den Projektseiten „Wegsperren (Testteam)“, „Botbegegnungen“ und
„Nach dem Abspann“; Entscheidungen im Bereich „Entscheidungen“.

## Wegsperren

An drei Wegen (S15 bis S17) steht ein Testteam und lässt den Helden erst nach einer kurzen Stellung
durch. Jede Sperre hat ein anderes kurzes Format (Vorteil herausarbeiten, fremde Eröffnung,
Endspiel gewinnen). Wer dreimal scheitert, kommt trotzdem weiter.

- Daten: Übergänge mit `wenn` in `orte.json`, Begegnungen mit Format und Stellung in
  `begegnungen.json`; Startstellungen anderer kurzer Partien in `stellungsvorrat.json`.
- Code: `regeln/kurzform.ts` (Partie endet nach fester Zugzahl, die Bewertung entscheidet),
  `anbindung/useKurzform.ts`; Dialoge in den Ink-Dateien der Wege.
- Prüfen: `python -m pipeline.abenteuer.kurzformate` prüft die Startstellungen mit der Engine;
  `src/abenteuer/wegsperren.messung.ts` misst, wie oft Leser verschiedener Stärke durchkommen.

## Herausforderer: die Bots der App in der Welt

Jeder vorgefertigte Bot der Schach-App wohnt irgendwo im Abenteuer und spielt dort genau so stark
wie in der App, nicht angepasst an den Helden. Ambrose schätzt jeden ein.

- Daten: `inhalte/abenteuer/herausforderer.json`; Dialoge `herausforderer-*.ink`.
- Code: `regeln/herausforderer.ts`, Liste im Tagebuch `oberwelt/Herausforderungen.tsx`.
- Pipeline: `herausforderer.py`.

## Bullies: die Blitz-Clique

Seit dem 10.12.2026 fordern drei Bullies (Zane in Riverton, Rae in Silicon Bay, Kip in der Capital Arena) den Helden zu
schnellen Partien heraus (Quest `riverton.bullyClique`). Siege, Niederlagen und der Abschluss der
Clique rechnet `regeln/bullies.ts` aus dem Protokoll der Partien und gibt sie als Dialogvariablen
weiter, weil Ink Niederlagen über mehrere Gespräche nicht sicher zählen kann. Für die schnellen
Partien gibt es Vorauszüge (`regeln/vorauszug.ts`, `anbindung/useVorauszug.ts`).

## Schachvarianten unterwegs lernen

Der Autor fand bis Ende Akt 3 keine Variante. Seit dem 12.12.2026 lernt man sie früher (Königsrennen
bei Jo in Akt 1, Räuberschach bei Priya in Akt 2, Atomschach und Königsrennen in Akt 3), die
Oberwelt meldet „Neue Variante gelernt“, und das Tagebuch zeigt jede gelernte Variante mit Regel,
Ort und Lehrer (`regeln/variantenbuch.ts`, `oberwelt/SammlungSeite.tsx`).

## Zeitbrücken

Wo die Geschichte Tage überspringt (Studientage in Ironwood, Übergang von Akt 3 zu Akt 4, fünf
Tage bei Ward), erzählt eine Bildfolge die Zeit, und das eigentliche Ereignis (Joes Anruf, Sams
Einladung zum Angeln, der Anruf zu Weihnachten, der Morgenzug im Canyon, die Hupe zum Highway)
kommt erst nach etwa einer Minute freiem Spiel. Daten in `inhalte/abenteuer/zeitbruecken.json`,
Regeln in `regeln/zeitbruecken.ts`, Hook `oberwelt/useZeitbruecken.ts`, Prüfung `zeitbruecken.py`.

## Ansagen der Gegner

Was ein Gegner vor der Partie ankündigt („Im zweiten Zug geht sie los“, „Damengambit“), soll er auch
spielen. `inhalte/abenteuer/ansagen.json` gibt jeder Ankündigung ein zählbares Merkmal mit Grenze
(`regeln/ansagemerkmale.ts`); `ansage.py` prüft die Texte, `ansagen.messung.ts` die Partien.

## Nach dem Abspann

Nach dem Epilog geht das Spiel weiter, ohne die Geschichte zu verlängern:

- **Sieben kleine Abenteuer.** Mama hat im Wohnzimmer einen Poststapel; jeder Brief beginnt ein
  kleines Abenteuer, das einen offenen Faden der Geschichte schließt. Je Abenteuer eine Quest in
  `quests.json` (setzt den Epilog voraus), Dialoge in den Ink-Dateien der Orte, dazu
  `maple-falls-wohnzimmer.ink` für den Poststapel.
- **Gegner des Tages.** Jeden Kalendertag fordert ein bekannter Gegner per Brief zu einer Partie,
  stärker als in der Geschichte (`regeln/tagesgegner.ts`, `regeln/tageskalender.ts`,
  `oberwelt/useTagesbrief.ts`).
- **Neues Spiel+.** Ein zweiter Durchlauf mit stärkeren Gegnern; Fundstücke bleiben. Beim Start
  wählt man Held oder Heldin, Rivale oder Rivalin und eine Kartenregel (`regeln/durchlauf.ts`,
  `regeln/kartenregel.ts`, `anbindung/NeuesSpielPlus.tsx`). Ambrose bemerkt den neuen Durchlauf
  einmal.

Ambrose spricht nach dem Abschied nicht mehr; `ambrose-danach.cjs` stellt das sicher.

## Jeden Tag und jede Saison

- **Tagesrätsel.** Mr. Abernathy stellt jeden Kalendertag eine Stellung, mit Serie
  (`regeln/tagesraetsel.ts`, `oberwelt/Tagesraetsel.tsx`).
- **Saisonturniere.** Im Winter ein Schneeturnier in Summit City, im Sommer ein Strandturnier in
  Pinewood Camp, nach dem Kalender des Geräts (`regeln/saison.ts`).
- **Buchrätsel.** Fällige Wiederholungen aus dem Taktiktrainer der App kommen als Rätsel auf
  Hectors Tischsets im Diner (`regeln/buchraetsel.ts`, `anbindung/buchraetsel.ts`).

## Sammeln und Rückblick

- **Erfolge**: aus dem Spielstand erkannt, über alle Spielstände (`regeln/erfolge.ts`,
  `regeln/erfolgsliste.ts`, `anbindung/Erfolgsuebersicht.tsx`).
- **Gegnergalerie und Revanche**: Bilanz je Gegner, Revanche ohne Folgen für die Geschichte
  (`regeln/gegnergalerie.ts`, `regeln/revanche.ts`, `oberwelt/Gegnergalerie.tsx`).
- **Sammelziele** und **„Was bisher geschah“** im Tagebuch (`regeln/sammlung.ts`,
  `regeln/rueckblick.ts`).
- **Partiebesprechung** mit Ambrose nach einer Partie (`regeln/besprechung.ts`,
  `anbindung/Besprechung.tsx`).

## Held oder Heldin, Rivale oder Rivalin

Der Spieler wählt beim Start Held oder Heldin; der Rivale ist im ersten Spiel ausgelost (Victor
oder Victoria). Die Texte sprechen über den Helden geschlechtsneutral und nennen den Rivalen nur
über Platzhalter (`{held}`, `{rivale}`). Code: `regeln/heldfigur.ts`, `regeln/rivalform.ts`,
`anbindung/Heldwahl.tsx`, `anbindung/rivalzufall.ts`. Prüfungen: `heldneutral.py`,
`rivalneutral.py`; die Simulation spielt die Rivalin mit `ABENTEUER_RIVALIN=1`.

## Schachvarianten und Märchenfiguren

An einigen Tischen wird anders gespielt, etwa im Nebel oder im Tandem; an den Varianten-Tischen
in Crossroads auch mit Märchenfiguren (Falke, Bison, Drache). Die Bretter liegen in
`app/src/abenteuer/varianten/`, die Zugregeln der Märchenfiguren in der App
(`app/src/spiel/varianten/`). `python -m pipeline.abenteuer.maerchenfaelle` erzeugt mit
Fairy-Stockfish Testfälle, gegen die die App ihre Regeln prüft.
