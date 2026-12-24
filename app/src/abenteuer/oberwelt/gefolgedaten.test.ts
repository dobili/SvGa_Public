/**
 * Tests der Begleiterdaten (gefolgedaten.ts): Befund des Autors, 28.11.2026 – Juno am Ortsschild
 * wurde nach dem Gespräch zur Begleiterin und ging zugleich zum Ausgang: zwei Junos. Die Sichtsperre
 * nimmt deshalb auch das Objekt aus, mit dem sie an ihrem Platz stand, und die Begleiterin beginnt dort.
 */
import { describe, expect, it } from "vitest";
import type { Ortdaten } from "../daten/laden";
import { mitSichtsperre } from "../regeln/sichtsperre";
import { begleitendeObjekte, begleiterStart, mitAbgestellten } from "./gefolgedaten";

const PARK = {
  kennung: "mapleFalls",
  figuren: [
    { kennung: "mapleFalls.junoLandstrasse", name: "figur.juno.name" },
    { kennung: "mapleFalls.patel", name: "figur.patel.name" },
  ],
} as unknown as Ortdaten;
const VORHER = {
  karte: "mapleFalls.park",
  figuren: new Map([
    ["junoLandstrasse", { x: 61, y: 20 }],
    ["patel", { x: 30, y: 10 }],
  ]),
  sicht: { x: 50, y: 10, breite: 20, hoehe: 20 },
};

describe("Begleiter beim Neuaufbau", () => {
  it("begleitendeObjekte nennt Kurznamen und Objekt am Platz", () => {
    expect([...begleitendeObjekte(PARK, ["juno"], VORHER)].sort()).toEqual([
      "juno",
      "junoLandstrasse",
    ]);
    expect([...begleitendeObjekte(PARK, [], VORHER)]).toEqual([]);
  });

  it("begleiterStart: das alte Feld auf derselben Karte, sonst nichts", () => {
    expect(begleiterStart(PARK, ["juno"], VORHER, "mapleFalls.park")).toEqual({
      juno: { x: 61, y: 20 },
    });
    expect(begleiterStart(PARK, ["juno"], VORHER, "wegMapleCedar.landstrasse")).toEqual({});
  });

  it("mitAbgestellten: am Platz abgestellt zählt als aufgestellt, weiter weg nicht", () => {
    const objekt = { name: "junoLandstrasse", type: "figur", x: 61 * 16, y: 20 * 16 };
    const mit = (x: number) => ({
      ...VORHER,
      figuren: new Map([["patel", { x: 30, y: 10 }]]),
      gefolge: new Map([["juno", { x, y: 20 }]]),
    });
    const namen = (x: number) => [
      ...(mitAbgestellten(mit(x), PARK, [objekt])?.figuren.keys() ?? []),
    ];
    expect(namen(60)).toEqual(["patel", "junoLandstrasse"]);
    expect(namen(50)).toEqual(["patel"]);
    expect(mitAbgestellten(null, PARK, [objekt])).toBeNull();
  });

  it("die Sichtsperre stellt die mitgehende Juno nicht wieder hin (nie zwei Junos)", () => {
    const karte = { layers: [{ name: "ausloeser", objects: [] }] };
    const ohne = mitSichtsperre(karte, VORHER, "mapleFalls.park", new Set(["juno"]));
    expect(ohne.gehend).toEqual(["junoLandstrasse"]); // so war es: sie ging zum Ausgang
    const mit = mitSichtsperre(
      karte,
      VORHER,
      "mapleFalls.park",
      begleitendeObjekte(PARK, ["juno"], VORHER),
    );
    expect(mit.gehend).toEqual([]);
  });
});
