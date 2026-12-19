/**
 * Tests zu schrittInsFahrzeug (fahrzeugauftrag.ts, für zugtuer.ts) (Wunsch des Autors 19.12.2026): Richtung des Schritts vom Türfeld in den Zug,
 * quer zur Fahrtrichtung, auch wenn die Tür zwei Felder neben der Zugmitte liegt (Port Delacroix).
 */
import { describe, expect, it } from "vitest";
import type { Fahrzeug } from "./verkehr";
import { liesRouten } from "./verkehrsroute";
import { schrittInsFahrzeug } from "./fahrzeugauftrag";

/** Ein stehender Zug auf einer Route aus Eckpunkten „x,y;x,y“ an der Strecke `strecke`. */
function zug(route: string, strecke: number): Fahrzeug {
  const objekt = {
    name: "zug",
    type: "verkehr",
    properties: [
      { name: "route", type: "string", value: route },
      { name: "art", type: "string", value: "zug" },
    ],
  };
  const r = liesRouten({ layers: [{ name: "verkehr", objects: [objekt] }] })[0];
  if (!r) throw new Error("Route fehlt");
  return { id: 1, route: r, bild: "lok", laenge: 10, strecke, tempo: 0, haltBei: strecke };
}

describe("Schritt in den Zug", () => {
  it("Port Delacroix: Zug nach unten auf Spalte 1, Tür auf (3,15) → nach links", () => {
    expect(schrittInsFahrzeug(zug("1,13;1,62", 1), { x: 3, y: 15 })).toEqual({ x: -1, y: 0 });
  });

  it("Desert Springs: Zug nach links auf Reihe 4, Tür auf (27,5) → nach oben", () => {
    expect(schrittInsFahrzeug(zug("63,4;-4,4", 36), { x: 27, y: 5 })).toEqual({ x: 0, y: -1 });
  });
});
