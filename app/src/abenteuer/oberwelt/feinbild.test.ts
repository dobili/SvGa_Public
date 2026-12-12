/**
 * Tests für feinbild.ts: Gemini-Teile in anderthalbfacher Auflösung (fein 1,5, Entscheidung des
 * Autors, 10.12.2026). Zuschnitt, Teilbereiche und Dachzeilen landen auf ganzen Bildpunkten, und
 * aneinanderstoßende Teilbereiche bleiben lückenlos.
 */
import { describe, expect, it } from "vitest";
import { bildpunkte, dachfein, feinheit, inSpielpixeln, zugeschnitten } from "./feinbild";
import { umrissInWelt } from "./sitzplatz";
import { inBildpixeln } from "./teilbereiche";

describe("feine Bilder mit fein 1,5", () => {
  it("rechnet Spielpixel in ganze Bildpunkte (fein 2 wie bisher)", () => {
    expect(feinheit({ fein: 1.5 })).toBe(1.5);
    expect([1, 2, 3, 15].map((p) => bildpunkte(p, 1.5))).toEqual([2, 3, 5, 23]);
    expect([1, 2, 3].map((p) => bildpunkte(p, 2))).toEqual([2, 4, 6]);
    expect(dachfein(7, 1.5)).toBe(11);
    expect(dachfein([4, 7], 1.5)).toEqual([6, 11]);
    // Schneeflächen (winter.ts, beta 10.12.2026): jede Kante auf ganze Bildpixel.
    expect(dachfein([[1, 3, 9, 5]], 1.5)).toEqual([[2, 5, 14, 8]]);
  });

  it("Zuschnitt im Rahmen: ganze Bildpunkte, mindestens 1 × 1", () => {
    const rahmen = { x: 600, y: 815, breite: 48, hoehe: 24 };
    expect(zugeschnitten(rahmen, [1, 0, 3, 0], 1.5)).toEqual({
      x: 602,
      y: 815,
      breite: 41,
      hoehe: 24,
    });
    expect(zugeschnitten(rahmen, [40, 0, 40, 0], 1.5).breite).toBe(1);
  });

  it("Teilbereiche stoßen auch bei fein 1,5 lückenlos aneinander", () => {
    // Ein 32 × 16 großes Teil, bei x = 13 senkrecht geteilt (13 × 1,5 = 19,5).
    const links = inBildpixeln({ x: 0, y: 0, breite: 13, hoehe: 16 }, 1.5);
    const rechts = inBildpixeln({ x: 13, y: 0, breite: 19, hoehe: 16 }, 1.5);
    for (const a of [links, rechts]) {
      expect(Object.values(a).every(Number.isInteger)).toBe(true);
    }
    expect(links.x + links.breite).toBe(rechts.x);
    expect(rechts.x + rechts.breite).toBe(48);
    expect(links.hoehe).toBe(24);
  });

  it("Umriss der feinen Textur in Spielpixeln: Sitzplatz und Tiefe liegen in Bildgröße (12.12.2026)", () => {
    const gemessen = inSpielpixeln(
      { x: 6, y: 2, breite: 24, hoehe: 40 },
      { breite: 32, hoehe: 48 },
      2,
    );
    expect(gemessen).toEqual({
      umriss: { x: 3, y: 1, breite: 12, hoehe: 20 },
      breite: 16,
      hoehe: 24,
    });
    // Auf der Karte: Ecke (100, 50) plus Umriss in Spielpixeln, nicht in Bildpunkten.
    expect(
      umrissInWelt(gemessen.umriss, gemessen.breite, gemessen.hoehe, { x: 100, y: 50 }),
    ).toEqual({
      x: 103,
      y: 51,
      breite: 12,
      hoehe: 20,
    });
    // Mit Form (Maßstab 1, ohne Drehung) bleibt das Rechteck gleich.
    const lage = { mitteX: 108, mitteY: 62, massstab: 1, spiegeln: false, drehung: 0 };
    expect(
      umrissInWelt(gemessen.umriss, gemessen.breite, gemessen.hoehe, { x: 100, y: 50 }, lage),
    ).toEqual({
      x: 103,
      y: 51,
      breite: 12,
      hoehe: 20,
    });
    expect(
      inSpielpixeln({ x: 4, y: 4, breite: 8, hoehe: 8 }, { breite: 16, hoehe: 16 }, 1).umriss.x,
    ).toBe(4);
  });

  it("fein 2,5: ganze Bildpunkte, lückenlose Teilbereiche, Umriss zurück in Spielpixel", () => {
    expect([1, 2, 3, 4].map((p) => bildpunkte(p, 2.5))).toEqual([3, 5, 8, 10]);
    // Aneinanderstoßende Teilbereiche (0–3 und 3–7 Spielpixel) teilen sich die Kante bei 8 Bildpunkten.
    const links = inBildpixeln({ x: 0, y: 0, breite: 3, hoehe: 4 }, 2.5);
    const rechts = inBildpixeln({ x: 3, y: 0, breite: 4, hoehe: 4 }, 2.5);
    expect(links.x + links.breite).toBe(rechts.x);
    expect(zugeschnitten({ x: 0, y: 0, breite: 80, hoehe: 40 }, [2, 0, 2, 0], 2.5)).toEqual({
      x: 5,
      y: 0,
      breite: 70,
      hoehe: 40,
    });
    const u = inSpielpixeln({ x: 5, y: 10, breite: 30, hoehe: 50 }, { breite: 40, hoehe: 60 }, 2.5);
    expect(u).toEqual({ umriss: { x: 2, y: 4, breite: 12, hoehe: 20 }, breite: 16, hoehe: 24 });
  });
});
