/**
 * Tests zu dialog/seitenmuster.ts: Unleserliche Zeilen der losen Buchseite, aus der Seitennummer
 * fest abgeleitet, je Seite anders, ohne Text (Wunsch des Autors 19.12.2026).
 */
import { describe, expect, it } from "vitest";
import { seitenmuster, seitennummer } from "./seitenmuster";

describe("Muster der losen Seite", () => {
  it("liest die Seitennummer aus der Marke", () => {
    expect(seitennummer("fund.seite07")).toBe(7);
    expect(seitennummer("fund.seite13")).toBe(13);
    expect(seitennummer("fund.wanderer")).toBe(0);
  });

  it("ist für dieselbe Seite immer gleich", () => {
    expect(seitenmuster(7)).toEqual(seitenmuster(7));
  });

  it("sieht für jede der 13 Seiten anders aus", () => {
    const alle = Array.from({ length: 13 }, (_, i) => JSON.stringify(seitenmuster(i + 1)));
    expect(new Set(alle).size).toBe(13);
  });

  it("liefert nur Längen in Prozent und Wasserrand auf der Seite", () => {
    for (let n = 1; n <= 13; n++) {
      const m = seitenmuster(n);
      for (const z of [...m.oben, ...m.unten]) {
        expect(z.laenge).toBeGreaterThanOrEqual(30);
        expect(z.laenge).toBeLessThanOrEqual(100);
      }
      expect(m.wasser.x).toBeGreaterThanOrEqual(15);
      expect(m.wasser.x).toBeLessThanOrEqual(85);
    }
  });
});
