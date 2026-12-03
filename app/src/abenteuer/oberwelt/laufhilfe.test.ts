/**
 * Tests: Laufhilfe quer zur Laufrichtung (laufhilfe.ts, querziel) mit dem Standpunkt der Kachel.
 * Befund 3.12.2026 (Eisenbrücke Riverton–Ironwood, Foto „eisenbruecke-lauf“): Im Stand sah man den
 * Helden auf der unteren Bahn ganz, beim Gehen nach links nur seinen Kopf über dem vorderen
 * Geländer. Die Laufhilfe zog ihn zur Kachelmitte, 8 Pixel unter seinen Standpunkt, mit dem Fuß ins
 * Geländer. Geprüft wird die Ruhelage mit Standpunkt, ein ganzer Gang über die Bahn Bild für Bild
 * und dass sich auf freiem Boden nichts ändert.
 */
import { describe, expect, it } from "vitest";
import { KOERPER_HALB, KOERPER_MITTE, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";
import { querziel } from "./laufhilfe";
import { standlagenAus } from "./standlage";

const KACHEL = 16;
const ZELLE = 4;
/** So weit rückt die Laufhilfe je Bild (heldlauf.ts, MITTENSCHRITT). */
const MITTENSCHRITT = 1;

/** Zellraster aus Zeilen („#“ gesperrt, „.“ frei), außerhalb gesperrt. */
function zellen(zeilen: readonly string[]): (zx: number, zy: number) => boolean {
  return (zx, zy) => zeilen[zy]?.[zx] === ".";
}

/**
 * Eisenbrücke wie in stegfiguren.test.ts, 16 Kacheln breit: Geländer oben bis Zellreihe 7, Deck in
 * den Zellreihen 8 bis 13 (obere Bahn Kachel 2, untere Bahn die oberen zwei Zellreihen von Kachel 3),
 * darunter das vordere Geländer.
 */
const EISENBRUECKE = [
  ...Array.from({ length: 8 }, () => "#".repeat(64)),
  ...Array.from({ length: 6 }, () => ".".repeat(64)),
  ...Array.from({ length: 6 }, () => "#".repeat(64)),
];

/** Sind alle Zellen unter dem Fußstreifen des Punkts (Pixel) frei? */
function streifenFrei(frei: (zx: number, zy: number) => boolean, x: number, y: number): boolean {
  for (let zy = Math.floor((y + KOERPER_OBEN) / ZELLE); zy * ZELLE < y + KOERPER_UNTEN; zy++) {
    for (let zx = Math.floor((x - KOERPER_HALB) / ZELLE); zx * ZELLE < x + KOERPER_HALB; zx++) {
      if (!frei(zx, zy)) return false;
    }
  }
  return true;
}

describe("Laufhilfe auf der unteren Stegbahn (Eisenbrücke)", () => {
  const frei = zellen(EISENBRUECKE);
  const { punkt } = standlagenAus(frei, KACHEL);
  /** Standpunkt auf Kachel (5, 3): 8 Pixel über der Kachelmitte 56. */
  const STAND = { x: 88, y: 48 };

  it("mit Standpunkt bleibt die Ruhelage auf der Bahn, ohne zog sie zur Kachelmitte", () => {
    expect(punkt({ x: 5, y: 3 })).toEqual(STAND);
    const mitte = { x: STAND.x, y: STAND.y + KOERPER_MITTE };
    expect(querziel(mitte, "links", KACHEL, frei, punkt)).toBe(mitte.y);
    expect(querziel(mitte, "rechts", KACHEL, frei, punkt)).toBe(mitte.y);
    // Der Befund: ohne Standpunkt die Kachelmitte, der Fuß im vorderen Geländer.
    expect(querziel(mitte, "links", KACHEL, frei)).toBe(KACHEL * 3.5 + KOERPER_MITTE);
  });

  it("über die ganze Bahn nach links und rechts bleibt der Fuß zwischen den Geländern", () => {
    for (const [richtung, dx] of [
      ["links", -1],
      ["rechts", 1],
    ] as const) {
      const held = { ...STAND };
      for (let bild = 0; bild < 4 * KACHEL; bild++) {
        const mitte = { x: held.x, y: held.y + KOERPER_MITTE };
        const abstand = querziel(mitte, richtung, KACHEL, frei, punkt) - mitte.y;
        held.y += Math.sign(abstand) * Math.min(Math.abs(abstand), MITTENSCHRITT);
        held.x += dx;
        expect(held.y).toBe(STAND.y);
        expect(streifenFrei(frei, held.x, held.y)).toBe(true);
      }
    }
  });

  it("knapp neben dem Standpunkt rückt die Hilfe ihn dorthin zurück", () => {
    const mitte = { x: STAND.x, y: STAND.y + KOERPER_MITTE + 2 };
    expect(querziel(mitte, "links", KACHEL, frei, punkt)).toBe(STAND.y + KOERPER_MITTE);
    // Auch 2 Pixel darüber, obwohl der Punkt dann schon über der Kachelgrenze liegt: nicht hinauf
    // auf die obere Bahn.
    const hoeher = { x: STAND.x, y: STAND.y - 2 + KOERPER_MITTE };
    expect(querziel(hoeher, "links", KACHEL, frei, punkt)).toBe(STAND.y + KOERPER_MITTE);
  });
});

describe("Laufhilfe auf freiem Boden (unverändert)", () => {
  const frei = zellen(Array.from({ length: 16 }, () => ".".repeat(16)));
  const { punkt } = standlagenAus(frei, KACHEL);

  it("waagerecht die Mitte des Fußstreifens über der Kachelmitte, senkrecht die Kachelmitte", () => {
    const mitte = { x: 30, y: 45 };
    expect(querziel(mitte, "links", KACHEL, frei, punkt)).toBe(40 + KOERPER_MITTE);
    expect(querziel(mitte, "links", KACHEL, frei)).toBe(40 + KOERPER_MITTE);
    expect(querziel(mitte, "oben", KACHEL, frei, punkt)).toBe(24);
    expect(querziel(mitte, "oben", KACHEL, frei)).toBe(24);
  });
});
