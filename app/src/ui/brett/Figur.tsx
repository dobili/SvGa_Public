/**
 * Eine Figur auf dem Brett, im gewählten Figurensatz.
 *
 * Rolle im Gesamtbild: Pflichtenheft 4 „Einstellungen: … Figurensatz“. Es gibt mehrere Sätze:
 * - „buch“: die Figuren der Buchdiagramme (SkakNew, Pfade aus figurenpfade.generiert.ts), mit
 *   cremefarbenem Schattenriss und Figur in der Farbe des Brettes;
 * - neun Bildsätze nach Wahl des Autors, je drei klassisch, modern und aus Holz
 *   (speicher/format.ts, BILDSAETZE; Herkunft und Lizenz in pipeline/figuren/saetze/LIZENZEN.md).
 * Die SVG-Dateien liegen in public/figuren/<satz>/ und gehören zum Offline-Speicher (Muster *.svg).
 * Ein Brettstil von außen (brettstil.ts, etwa die Pixelfiguren des Schach-Abenteuers) zeichnet
 * die Figur selbst; der Satz des Lesers gilt dann dort nicht.
 * Abhängigkeiten: figurenpfade.generiert.ts, masse.ts, brettstil.ts.
 */
import type { Figurensatz } from "../../app/einstellungen";
import { useBrettstil } from "./brettstil";
import { FIGURENPFADE } from "./figurenpfade.generiert";
import { FARBEN, FELD } from "./masse";

/** Ordner der Bildsätze unter der Basisadresse der App; der Buchsatz kommt aus Pfaden. */
const ORDNER_BILDSAETZE = "figuren/";

/**
 * Dateiname einer Figur in einem Bildsatz.
 *
 * Eingabe: FEN-Zeichen („K“ weißer König, „n“ schwarzer Springer). Ausgabe: „wK.svg“, „bN.svg“.
 */
function dateiname(zeichen: string): string {
  const weiss = zeichen === zeichen.toUpperCase();
  return `${weiss ? "w" : "b"}${zeichen.toUpperCase()}.svg`;
}

/**
 * Zeichnet eine Figur in der linken oberen Ecke (x, y) eines Feldes.
 *
 * Eingaben: FEN-Zeichen, Ecke, Figurensatz, Farbe der Buchfiguren (je nach Brettfarben).
 * Beispiel: Abb. 1.26, weißer Springer f3: im Buchsatz Schattenriss und Navy-Figur, im
 * Satz „klassisch-cburnett“ das Bild figuren/klassisch-cburnett/wN.svg. Sonderfall: Ein Brettstil
 * zeichnet jedes Zeichen selbst (auch Märchenfiguren); ohne Stil zeichnet ein unbekanntes nichts.
 */
export function Figur({
  zeichen,
  x,
  y,
  satz,
  farbe,
}: {
  zeichen: string;
  x: number;
  y: number;
  satz: Figurensatz;
  farbe: string;
}) {
  const pfade = FIGURENPFADE[zeichen];
  const Stilfigur = useBrettstil()?.Figur;
  // Der Stil zuerst: Falke, Bison und Drache (H, E, D) haben keinen Pfad im Buchsatz, nur die
  // Pixelfiguren des Abenteuers zeichnen sie. Vorher kam die Prüfung auf den Pfad zuerst, und die
  // Märchenfiguren standen unsichtbar auf dem Brett (Befund des Autors, Drachenfest 13.12.2026).
  if (Stilfigur) return <Stilfigur zeichen={zeichen} x={x} y={y} />;
  if (!pfade) return null;
  if (satz !== "buch") {
    return (
      <image
        className="brett-figur"
        href={`${import.meta.env.BASE_URL}${ORDNER_BILDSAETZE}${satz}/${dateiname(zeichen)}`}
        x={x}
        y={y}
        width={FELD}
        height={FELD}
      />
    );
  }
  return (
    <g className="brett-figur" transform={`translate(${x} ${y})`}>
      <path d={pfade.schattenriss} fill={FARBEN.creme} />
      <path d={pfade.figur} fill={farbe} />
    </g>
  );
}
