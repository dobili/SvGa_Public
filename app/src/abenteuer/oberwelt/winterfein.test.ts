/**
 * Winterfärbung auf feinen Bildern (Auftrag 10.12.2026: Bäume und Natur kommen mit fein 1,5):
 * Schneekappen, Heckenschnee, Dachhauben und kahle Stämme wirken im Spiel gleich dick wie auf einem
 * normalen Bild. Jedes Probebild wird mit nächstem Nachbarn auf 1,5 vergrößert (wie ein fein
 * gezeichnetes Pixelbild) und beide Fassungen gefärbt. Die Schneefläche in Spielpixeln (Texturpixel
 * durch 1,5²) muss gleich sein (± 20 %, Rundung auf ganze Texturpixel); vor der Anpassung war die
 * Kappe dünner, der Heckenschnee breiter, und auf dem Haus fiel gar kein Schnee.
 */
import { describe, expect, it } from "vitest";
import { faerbeDaten } from "./jahreszeitfarben";
import { kahl } from "./kahlbaum";

const FEIN = 1.5;
const FLAECHE = FEIN * FEIN;
const SPIELRAUM = 0.2;
const KANAELE = 4;
/** Schnee: fast weiß (schneeton in winter.ts). */
const SCHNEE_AB = 200;
type Farbe = readonly [number, number, number];

interface Bild {
  readonly daten: Uint8ClampedArray;
  readonly breite: number;
  readonly hoehe: number;
}

/** Ein Bild aus einer Farbe je Pixel (null: durchsichtig). */
function bild(breite: number, hoehe: number, farbe: (x: number, y: number) => Farbe | null): Bild {
  const daten = new Uint8ClampedArray(breite * hoehe * KANAELE);
  for (let y = 0; y < hoehe; y++) {
    for (let x = 0; x < breite; x++) {
      const f = farbe(x, y);
      if (f) daten.set([...f, 255], (y * breite + x) * KANAELE);
    }
  }
  return { daten, breite, hoehe };
}

/** Nächster Nachbar auf fein 1,5. */
function fein(b: Bild): Bild {
  const breite = Math.round(b.breite * FEIN);
  const hoehe = Math.round(b.hoehe * FEIN);
  const daten = new Uint8ClampedArray(breite * hoehe * KANAELE);
  for (let y = 0; y < hoehe; y++) {
    for (let x = 0; x < breite; x++) {
      const q = (Math.floor(y / FEIN) * b.breite + Math.floor(x / FEIN)) * KANAELE;
      daten.set(b.daten.subarray(q, q + KANAELE), (y * breite + x) * KANAELE);
    }
  }
  return { daten, breite, hoehe };
}

function schnee(b: Bild): number {
  let zahl = 0;
  for (let i = 0; i < b.daten.length; i += KANAELE) {
    const [r = 0, g = 0, bl = 0, a = 0] = b.daten.subarray(i, i + KANAELE);
    if (a > 0 && Math.min(r, g, bl) >= SCHNEE_AB) zahl++;
  }
  return zahl;
}

/** Schnee im Spielmaßstab: fein geteilt durch normal, erwartet 1. */
function verhaeltnis(normal: Bild, sorte: "laubbaum" | "busch" | "haus" | "nadelbaum"): number {
  const grob = { ...normal, daten: Uint8ClampedArray.from(normal.daten) };
  const f = fein(normal);
  faerbeDaten(sorte, "winter", grob.daten, grob.breite, grob.hoehe);
  faerbeDaten(sorte, "winter", f.daten, f.breite, f.hoehe, { fein: FEIN });
  return schnee(f) / FLAECHE / schnee(grob);
}

const GRUEN: Farbe = [90, 160, 70];
const ROT: Farbe = [180, 60, 50];
const DUNKEL: Farbe = [30, 30, 30];
const WAND: Farbe = [120, 100, 80];
const HOLZ: Farbe = [110, 80, 60];

describe("Winterfärbung auf feinen Bildern (fein 1,5)", () => {
  it("Schneekappe eines kleinen Baums: mindestens 2 Spielpixel, auch fein", () => {
    // Krone nur 3 Zeilen hoch: Es gilt die Mindestkappe (KAPPE_MINDESTENS).
    const baum = bild(12, 10, (x, y) => (y < 3 ? GRUEN : y >= 6 && x === 5 ? HOLZ : null));
    expect(verhaeltnis(baum, "nadelbaum")).toBeCloseTo(1, 1);
  });

  it("lange Hecke: Umriss und Fuß in Spielpixeln gleich", () => {
    const hecke = bild(6, 20, () => GRUEN);
    expect(Math.abs(verhaeltnis(hecke, "busch") - 1)).toBeLessThanOrEqual(SPIELRAUM);
  });

  it("Haus mit 2 Pixeln Umriss über dem Dach: Schnee auch auf dem feinen Dach", () => {
    const haus = bild(10, 16, (_, y) => (y < 2 || y === 7 ? DUNKEL : y < 7 ? ROT : WAND));
    expect(Math.abs(verhaeltnis(haus, "haus") - 1)).toBeLessThanOrEqual(SPIELRAUM);
  });

  it("kahler Baum: der Stamm ist fein mindestens 1 Spielpixel breit", () => {
    const baum = bild(12, 24, (x, y) =>
      y < 14 && x >= 1 && x <= 10 ? GRUEN : y >= 14 && (x === 5 || x === 6) ? HOLZ : null,
    );
    /** Breite des Stamms (deckende Pixel) in der untersten Kronenzeile, in Spielpixeln. */
    const stammbreite = (b: Bild, faktor: number): number => {
      const y = Math.round(13 * faktor);
      let zahl = 0;
      for (let x = 0; x < b.breite; x++)
        if (b.daten[(y * b.breite + x) * KANAELE + 3] === 255) zahl++;
      return zahl / faktor;
    };
    const grob = { ...baum, daten: Uint8ClampedArray.from(baum.daten) };
    const f = fein(baum);
    kahl(grob.daten, grob.breite, grob.hoehe);
    kahl(f.daten, f.breite, f.hoehe, false, FEIN);
    expect(stammbreite(grob, 1)).toBeGreaterThanOrEqual(1);
    expect(stammbreite(f, FEIN)).toBeGreaterThanOrEqual(stammbreite(grob, 1));
  });
});
