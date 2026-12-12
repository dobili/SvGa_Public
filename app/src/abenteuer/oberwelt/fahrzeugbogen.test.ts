/**
 * Tests der Fahrzeugbögen (fahrzeugbogen.ts, Format mit S3 abgestimmt am 11.12.2026): Spalte je
 * Richtung, Fahrbild nach der Zeit, Länge eines Autos und eines Zugs mit Kupplung; Zugräder auf
 * der vorderen Schiene (Wunsch des Autors 11.12.2026), mit dem privaten Paket an allen Zugbögen.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  bildnummer,
  dichteVon,
  fahrzeuglaenge,
  GLEIS,
  gleislage,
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

/** Lok nach S3 (lok.json, 11.12.2026): gleismitte und rad_unten. */
const LOK_GLEIS: Fahrzeugangabe = {
  ...LOK,
  gleismitte: { O: [80, 100], W: [80, 100], N: [79.5, 79.5], S: [79.5, 79.5] },
  rad_unten: { O: 110, W: 110 },
};
/** Vordere Schiene des waagrechten Gleises über Routenreihe y (Oberkante eine Reihe darüber). */
const vordereSchiene = (y: number) => (y - 1) * KACHEL + GLEIS.vorn;
const HALBES_PIXEL = 0.5;

describe("Zugräder auf der Schiene", () => {
  it("waagrecht: sichtbare Radunterkante genau auf der vorderen Schiene", () => {
    for (const r of ["rechts", "links"] as const) {
      const lage = gleislage(
        LOK_GLEIS,
        { x: 40, y: 4, richtung: r, winkel: r === "rechts" ? 0 : Math.PI },
        KACHEL,
      );
      const rad = (lage?.y ?? 0) + 110 - LOK_GLEIS.mitte[1];
      expect(Math.abs(rad - vordereSchiene(4))).toBeLessThanOrEqual(HALBES_PIXEL);
      expect(lage?.tiefe).toBe(vordereSchiene(4));
    }
  });
  it("senkrecht: Wagenmitte auf der Gleismitte der beiden Spalten (Versatz 1 px)", () => {
    const lage = gleislage(
      LOK_GLEIS,
      { x: 56, y: 16, richtung: "oben", winkel: -Math.PI / 2 },
      KACHEL,
    );
    const mitte = 56 * KACHEL + GLEIS.versatzSenkrecht + GLEIS.mitte;
    expect(Math.abs((lage?.x ?? 0) + 79.5 - LOK_GLEIS.mitte[0] - mitte)).toBeLessThan(0.01);
  });
  it("doppelte Dichte: Zug liegt genau dort wie bei einfacher, Länge gleich", () => {
    const doppelt = (p?: readonly [number, number]) =>
      p ? ([p[0] * 2, p[1] * 2] as const) : undefined;
    const LOK2: Fahrzeugangabe = {
      ...LOK_GLEIS,
      zelle: 320,
      dichte: 2,
      mitte: [LOK_GLEIS.mitte[0] * 2, LOK_GLEIS.mitte[1] * 2],
      laenge: { O: 304 },
      gleismitte: { O: doppelt(LOK_GLEIS.gleismitte?.O), N: doppelt(LOK_GLEIS.gleismitte?.N) },
      rad_unten: { O: 220 },
    };
    for (const feld of [
      { x: 40, y: 4, richtung: "rechts" as const, winkel: 0 },
      { x: 56, y: 16, richtung: "oben" as const, winkel: -Math.PI / 2 },
    ]) {
      expect(gleislage(LOK2, feld, KACHEL)).toEqual(gleislage(LOK_GLEIS, feld, KACHEL));
    }
    const bilder = { lok: bild(LOK2), lok1: bild(LOK) };
    expect(fahrzeuglaenge("lok", bilder, KACHEL)).toBeCloseTo(
      fahrzeuglaenge("lok1", bilder, KACHEL) ?? 0,
    );
  });
  it("ohne gleismitte keine Gleislage (Autos)", () => {
    expect(gleislage(PKW, { x: 1, y: 1, richtung: "rechts", winkel: 0 }, KACHEL)).toBeNull();
  });

  const privat = process.env.ABENTEUER_PRIVAT ?? "";
  const ordner = join(privat, "fahrzeuge", "zug");
  it.skipIf(!privat || !existsSync(ordner))(
    "alle Zugbögen im Paket: Räder auf der Schiene, längs gleisbreit",
    () => {
      for (const datei of readdirSync(ordner).filter((d) => d.endsWith(".json"))) {
        const a = JSON.parse(readFileSync(join(ordner, datei), "utf8")) as Fahrzeugangabe;
        const d = dichteVon(a);
        const abstand = (GLEIS.vorn - GLEIS.mitte) * d;
        // Längs (N/S) deckt der Wagen das 32 px breite Gleis ab (Nachtrag Hauptchat 12.12.2026).
        const breite = (a as { breite?: Partial<Record<string, number>> }).breite;
        for (const h of ["N", "S"])
          expect((breite?.[h] ?? 0) / d, `${datei} ${h} Breite`).toBeGreaterThanOrEqual(32);
        for (const h of ["O", "W"] as const) {
          const punkt = a.gleismitte?.[h];
          const rad = a.rad_unten?.[h];
          expect(punkt && rad !== undefined, `${datei} ${h}`).toBeTruthy();
          expect(
            Math.abs((rad ?? 0) - (punkt?.[1] ?? 0) - abstand),
            `${datei} ${h}`,
          ).toBeLessThanOrEqual(1);
        }
      }
    },
  );
});
