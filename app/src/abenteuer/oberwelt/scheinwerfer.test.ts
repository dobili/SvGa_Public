/** Tests zu scheinwerfer.ts: wo Kegel und Lampen sitzen (ohne Szene). */
import { describe, expect, it, vi } from "vitest";
import type { Achtrichtung } from "./achtrichtung";

vi.mock("phaser", () => ({ default: { BlendModes: { ADD: 1 } } }));
vi.mock("./durchblickschicht", () => ({}));

import { kegelquellen, lampenorte } from "./scheinwerfer";
import type { Wagenlage } from "./wagenlage";

/** Ein Pkw mit Bildmitte (100, 100) und einer Bodenfläche von 40 × 20 Pixeln. */
const pkw = (richtung: Achtrichtung) =>
  ({
    teil: "pkw_blue",
    bogen: { angabe: { zelle: 80, dichte: 1.5 } },
    lage: { richtung },
    ...{ x: 100, y: 100 },
    grundriss: { x: 80, y: 95, breite: 40, hoehe: 20 },
  }) as unknown as Wagenlage;

describe("Scheinwerfer", () => {
  it("schräg nach unten und nach unten beginnt an jeder Lampe ein Kegel", () => {
    for (const r of ["unten", "rechtsUnten", "linksUnten"] as const) {
      expect(kegelquellen(pkw(r), false)).toEqual(lampenorte(pkw(r), "vorn"));
      expect(kegelquellen(pkw(r), false)).toHaveLength(2);
    }
  });

  it("seitlich liegt der zweite Kegel etwas höher hinter dem ersten, beim Zug nur einer", () => {
    const [eine, zweite] = kegelquellen(pkw("rechts"), false);
    expect(eine).toEqual(lampenorte(pkw("rechts"), "vorn")[0]);
    expect(zweite?.x).toBe(eine?.x);
    expect((eine?.y ?? 0) - (zweite?.y ?? 0)).toBeCloseTo((22 / 1.5) * 0.35);
    expect(kegelquellen(pkw("rechts"), true)).toHaveLength(1);
  });

  it("nach oben beginnen beide an der Vorderkante, auch ohne sichtbare Lampen (Bus)", () => {
    for (const teil of ["pkw_blue", "bus_1"]) {
      const quellen = kegelquellen({ ...pkw("oben"), teil }, false);
      expect(quellen.map((q) => q.y)).toEqual([95, 95]);
    }
  });

  it("schräg nach oben ergänzt der Bus die verdeckte Lampe auf der abgewandten Seite", () => {
    const [eine, zweite] = kegelquellen({ ...pkw("rechtsOben"), teil: "bus_1" }, false);
    expect(zweite?.x).toBeLessThan(eine?.x ?? 0);
    expect(zweite?.y).toBeLessThan(eine?.y ?? 0);
  });

  it("Lampen in Weltpixeln: Bildpunkte durch die Dichte, nach links gespiegelt", () => {
    expect(lampenorte(pkw("rechts"), "vorn")[0]?.x).toBeCloseTo(100 + 29.5 / 1.5);
    expect(lampenorte(pkw("links"), "vorn")[0]?.x).toBeCloseTo(100 - 29.5 / 1.5);
  });
});
