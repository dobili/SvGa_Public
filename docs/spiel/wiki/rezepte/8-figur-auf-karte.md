# So stellst du eine Figur oder einen Statisten auf eine Karte

## Ziel

Eine benannte Figur (mit Dialog) oder ein Statist (Passant mit kurzem Satz) steht auf einer Karte
an einem bestimmten Feld. Karten malt niemand von Hand: Du änderst die Szene, der Kartenbau macht
daraus die Tiled-Karte.

## Dateien

- `inhalte/abenteuer/szenen/<datei>.json`: die Szene der Karte, Listen `figuren` und `belebung`
- `inhalte/abenteuer/orte.json`: je Figur Kennung, Name, Bild (`sprite`), Dialog, Bedingung `wenn`
- `inhalte/abenteuer/karten/<datei>.json`: die erzeugte Tiled-Karte (nicht von Hand ändern)
- `inhalte/abenteuer/texte/de.json`, `en.json`: Satz des Statisten unter `statist.<karte>.<name>`
- `app/src/abenteuer/oberwelt/statistenrollen.json`: welches Bild zu welcher Rolle passt

## Schritte

1. **Figur in `orte.json`:** Im Ort unter `figuren` einen Eintrag mit `kennung` (`ort.name`),
   `name` (Textschlüssel), `sprite`, `dialog` (`datei.knoten`) und bei Bedarf `wenn`. Soll
   dieselbe Person auf zwei Karten stehen, bekommt sie je Karte eine eigene Kennung mit demselben
   Dialog.
2. **Figur in der Szene:** In `figuren` `{ "name": "…", "feld": [x, y] }`, Name wie der zweite Teil
   der Kennung. Optional `sitzt` (Blickrichtung), `blick` beim Stehen, `versatz` für das Bild.
3. **Statist in der Szene:** In `belebung` ein Eintrag mit `"typ": "statist"` und unter
   `eigenschaften` `von`, `bis` (Laufweg), `tun`, `wann` (`morgen`, `tag`, `arbeit`, `abend`,
   `nacht`, `immer`). Ansprechbar mit `sagt` (Textschlüssel). Der Name nennt die Rolle
   (`kellnerin`), sonst `rolle`. Wer sitzt, braucht `sitzt` mit Blickrichtung.
4. Karte bauen (Befehl unten). Der Kartenbau meldet Überlappungen und Felder außerhalb.
5. Hat die Figur einen Tagesablauf, gilt an anderen Stunden der Ablauf (Rezept
   [Tagesablauf](9-tagesablauf.md)).
6. Vorschau mit echter Grafik geht nur mit dem privaten Paket (`kartenbild`, Ordner `PRIVAT`);
   ohne es prüfst du nur mit den Werkzeugen.

## Prüfen

```bash
python -m pipeline.abenteuer.kartenbau inhalte/abenteuer/szenen/<datei>.json
python -m pipeline.abenteuer.feldbelegung      # nie zwei Figuren auf einem Feld
python -m pipeline.abenteuer.stationslage      # Sitzende auf der Sitzfläche, Füße frei
python -m pipeline.abenteuer.statistenrolle    # Bild passt zur Rolle
python -m pipeline.abenteuer.laufbahn          # Statist läuft nicht mitten auf einem schmalen Pfad
python -m pipeline.abenteuer.anwesenheit       # wer spricht, steht auch auf der Karte
python -m pytest pipeline/tests/test_abenteuer_feldbelegung.py pipeline/tests/test_abenteuer_stationslage.py pipeline/tests/test_abenteuer_figurensperre.py
```

## Typische Fehler

- Name in der Szene passt nicht zur Kennung in `orte.json`: Die Figur steht ohne Dialog da.
- Figur stellt einen Durchgang oder Auslöser zu: `figurensperre` meldet es.
- „Sitzt“ nur im `tun` geschrieben: Ohne Eigenschaft `sitzt` steht der Statist (`tunplatz`).
- Statist mit `sagt`, aber ohne Text in `texte/de.json`: `belebung` meldet es; fehlt er nur in
  `en.json`, meldet es `cd app && npx vitest run src/abenteuer/texte`.
- Tiled-Karte von Hand geändert: Der nächste Kartenbau überschreibt es.

Mehr: [Kartenbau](../../codefuehrer/6-kartenbau.md),
[Szenenformat](../../../../inhalte/abenteuer/szenen/README.md),
[Statisten und Tiere](../../16_Statisten_und_Tiere.md)
