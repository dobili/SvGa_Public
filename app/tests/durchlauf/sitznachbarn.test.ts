/** Tests für sitznachbarn.ts: Sitzende sperren für den Planer die Nachbarkacheln, Stehende nicht. */
import { describe, expect, it } from "vitest";
import type { Tiledkarte } from "../../src/abenteuer/oberwelt/begehbar";
import { sitznachbarn } from "./sitznachbarn";

const KACHEL = 16;

function karte(objekte: Tiledkarte["layers"][number]["objects"]): Tiledkarte {
  return { width: 10, height: 10, layers: [{ objects: objekte }] } as unknown as Tiledkarte;
}

describe("sitznachbarn", () => {
  it("Abernathy auf der Parkbank (3,12): 2,12 und 4,12", () => {
    const k = karte([
      {
        type: "figur",
        name: "abernathy",
        x: 3 * KACHEL,
        y: 12 * KACHEL,
        properties: [{ name: "sitzt", value: "unten" }],
      },
    ] as never);
    expect([...sitznachbarn(k, KACHEL)].sort()).toEqual(["2,12", "4,12"]);
  });

  it("Stehende und Möbel sperren keine Nachbarn", () => {
    const k = karte([
      { type: "figur", name: "sam", x: 0, y: 0 },
      { type: "moebel", name: "bank", x: 0, y: 0, properties: [{ name: "sitzt", value: "unten" }] },
    ] as never);
    expect(sitznachbarn(k, KACHEL).size).toBe(0);
  });
});
