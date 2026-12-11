/**
 * Tests der Fahrzeugbögen (fahrzeugbogen.ts, Format mit S3 abgestimmt am 11.12.2026): Spalte je
 * Richtung, Fahrbild nach der Zeit, Länge eines Autos und eines Zugs mit Kupplung.
 */
import { describe, expect, it } from "vitest";
import {
  bildnummer,
  fahrzeuglaenge,
  himmelVon,
  teileVon,
  type Fahrzeugangabe,
  type Fahrzeugbild,
} from "./fahrzeugbogen";

const PKW: Fahrzeugangabe = {
  zelle: 80,
  fahrbilder: 6,
  fps: 10,
  mitte: [40, 40],
  unten: { O: 59, N: 69 },
  laenge: { O: 63, N: 58 },
};
const LOK: Fahrzeugangabe = { ...PKW, zelle: 160, fahrbilder: 1, fps: 0, laenge: { O: 152 } };
const bild = (angabe: Fahrzeugangabe): Fahrzeugbild => ({ adresse: "blob:x", angabe });
const BILDER = { pkw_blue: bild(PKW), lok: bild(LOK), gueterwagen: bild(LOK) };
const KACHEL = 16;

describe("Fahrzeugbögen", () => {
  it("Spalte je Richtung in der Reihenfolge N, NO, O, SO, S, SW, W, NW", () => {
    expect(himmelVon("rechts")).toBe("O");
    expect(himmelVon("linksOben")).toBe("NW");
    expect(bildnummer(PKW, "oben", 0)).toBe(0);
    expect(bildnummer(PKW, "links", 0)).toBe(6);
  });
  it("Fahrbild nach der Zeit, zeilenweise gezählt; ein Standbild ohne fps", () => {
    expect(bildnummer(PKW, "rechts", 0.35)).toBe(3 * 8 + 2);
    expect(bildnummer(PKW, "rechts", 0.65)).toBe(0 * 8 + 2);
    expect(bildnummer(LOK, "rechts", 5)).toBe(2);
  });
  it("Länge: Auto aus dem Bogen, Zug mit allen Wagen und Kupplung", () => {
    expect(fahrzeuglaenge("pkw_blue", BILDER, KACHEL)).toBeCloseTo(63 / 16);
    expect(teileVon("lok+gueterwagen")).toEqual(["lok", "gueterwagen"]);
    expect(fahrzeuglaenge("lok+gueterwagen", BILDER, KACHEL)).toBeCloseTo((152 * 2 + 2) / 16);
    expect(fahrzeuglaenge("lok+tender", BILDER, KACHEL)).toBeNull();
  });
});
