/** Tests des Farbausgleichs (regeln/farbausgleich.ts, Befund des Autors 10.12.2026). */
import { describe, expect, it } from "vitest";
import { ausgleichsfarbe, bilanzNach, GRENZE } from "./farbausgleich";

describe("ausgleichsfarbe", () => {
  it("gleichauf: je zur Hälfte; ab der Grenze sicher die andere Farbe", () => {
    expect(ausgleichsfarbe(0, () => 0.49)).toBe("white");
    expect(ausgleichsfarbe(0, () => 0.5)).toBe("black");
    expect(ausgleichsfarbe(GRENZE, () => 0)).toBe("black");
    expect(ausgleichsfarbe(-GRENZE, () => 0.999)).toBe("white");
    expect(ausgleichsfarbe(1, () => 0.3)).toBe("black");
  });

  it("über viele Partien ausgeglichen, ohne lange Serien", () => {
    let bilanz = 0;
    let saat = 7;
    const zufall = () => {
      saat = (saat * 48_271) % 2_147_483_647;
      return saat / 2_147_483_647;
    };
    let weiss = 0;
    let serie = 0;
    let laengste = 0;
    let vorher: string | null = null;
    for (let i = 0; i < 1000; i++) {
      // Jede fünfte Partie ist fest weiß (Stellung des Buches), sie zählt mit.
      const farbe = i % 5 === 0 ? "white" : ausgleichsfarbe(bilanz, zufall);
      bilanz = bilanzNach(bilanz, farbe);
      if (farbe === "white") weiss += 1;
      serie = farbe === vorher ? serie + 1 : 1;
      laengste = Math.max(laengste, serie);
      vorher = farbe;
    }
    expect(Math.abs(weiss - 500)).toBeLessThanOrEqual(GRENZE);
    expect(laengste).toBeLessThanOrEqual(2 * GRENZE + 1);
  });
});
