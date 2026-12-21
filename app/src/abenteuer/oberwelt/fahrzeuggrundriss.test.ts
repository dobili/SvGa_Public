/**
 * Tests für fahrzeuggrundriss.ts: Umriss in Kartenpixeln, Ersatz ohne Bogen, Kacheln darunter,
 * Ausweg des Helden aus einem Fahrzeug (Befund des Autors 21.12.2026, Juno im Bus).
 */
import { describe, expect, it } from "vitest";
import {
  ausweg,
  bodenumrisse,
  ersatzgrundriss,
  fusskoerper,
  grundriss,
  kachelnUnter,
  ueberschneiden,
} from "./fahrzeuggrundriss";
import type { Fahrzeugangabe } from "./fahrzeugbogen";

const K = 16;
const BUS: Fahrzeugangabe = {
  zelle: 116,
  fahrbilder: 6,
  fps: 10,
  mitte: [58, 58],
  unten: { O: 83 },
  laenge: { O: 90 },
  dichte: 1.5,
};

describe("Grundriss", () => {
  it("legt den Umriss mit Dichte um die Bildmitte", () => {
    const r = grundriss({ x: 13, y: 49, breite: 90, hoehe: 36 }, BUS, { x: 400, y: 300 });
    expect(r).toEqual({ x: 370, y: 294, breite: 60, hoehe: 24 });
  });

  it("Ersatz: Länge in Fahrtrichtung, eine Kachel quer, schräg ein Quadrat", () => {
    expect(ersatzgrundriss({ x: 10, y: 5, richtung: "rechts", winkel: 0 }, 3, K)).toEqual({
      x: 144,
      y: 80,
      breite: 48,
      hoehe: 16,
    });
    const hoch = ersatzgrundriss({ x: 10, y: 5, richtung: "unten", winkel: Math.PI / 2 }, 3, K);
    expect([Math.round(hoch.breite), Math.round(hoch.hoehe)]).toEqual([16, 48]);
    const schraeg = ersatzgrundriss(
      { x: 10, y: 5, richtung: "rechtsUnten", winkel: Math.PI / 4 },
      3,
      K,
    );
    expect(Math.round(schraeg.breite)).toBe(Math.round(schraeg.hoehe));
    expect(schraeg.breite).toBeGreaterThan(K);
  });

  it("Kacheln unter einem Rechteck, mindestens die der Mitte", () => {
    expect(kachelnUnter({ x: 16, y: 16, breite: 40, hoehe: 20 }, K).sort()).toEqual(["1,1", "2,1"]);
    expect(kachelnUnter({ x: 20, y: 20, breite: 4, hoehe: 4 }, K)).toEqual(["1,1"]);
  });

  it("Berühren ist keine Überschneidung", () => {
    const a = { x: 0, y: 0, breite: 10, hoehe: 10 };
    expect(ueberschneiden(a, { x: 10, y: 0, breite: 5, hoehe: 5 })).toBe(false);
    expect(ueberschneiden(a, { x: 9, y: 9, breite: 5, hoehe: 5 })).toBe(true);
  });
});

describe("Ausweg aus einem Fahrzeug", () => {
  const bus = { x: 100, y: 100, breite: 60, hoehe: 24 };
  const ueberall = () => true;

  it("schiebt den Helden auf dem kürzesten Weg hinaus", () => {
    const held = fusskoerper({ x: 110, y: 112 }); // nah am linken Rand
    const w = ausweg(held, [bus], ueberall);
    expect(w).not.toBeNull();
    const neu = { ...held, x: held.x + (w?.dx ?? 0), y: held.y + (w?.dy ?? 0) };
    expect(ueberschneiden(neu, bus)).toBe(false);
    expect(Math.abs((w?.dx ?? 0) + (w?.dy ?? 0))).toBeLessThan(20);
  });

  it("nimmt nur begehbare Zellen und kein anderes Fahrzeug", () => {
    const held = fusskoerper({ x: 110, y: 112 });
    const linksZu = (zx: number) => zx * 4 >= 100; // links vom Bus Wand
    const w = ausweg(held, [bus, { x: 100, y: 124, breite: 60, hoehe: 30 }], linksZu);
    expect(w?.dy).toBeLessThan(0); // nach oben, weil links Wand und unten ein zweites Fahrzeug
  });

  it("ohne freien Ausweg null (dann schaltet der Körper ab, nie einklemmen)", () => {
    expect(ausweg(fusskoerper({ x: 130, y: 112 }), [bus], () => false)).toBeNull();
    expect(ausweg(fusskoerper({ x: 10, y: 10 }), [bus], ueberall)).toBeNull(); // nicht drin
  });

  it("schiebt höchstens zwei Felder weit (Zug: lieber Körper aus als ein großer Sprung)", () => {
    const zug = { x: 0, y: 0, breite: 420, hoehe: 80 };
    expect(ausweg(fusskoerper({ x: 210, y: 36 }), [zug], ueberall)).toBeNull();
  });
});

describe("Bodengrundriss", () => {
  // Pkw: nach Norden 21 breit, nach Osten 42 × 25 (Dach und Seite), schräg 36 × 30.
  const pkw = {
    N: { x: 50, y: 30, breite: 21, hoehe: 44 },
    NO: { x: 40, y: 35, breite: 36, hoehe: 30 },
    O: { x: 40, y: 40, breite: 42, hoehe: 25 },
  } as const;

  it("nimmt ab der Unterkante nur die Tiefe am Boden (Breite der gedrehten Ansicht)", () => {
    const boden = bodenumrisse(pkw);
    expect(boden.O).toEqual({ x: 40, y: 44, breite: 42, hoehe: 21 }); // unten bündig, 21 tief
    expect(boden.N).toEqual({ x: 50, y: 32, breite: 21, hoehe: 42 }); // so tief, wie der Wagen lang ist
    expect(boden.NO).toEqual(pkw.NO); // ohne die andere Schräge bleibt der Umriss
  });
});
