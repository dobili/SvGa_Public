/** Tests des Zuschnitts für das eigene Profilbild: Begrenzung, Lage im Fenster, Quadrat im Original. */
import { describe, expect, it } from "vitest";
import {
  ANFANGSLAGE,
  anfangslage,
  begrenzteLage,
  bildlage,
  quadratImOriginal,
  ZOOM_MAX,
} from "./zuschnitt";

describe("Zuschnitt", () => {
  it("bei Zoom 1 füllt die kurze Seite das Fenster, das Quadrat liegt in der Mitte", () => {
    expect(bildlage(ANFANGSLAGE, 400, 300, 300)).toEqual({
      links: -50,
      oben: 0,
      breite: 400,
      hoehe: 300,
    });
    expect(quadratImOriginal(ANFANGSLAGE, 400, 300, 300)).toEqual({ x: 50, y: 0, seite: 300 });
  });

  it("Zoom 2 schneidet ein halb so großes Quadrat um die Mitte aus", () => {
    const q = quadratImOriginal({ zoom: 2, dx: 0, dy: 0 }, 400, 300, 300);
    expect(q).toEqual({ x: 125, y: 75, seite: 150 });
  });

  it("Schieben ist begrenzt: kein leerer Rand im Fenster, Zoom zwischen 1 und 4", () => {
    expect(begrenzteLage({ zoom: 1, dx: 200, dy: 40 }, 400, 300, 300)).toEqual({
      zoom: 1,
      dx: 50,
      dy: 0,
    });
    expect(begrenzteLage({ zoom: 9, dx: 0, dy: 0 }, 400, 300, 300).zoom).toBe(ZOOM_MAX);
    const ganzRechts = quadratImOriginal({ zoom: 1, dx: -999, dy: 0 }, 400, 300, 300);
    expect(ganzRechts.x + ganzRechts.seite).toBeCloseTo(400);
  });

  it("Hochformat beginnt etwas tiefer, damit das Gesicht oben in der Mitte liegt", () => {
    expect(anfangslage(300, 400, 300)).toEqual({ zoom: 1, dx: 0, dy: 25 });
    expect(anfangslage(400, 300, 300)).toEqual(ANFANGSLAGE);
    expect(quadratImOriginal(anfangslage(3000, 4000, 300), 3000, 4000, 300).y).toBeCloseTo(250);
  });
});
