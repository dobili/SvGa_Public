# Übergabe: Ortstreue der Dialoge (Zweig `uebergabe-ortstreue`, 28.11.2026)

Auftrag: Befunde des Autors vom 28.11.2026 (auf dem Handy gespielt). 1. Figuren mit Tagesablauf
erzählen den Szenenplatz, auch wenn die Uhr sie woanders hingestellt hat (Mr. Dunmore auf der Bank
erzählt von der Drechselbank; Zwillinge sollten bei der Ankunft auf der Bibliothekstreppe sitzen).
2. Victor stand in Cedar Creek weit weg von Haltestelle und Plakat, obwohl sein Dialog ihn dort
erzählt; lageangabe.py hat es nicht gemerkt.

## Was geändert ist

### App (`app/src/abenteuer/`)

- **Neu `regeln/ortstreue.ts`** (mit Test): Dialogvariablen `amplatz` (true am Szenenplatz: draußen
  höchstens 2 Felder vom Szenenfeld, drinnen der ganze Raum einer Szenenfigur), `ablauf` (szene,
  arbeit, freizeit, nacht, schlaf) und `tageszeit` (morgen, tag, abend, nacht).
- `regeln/tagesablauf.ts`: Die Tagesaufstellung hängt jeder gestellten Figur die Eigenschaften
  `ablauf` und `amplatz` an. Neu `fest_wenn` je Person (Bedingung wie `wenn`): Solange sie gilt, hält
  die Szene die Person fest (Erweiterung von Regel 1). `Aufstellung.innen` für den Raum.
- `oberwelt/tagesaufstellung.ts`: gibt Abläufe (für `fest_wenn`) und `innen` weiter.
- `oberwelt/useAusloeser.ts`: `sprichFigurAn` setzt beim Ansprechen (auch wenn die Figur anspricht)
  `angesprochen`, `amplatz`, `ablauf`, `tageszeit` in einem Schreibvorgang; Auslöser- und
  Übergangsdialoge setzen die Ortsvariablen auf „am Platz“ zurück (kein alter Wert vom letzten
  Gespräch).

Ink nutzt das wie `angesprochen`: `VAR amplatz = true`, `VAR ablauf = "szene"`,
`VAR tageszeit = "tag"` in der Datei, dann `{not amplatz: -> dunmore_unterwegs}` am Einstieg oder
`{amplatz: …|…}` / `{ablauf == "nacht": …|…}` in einer Zeile.

### Inhalte

- **54 Abseits-Fassungen** in 36 Ink-Dateien (Namensregel `…_unterwegs`, Umleitung als erste Zeile
  des Einstiegsknotens): 57 Personen (Owen mit Mrs. Calloway, Jonah mit Ivy) haben jetzt eine kurze
  Fassung für die Plätze ihres Tagesablaufs abseits vom Szenenplatz, mit eigener Nachtfassung, wo die
  Nacht woanders spielt (Diner, Kantine, Bahnhofshalle, U-Bahnhof). Texte im Ton der vorhandenen,
  nach Regel 9 abgesegnet. Questschritte bleiben unberührt: Regel 1 hält Figuren, die ein Schritt
  braucht, am Platz, dann ist `amplatz` wahr.
- Ward: Die Lektion hatte schon eine Fassung nach `hierKarte`; die Abseits-Fassung leitet vor der
  ersten Lektion dorthin.
- Mrs. Calloway: „Guten Morgen“ nur morgens, sonst „Guten Tag“.
- Wanderer vor der Arena: „steht am Rand des Platzes“ statt „sitzt auf den Stufen“ (keine Stufen
  nah; erledigt einen gemeldeten Sitzplatz, Obergrenze lageangabe 5 → 4).
- `tagesablaeufe.json`: Zwillinge und Nia (`gegnerin`) sind Kinder (`kind`, 21 bis 7 Uhr zu Hause);
  Jonah sitzt nachmittags neben Ivy auf der Bank am Bach (eine Fassung für beide); `fest_wenn` für 18
  Personen (siehe unten).
- Szenen (nur wo nötig): **Cedar Creek außen und Samstag**: Anschlagtafel mit dem Plakat (37, 27) und
  Auslöser `plakat` (38, 29) an das Wartehäuschen, Victor (37, 29) direkt davor; Karten gebaut.
  **Maple Falls außen**: Juno (55, 24) an der Bushaltestelle („An der Bushaltestelle steht ein
  Mädchen“), Karte gebaut.

### Pipeline

- **Neu `pipeline/abenteuer/ortstreue.py`** (+ `_ink`, `_woerter`, `_schwenk`, `_geprueft`), Dauertest
  `pipeline/tests/test_abenteuer_ortstreue.py`, Befehl in CLAUDE.md. Je Person mit Tagesablauf und
  Block (ansprechbar, je Tageszeit) die Zeilen, die der Dialog unter `amplatz`/`ablauf`/`tageszeit`/
  `hierKarte` wirklich sagt (kleiner Ink-Auswerter mit drei Werten: Umleitungen, Blöcke, Switch,
  Inline-Fassungen), gegen den Platz:
  - **einstieg**: abseits beginnt das Gespräch mit einer Erzählzeile, ohne dass der Dialog nach dem
    Platz fragt (fängt auch Beschreibungen, die keine Wortliste kennt).
  - **ort**: Ortswörter (Werkstatt, Drechselbank, Tresen, Regal, Treppe, Steg, Haltestelle, Plakat,
    Brunnen, Bank, Tür, Fenster, Wasser, Innenorte aus figurenort.py) gegen Karte, Raumart und Möbel,
    Auslöser, Boden im Umkreis 4.
  - **zeit**: Grüße der Tageszeit gegen die Tageszeit des Blocks (Knoten mit `#uhr:` erzählen ihre Zeit
    selbst).
  - **haltung**: Abseits-Text sitzt/steht gegen `tut` des Blocks.
  - **schwenk**: Ein fremder Dialog schwenkt auf eine Figur mit Tagesablauf (Ankunft →
    `#schwenk:zwillinge`); sie muss dann per `fest_wenn` gehalten sein.
