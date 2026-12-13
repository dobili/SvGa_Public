# Codeführer: Kollision und Tiefe

Zwei Fragen entscheiden, ob eine Karte sich richtig anfühlt: Wo darf der Held hingehen
(Kollision), und steht er vor oder hinter einem Bild (Zeichentiefe)? Früher sperrte ein Möbel
ganze Kacheln, und jedes Bild hatte eine einzige Tiefe. Seit dem 28.11.2026 (Regel 10.95 in
`docs/spiel/KARTENREGELN.md`) richten sich beide nach der Kontur der Bilder und nach ihren
Bauteilen. Grundsatz des Autors: Was begehbar aussieht, ist begehbar; keine unsichtbaren Wände.
Die Werkzeuge stehen auf der Seite „Werkzeuge: Kollision und Tiefe“.

## Die Angaben im Katalog

Jeder Eintrag im Möbelkatalog (`inhalte/abenteuer/moebel/<ort>.json`) kann tragen:

- `maske_fein`: welche Viertelkacheln (4 × 4 Pixel) das Bild sperrt.
- `sortierlinie`: Steht der Fuß des Helden darunter, ist er vor dem Bild, sonst dahinter.
- `ebene: "boden"`: Das ganze Bild liegt unter den Figuren (Treppen, Stege, Matten).
- `teilbereiche`: Teile eines Bildes mit eigener Tiefe, etwa ein Dach, das den Helden verdeckt,
  während er vor der Wand steht.

Alle diese Angaben stehen in Spielpixeln, auch bei Einträgen mit feinem Bild (`quelle_fein`,
`fein` 1,5, 2 oder 2,5). Die App rechnet gemessene Umrisse feiner Bilder mit `inSpielpixeln`
(`oberwelt/feinbild.ts`) zurück; vorher lagen Sitzplatz und Tiefe bei 11 Sitzmöbeln fein-fach
verschoben (behoben in 0.3.204).

Die App liest diese Angaben in `oberwelt/feinsperren.ts`, `oberwelt/zeichentiefe.ts`,
`oberwelt/heldtiefe.ts` und `oberwelt/teilbereiche.ts` (Codeführer „Oberwelt“, Abschnitt
„Zeichentiefe“). Der Held und alle Figuren stoßen nur mit einem Fußstreifen von 12 × 4 Pixeln an.

## Woher die Angaben kommen

1. **Kontur** (`konturkollision.py`): Vorschläge je Katalogeintrag aus den deckenden Pixeln des
   Bildes. Sitzmöbel sperren Sitzfläche und Beine, nicht die Lehne (`konturkollision_sitz.py`);
   Tische, Theken und Betten nach ihrer Draufsicht (`konturkollision_arten.py`). Was die Kontur
   nicht erkennt, steht von Hand mit Grund in `katalog_korrekturen/kontur_hand.json`.
2. **Bauteile** (`bauteilregeln.py`): Für zusammengesetzte Bilder (Gebäude mit Treppe, Veranda,
   Dach) steht in `katalog_korrekturen/bauteile.json`, welches Teil wo ist. Claude bestimmt die
   Bauteile am vergrößerten Bild (Regel 7a: Gemini erzeugt nur Bilder). Daraus leitet das Werkzeug
   ab: Der Gebäudekörper sperrt seinen Grundriss, ein Dach verdeckt nur, eine Treppe ist von ihrer
   offenen Seite begehbar, ein Absatz ohne Treppe hat eine Mauer. Teile dazu:
   `bauteiltypen.py`, `bauteilgeometrie.py`, `bauteilkanten.py`, `bauteiltiefe.py`,
   `bauteilausgabe.py`.
3. **Handarbeit im Editor**: Was der Autor im Karteneditor an Tiefe einstellt, geht allem vor und
   wird nicht wieder überschrieben (`editortiefe.py`, `objekttiefe.py`).

`deckrahmen.py` misst die deckenden Ränder jedes Bildes (`katalog_korrekturen/deckrahmen.json`);
darauf bauen mehrere Prüfungen auf.

## Die Prüfungen

- `bauteilpruefung.py`: Verdachtsmuster in den Bauteillisten (Treppe ohne Anschluss, Absatz ohne
  Treppe, Teil in der Höhe ohne Stütze) und „unsichtbare Wände“: gesperrte Zellen ohne
  gezeichnete Pixel.
- `katalogeinstellung.py`: Jedes neue Bild, auch aus Gemini, hat Kollision und Tiefe eingestellt
  oder einen Grund, warum nicht. Ältere Einträge stehen in `katalog_korrekturen/altbestand.json`.
- `objektgruppen.py`: Eine Auflage (Lampe auf dem Tisch, Kasse auf der Theke) steht mit dem Fuß auf
  der Platte und liegt in der Tiefe knapp über der Unterlage. Die Platten stehen im Katalog oder in
  `katalog_korrekturen/platten.json`.
- `aufrecht.py`: Fahrräder, Bänke, Schilder, Kisten sperren in der fertigen Karte ihren Fuß; keins
  ist durchlaufbar.
- `konturkollision_tiefe.py` mit `gelaendertiefe.py` und `tiefenordnung.py`: die Z-Prüfung aller
  Karten, gerechnet wie die App. Ein Bild, das man betritt, darf nicht über dem Helden liegen; ein
  aufrechtes Bild nicht flach unter ihm, wenn er dahinter steht. Seit 9.12.2026 gehört
  `flachtiefe.py` dazu: Flache Bilder wie ein Gleis brauchen die Bodenebene, sonst lagen die Figuren
  auf dem Bahnsteig unter den Schienen. Angesehene Fälle in `konturkollision_tiefe_geprueft.py`.
- `objektgruppen.py` prüft seit 9.12.2026 auch Spülen und Auflagen über Tresen und Küchenzeilen
  (`objektgruppen_spuele.py`: Spüle mit dem Fuß an der Vorderkante der Platte).
- Dauertest Wandfuß (`test_abenteuer_wandfuss.py`, 12.12.2026): Kein Möbel steht mit seinem Fuß auf
  Wand oder Wasser.
- Fahrzeuge haben eigene Körper und Tiefen (Codeführer „Verkehr und Fahrzeuge“); unter einer Brücke
  liegen sie unter dem Deck (`oberwelt/bruecke.ts`).
- Wege: `figurensperre.py`, `engstelle.py`, `durchlass.py`, `kopfkachel.py`, `fussstreifen.py`,
  `feinmasken_pruefung.py` (Codeführer „Prüfwerkzeuge“).

## Kontaktbögen

`bauteil_bogen.py`, `konturkollision_bogen.py` und `feinmasken_bogen.py` zeichnen je Eintrag das
Bild mit seinen Angaben: rot gesperrt, grün begehbar, gelb verdeckt, blau die Sortierlinie. Die
Bögen enthalten gekaufte Grafik und bleiben lokal (`buch/arbeit/`).
