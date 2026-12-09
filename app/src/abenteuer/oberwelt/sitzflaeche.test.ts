/** Tests zu sitzflaeche.ts: Kacheln, deren Mitte im Umriss eines Sitzmöbels liegt. */
import { describe, expect, it } from "vitest";
import { sitzflaechenKacheln } from "./sitzflaeche";

const KACHEL = 16;

describe("sitzflaechenKacheln (Stammbank, Spieltest 8.12.2026)", () => {
  it("eine Bank aus zwei Kacheln", () => {
    const bank = { x: 48, y: 32, breite: 32, hoehe: 16 };
    expect([...sitzflaechenKacheln([bank], KACHEL)].sort()).toEqual(["3,2", "4,2"]);
  });

  it("eine Kachel, die das Bild nur am Rand streift, zählt nicht", () => {
    const stuhl = { x: 50, y: 34, breite: 12, hoehe: 10 };
    expect([...sitzflaechenKacheln([stuhl], KACHEL)]).toEqual(["3,2"]);
    expect(sitzflaechenKacheln([{ x: 0, y: 0, breite: 4, hoehe: 4 }], KACHEL).size).toBe(0);
  });

  it("ohne Sitzmöbel leer", () => {
    expect(sitzflaechenKacheln([], KACHEL).size).toBe(0);
  });
});
