# So baust du ein neues Bild aus der Bildauftragsmappe ein

## Ziel

Ein Gegenstand oder Gebäude, das in der gekauften Grafik fehlt, entsteht mit Gemini, wird zur
Pixelgrafik des Spiels und kommt mit Kollision und Tiefe in den Möbelkatalog.

## Dateien

- Bildauftragsmappe mit Vorlagen: liegt außerhalb dieses Repositorys, `geminimappe.py` liest sie
- `pipeline/abenteuer/geminibilder.py`: schickt Aufträge an die Gemini-Schnittstelle
- `pipeline/abenteuer/pixelraster.py`, `pixelraster_nach.py`: bringen das Bild aufs Pixelraster
- `PRIVAT/werkzeuge/*.py`: Zuschneider je Bildgruppe im privaten Paket
- `inhalte/abenteuer/katalog_korrekturen/gemini_bilder.json`: Bilddatei → Zuschneider
- `inhalte/abenteuer/moebel/<ort>.json`: der Katalogeintrag des Bildes

## Schritte

1. **Grundsatz:** Gemini erzeugt nur das Bild (Regel 7a in [CLAUDE.md](../../../../CLAUDE.md)).
   Bauteile, Sperre und Tiefe bestimmen Claude und seine Helfer am vergrößerten Bild.
2. **Erzeugen:** `geminibilder` mit `probe` für einen Auftrag oder `stapel` für viele zum halben
   Preis, später `abholen`. Ergebnisse heißen `NR_schritt1.png`; sie kommen nach `ki-roh/` im
   privaten Paket. Den Schlüssel setzt in der Cloud der Netzproxy, nie der Chat.
3. **Zuschneiden und Raster:** Ein Zuschneider im privaten Paket (`PRIVAT/werkzeuge/`) schneidet
   das Bild aus `ki-roh/` zu. Wie man Gemini-Pixel sauber aufs Raster und auf die Farben der
   gekauften Grafik bringt, steht in `pixelraster.py`. Das fertige Bild liegt unter
   `spiel/eigene/`, die feine Fassung mit `fein: 1.5` etwa unter `spiel/eigene/f15/`.
   Trag Bild und Zuschneider in `gemini_bilder.json` ein.
4. **Katalog:** In `moebel/<ort>.json` einen Eintrag anlegen: `quelle`, `quelle_fein`, `fein`,
   `breite`, `hoehe` (in Spielpixeln), `kollision`, `art`, `blick`, `zustand`, `stil`, `hinweis`
   mit Herkunft. Die Vorsilbe des Namens nennt die Karte (`cc…`, `mf4…`).
5. **Kollision und Tiefe:** `maske_fein` und `sortierlinie` setzen, flache Bilder mit
   `ebene: "boden"`, Gebäude über `bauteile.json` (Rezept [Kollision](11-kollision.md)).
6. In die Szene stellen und die Karte bauen.

## Prüfen

```bash
python -m pipeline.abenteuer.geminibilder liste MAPPE VORLAGEN
python -m pipeline.abenteuer.geminibilder probe MAPPE VORLAGEN B14 --ziel ORDNER
python -m pipeline.abenteuer.katalogeinstellung        # jedes neue Bild hat Kollision und Tiefe
python -m pipeline.abenteuer.bildqualitaet --privat PRIVAT   # nicht zu verpixelt, Farben passen
python -m pipeline.abenteuer.proportionen               # im Maß der Figur
python -m pipeline.abenteuer.kartenbau inhalte/abenteuer/szenen/<datei>.json
python -m pytest pipeline/tests/test_abenteuer_katalogeinstellung.py
```

## Typische Fehler

- Neues Bild ohne `maske_fein` oder `sortierlinie`: `katalogeinstellung` meldet es.
- Bild nicht in `gemini_bilder.json`: `bildqualitaet` misst es nicht mit.
- Feine Fassung blasser als das 1×-Bild: `test_abenteuer_fein15.py` (mit `SVGA_PRIVAT`) meldet es.
- Bilder, Vorschauen oder Kontaktbögen ins öffentliche Repository gelegt: Sie enthalten gekaufte
  oder private Grafik und gehören nur ins private Paket oder nach `buch/arbeit/`.
- Ohne privates Paket (`PRIVAT`, `SVGA_PRIVAT`) laufen die Bildprüfungen nicht; dann kannst du nur
  Katalog und Szene prüfen.

Mehr: [Bilder aus Gemini und PixelLab](../../codefuehrer/12-bilder-gemini-und-pixellab.md),
[Kollision und Tiefe](../../codefuehrer/11-kollision-und-tiefe.md)
