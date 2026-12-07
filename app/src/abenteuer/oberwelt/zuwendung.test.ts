/** Tests für zuwendung.ts: Wohin sich eine Figur zum Helden dreht, und wann nicht (22.11.2026). */
import { describe, expect, it } from "vitest";
import { kartennamenDes, zuwendung, type Figurlage } from "./zuwendung";

/** Mama auf (232, 120), stehend, mit eigenem Bogen. */
const MAMA: Figurlage = {
  x: 232,
  y: 120,
  sitzt: false,
  liegt: false,
  gefuehrt: false,
  bild: "eigen",
};

describe("zuwendung", () => {
  it("dreht zur Seite des Helden; die größere Achse entscheidet", () => {
    expect(zuwendung(MAMA, { x: 216, y: 122 })).toBe("links");
    expect(zuwendung(MAMA, { x: 248, y: 118 })).toBe("rechts");
    expect(zuwendung(MAMA, { x: 234, y: 152 })).toBe("unten");
    expect(zuwendung(MAMA, { x: 230, y: 88 })).toBe("oben");
    expect(zuwendung(MAMA, { x: 248, y: 136 })).toBe("rechts");
  });

  it("auch der Platzhalter dreht sich; am selben Punkt bleibt alles", () => {
    expect(zuwendung({ ...MAMA, bild: "platzhalter" }, { x: 216, y: 120 })).toBe("links");
    expect(zuwendung(MAMA, { x: 232, y: 120 })).toBeNull();
  });

  it("Sitzende, Liegende, Geführte und fremde Bilder drehen sich nicht", () => {
    const held = { x: 216, y: 120 };
    expect(zuwendung({ ...MAMA, sitzt: true }, held)).toBeNull();
    expect(zuwendung({ ...MAMA, liegt: true }, held)).toBeNull();
    expect(zuwendung({ ...MAMA, gefuehrt: true }, held)).toBeNull();
    expect(zuwendung({ ...MAMA, bild: "anderes" }, held)).toBeNull();
  });
});

describe("kartennamenDes (Bündel 8, 7.12.2026)", () => {
  const MAPLE = {
    kennung: "mapleFalls",
    figuren: [
      { kennung: "mapleFalls.junoClub", name: "figur.juno.name" },
      { kennung: "mapleFalls.junoLandstrasse", name: "figur.juno.name" },
      { kennung: "mapleFalls.mutterAussen", name: "figur.mutter.name" },
    ],
  };

  it("findet Figuren, deren Objekt anders heißt als der Sprecher", () => {
    expect(kartennamenDes("juno", MAPLE)).toEqual(["juno", "junoClub", "junoLandstrasse"]);
    expect(kartennamenDes("mutter", MAPLE)).toEqual(["mutter", "mutterAussen"]);
  });

  it("ohne Ort oder ohne Treffer nur der Sprecher", () => {
    expect(kartennamenDes("calloway", MAPLE)).toEqual(["calloway"]);
    expect(kartennamenDes("juno", undefined)).toEqual(["juno"]);
  });
});
