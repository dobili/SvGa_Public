/**
 * Tests für mittenkacheln.ts: Kacheln, auf denen die Mitte des Helden trotz feiner Sperren steht.
 * Beispiel nach dem Wohnzimmer (Karteneditor des Autors, 16.11.2026): Ein Holm von einem Viertel
 * Breite sperrt die Kachel in ganzen Kacheln, die Mitte des Helden passt aber daneben.
 */
import { describe, expect, it } from "vitest";
import { sperrkacheln, type Tiledkarte } from "./begehbar";
import { figurenzellen, freiMitMitte, mittenkacheln } from "./mittenkacheln";

const KACHEL = 16;

function karte(feinsperren: string): Tiledkarte {
  return {
    width: 3,
    height: 1,
    properties: [{ name: "sperren_fein", value: feinsperren }],
    layers: [],
  };
}

describe("Mitte des Helden mit Kollision fein", () => {
  it("ein Holm am linken Rand: in ganzen Kacheln gesperrt, die Mitte passt", () => {
    const k = karte("1,0,#...#...#...#...");
    expect(sperrkacheln(k, {}, KACHEL).has("1,0")).toBe(true);
    expect(mittenkacheln(k, {}, KACHEL).has("1,0")).toBe(true);
    expect(freiMitMitte(k, {}, KACHEL, sperrkacheln(k, {}, KACHEL))(1, 0)).toBe(true);
  });

  it("eine halb gesperrte Mittelkachel lässt keinen Platz für die Mitte", () => {
    const k = karte("1,0,##..##..##..##..;2,0,################");
    expect(mittenkacheln(k, {}, KACHEL).has("1,0")).toBe(false);
  });

  it("eine Figur bleibt gesperrt, auch wenn die Mitte passte", () => {
    const k = karte("");
    const frei = freiMitMitte(k, {}, KACHEL, new Set(["1,0"]));
    expect(frei(1, 0)).toBe(false);
    expect(frei(0, 0)).toBe(true);
    expect(frei(3, 0)).toBe(false);
  });
});

describe("figurenzellen: Fußstreifen der Figuren (Befund des Autors, 30.11.2026 abends)", () => {
  /** Karte 3 × 3, Figur auf (1, 2); `oben` sperrt die Kachel (1, 1) über ihr fein. */
  function mitFigur(oben: string, sitzt = false): Tiledkarte {
    const eigenschaften = sitzt ? [{ name: "sitzt", value: "unten" }] : [];
    return {
      width: 3,
      height: 3,
      properties: [{ name: "sperren_fein", value: oben }],
      layers: [
        {
          type: "objectgroup",
          objects: [{ name: "juno", type: "figur", x: 16, y: 32, properties: eigenschaften }],
        },
      ],
    };
  }
  const fussreihe = ["4,11", "5,11", "6,11", "7,11"];

  it("darüber frei: nur die unterste Zellreihe ihrer Kachel", () => {
    expect([...figurenzellen(mitFigur(""), {}, KACHEL)].sort()).toEqual(fussreihe);
  });

  it("Enge: Sperre darüber (eine feine Zelle) und am Kartenrand unten: die ganze Kachel", () => {
    expect(figurenzellen(mitFigur("1,1,...............#"), {}, KACHEL).size).toBe(16);
  });

  it("Sperre darüber, unten frei (Gehweg vor dem Zaun): nur der Fußstreifen", () => {
    const k = mitFigur("1,0,...............#");
    const hoeher = {
      ...k,
      height: 4,
      layers: k.layers.map((e) => ({ ...e, objects: e.objects?.map((o) => ({ ...o, y: 16 })) })),
    };
    expect([...figurenzellen(hoeher, {}, KACHEL)].sort()).toEqual(["4,7", "5,7", "6,7", "7,7"]);
  });

  it("Sitzende sperren ihre ganze Kachel", () => {
    expect(figurenzellen(mitFigur("", true), {}, KACHEL).size).toBe(16);
  });
});
