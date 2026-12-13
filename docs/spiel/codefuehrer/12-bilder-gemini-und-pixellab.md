# Codeführer: Bilder aus Gemini und PixelLab

Die Grundausstattung der Karten ist gekaufte Pixelgrafik (LimeZu). Was dort fehlt, entsteht auf
zwei Wegen: Bilder (Gebäude, Gegenstände, Porträts, Bretter, Szenenbilder, Bodentexturen) mit
Gemini, Figuren und Tiere mit Bewegung mit PixelLab. Alle Bilder liegen im privaten Repository und
kommen nur über das Zusatzpaket ins Spiel; ins öffentliche Repository kommen nur die Werkzeuge und
die Angaben, die der Kartenbau braucht. Die Werkzeuge stehen auf der Seite „Werkzeuge: Bilder und
Figuren (Gemini, PixelLab)“.

## Grundsatz: Gemini malt, Claude beurteilt

Seit dem 28.11.2026 gilt Regel 7a der Arbeitsregeln: Die Gemini-Schnittstelle erzeugt
ausschließlich Bilder. Alles andere, was ein Bild betrifft (welche Bauteile es hat, wo es sperrt,
ob es zum Rest passt), entscheiden Claude und seine Helfer selbst.

## Der Weg eines Gemini-Bildes

1. **Auftrag.** Die Bildaufträge stehen in einer Bildauftragsmappe mit Vorlagen (`geminimappe.py`
   liest sie). Jeder Auftrag hat eine Nummer.
2. **Erzeugen.** `python -m pipeline.abenteuer.geminibilder` schickt die Aufträge an die
   Schnittstelle: `probe` sofort für einen Auftrag, `stapel` für viele zum halben Preis,
   `abholen` holt die Ergebnisse. Porträtblätter brauchen zwei Schritte: erst das neutrale
   Gesicht, dann das Blatt mit sechs Feldern. Der Schlüssel steht nie im Code oder im Chat;
   in der Cloud setzt ihn der Netzproxy.
3. **Aufs Pixelraster bringen.** Gemini zeichnet Pixelkunst auf einem eigenen, krummen Raster.
   `pixelraster.py` und `pixelraster_nach.py` lesen das Raster, nehmen je Pixel die häufigste
   Farbe, ziehen die Farben auf die Palette der gekauften Grafik und arbeiten Ränder und Umriss
   nach wie ein Pixelkünstler.
4. **Zuschneiden.** Eigene Schneider für besondere Bilder: `portraetblatt.py` (Porträtblatt 3 × 2
   à 64 Pixel aus einem Blatt auf grünem Grund), `brettbild.py`, `figurenblatt.py` und
   `brettbilder.py` (Brett und Figurensatz eines Brettstils), `kachelnaht.py` (Bodentexturen ohne
   Fugen).
5. **Prüfen.** `bildqualitaet.py` misst jedes Gemini-Bild gegen Grenzen aus den gekauften Bildern
   (nicht zu verpixelt, passende Farben, Umriss); `bildqualitaet_bogen.py` stellt es neben ein
   gekauftes Bild gleicher Art.
6. **In den Katalog.** Jedes neue Bild bekommt Kollision und Zeichentiefe; das prüft
   `katalogeinstellung.py` (Codeführer „Kollision und Tiefe“).

## Feine Bilder (Pixeldichte)

Neben den Figuren wirkten Gemini-Teile in einfacher Pixeldichte grob. Seit dem 10.12.2026 bekommen
sie deshalb eine feine Fassung (Entscheidungen des Autors 10. bis 12.12.2026,
`docs/spiel/ENTSCHEIDUNGEN.md`):

- **Format im Katalog:** `quelle` bleibt das 1×-Bild für Prüfungen, Editor und Vorschau;
  `quelle_fein` ist die feine Fassung, `fein` ihr Faktor. `breite`, `hoehe`, Kollision,
  Sortierlinie und Platten bleiben Spielpixel. Die App zeichnet mit 1/fein (`oberwelt/feinbild.ts`).
- **Faktor:** Regel ist `fein: 1.5` (bei Zoom 3 wird ein Bildpunkt genau 2 Bildschirmpixel breit).
  Ausnahmen mit 2 oder 2,5 nur nach Wahl des Autors je Bild (Mappe 3, 12.12.2026). Was ohne feine
  Fassung bleibt, steht mit Grund in `katalog_korrekturen/ohne_feinfassung.json`.
- **Wache:** `test_abenteuer_fein15.py` zählt die Einträge je Faktor, prüft mit `SVGA_PRIVAT`
  Maße (1,5 × Spielmaß, bei ungeraden Maßen aufgerundet), Umriss und Fuß gegen das 1×-Bild und die
  Farbe: Sättigung und Helligkeit der feinen Fassung höchstens 0,03 neben der Spielfassung (die
  feinen Fassungen waren zuerst blasser).
- **Fahrzeuge:** Züge haben im Bogen doppelte Dichte (Feld `dichte` der Angabe); Codeführer
  „Verkehr und Fahrzeuge“.

## Figuren aus PixelLab

