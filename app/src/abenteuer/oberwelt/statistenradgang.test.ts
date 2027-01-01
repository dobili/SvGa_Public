/** Tests der Radfahrer unter den Statisten (statistenradgang.ts, belebungsbewegung.ts, tierweg.ts). */
import { describe, expect, it } from "vitest";
import { liesBelebung, type Belebung } from "./belebung";
import { gangartVon, heldImWeg, neueBewegung, schritt, type Umgebung } from "./belebungsbewegung";
import { FAHRTEMPO, liesRad, ohneRad, radflaeche, radlage, radvorlauf } from "./statistenradgang";

const objekt = (rad?: string, weitere: Record<string, string> = {}) => ({
  layers: [
    {
      objects: [
        {
          name: "radler",
          type: "statist",
          x: 0,
          y: 80,
          properties: Object.entries({
            von: "0,5",
            bis: "12,5",
            ...weitere,
            ...(rad ? { rad } : {}),
          }).map(([name, value]) => ({ name, value })),
        },
      ],
    },
  ],
});
const radler = (rad?: string, weitere?: Record<string, string>): Belebung => {
  const [b] = liesBelebung(objekt(rad, weitere));
  if (!b) throw new Error("kein Radler");
  return b;
};
const frei: Umgebung = { held: { x: 50, y: 50 }, frei: () => true, zufall: () => 0 };
/** Lässt ihn `sekunden` lang gehen und gibt seine Lage zurück. */
function laufe(v: Belebung, u: Umgebung, sekunden: number) {
  const b = neueBewegung(v.feld);
  for (let t = 0; t < sekunden; t += 0.05) schritt(b, v, 0.05, u);
  return b;
}

describe("Eigenschaft rad", () => {
  it("liest „faehrt“ und „schiebt“, Unbekanntes und Sitzende nicht", () => {
    expect(radler("faehrt").rad).toBe("faehrt");
    expect(radler("schiebt").rad).toBe("schiebt");
    expect(radler("fliegt").rad).toBeUndefined();
    expect(radler().rad).toBeUndefined();
    expect(radler("faehrt", { sitzt: "unten" }).rad).toBeUndefined();
    expect(liesRad(undefined)).toBeNull();
  });

  it("ohne Radbogen geht er wie jeder Statist zu Fuß", () => {
    expect(ohneRad(radler("faehrt")).rad).toBeUndefined();
    expect(gangartVon(ohneRad(radler("faehrt")))).toEqual(gangartVon(radler()));
  });
});

describe("Bewegung mit Rad", () => {
  it("fährt schneller, schiebt im Gehtempo", () => {
    expect(gangartVon(radler("faehrt")).tempo).toBe(FAHRTEMPO);
    expect(gangartVon(radler("schiebt"))).toEqual(gangartVon(radler()));
    expect(laufe(radler("faehrt"), frei, 2).x).toBeGreaterThan(laufe(radler(), frei, 2).x * 2);
  });

  it("hält vor dem Helden, das Vorderrad berührt ihn nicht", () => {
    const b = laufe(radler("faehrt"), { ...frei, held: { x: 6, y: 5 } }, 1.7);
    const vorderrad = b.x + radvorlauf(radler("faehrt"), b);
    expect(b.x).toBeGreaterThan(3);
    expect(vorderrad).toBeLessThanOrEqual(6 - 6 / 16);
  });

  it("hält auf der Straße vor dem Helden, wendet nicht und fährt weiter, sobald er weg ist", () => {
    const v = radler("faehrt", { weg: "0,5 40,5", wegart: "durch" });
    const b = neueBewegung(v.feld);
    for (let t = 0; t < 30; t += 0.05) schritt(b, v, 0.05, { ...frei, held: { x: 6, y: 5 } });
    expect(b.richtung).toBe("rechts");
    expect(b.x).toBeGreaterThan(3);
    expect(b.x + radvorlauf(v, b)).toBeLessThanOrEqual(6 - 6 / 16);
    for (let t = 0; t < 2; t += 0.05) schritt(b, v, 0.05, frei);
    expect(b.x).toBeGreaterThan(8);
  });

  it("steht der Held schon auf ihm, fährt er einfach weiter (Landstraße, V1)", () => {
    const v = radler("faehrt", { weg: "0,5 40,5", wegart: "durch" });
    for (const x of [0, 0.4, 1]) {
      const held = { x, y: 5 };
      const b = neueBewegung(v.feld);
      const belegt = (fx: number, fy: number) => fx === Math.round(x) && fy === 5;
      const u = { ...frei, held, belegt, heldBlick: "unten" as const, heldGeht: false };
      for (let t = 0; t < 4; t += 0.05) schritt(b, v, 0.05, u);
      expect(b.x, `Held bei ${String(x)}`).toBeGreaterThan(4);
    }
  });

  it("fährt nicht durch Leute, Fußgänger gehen aneinander vorbei", () => {
    const belegt = (x: number, y: number) => x === 6 && y === 5;
    let weitester = 0;
    const b = neueBewegung({ x: 0, y: 5 });
    for (let t = 0; t < 20; t += 0.05) {
      schritt(b, radler("faehrt"), 0.05, { ...frei, belegt });
      weitester = Math.max(weitester, b.x);
    }
    expect(weitester).toBeGreaterThan(4);
    expect(weitester).toBeLessThan(5.1);
    expect(laufe(radler(), { ...frei, belegt }, 8).x).toBeGreaterThan(6);
  });
});

