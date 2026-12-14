/**
 * Pixelfiguren des Schach-Abenteuers: sechs Figuren auf einem Raster von 18 × 18 Pixeln.
 *
 * Rolle im Gesamtbild: Die Bretter des Abenteuers zeigen Figuren im Pixelstil der Welt
 * (docs/spiel/30_Bedienung_und_Brettstile.md, Abschnitt 5). Die Formen sind abgeleitet vom
 * gemeinfreien Satz „Kiefer & Kirsche“ (RhosGFX, „Vector Chess Pieces“, CC0 1.0, Original in
 * pipeline/figuren/saetze/quelle/rhosgfx/): die weißen Figuren auf 18 × 18 Felder gerechnet
 * (Fläche, Umriss, Schatten je Feld nach Mehrheit) und von Hand nachgebessert: symmetrisch
 * gemacht, Kreuz, Krone, Zinnen und Kerbe des Läufers freigestellt, der Bauer runder.
 * Weiß und Schwarz teilen dieselbe Zeichnung; die Farben kommen je Material aus materialien.ts.
 * Märchenfiguren (Auftrag 26.11.2026) tragen ihre FEN-Zeichen wie in Fairy-Stockfish: H Falke
 * (Hawk), E Bison (Elephant), D Drache. Ihre Raster sind nach den Gemini-Figuren des Autors (M1,
 * 26.11.2026) von Hand auf 18 × 18 gezeichnet, mit dem Sockel des Springers.
 * Abhängigkeiten: keine.
 *
 * Zeichen im Raster: „.“ leer, „1“ Umriss, „2“ Körper, „3“ Schatten (Sockel, Bänder).
 */

/** Breite und Höhe des Rasters in Pixeln. */
export const RASTERGROESSE = 18;

/** Klasse eines Pixels: Umriss, Körper oder Schatten; leere Pixel fehlen. */
export type Pixelklasse = "umriss" | "koerper" | "schatten";

const KLASSEN: Readonly<Record<string, Pixelklasse>> = {
  "1": "umriss",
  "2": "koerper",
  "3": "schatten",
};

/** Die Zeichnungen je Figur (FEN-Buchstabe in Großschreibung). */
export const PIXELRASTER: Readonly<Record<string, readonly string[]>> = {
  K: [
    "..................",
    "........11........",
    ".......1221.......",
    "......112211......",
    "......122221......",
    "......112211......",
    "....1111221111....",
    "...112222222211...",
    "...122222222221...",
    "...122222222221...",
    "...112222222211...",
    "....1222222221....",
    "....1333333331....",
    "....1111111111....",
    "...113333333311...",
    "...133333333331...",
    "...111111111111...",
    "..................",
  ],
  Q: [
    "..................",
    "........11........",
    ".......1221.......",
    "..11...1221...11..",
    "..121..1221..121..",
    "...121.1221.121...",
    "...122222222221...",
    "...122222222221...",
    "....1222222221....",
    "....1222222221....",
    ".....12222221.....",
    ".....12222221.....",
    "....1333333331....",
    "....1111111111....",
    "...113333333311...",
    "...133333333331...",
    "...111111111111...",
    "..................",
  ],
  R: [
    "..................",
    "..................",
    "...111.1111.111...",
    "...121.1221.121...",
    "...122112211221...",
    "...122222222221...",
    "...111111111111...",
    "....1222222221....",
    "....1222222221....",
    "....1222222221....",
    "....1222222221....",
    "....1222222221....",
    "....1111111111....",
    "...113333333311...",
    "...133333333331...",
    "...133333333331...",
    "...111111111111...",
    "..................",
  ],
  B: [
    "..................",
    "........11........",
    ".......1221.......",
    ".......1111.......",
    "......122221......",
    ".....12222121.....",
    "....1222212221....",
    "....1222222221....",
    ".....12222221.....",
    "......122221......",
    ".....11111111.....",
    "......133331......",
    "......122221......",
    ".....12222221.....",
    "...111111111111...",
    "...133333333331...",
    "...111111111111...",
    "..................",
  ],
  N: [
    "..................",
    "........1..1......",
    ".......121121.....",
    "......12222221....",
    ".....122122221....",
    "....1222222221....",
    "...122222222221...",
    "..1222222222221...",
    "..1221122222221...",
    "...11..12222221...",
    "......122222221...",
    ".....1222222221...",
    "....12222222221...",
    "....11111111111...",
    "...1133333333311..",
    "...1333333333331..",
    "...1111111111111..",
    "..................",
  ],
  P: [
    "..................",
    "..................",
    "..................",
    "..................",
    ".......1111.......",
    "......122221......",
    ".....12222221.....",
    ".....12222221.....",
    "......122221......",
    ".....11111111.....",
    "......122221......",
    "......122221......",
    ".....12222221.....",
    "....1222222221....",
    "...111111111111...",
    "...133333333331...",
    "...111111111111...",
    "..................",
  ],
  // Falke (Läufer + Springer, Variante Falke und Bison, L9): sitzt nach rechts, Hakenschnabel,
  // angelegter Flügel und Schwanz dunkel (nach Geminis Figur M1, 26.11.2026, von Hand auf 18 × 18)
  H: [
    "..................",
    ".........111......",
    "........12221.....",
    "........1212211...",
    "........12222131..",
    ".......122222211..",
    "......1322222221..",
    ".....13322222221..",
    ".....13332222221..",
    "....133322222221..",
    "....13332222221...",
    "...1333122221.....",
    "..11111.1111......",
    "....11111111111...",
    "...1133333333311..",
    "...1333333333331..",
    "...1111111111111..",
    "..................",
  ],
  // Bison (Turm + Springer, Variante Falke und Bison, L9): hoher Buckel, Kopf tief rechts, die zottige
  // Vorderhälfte dunkel (nach Geminis Figur M1, von Hand)
  E: [
    "..................",
    "..................",
    "..........111.....",
    "........1133311...",
    "......11223333311.",
    "....1122222333331.",
    "...12222222333331.",
    "..1222222223333331",
    "..1222222223333331",
    "..1222222223331331",
    "..12222222233331..",
    "...1221....1331...",
    "...1111....1111...",
    "....11111111111...",
    "...1133333333311..",
    "...1333333333331..",
    "...1111111111111..",
    "..................",
  ],
  // Drache (Dame + Springer, Drachenfest, L10): sitzt nach links, Hörner, erhobener Flügel dunkel
  // dahinter, Schwanz am Boden (nach Geminis Figur M1, von Hand)
  D: [
    "..................",
    "...1.1......11....",
    "...121.....1331...",
    "..12221...133331..",
    ".1212221..1333331.",
    "1222222211333331..",
    ".11112222133331...",
    "....122222133331..",
    ".....12222222221..",
    ".....122222222221.",
    "....12222222222221",
    "...12221122222211.",
    "...1111.111111....",
    "....11111111111...",
    "...1133333333311..",
    "...1333333333331..",
    "...1111111111111..",
    "..................",
  ],
};

