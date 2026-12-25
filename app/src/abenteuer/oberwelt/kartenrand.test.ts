/** Tests zum fortgeführten Boden am Kartenrand (kartenrand.ts), samt den Rändern der Kamera. */
import { describe, expect, it } from "vitest";
import { kameragrenzen, verdeckteRaender } from "./kamera";
import {
  ECKSTUECK_PX,
  istEinfarbig,
  pruefstreifen,
  RAND_PX,
  randflaechen,
  randstuecke,
} from "./kartenrand";

describe("randstuecke", () => {
  it("setzt unten den gespiegelten letzten Streifen der Karte an", () => {
    expect(randstuecke(640, 480).find((s) => s.name === "rand-auf-nach")).toEqual({
      name: "rand-auf-nach",
      quelle: { x: 0, y: 480 - RAND_PX, b: 640, h: RAND_PX },
      x: 0,
      y: 480,
      spiegelX: false,
      spiegelY: true,
    });
  });

  it("umschließt die Karte lückenlos mit Seiten und Ecken", () => {
    const [b, h] = [640, 480];
    const stuecke = randstuecke(b, h);
    expect(stuecke).toHaveLength(8);
    const flaeche = stuecke.reduce((summe, s) => summe + s.quelle.b * s.quelle.h, 0);
    expect(flaeche).toBe((b + 2 * RAND_PX) * (h + 2 * RAND_PX) - b * h);
  });

  it.each([
    [390, 844],
    [320, 568],
    [430, 932],
    [844, 390],
    [932, 430],
  ])(
    "deckt bei %i × %i alles, was die Kamera jenseits einer großen Karte zeigt",
    (breite, hoehe) => {
      const zoom = 3;
      const [sb, sh] = [breite / zoom, hoehe / zoom];
      const g = kameragrenzen(960, 800, sb, sh, verdeckteRaender(sb, sh, zoom));
      expect(-g.x).toBeLessThanOrEqual(RAND_PX);
      expect(-g.y).toBeLessThanOrEqual(RAND_PX);
      expect(g.x + g.breite).toBeLessThanOrEqual(960 + RAND_PX);
      expect(g.y + g.hoehe).toBeLessThanOrEqual(800 + RAND_PX);
    },
  );
});

describe("Inseln (Fund N69)", () => {
  const punkte = (anzahl: number, farbe: readonly number[]) =>
    Array.from({ length: anzahl }, () => [...farbe, 255]).flat();
  const wasser = [49, 93, 146];

  it("erkennt Wasser ringsum, auch mit Wellen und einzelnem Schaum", () => {
    expect(istEinfarbig([punkte(500, wasser), punkte(490, [40, 84, 138])])).toBe(true);
    expect(istEinfarbig([punkte(990, wasser), punkte(10, [255, 255, 255])])).toBe(true);
  });

  it("nicht, wenn ein Weg an den Rand läuft oder nichts zu messen ist", () => {
    expect(istEinfarbig([punkte(960, [72, 148, 87]), punkte(40, [180, 150, 100])])).toBe(false);
    expect(istEinfarbig([])).toBe(false);
  });

  it("umschließt die Karte lückenlos und kachelt glatt", () => {
    const [b, h] = [480, 1280];
    const flaeche = randflaechen(b, h).reduce((summe, f) => summe + f.b * f.h, 0);
    expect(flaeche).toBe((b + 2 * RAND_PX) * (h + 2 * RAND_PX) - b * h);
    expect(RAND_PX % ECKSTUECK_PX).toBe(0);
    for (const s of pruefstreifen(b, h)) {
      expect(s.x + s.b).toBeLessThanOrEqual(b);
      expect(s.y + s.h).toBeLessThanOrEqual(h);
    }
  });
});