describe("Straße mit Kachelstufe", () => {
  const blicke = (rad: string | undefined, weg: string) => {
    const v = radler(rad, { weg });
    const b = neueBewegung(v.feld);
    const gesehen = new Set<string>();
    for (let t = 0; t < 6; t += 0.05) {
      schritt(b, v, 0.05, frei);
      if (b.ziel && b.x > 0.5) gesehen.add(b.richtung);
    }
    return [...gesehen];
  };
  it("rückt ein Feld auf, ohne sich zu drehen; zwei Felder dreht er sich", () => {
    expect(blicke("faehrt", "0,5 4,5 4,4 40,4")).toEqual(["rechts"]);
    expect(blicke("faehrt", "0,5 4,5 4,2 40,2")).toContain("oben");
    expect(blicke(undefined, "0,5 4,5 4,4 40,4")).toContain("oben");
  });
});

describe("Platz des Rads", () => {
  const FUSS = { x: -6, y: 4, breite: 12, hoehe: 4 };
  it("liegt von der Seite längs, von vorn und hinten schmal", () => {
    const v = radler("schiebt");
    expect(radflaeche(v, { richtung: "rechts" }, FUSS)).toEqual({ ...FUSS, x: -14, breite: 28 });
    expect(radflaeche(v, { richtung: "oben" }, FUSS)).toEqual(FUSS);
    expect(radflaeche(radler(), { richtung: "rechts" }, FUSS)).toEqual(FUSS);
  });

  it("neben der Bahn zählt ein Streifen mit, auch für Begleiter; eine Kachel daneben ist frei", () => {
    const b = { ...neueBewegung({ x: 4, y: 17 }), richtung: "rechts" as const };
    const v = radler("faehrt", { weg: "0,17 40,17", wegart: "durch" });
    for (const y of [16.5, 16.6, 17, 17.4, 17.5]) {
      expect(radlage(v, b, [{ x: 6, y }]), String(y)).toBe("halten");
      expect(
        radlage(v, b, [
          { x: 50, y: 50 },
          { x: 6, y },
        ]),
        `Begleiter ${String(y)}`,
      ).toBe("halten");
    }
    for (const y of [16, 18]) expect(radlage(v, b, [{ x: 6, y }]), String(y)).toBe("frei");
    expect(radlage(v, b, [{ x: 2, y: 17 }])).toBe("frei"); // hinter dem Rad
    expect(radlage(radler("schiebt"), b, [{ x: 6, y: 17 }])).toBe("warten");
    expect(radlage(radler(), b, [{ x: 6, y: 17 }])).toBeNull();
  });

  it("streift den Helden nicht, der ein paar Pixel neben der Bahn steht (Landstraße 6, 17)", () => {
    const v = radler("faehrt", { weg: "0,5 40,5", wegart: "durch" });
    for (const y of [4.5, 4.6, 5.4, 5.5]) {
      const belegt = (fx: number, fy: number) => fx === 6 && fy === Math.round(y);
      const b = neueBewegung(v.feld);
      for (let t = 0; t < 12; t += 0.05)
        schritt(b, v, 0.05, { ...frei, held: { x: 6, y }, belegt });
      expect(b.x + radvorlauf(v, b), String(y)).toBeLessThan(6 - 6 / 16);
      expect(b.richtung).toBe("rechts");
    }
  });

  it("der Vorlauf zählt beim Warten auf den Helden", () => {
    const b = { ...neueBewegung({ x: 3, y: 5 }), richtung: "rechts" as const };
    const held = { x: 5.2, y: 5 };
    expect(heldImWeg(b, { held })).toBe(false);
    expect(radlage(radler("faehrt"), b, [held])).toBe("warten");
  });
});