- Abseits-Knoten (`…_unterwegs`) prüft allein ortstreue.py; `lageangabe.py`, `sprecherort.py`,
  `figurenort.py`, `anwesenheit.py`, `ansprechzeile.py` vergleichen mit dem Szenenplatz und
  überspringen sie (`ortstreue_ink.ist_abseits`, Test der Namensregel).
- **`lageangabe.py` erweitert** um benannte Orte: haltestelle, plakat („Das Plakat hängt über ihm“),
  treppe, steg, tafel, dazu „am Gatter“. Muster nach `lageangabe_muster.py` ausgelagert (Datei unter
  400 Zeilen). Test: Victor an seinem alten Feld (47, 19) wäre gemeldet worden.
- `tagesablauf.py` Regel 8: Kinder laut Dokument 25 (auch über das Bild der Figur gefunden, die
  Zwillinge heißen „zwillinge“, ihr Bild „ivy“) haben `kind` und sind genau 21 bis 7 Uhr zu Hause.
- `gesamtsimulation-uhr.cjs`: `fest_wenn` wie in der App.

## Befunde vorher/nachher

| Prüfung | vorher | nachher |
| --- | --- | --- |
| ortstreue (neu): einstieg | 54 | 0 |
| ortstreue: ort | 30 | 0 |
| ortstreue: zeit | 3 | 0 (1 behoben, 1 Knoten mit eigener Uhr) |
| ortstreue: schwenk | 23 | 0 (21 Stellen über `fest_wenn` von 16 Personen; 2 Stellen Graham Hale in der Arena: fremder Ort, dort stellt ohnehin die Geschichte) |
| lageangabe: neue Prüfungen | – | 7 Kandidaten: 2 behoben (Juno, Wanderer), 5 mit Grund geprüft |
| lageangabe gemeldet | 5 | 4 |
| tagesablauf | 0 | 0 (neue Regel 8 fand Zwillinge und Nia, behoben) |

`fest_wenn` (Person hält ihren Szenenplatz, bis die Szene gelaufen ist): zwillinge, jonah (Ankunft
Cedar Creek), rosa (Schlüssel am Steg), hank (Mamas Ankunft, Feier), bigJoe (Mamas Ankunft), omaRuth
(Medaille, Partieformular), teague (Glasfunke), sam (Clubbeitritt), coachDelgado (Sam getroffen),
mutter (erste Nacht, Treppe am Abend), hector (Diner am ersten Abend), dex, mae (Ankunft im Camp),
odile (Bretter in der Turnhalle), remy (Bretter, Odiles Hand), pops (Harlan getroffen), tamsin (Slick
getroffen), turnierleiterin (Aussage, Nachspielregel).

## Offene Fälle

- **Gesamtsimulation und `amplatz`**: Die Simulation setzt `amplatz` nicht (Vorgabe `true`, also wie
  bisher am Platz). Sie hält jetzt `fest_wenn` wie die App, spricht abseits aber noch die Szenenfassung.
  Kein Rückschritt; nachziehen, falls die Lesefassung auch die Abseits-Fassungen zeigen soll
  (`gesamtsimulation-uhr.cjs` nachUhr: `amplatz`/`ablauf` an die neuen Objekte, `fasseAn` setzt sie;
  gesamtsimulation.cjs hat 399 Zeilen).
- Privates Paket: Das Anhängen von `dobili/schach-abenteuer-inhalte` wurde in dieser Sitzung
  abgelehnt; die Prüfungen mit `SVGA_PRIVAT` (Bilder, Fotos) liefen deshalb nicht. Die Änderungen
  betreffen keine Bilder; die Szenen sind mit dem Kartenbau gebaut.
- Szenen: Andere Sitzungen ändern gleichzeitig Kollision. Geändert habe ich nur
  `cedar-creek-aussen.json`, `cedar-creek-aussen-samstag.json` (Tafel, Auslöser plakat, Victor) und
  `maple-falls-aussen.json` (Juno), jeweils mit gebauter Karte.

## Prüfergebnisse (Stand Commit `e3ae50a`)

- `python -m pytest -q -k "not chaos" pipeline/tests`: 2061 bestanden, 82 übersprungen (ohne
  `SVGA_PRIVAT`, siehe oben).
- `ABENTEUER_SIMULATION=1 python -m pytest -q pipeline/tests/test_abenteuer_simulation.py`: 4 bestanden.
- `ruff check pipeline/`, `ruff format --check pipeline/`: sauber.
- `node pipeline/abenteuer/inkuebersetzung.cjs`: 72 Dateien, 0 Warnungen, 0 Fehler.
- `cd app && node skripte/erzeuge-typen.mjs && npm run pruefen`: Typen, Stil, 599 Testdateien mit
  3907 Tests bestanden.
- Werkzeuge: ortstreue 0 offen; sichtbarkeit 0 offen (hoch und Nähe); anwesenheit 0 offen;
  figurenort 0 offen; sprecherort 0 offen; tagesablauf 0 Befunde; lageangabe 0 offen, 4 gemeldet;
  ansprechzeile 0 offen; schwenkstellen Ankünfte 0 offen, übrige 321; erzaehlzeit, heldneutral,
  rivalneutral, uhrstellen, inkbesuche, auftritt, sprache jeweils 0.
