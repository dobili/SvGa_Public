/**
 * Tests der Tiefe einer Stelle (objekttiefe.ts, Karteneditor 2.0): Die Eigenschaften des Kartenbaus
 * (pipeline/abenteuer/objekttiefe.py) legen sich über die Katalogangabe, auch über
 * geformtAusObjekt, sodass Zeichnen und Heldtiefe sie ohne weiteres Wissen benutzen.
 */
import { describe, expect, it } from "vitest";
import { geformtAusObjekt } from "./moebelform";
import { mitObjekttiefe, objekttiefeAus, teilbereicheAus } from "./objekttiefe";
import { zeichentiefe } from "./zeichentiefe";

const HAUS: {
  breite: number;
  hoehe: number;
  kollision: boolean;
  sortierlinie: number;
  ebene?: string;
} = { breite: 64, hoehe: 64, kollision: true, sortierlinie: 60 };
const STEG = { breite: 32, hoehe: 16, kollision: true, ebene: "boden" };

describe("Tiefe einer Stelle", () => {
  it("liest Linie, Teilbereiche und Bodenebene aus den Eigenschaften", () => {
    const tiefe = objekttiefeAus([
      { name: "sortierlinie", value: 40 },
      { name: "teilbereiche", value: '[{"rechteck":[0,0,16,8],"sortierlinie":6}]' },
      { name: "bodenebene", value: false },
    ]);
    expect(tiefe).toEqual({
      sortierlinie: 40,
      teilbereiche: [{ rechteck: [0, 0, 16, 8], sortierlinie: 6 }],
      bodenebene: false,
    });
    expect(objekttiefeAus(undefined)).toEqual({});
  });

  it("legt sich über die Katalogangabe", () => {
    expect(mitObjekttiefe(HAUS, { sortierlinie: 40 }).sortierlinie).toBe(40);
    expect(mitObjekttiefe(STEG, { bodenebene: false }).ebene).toBeUndefined();
    expect(mitObjekttiefe(HAUS, { bodenebene: true }).ebene).toBe("boden");
    expect(mitObjekttiefe(HAUS, {})).toBe(HAUS);
  });

  it("wirkt über geformtAusObjekt auf die Zeichentiefe", () => {
    const angabe = geformtAusObjekt(HAUS, [{ name: "sortierlinie", value: 30 }]);
    const m = {
      name: "haus",
      x: 0,
      y: 100,
      angabe: { quelle: "", ...angabe },
      adresse: "",
      schluessel: "",
    };
    expect(zeichentiefe(m, 16)).toBe(130);
  });

  it("meldet ungültige Teilbereiche laut", () => {
    expect(() => teilbereicheAus('[{"rechteck":[0,0]}]')).toThrow(/teilbereiche/);
  });
});
