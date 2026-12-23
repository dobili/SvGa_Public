# Codeführer: Kartenbau

Karten werden nicht von Hand in Tiled gemalt. Jede Karte hat eine **Szene**
(`inhalte/abenteuer/szenen/<datei>.json`, Format in `inhalte/abenteuer/szenen/README.md`), und der
Kartenbauer macht daraus die Tiled-Karte. Die Regeln dafür stehen in `docs/spiel/KARTENREGELN.md`
(Regeln 10.x); der Code liegt in `pipeline/abenteuer/`.

## Ablauf

1. **`kartenbau.py`** liest die Szene, setzt Wände aus Wandkrone und Wandfläche, Möbel „auf“
   anderen oder „an der Wand“, Böden, Säume, Straßen, Wasser und Auslöser. Er prüft dabei die
   Regeln (nichts über den Rand, keine Überlappung von Möbeln mit Kollision) und meldet Befunde.
   Aufruf: `python -m pipeline.abenteuer.kartenbau inhalte/abenteuer/szenen/*.json`.
2. **`kartentiled.py`** schreibt die Tiled-Karte nach `inhalte/abenteuer/karten/<datei>.json`
   (Raster für die Kollision, Möbel als Objekte).
3. **`kartenbild.py`** zeichnet aus der gekauften Grafik das Hintergrundbild und eine Vorschau
   (braucht Pillow und das private Repository). Vorschauen bleiben lokal.

## Bausteine

- **Möbel und Katalog**: `moebelliste.py` (alle Möbeldateien je Ort), `katalog.py` (Katalog der
  Grafik im privaten Repository), `kartenregeln.py` (Drehung, Beziehungen, Zustand, Stil),
  `maske.py`, `feinmasken.py`, `kollisionfein.py`, `objektform.py`, `objektzuschnitt.py`,
  `objektmassstab.py`, `objektkollision.py`.
- **Boden**: `bodenraster.py`, `bodenkacheln.py`, `bodenvariation.py` (Beläge draußen sehen nicht
  überall gleich aus), `bretterverband.py` (Holzböden aus versetzten Brettern),
  `bodenstreuung.py` (Büschel, Steinchen, Tonflecken auf Naturböden), `naturkante.py` (weiche
  Übergänge zwischen zwei Naturböden), `saum.py`. Ziel seit dem 24.11.2026: Kein Boden zeigt das
  Kachelraster.
- **Ränder von Wasser und Wegen**: `weichrand.py`, `randzug.py`, `randmaler.py`, `randspur.py`
  zeichnen Ufer und Wegränder als geglätteten Umriss statt aus Rand- und Eckkacheln;
  `wasserton.py`, `wasserpalette.py` geben jedem Gewässer seinen Farbton.
- **Fels und Höhen**: `klippe.py`, `klippenarten.py`, `klippenrolle.py`, `klippenbild.py`,
  `klippenfels.py`, `seitenkante.py`, `felsbahn.py`, `felsdecke.py`, `felsfuss.py`,
  `felsplastik.py`, `felstextur.py`, `hoehen.py`: Felswände als Gelände mit Geröll am Fuß, Klüften
  und Licht von oben links. `felsumlegen.py` legt die Felsbänder einer Szene schräg und vor und
  zurück, statt sie gerade laufen zu lassen. `dammschraege.py` (10.12.2026) zeichnet Stufen am
  Fuß einer Dammböschung als schrägen Erdhang statt in Kachelstufen.
- **Straßen und Verkehr**: `strasse.py`, `strassenart.py`, `stadtende.py`, `kehren.py`. Seit
  11.12.2026 schreibt `kartenverkehr.py` die Routen des Szenenfelds `verkehr` als eigene
  Objektebene in die Karte, `kartenfahrbahn.py` misst Bordsteine und Mittelstrich (Karteneigenschaft
  `fahrbahnen`); Einzelheiten im Codeführer „Verkehr und Fahrzeuge“.
- **Gebaute Bilder**: `schildbild.py`, `vitrinenbild.py`, `schraegzaun.py`, `seitentreppe.py`,
  `treppenloch.py`, `belebungsbilder.py`.
- **Zustände und Jahreszeiten**: `zustaende.py` (Liste je Karte), `winter.py` (Umfärben),
  `baumkrone.py` (Krone eines Laubbaums für Herbst und Schneekappe), `schneeflaechen.py` mit `schneeflaechen_bau.py`
  (Schnee nur auf Flächen, die nach oben zeigen: Dach, Simse, Heckenoberseite), `herbst.py` (Herbst
  im Epilog in Maple Falls, `epilogHerbst`), `toenung.py` (Schleier über der Vorschau wie in der
  App). Dieselben Farbregeln stehen in der App (`oberwelt/jahreszeitfarben.ts`, `winter.ts`);
  Änderungen gehören in beide. Seit 8.12.2026 zeichnet `kartenbild.py` für Karten mit
  `jahreszeit_zustaende` (orte.json) eigene Hintergründe je Stand der Geschichte
  (`<kennung>-<zustand>.<jahreszeit>.png`, Liste über `jahreszeit.py --alternativen`).
- **Geräusche**: `geraeuschquellen.py` findet, wo das Dauergeräusch einer Karte herkommt
  (Wasserfall, Fluss, Brunnen), und der Kartenbau schreibt die Quellen in die Karte.
- **Belebung**: `belebung.py` (genug Statisten und Tiere, jeder Statist hat einen Satz),
  `vorfuehrungen.py`, `statistenwahl.py` (Bild eines Statisten nach seiner Rolle, gleich in App und
  Vorschau).

## Kollision und Tiefe

Seit dem 10.12.2026 können Katalogeinträge ein feines Bild tragen (`quelle_fein` mit `fein` 1,5,
2 oder 2,5); Maße, Kollision, Sortierlinie und Platten bleiben in Spielpixeln, `quelle` bleibt das
1×-Bild für Prüfungen und Vorschau (Codeführer „Bilder aus Gemini und PixelLab“).

Was ein Bild sperrt und wann der Held davor oder dahinter steht, kommt aus dem Katalog: feine
Masken, Sortierlinien und Bauteile. Dafür gibt es einen eigenen Codeführer, „Kollision und Tiefe“.
Neue Bilder aus Gemini kommen mit Kollision und Tiefe in den Katalog (Codeführer „Bilder: Gemini
und PixelLab“).

## Ganze Welt

- `weltpuzzle.py` legt alle Außenkarten über ihre Zugänge aneinander und meldet Überlappungen,
  offene Ringe und Randbrüche.
- `weltkarte.py` baut eine Weltkarte mit allen Karten, Ausgängen und Reisen (nichts davon kommt
  ins private Paket).

## Durchsicht in Bildschirmausschnitten

`python -m pipeline.abenteuer.grosskacheln --ort KENNUNG --ziel buch/arbeit/grosskacheln` schneidet
die Karten eines Ortes in Ausschnitte in Handygröße, mit einer Liste der Objekte und Figuren je
Ausschnitt. Claude beschreibt jeden Ausschnitt erst und beurteilt ihn dann (Ablauf in
`docs/spiel/GROSSKACHELN.md`). Die Bilder bleiben lokal.

## Was nicht ins öffentliche Repository kommt

Grafik, Vorschauen, Kontaktbögen und Berichte bleiben im privaten Repository oder unter
`buch/arbeit/` (nur lokal). Ins öffentliche Repository kommen Szenen, Tiled-Karten und Code.
