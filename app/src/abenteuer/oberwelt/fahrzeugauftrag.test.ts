/**
 * Tests der Story-Fahrten (fahrzeugauftrag.ts, fahrzeugregie.ts tuerfelder; Format mit S2,
 * 11.12.2026): Lesen der Tag-Formen und Türfelder rechts zur Fahrtrichtung.
 */
import { describe, expect, it } from "vitest";
import { fahrzeugauftrag, feldNaheTuer, freieTuerfelder, tuerfelder } from "./fahrzeugauftrag";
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
  it("Ziel nach dem Aussteigen (Ghost Town: am Bus bleiben statt zum Grab laufen)", () => {
    const wert = "ueberlandbus>ankunft>aus:victorBus>zu:50,24";
    expect(fahrzeugauftrag(wert)?.zu).toEqual({ x: 50, y: 24 });
    expect(fahrzeugauftrag("bus>ankunft>aus:juno")?.zu).toBeUndefined();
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
    // Neben der Mitte vor schräg dahinter: Felder entlang hinter dem Gleis zählen erst später.
    const hinterGleisSchraeg = (x: number, y: number) => y >= 5 || (y === 3 && x !== 27);
    expect(tuerfelder(f, 1, hinterGleisSchraeg)).toEqual([{ x: 27, y: 5 }]);
    // Hinter dem Gleis begehbarer Sand (Spielfoto 19.12.2026): Die Seite des Helden gewinnt.
    const morgenzug: Fahrzeug = { ...f, route: { ...f.route, art: "zug" } };
    expect(tuerfelder(morgenzug, 1, () => true, { x: 28, y: 6 })).toEqual([{ x: 27, y: 5 }]);
    expect(tuerfelder(morgenzug, 1, () => true, { x: 27, y: 1 })).toEqual([{ x: 27, y: 3 }]);
    expect(tuerfelder(morgenzug, 1, () => true)).toEqual([{ x: 27, y: 3 }]);
    // Bus: Tür bleibt rechts zum Gehweg, wo auch immer der Held steht.
    expect(tuerfelder(f, 1, () => true, { x: 28, y: 6 })).toEqual([{ x: 27, y: 3 }]);
    // Zug mit Gleisbett (Port Delacroix): Rand und Bett gesperrt, Bank auf dem Bahnsteig.
    const zug = fahrzeug(
      route([
        { x: 1, y: 13 },
        { x: 1, y: 62 },
      ]),
      1,
    );
    const bahnsteig = (x: number, y: number) => x >= 3 && !(x === 3 && y === 14);
    expect(tuerfelder(zug, 1, bahnsteig)).toEqual([{ x: 3, y: 15 }]);
    // Beide Seiten gesperrt: wie bisher rechts (die Figur bleibt stehen, nichts hängt).
    expect(tuerfelder(f, 1, () => false)).toEqual([{ x: 27, y: 3 }]);
  });
  it("nie im Fahrzeug: Tür neben dem Grundriss, sonst an den freien Enden (teil18 C und D)", () => {
    const r = route([
      { x: 63, y: 4 },
      { x: -4, y: 4 },
    ]);
    // Bus, dessen Grundriss Reihe 3 deckt: Tür eine Reihe weiter weg.
    const bus = fahrzeug(r, 36);
    const busDrin = (x: number, y: number) => x >= 24 && x <= 30 && y >= 3 && y <= 4;
    expect(tuerfelder(bus, 2, () => true, undefined, busDrin)).toEqual([
      { x: 28, y: 5 },
      { x: 27, y: 5 },
    ]);
    // Morgenzug Desert Springs: 27 Felder lang, deckt x 14 bis 40 auf beiden Bahnsteigreihen 2 und 3.
    const zug: Fahrzeug = { ...fahrzeug({ ...r, art: "zug" }, 36), laenge: 27 };
    const zugDrin = (x: number, y: number) => x >= 14 && x <= 40 && y >= 2 && y <= 4;
    const nurBahnsteig = (_x: number, y: number) => y === 2 || y === 3;
    expect(tuerfelder(zug, 1, nurBahnsteig, undefined, zugDrin)).toEqual([{ x: 12, y: 3 }]);
    // Drei Personen: Jedes Feld muss frei sein; (11,3) ist gesperrt, also das hintere Zugende.
    const ohne11 = (x: number, y: number) => nurBahnsteig(x, y) && x !== 11;
    expect(tuerfelder(zug, 3, ohne11, undefined, zugDrin)).toEqual([
      { x: 43, y: 3 },
      { x: 42, y: 3 },
      { x: 41, y: 3 },
    ]);
    // Hinter dem Gleis begehbarer Sand: trotzdem am Zugende auf dem Bahnsteig, nicht hinter dem Zug.
    expect(tuerfelder(zug, 1, () => true, { x: 27, y: 2 }, zugDrin)).toEqual([{ x: 12, y: 3 }]);
  });
  it("steht jemand an der Tür (Mama in Ironwood), rückt sie am Wagen entlang und bleibt am Gehweg", () => {
    const f = fahrzeug(
      route([
        { x: 84, y: 29 },
        { x: -4, y: 29 },
      ]),
      71,
    );
    const alles = () => true;
    const nie = () => false;
    const gewoehnlich = tuerfelder(f, 2, alles);
    expect(gewoehnlich.every((t) => t.y === 28)).toBe(true);
    const mama = gewoehnlich[0];
    const besetzt = (x: number, y: number) => x === mama?.x && y === mama.y;
    const frei = freieTuerfelder(f, 2, alles, undefined, nie, besetzt);
    expect(frei.every((t) => t.y === 28 && !besetzt(t.x, t.y))).toBe(true);
    // Niemand an der Tür oder kein Platz auf der Seite: die gewöhnliche Tür.
    expect(freieTuerfelder(f, 2, alles, undefined, nie, nie)).toEqual(gewoehnlich);
    const alleBesetzt = (_x: number, y: number) => y <= 28;
    expect(freieTuerfelder(f, 2, alles, undefined, nie, alleBesetzt)).toEqual(gewoehnlich);
  });
});

describe("Ferne Personen stehen zuerst nahe der Tür (Vorgabe S2, 22.12.2026)", () => {
  it("nimmt ein freies Feld im Ring um die Tür, zur Seite der Person, nie im Fahrzeug", () => {
    const tuer = { x: 37, y: 27 };
    const imBus = (_x: number, y: number) => y === 26; // Reihe über der Tür: der Bus
    const nah = feldNaheTuer(tuer, { x: 60, y: 30 }, () => true, imBus);
    expect(Math.max(Math.abs(nah.x - tuer.x), Math.abs(nah.y - tuer.y))).toBe(2);
    expect(nah.x).toBeGreaterThan(tuer.x); // zur Seite des Stegs
    expect(nah.y).not.toBe(26);
    // Alles gesperrt: die Tür selbst (die Person bleibt nicht irgendwo stehen).
    expect(feldNaheTuer(tuer, { x: 60, y: 30 }, () => false, imBus)).toEqual(tuer);
  });
});
