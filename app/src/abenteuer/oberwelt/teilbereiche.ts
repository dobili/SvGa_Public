/**
 * Teilbereiche eines Möbelbilds mit eigener Zeichentiefe (KARTENREGELN 10.95, Phase 2B, 28.11.2026).
 * Rolle im Gesamtbild: moebel.ts zeichnet ein Bild mit `teilbereiche` als mehrere beschnittene
 * Bilder, heldtiefe.ts behandelt jedes Teil wie ein eigenes Möbel.
 *
 * Warum: Ein Bild hat sonst eine einzige Sortierlinie. Bei einer Veranda (Villa in Port Delacroix,
 * Musikhaus) steht der Held auf dem Verandaboden vor der Hauswand, aber hinter dem Geländer; mit einer
 * Linie stünde er entweder hinter dem ganzen Haus oder vor dem Geländer. Katalogfeld:
 * `teilbereiche: [{ rechteck: [x0, y0, x1, y1], sortierlinie?: n, ebene?: "boden" }]` in Pixeln des
 * ungeformten Katalogbilds (Ende ausschließlich). Ein Teil hat die eigene Sortierlinie (ab Oberkante
 * des Bildes) oder liegt auf der Bodenebene (unter allen Figuren, wie `ebene: "boden"`); ohne beides
 * gilt die Tiefe des ganzen Bildes. Der Rest des Bildes behält die Tiefe des Möbels (zeichentiefe.ts).
 * Die Bereiche überlappen sich nicht. Die Sperre bleibt die Maske des Bildes (`maske_fein`).
 * Sonderfälle: Gedreht, gespiegelt, beschnitten oder mit eigener Tiefe aus der Karte bleibt das Bild
 * ganz (eine Tiefe). Nur skaliert teilt es sich mit (seit 1.1.2027: Die Häuser stehen im Maß der
 * Figur, und vor der verkleinerten Schule stand der Held auf dem Podest „hinter“ dem Haus). Flache
 * Bilder (Tiefe 1 vom Kartenbau) teilen sich auch: Geländer von Brücken und Stegen (tiefeIstVorgabe).
 * Beispiel: Villa 144 × 208 auf (0, 0), Sortierlinie 206, Teilbereich [16, 0, 104, 182] mit Linie
 * 170 → Teil (16, 0, 88 × 182) mit Tiefe 170 und drei Restteile mit Tiefe 206.
 */
import { bildpunkte } from "./feinbild";
import type { Moebel } from "./moebel";
import { BODENTIEFE, moebeltiefe } from "./zeichentiefe";

/** Ein Teilbereich im Katalog (Pixel des Katalogbilds, Ende ausschließlich). */
export interface Teilbereich {
  readonly rechteck: readonly [number, number, number, number];
  readonly sortierlinie?: number;
  readonly ebene?: string;
}

