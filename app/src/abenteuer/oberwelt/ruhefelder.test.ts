/** Tests der Ruhefelder für Begleiter (oberwelt/ruhefelder.ts, Spieltest 10.12.2026). */
import { describe, expect, it } from "vitest";
import { ruhefelder } from "./ruhefelder";

describe("ruhefelder", () => {
  it("die Feuerstelle in Pinewood deckt 3 × 3 Felder, auch den Sitzstamm auf 27,15", () => {
    const feuer = { x: 400, y: 240, angabe: { breite: 48, hoehe: 48, art: "feuer" } };
    const felder = ruhefelder([feuer], 16);
    expect(felder.size).toBe(9);
    expect(felder.has("27,15")).toBe(true);
  });

  it("andere Möbel zählen nicht", () => {
    const tisch = { x: 0, y: 0, angabe: { breite: 32, hoehe: 16, art: "tisch" } };
    expect(ruhefelder([tisch], 16).size).toBe(0);
  });
});
