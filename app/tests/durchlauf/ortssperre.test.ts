/**
 * Tests für ortssperre.ts: Mit der Ortssperre gibt der Planer nur Ziele im gesperrten Ort zurück,
 * auch wenn die Hauptquest weiterzieht (Desert Springs, 11.12.2026).
 */
import { describe, expect, it } from "vitest";
import { leererAbenteuerstand } from "../../src/abenteuer/regeln/spielstand";
import { Ortsplaner } from "./ortssperre";
import { findeKarte, ladeSpieldaten } from "./welt";

describe("Ortsplaner", () => {
  it("bleibt in Desert Springs, auch vom Diner aus", () => {
    const daten = ladeSpieldaten();
    const planer = new Ortsplaner(daten, false, "desertSprings");
    const grund = leererAbenteuerstand(new Date(0), "Kim", null, false);
    const stand = {
      ...grund,
      position: { karte: "wegDesertSummit.diner", x: 10, y: 10, richtung: "unten" as const },
      besuchteOrte: ["mapleFalls", "desertSprings", "wegDesertSummit"],
    };
    for (let i = 0; i < 5; i++) {
      const ziel = planer.naechstes(stand);
      if (!ziel) break;
      expect(findeKarte(daten, ziel.karte)?.ort.kennung).toBe("desertSprings");
      planer.merke(ziel);
    }
  });
});
