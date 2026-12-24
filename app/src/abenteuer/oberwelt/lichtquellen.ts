/**
 * Lichtquellen dunkler Karten: Grubenlampen, Laternen, Kerzen, Feuer und einfallendes Tageslicht
 * geben einen weichen warmen Lichtkreis (Befund der Sichtprüfung, 30.11.2026: In den Stollen der
 * Goldmine und des Steinbruchs war außer um den Helden alles schwarz, obwohl Grubenlampen
 * gezeichnet sind).
 *
 * Erkennung: die Art im Katalog (`art`: lampe, laterne, stehlampe, kerze, feuer, kamin, licht).
 * Der Katalog kann ein Möbel mit `leuchtet` ausdrücklich markieren (true) oder ausnehmen (false,
 * etwa „ccBankerlampeAus“, eine ausgeschaltete Lampe).
 * Halbmesser je Art in Feldern; die Grubenlampe leuchtet 3,5 Felder weit, so sieht man den Gang
 * in Abschnitten, dazwischen bleibt es dunkel. Höchstens MEHR_NICHT Lichtkreise je Karte, damit
 * das Handy nicht zu viel zeichnet; dicht beieinander hängende Lampen zählen als eine.
 * Rolle im Gesamtbild: reine Logik für lichtkarte.ts (Zeichnen) und szene.ts; getestet in
 * lichtquellen.test.ts. Abhängigkeiten: moebel.ts (nur der Typ).
 * Wo das Licht sitzt: Mitte des Bildes oder `lichtpunkt` im Katalog (Pixel im Bild).
 * Beispiel: Grubenlampe 16 × 32 Pixel auf (312, 168) → Licht bei (320, 184), 3,5 Felder.
 */
import type { Moebelangabe } from "./moebel";

/** Ein Lichtkreis in Kartenpixeln. */
export interface Lichtquelle {
  readonly x: number;
  readonly y: number;
  /** Halbmesser in Pixeln. */
  readonly halbmesser: number;
  /**
   * Einfallendes Tageslicht (Art „licht“: Lichtkegel durchs Fenster, Stolleneingang): hellt dunkle
   * Karten auf, gibt aber abends keinen Lampenschein (lampenschein.ts).
   */
  readonly tageslicht?: true;
  /** Offenes Feuer: Der Schein schwankt leicht (feuerloop.ts, `glutstaerke`). */
  readonly flackert?: true;
}

/** Was von einem Möbel gebraucht wird (Lage und Katalogangabe). */
export interface Leuchtmoebel {
  readonly x: number;
  readonly y: number;
  readonly angabe: Pick<Moebelangabe, "art" | "breite" | "hoehe" | "leuchtet" | "lichtpunkt">;
  /** Form aus dem Karteneditor (moebelform.ts): gespiegelt liegt der Lichtpunkt seitenverkehrt. */
  readonly form?: { readonly spiegeln: boolean };
}

/** Halbmesser je Art in Feldern. */
const HALBMESSER_JE_ART: Readonly<Record<string, number>> = {
  lampe: 3.5,
  laterne: 3.5,
  stehlampe: 3,
  kerze: 2,
  feuer: 4.5,
  kamin: 4,
  licht: 3,
};
/** Art des einfallenden Tageslichts (Lichtkegel, Stolleneingang). */
const TAGESLICHT_ART = "licht";
/** Arten mit offener Flamme, deren Schein leicht schwankt. */
const FLACKERNDE_ARTEN: ReadonlySet<string | undefined> = new Set(["feuer", "kamin"]);
/** Halbmesser eines Möbels, das der Katalog mit `leuchtet: true` markiert, ohne bekannte Art. */
const HALBMESSER_MARKIERT = 3;
/** Höchstens so viele Lichtkreise je Karte (Leistung auf dem Handy). */
export const MEHR_NICHT = 16;
/** Lampen näher als so viele Felder zueinander werden zu einem Licht. */
const ZUSAMMEN_FELDER = 1;

/**
 * Halbmesser des Lichts eines Möbels in Feldern, null für kein Licht.
 * Beispiel: { art: "lampe" } → 3,5; { art: "lampe", leuchtet: false } → null; { art: "tisch" } → null.
 */
export function leuchtweite(angabe: Leuchtmoebel["angabe"]): number | null {
  if (angabe.leuchtet === false) return null;
  const nachArt = angabe.art ? HALBMESSER_JE_ART[angabe.art] : undefined;
  if (nachArt !== undefined) return nachArt;
  return angabe.leuchtet === true ? HALBMESSER_MARKIERT : null;
}

/**
 * Wo im Bild das Licht sitzt (Pixel ab der linken oberen Ecke): `lichtpunkt` des Katalogs
 * (Abendfotos 1.12.2026: Leuchtturm, Laterne mit Ausleger), sonst die Mitte des Bildes.
 * Beispiel: 16 × 32 ohne Angabe → [8, 16]; Leuchtturm 96 × 192 mit [48, 30] → [48, 30].
 */
function lichtpunkt(m: Leuchtmoebel): readonly [number, number] {
  const { breite, hoehe, lichtpunkt: punkt } = m.angabe;
  if (!punkt) return [breite / 2, hoehe / 2];
  return [m.form?.spiegeln ? breite - punkt[0] : punkt[0], punkt[1]];
}

/**
 * Die Lichtquellen einer Karte: Mitte des Möbelbildes, Halbmesser nach Art. Lampen dicht
 * beieinander zählen einmal (die größere Weite gilt), höchstens MEHR_NICHT.
 * Sonderfälle: keine leuchtenden Möbel → leere Liste.
 */
export function lichtquellenAus(
  moebel: readonly Leuchtmoebel[],
  kachel: number,
): readonly Lichtquelle[] {
  const liste: Lichtquelle[] = [];
  for (const m of moebel) {
    const weite = leuchtweite(m.angabe);
    if (weite === null) continue;
    const [px, py] = lichtpunkt(m);
    const licht: Lichtquelle = {
      x: m.x + px,
      y: m.y + py,
      halbmesser: weite * kachel,
      ...(m.angabe.art === TAGESLICHT_ART ? { tageslicht: true } : {}),
      ...(FLACKERNDE_ARTEN.has(m.angabe.art) ? { flackert: true } : {}),
    };
    const nah = liste.findIndex(
      (l) => Math.hypot(l.x - licht.x, l.y - licht.y) < ZUSAMMEN_FELDER * kachel,
    );
    const vorher = nah >= 0 ? liste[nah] : undefined;
    if (vorher === undefined) liste.push(licht);
    else if (vorher.halbmesser < licht.halbmesser) liste[nah] = licht;
  }
  return liste.slice(0, MEHR_NICHT);
}