- **Schnittstelle** (seit 11.12.2026): `python -m pipeline.abenteuer.pixellabapi` ruft PixelLab
  ohne Browser auf: `guthaben`, `drehen` (8 Richtungen; gegebene Richtungen bleiben, nur fehlende
  werden gezeichnet, Leinwand höchstens 256 × 256), `figur` und `objekt` (Export als ZIP wie im
  Browser). Der Schlüssel kommt vom Netzproxy oder aus `PIXELLAB_API_KEY`, nie aus dem Code.
  Tipp aus dem Werkzeugkopf: Animationen, die nicht im Stand beginnen (Fliegen, Sitzen, Liegen),
  von einem eigenen Grundzustand aus erzeugen.
- **Übernehmen.** Der Autor erzeugt Figuren in PixelLab und lädt Sammelexporte herunter.
  `python -m pipeline.abenteuer.pixellabimport PRIVAT` legt sie nach `spiel/figuren-neu/<name>/`:
  vier Richtungen, Gehen und Rennen, Standbild und Zustände (auf dem Stuhl, am Boden, liegend).
  Tabellen dazu in `pixellabtabelle.py`; schräge Geh- und Rennbilder für Held, Heldin und Begleiter
  mit `pixellabdiagonal.py`.
- **Fahrrad.** `pixellabrad.py` (9.12.2026) übernimmt die Radzustände von Held, Heldin und Juno
  (Leinwand 48 × 48: Fahren, Stehen, Aufsteigen); der Paketbau macht daraus Radbögen
  (`app/skripte/figurrad.mjs`).
- **Größe.** `pixellabhoehen.py` misst die sichtbare Höhe jeder Figur und setzt einen Faktor auf
  die Zielhöhe ihrer Altersgruppe (Kinder, Jugendliche, Erwachsene, Alte). Das Ergebnis steht in
  `app/src/abenteuer/oberwelt/figurhoehen.json` und gilt in der App.
- **Stil.** `figurstil.py` mit `figurstil_bedarf.py`, `figurstil_plan.py`, `figurstil_seite.py`:
  Vergleich der Figurstile und ein Plan für den Neubau im Stil des Coachs.
- **Kopfanteil.** `kopfanteil.py` mit den Handmessungen in `kopfanteil_gemessen.py`
  (10.12.2026): Kopfanteil = (Kinn − Scheitel) / (Sohle − Scheitel); Erwachsene und Alte ab der
  Grenze im Werkzeug sind auffällig (Ziel im Stil des Coachs 0,45 bis 0,50). Abhilfe ist ein Neubau
  in PixelLab, danach das Porträt neu; Neubauten tragen den Vermerk „Kopfneubau“.
- **Porträts.** `gegnerportraet.py`: Jeder Gegner hat ein eigenes Porträt statt des
  Platzhaltergesichts; `portraetfigur.py`: Ein Statist mit eigenem Porträt hat auch eine eigene
  Figur.
- **Zustände.** `figurenzustaende.py` sagt, welche Figur welchen Zustand braucht (aus Szenen,
  Tagesabläufen und Dialogen) und was noch fehlt. Ohne Stuhlbild steht eine Figur neben dem Stuhl
  (`app/src/abenteuer/regeln/ohnesitzbild.json`).
- **Statisten.** `statistenrolle.py` prüft, dass jedes Statistenbild zu seiner Rolle passt
  (`app/src/abenteuer/oberwelt/statistenrollen.json`; dieselbe Wahl in App und Vorschau über
  `statistenwahl.py` und `oberwelt/statistenwahl.ts`).
- **Übersicht.** `pixellabuebersicht.py` baut eine Seite aller Figuren für den Autor (Standbilder,
  Gehen und Rennen als Film, Zustände). Sie enthält Paketbilder und bleibt lokal.

## Tiere aus PixelLab

- `tierplan.py` mit `tierplan_daten.py`: welche Tierarten es gibt, wie groß jede im Spiel ist und
  was in PixelLab neu entstehen soll.
- `pixellab_tiere.py`: Bögen im Spielformat aus den Exporten; welcher Zustand Standbild, Bewegung
  oder Schwimmen ist, steht mit Grund in `pixellab_tierwahl.py`; mitgezeichnetes Wasser bekommt
  die Wasserfarbe des Spiels (`pixellab_wasser.py`). Mit `--tierarten` schreibt es Maße und
  Maßstab nach `app/src/abenteuer/oberwelt/tierarten.json`.
- `pixellab_tierseite.py` und `pixellab_tierfotos.py`: Übersicht und Fotos jeder Tierart im Spiel
  (Codeführer „Proben und Spieler-Durchlauf“).

## Maß und Ordnung

- `proportionen.py`: Möbel und Außenteile im Maß der Figur (Regel 10.93);
  `proportionsvergleich.py` baute dazu die Vergleichsseite, nach der der Autor die Figurengröße
  festgelegt hat.
- `schriftglyphe.py`: das große Z der Pixelschrift, das wie eine 2 aussah, neu gezeichnet.
- Welche Bilder aus welchem Werkzeug kommen, steht in
  `inhalte/abenteuer/katalog_korrekturen/gemini_bilder.json`.