/** Ein Rechteck im gesetzten Bild (Kartenpixel ab der linken oberen Ecke, schon im Maßstab). */
export interface Bildausschnitt {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/**
 * Ein Teil des Bildes mit seiner Zeichentiefe; `ganz` für das ungeteilte Bild, `linie` für einen
 * Teilbereich mit eigener Sortierlinie (aufrechtes Teil: Geländer, Handlauf, Hauswand).
 */
export interface Bildteil {
  readonly ausschnitt: Bildausschnitt;
  readonly tiefe: number;
  readonly ganz: boolean;
  readonly linie?: boolean;
}

type Rechteck = readonly [number, number, number, number];

/**
 * Ein Rechteck minus ein zweites: bis zu vier Teile (oben, unten, links, rechts).
 * Beispiel: [0, 0, 10, 10] minus [2, 2, 8, 8] → oben [0,0,10,2], unten [0,8,10,10], links, rechts.
 */
export function abziehen(r: Rechteck, weg: Rechteck): Rechteck[] {
  const [x0, y0, x1, y1] = r;
  const [wx0, wy0, wx1, wy1] = weg;
  if (wx0 >= x1 || wx1 <= x0 || wy0 >= y1 || wy1 <= y0) return [r];
  const teile: Rechteck[] = [];
  if (y0 < wy0) teile.push([x0, y0, x1, wy0]);
  if (wy1 < y1) teile.push([x0, wy1, x1, y1]);
  const oben = Math.max(y0, wy0);
  const unten = Math.min(y1, wy1);
  if (x0 < wx0) teile.push([x0, oben, wx0, unten]);
  if (wx1 < x1) teile.push([wx1, oben, x1, unten]);
  return teile;
}

function ausschnitt([x0, y0, x1, y1]: Rechteck): Bildausschnitt {
  return { x: x0, y: y0, breite: x1 - x0, hoehe: y1 - y0 };
}

/**
 * Ob die Tiefe aus der Karte nur eine Vorgabe des Kartenbaus ist und deshalb wie keine Angabe zählt.
 * Vorgaben (pipeline/abenteuer/kartenbau.py): die Bildunterkante minus halbe Kachel und, für flache
 * Bilder (Bodenebene oder ohne Kollision im Katalog), die Bodentiefe 1.
 * Warum die Bodentiefe (Befund eines Helfers, 2.12.2026): Brücken, Stege und Bühnen liegen auf der
 * Bodenebene, ihre Geländer und Holme sind Teilbereiche mit eigener Sortierlinie. Der Kartenbau
 * schreibt solchen Bildern die Tiefe 1; galt nur die Unterkante als Vorgabe, blieben die Teilbereiche
 * aus, und das südliche Geländer lag unter dem Helden, der auf der Brücke stand.
 * Sonderfall: eine Ebene aus dem Karteneditor (Tiefe 1 + Ebene) ist eine eigene Tiefe.
 * Beispiel: cc7Fussbruecke (Bodenebene) mit Tiefe 1 → true; Teppich mit Tiefe 3 → false.
 */
export function tiefeIstVorgabe(m: Moebel, kachel: number): boolean {
  if (m.tiefe === undefined || m.tiefe === m.y + m.angabe.hoehe - kachel / 2) return true;
  const flach = m.angabe.ebene === "boden" || !m.angabe.kollision;
  return flach && m.tiefe === BODENTIEFE;
}

/**
 * Der Maßstab eines Möbels, wenn das Bild höchstens skaliert ist, sonst null (gedreht, gespiegelt
 * oder beschnitten). Beispiel: Schule mit Maßstab 0,802 → 0.802; ohne Form → 1.
 */
function reinerMassstab(m: Moebel): number | null {
  if (!m.form) return 1;
  const { drehung, spiegeln, zuschnitt, massstab } = m.form;
  return drehung === 0 && !spiegeln && !zuschnitt ? massstab : null;
}

/** Die Teilbereiche, die für dieses Möbel gelten (höchstens skaliert, ohne eigene Tiefe), sonst leer. */
function geltende(m: Moebel, kachel: number): readonly Teilbereich[] {
  const bereiche = m.angabe.teilbereiche;
  if (!bereiche || bereiche.length === 0 || reinerMassstab(m) === null) return [];
  return tiefeIstVorgabe(m, kachel) ? bereiche : [];
}

/**
 * Die Teile eines Möbelbilds mit Zeichentiefe. Ohne geltende Teilbereiche ein Teil (das ganze Bild,
 * `moebeltiefe`). Mit ihnen je Bereich ein Teil (eigene Sortierlinie, Bodenebene oder die Tiefe des
 * Bildes) und der Rest des Bildes in Rechtecken mit der Tiefe des Bildes.
 * Beispiel: Musikhaus 208 × 160 auf y 400, Bereich [84, 92, 124, 160] mit Linie 128 → Teil mit
 * Tiefe 528, Rest (oben, links, rechts) mit der Tiefe des Hauses.
 */
export function bildteile(m: Moebel, kachel: number): Bildteil[] {
  const tiefe = moebeltiefe(m, kachel);
  const { breite, hoehe } = m.angabe;
  const bereiche = geltende(m, kachel);
  if (bereiche.length === 0) {
    return [{ ausschnitt: { x: 0, y: 0, breite, hoehe }, tiefe, ganz: true }];
  }
  const massstab = reinerMassstab(m) ?? 1;
  // Die Kartengröße ist gerundet: Der Rest reicht bis zum nächsten ganzen Bildpixel.
  const [b1, h1] = [breite, hoehe].map((n) => Math.ceil(n / massstab) * massstab) as [
    number,
    number,
  ];
  let rest: Rechteck[] = [[0, 0, b1, h1]];
  const teile: Bildteil[] = [];
  for (const b of bereiche) {
    const [x0, y0, x1, y1] = b.rechteck.map((n) => n * massstab) as unknown as Rechteck;
    const r: Rechteck = [Math.max(0, x0), Math.max(0, y0), Math.min(b1, x1), Math.min(h1, y1)];
    if (r[2] <= r[0] || r[3] <= r[1]) continue;
    rest = rest.flatMap((s) => abziehen(s, r));
    const eigene =
      b.ebene === "boden"
        ? BODENTIEFE
        : typeof b.sortierlinie === "number"
          ? m.y + b.sortierlinie * massstab
          : tiefe;
    const linie = b.ebene !== "boden" && typeof b.sortierlinie === "number";
    teile.push({
      ausschnitt: ausschnitt(r),
      tiefe: eigene,
      ganz: false,
      ...(linie ? { linie } : {}),
    });
  }
  return [...teile, ...rest.map((r) => ({ ausschnitt: ausschnitt(r), tiefe, ganz: false }))];
}

/**
 * Die Bodenbereiche eines Möbels in Weltpixeln (Katalogfeld `boden_bereiche`, abgeleitet von
 * pipeline/abenteuer/bauteilregeln.py: begehbare Teile über der Sortierlinie, etwa ein Absatz vor
 * der Tür). Bedeutung: Steht der Fuß des Helden darin, wird er über dem ganzen Bild gezeichnet
 * (heldtiefe.ts). Höchstens skaliert (gedreht, gespiegelt, beschnitten: keine), wie die Teilbereiche.
 * Beispiel: Kantine auf (896, 0) mit [[144, 254, 208, 256]] → [{ x: 1040, y: 254, breite: 64, hoehe: 2 }].
 */
export function bodenbereiche(m: Moebel): Bildausschnitt[] {
  const bereiche = m.angabe.boden_bereiche;
  const massstab = reinerMassstab(m);
  if (!bereiche || massstab === null) return [];
  const skaliert = bereiche.map((b) => b.map((n) => n * massstab) as unknown as Rechteck);
  return skaliert.map(([x0, y0, x1, y1]) => ({
    x: m.x + x0,
    y: m.y + y0,
    breite: x1 - x0,
    hoehe: y1 - y0,
  }));
}

/**
 * Ein Ausschnitt in Spielpixeln als Rechteck in Bildpixeln eines Bildes in `fein`-facher Auflösung
 * (Katalogfeld `quelle_fein`, moebel.ts feinheit): für Phasers Zuschnitt (setCrop).
 * Ganze Bildpixel: Bei fein 1,5 (Entscheidung des Autors, 10.12.2026) fielen Kanten sonst zwischen
 * zwei Bildpixel, und der Zuschnitt zeigte eine halbe Spalte des Nachbarn. Gerundet werden die
 * Kanten, nicht die Breite: Zwei Teile mit gemeinsamer Kante stoßen auch gerundet lückenlos an.
 * Bei einem skalierten Möbel ist `fein` die Auflösung geteilt durch den Maßstab.
 * Beispiel: (2, 4, 8 × 6), fein 2 → (4, 8, 16 × 12); (3, 1, 5 × 5), fein 1,5 → (5, 2, 7 × 7).
 */
export function inBildpixeln(a: Bildausschnitt, fein: number): Bildausschnitt {
  const x = bildpunkte(a.x, fein);
  const y = bildpunkte(a.y, fein);
  return {
    x,
    y,
    breite: bildpunkte(a.x + a.breite, fein) - x,
    hoehe: bildpunkte(a.y + a.hoehe, fein) - y,
  };
}
