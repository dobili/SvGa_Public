# So passt du die Kollision eines Objekts an

## Ziel

Der Held läuft durch ein Möbel hindurch, bleibt vor etwas hängen, das begehbar aussieht, oder steht
vor statt hinter einem Bild. Du stellst Sperre und Zeichentiefe des Objekts richtig ein. Grundsatz
des Autors: Was begehbar aussieht, ist begehbar; keine unsichtbaren Wände.

## Dateien

- `inhalte/abenteuer/moebel/<ort>.json`: Katalogeintrag mit `kollision`, `maske_fein`,
  `sortierlinie`, `ebene`, `teilbereiche`
- `inhalte/abenteuer/katalog_korrekturen/bauteile.json`: Bauteile zusammengesetzter Bilder
  (Dach, Wand, Tür, Treppe …) mit Rahmen in Bildpixeln
- `inhalte/abenteuer/katalog_korrekturen/kontur_hand.json`: Sperren von Hand, mit Grund
- `inhalte/abenteuer/szenen/<datei>.json`: Ausnahmen nur an einer Stelle
- `pipeline/abenteuer/bauteilregeln.py`, `konturkollision.py`: leiten die Angaben ab

## Schritte

1. Finde den Katalognamen des Objekts in der Szene (`"moebel": "…"`) und seinen Eintrag in
   `moebel/<ort>.json`.
2. **Einfaches Möbel:** `maske_fein` ist eine Liste von Zeilen; jedes Zeichen steht für 4 × 4
   Pixel, `#` sperrt, `.` ist frei. Sperre nur die Standfläche am Boden (Stuhlbeine, Sockel,
   Stamm). `sortierlinie` (Pixel ab Bildoberkante): Steht der Fuß des Helden darunter, ist er vor
   dem Bild, sonst dahinter. Setzt du die Maske selbst, schreib den Grund in
   `maske_fein_von_hand`.
3. **Flaches Bild** (Teppich, Matte, Steg, Treppe): `ebene: "boden"`, dann liegt es unter den
   Figuren.
4. **Gebäude und zusammengesetzte Bilder:** Bauteile in `bauteile.json` eintragen, dann
   `bauteilregeln NAME --schreiben`. Das Werkzeug macht daraus Sperre, Sortierlinie und Zugänge.
5. **Nur an einer Stelle anders:** In der Szene am Objekt `"kollision": false` mit
   `begehbar_grund`, oder `sperren` und `freigeben` (mit `freigeben_grund`) für einzelne Kacheln.
6. Karten mit diesem Objekt neu bauen; die Tiled-Karte trägt die Kollision.
7. Bögen (rot gesperrt, grün begehbar, gelb verdeckt, blau Sortierlinie) zeichnen
   `bauteil_bogen` und `konturkollision --boegen`. Sie enthalten gekaufte Grafik und bleiben
   lokal in `buch/arbeit/`; dafür brauchst du das private Paket.

## Prüfen

```bash
python -m pipeline.abenteuer.bauteilregeln NAME              # zeigt, ohne zu schreiben
python -m pipeline.abenteuer.konturkollision --ort mapleFalls # Vorschläge nach der Kontur
python -m pipeline.abenteuer.katalogeinstellung
python -m pipeline.abenteuer.konturkollision_tiefe           # Tiefe aller Karten wie in der App
python -m pipeline.abenteuer.aufrecht                        # Bänke, Schilder, Kisten sind nicht durchlaufbar
python -m pipeline.abenteuer.kartenbau inhalte/abenteuer/szenen/<datei>.json
python -m pytest pipeline/tests/test_abenteuer_bauteilregeln.py pipeline/tests/test_abenteuer_konturkollision.py pipeline/tests/test_abenteuer_wandspalt.py pipeline/tests/test_abenteuer_querschnitt.py
```

## Typische Fehler

- Ganze untere Hälfte gesperrt: Der Held kann nicht dicht hinter Lehne oder Krone vorbei.
- Sperre ohne gezeichnete Pixel darüber: eine unsichtbare Wand (`bauteilpruefung`, braucht
  `SVGA_PRIVAT`).
- Regal vor der Wand sperrt nur den Fuß, dahinter bleibt ein Spalt in Körperbreite (`wandspalt`).
- Ziel nur durch eine Lücke genau in Körperbreite erreichbar (`durchlass`).
- Obergrenzen im Querschnittstest dürfen nur sinken; ein neuer Befund lässt den Test scheitern.

Mehr: [Kollision und Tiefe](../../codefuehrer/11-kollision-und-tiefe.md),
[Kartenregeln](../../KARTENREGELN.md)
