/** Tests zum fortgeführten Boden am Kartenrand (kartenrand.ts), samt den Rändern der Kamera. */
import { describe, expect, it } from "vitest";
import { kameragrenzen, verdeckteRaender } from "./kamera";
import { RAND_PX, randstuecke } from "./kartenrand";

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
