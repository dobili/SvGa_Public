/** Tests zu radlicht.ts: Lampen an den Radbögen, Richtung nach dem Rahmen. */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
vi.mock("./durchblickschicht", () => ({}));

import { RAD_RAHMEN, RADRICHTUNGEN } from "./radbogen";
import { fahrtrichtung, kenntRadlampen, radlampen } from "./radlicht";

/** Figuren mit Radbogen im Paket (figurenrad/index.json). */
const BOEGEN = ["held-0", "heldin-0", "juno"];

describe("Fahrradlampe", () => {
  it("kennt jeden Radbogen und jede Richtung", () => {
    for (const b of BOEGEN) {
      expect(kenntRadlampen(b)).toBe(true);
      for (const r of RADRICHTUNGEN) {
        const { vorn, hinten, verdeckt } = radlampen(b, r);
        for (const [x, y] of [vorn, ...(hinten ? [hinten] : [])]) {
          expect(x >= 0 && x < RAD_RAHMEN && y > (verdeckt ? 0 : 20) && y < RAD_RAHMEN).toBe(true);
        }
      }
    }
  });

  it("vorn liegt in Fahrtrichtung vor dem Rücklicht, links gespiegelt", () => {
    for (const b of BOEGEN) {
      const [r, l] = [radlampen(b, "rechts"), radlampen(b, "links")];
      expect(r.vorn[0]).toBeGreaterThan(r.hinten?.[0] ?? RAD_RAHMEN);
      expect(l.vorn).toEqual([RAD_RAHMEN - 1 - r.vorn[0], r.vorn[1]]);
    }
  });

  it("von vorn kein Rücklicht, von hinten keine Lampe, nur der Kegel", () => {
    expect(radlampen("juno", "unten").hinten).toBeUndefined();
    expect(radlampen("juno", "oben").verdeckt).toBe(true);
  });

  it("liest die Richtung aus dem Rahmen, beim Auf- und Absteigen keine", () => {
    expect(fahrtrichtung(0, 12)).toBe("rechts");
    expect(fahrtrichtung(25, 12)).toBe("links");
    expect(fahrtrichtung(95, 12)).toBe("rechtsUnten");
    expect(fahrtrichtung(96, 12)).toBeNull();
  });
});