/**
 * Damestein für die Blindschach-Fassung „Damesteine“ (Wunsch des Autors, 14.12.2026): Jede Figur erscheint
 * als runder Stein, Weiß und Schwarz in den Farben ihres Materials (materialien.ts) wie die anderen Figuren.
 * Draufsicht mit etwas Tiefe: Oberseite mit Rillenring (Schatten), darunter der Rand als Schattenband.
 * Kein FEN-Zeichen, weil der Stein für jede Figur steht; die App nimmt ihn statt figurenraster(…).
 */
export const DAMESTEIN: readonly string[] = [
  "..................",
  "..................",
  "..................",
  "......111111......",
  "....1122222211....",
  "...122222222221...",
  "..12223333332221..",
  "..12232222223221..",
  "..12232222223221..",
  "..12223333332221..",
  "..12222222222221..",
  "..11222222222211..",
  "..13111111111131..",
  "..13333333333331..",
  "...133333333331...",
  "....1111111111....",
  "..................",
  "..................",
];

/**
 * Das Raster einer Figur mit Kantenschatten: Ein Körperpixel direkt links neben dem Umriss wird
 * Schatten. So bekommt jede Figur eine Schattenseite rechts, ohne dass die Zeichnung sie trägt.
 *
 * Eingabe: FEN-Zeichen, Groß- oder Kleinbuchstabe. Ausgabe: 18 Zeilen zu 18 Zeichen; null für
 * ein unbekanntes Zeichen. Beispiel: „p“ und „P“ liefern dasselbe Raster des Bauern.
 */
export function figurenraster(zeichen: string): readonly string[] | null {
  const raster = PIXELRASTER[zeichen.toUpperCase()];
  if (!raster) return null;
  return raster.map((zeile) =>
    [...zeile].map((z, i) => (z === "2" && zeile[i + 1] === "1" ? "3" : z)).join(""),
  );
}

/** Ein waagrechter Lauf gleicher Pixel: wird als ein Rechteck gezeichnet. */
export interface Pixellauf {
  readonly x: number;
  readonly y: number;
  readonly laenge: number;
  readonly klasse: Pixelklasse;
}

/**
 * Fasst jede Zeile in Läufe gleicher Klasse zusammen, damit eine Figur nur wenige Rechtecke
 * braucht (etwa 60 statt 200).
 *
 * Beispiel: „...111..“ → ein Lauf x 3, Länge 3, Umriss. Sonderfall: leere Pixel bilden keinen Lauf.
 */
export function pixellaeufe(raster: readonly string[]): Pixellauf[] {
  const laeufe: Pixellauf[] = [];
  raster.forEach((zeile, y) => {
    let x = 0;
    while (x < zeile.length) {
      const zeichen = zeile.charAt(x);
      let ende = x + 1;
      while (zeile.charAt(ende) === zeichen) ende += 1;
      const klasse = KLASSEN[zeichen];
      if (klasse) laeufe.push({ x, y, laenge: ende - x, klasse });
      x = ende;
    }
  });
  return laeufe;
}
