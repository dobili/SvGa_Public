/**
 * Tests der Story-Fahrten (fahrzeugauftrag.ts, fahrzeugregie.ts tuerfelder; Format mit S2,
 * 11.12.2026): Lesen der Tag-Formen und Türfelder rechts zur Fahrtrichtung.
 */
import { describe, expect, it } from "vitest";
import { fahrzeugauftrag, tuerfelder } from "./fahrzeugauftrag";
import type { Fahrzeug } from "./verkehr";
import type { Route } from "./verkehrsroute";

describe("Story-Fahrten: Tag lesen", () => {
  it("Ankunft ohne und mit Aussteigenden", () => {
    expect(fahrzeugauftrag("morgenzug>ankunft")).toEqual({
      route: "morgenzug",
      art: "ankunft",
      personen: [],
    });
    expect(fahrzeugauftrag("bus>ankunft>aus:mutter, victorBus")).toEqual({
      route: "bus",
      art: "ankunft",
      personen: ["mutter", "victorBus"],
    });
  });
  it("Abbrechen nur mit der Marke abbrechbar (selbst gewählte Fahrt)", () => {
    expect(fahrzeugauftrag("fernbusFahrt>ankunft>abbrechbar")).toEqual({
      route: "fernbusFahrt",
      art: "ankunft",
      personen: [],
      abbrechbar: true,
    });
    expect(fahrzeugauftrag("ueberlandbus>ankunft>aus:victorBus")?.abbrechbar).toBeUndefined();
    expect(fahrzeugauftrag("bus>ankunft>aus:juno>abbrechbar")?.personen).toEqual(["juno"]);
  });
  it("Abfahrt ohne und mit Einsteigenden (ohne held: Mama fährt weg)", () => {
    expect(fahrzeugauftrag("fernbus>abfahrt")).toEqual({
      route: "fernbus",
      art: "abfahrt",
      personen: [],
    });
    expect(fahrzeugauftrag("fernbus>abfahrt:held,juno")?.personen).toEqual(["held", "juno"]);
  });
  it("Tippfehler ergeben null", () => {
    expect(fahrzeugauftrag("fernbus")).toBeNull();
    expect(fahrzeugauftrag("fernbus>wegfahren")).toBeNull();
    expect(fahrzeugauftrag(undefined)).toBeNull();
  });
});

describe("Story-Fahrten: Türfelder", () => {
  const route = (punkte: Route["punkte"]): Route => ({
    name: "bus",
    art: "bus",
    punkte,
    radien: punkte.map(() => 0),
    dichte: "stadt",
    takt: [60, 120],
    hoechstens: 1,
    tempo: 4,
    bilder: [],
    halt: null,
    wenn: null,
    gegen: 0,
  });
  const fahrzeug = (r: Route, strecke: number): Fahrzeug => ({
    id: 1,
    route: r,
    bild: "bus_1",
    laenge: 7,
    strecke,
    tempo: 0,
    haltBei: strecke,
  });
  it("Bus nach links auf Reihe 25: Tür oben auf dem Gehweg, zwei Personen nebeneinander", () => {
    const f = fahrzeug(
      route([
        { x: 63, y: 25 },
        { x: 0, y: 25 },
      ]),
      43,
    );
    expect(tuerfelder(f, 2)).toEqual([
      { x: 21, y: 24 },
      { x: 20, y: 24 },
    ]);
  });
  it("nach rechts auf Reihe 27: Tür unten", () => {
    const f = fahrzeug(
      route([
        { x: 0, y: 27 },
        { x: 63, y: 27 },
      ]),
      10,
    );
    expect(tuerfelder(f, 1)).toEqual([{ x: 10, y: 28 }]);
  });
  it("rechts gesperrt, links frei: Tür auf der Bahnsteigseite (Morgenzug Desert Springs)", () => {
    const f = fahrzeug(
      route([
        { x: 63, y: 4 },
        { x: -4, y: 4 },
      ]),
      36,
    );
    const nurBahnsteig = (_x: number, y: number) => y >= 5;
    expect(tuerfelder(f, 1, nurBahnsteig)).toEqual([{ x: 27, y: 5 }]);
    // Beide Seiten gesperrt: wie bisher rechts (die Figur bleibt stehen, nichts hängt).
    expect(tuerfelder(f, 1, () => false)).toEqual([{ x: 27, y: 3 }]);
  });
});
