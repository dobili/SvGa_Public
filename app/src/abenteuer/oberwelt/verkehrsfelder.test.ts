/**
 * Fahrzeuge sperren Figuren (Befund des Autors 19.12.2026: Figur lief durch einen Pkw): Felder unter
 * einem Fahrzeug (verkehr.ts, fahrzeugfelder), und Statisten wie Tiere warten davor (tierweg.ts,
 * versperrt); Flieger und Schwimmer nicht.
 */
import { describe, expect, it } from "vitest";
import { fahrzeugfelder, wartetAufFeld, type Fahrzeug } from "./verkehr";
import { versperrt } from "./tierweg";
import type { Bewegung, Umgebung } from "./belebungsbewegung";
import type { Route } from "./verkehrsroute";

const ROUTE: Route = {
  name: "strasse",
  art: "auto",
  punkte: [
    { x: 0, y: 7 },
    { x: 30, y: 7 },
  ],
} as unknown as Route;

const PKW: Fahrzeug = {
  id: 1,
  route: ROUTE,
  bild: "pkw_grey",
  laenge: 2.7,
  strecke: 10.4,
  tempo: 0,
  haltBei: null,
};

describe("Fahrzeugfelder", () => {
  it("decken die Länge des Wagens in seiner Reihe", () => {
    expect([...fahrzeugfelder([PKW])].sort()).toEqual(["10,7", "11,7", "12,7", "9,7"]);
  });
});

describe("vor einem Fahrzeug warten", () => {
  const unterwegs = { x: 10, y: 9, richtung: "oben", ziel: { x: 10, y: 3 } } as unknown as Bewegung;
  const umgebung: Umgebung = {
    held: { x: 0, y: 0 },
    frei: () => true,
    zufall: () => 0.5,
    verkehr: (x, y) => x === 10 && y === 8,
  };

  it("Statisten und Tiere am Boden warten, wenn das nächste Feld unter einem Fahrzeug liegt", () => {
    expect(versperrt(unterwegs, { typ: "statist", verhalten: "ausweichen" }, umgebung)).toBe(true);
    expect(versperrt(unterwegs, { typ: "tier", verhalten: "ausweichen" }, umgebung)).toBe(true);
  });

  it("Flieger fliegen darüber, freie Felder lassen jeden gehen", () => {
    expect(versperrt(unterwegs, { typ: "tier", verhalten: "fliegen" }, umgebung)).toBe(false);
    // Die Ente unter der Brücke wartet nicht auf den Wagen oben (Hinweis des Verifizierers).
    expect(versperrt(unterwegs, { typ: "tier", verhalten: "schwimmen" }, umgebung)).toBe(false);
    const frei = { ...umgebung, verkehr: () => false };
    expect(versperrt(unterwegs, { typ: "statist", verhalten: "ausweichen" }, frei)).toBe(false);
  });
});

describe("wer auf den Helden wartet, lässt ihn vorbei (S17 am Diner)", () => {
  it("stehender Pkw mit dem Helden 2 Felder vor der Front wartet auf ihn", () => {
    expect(wartetAufFeld(PKW, { x: 13, y: 7 })).toBe(true);
    expect(wartetAufFeld(PKW, { x: 13, y: 9 })).toBe(false);
    expect(wartetAufFeld({ ...PKW, tempo: 4 }, { x: 13, y: 7 })).toBe(false);
    // Am eigenen Halt sperrt es weiter, auch wenn der Held davor steht.
    expect(wartetAufFeld({ ...PKW, haltBei: PKW.strecke }, { x: 13, y: 7 })).toBe(false);
    expect(wartetAufFeld({ ...PKW, haltBei: PKW.strecke + 5 }, { x: 13, y: 7 })).toBe(true);
  });
});
