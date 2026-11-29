/** Tests der freien Plätze einer Schar (scharwahl.ts, Befund des Autors 29.11.2026: Kuh auf dem Zaun). */
import { describe, expect, it } from "vitest";
import type { Belebung, Tierverhalten } from "./belebung";
import { scharplaetze } from "./scharwahl";

function herde(verhalten: Tierverhalten, feld = { x: 19, y: 20 }, bis = feld): Belebung {
  return {
    name: "kuehe",
    typ: "tier",
    feld,
    von: feld,
    bis,
    wann: "immer",
    sagt: null,
    zeigt: null,
    bild: null,
    verhalten,
    sitzt: null,
  };
}

/** Weide von (18, 19) bis (28, 23), ringsum Zaun. */
const weide = (x: number, y: number) => x >= 18 && x <= 28 && y >= 19 && y <= 23;

describe("Plätze einer Schar am Boden", () => {
  it("ohne Karte wie bisher: die vierte Kuh stünde auf dem Zaun (17, 20)", () => {
    const plaetze = scharplaetze(herde("sitzen"), 4, 2);
    expect(plaetze.map((p) => p.feld)).toContainEqual({ x: 17, y: 20 });
  });

  it("mit Karte: alle vier Kühe stehen auf der Weide, keine auf dem Zaun", () => {
    const plaetze = scharplaetze(herde("sitzen"), 4, 2, weide);
    expect(plaetze).toHaveLength(4);
    for (const p of plaetze) expect(weide(p.feld.x, p.feld.y)).toBe(true);
    expect(plaetze[3]?.feld).toEqual({ x: 21, y: 22 });
  });

  it("ein gehendes Tier bekommt einen Platz, dessen ganzer Weg auf der Weide liegt", () => {
    const plaetze = scharplaetze(
      herde("ausweichen", { x: 24, y: 22 }, { x: 28, y: 23 }),
      3,
      2,
      weide,
    );
    for (const p of plaetze) expect(weide(p.bis.x, p.bis.y) && weide(p.von.x, p.von.y)).toBe(true);
  });

  it("kein Platz hinter dem Zaun: Ein Tier, das nur jenseits Platz hätte, fällt weg", () => {
    // Zwei Felder breit: Nur das erste Tier passt, alle anderen Plätze liegen im Zaun.
    const eng = (x: number, y: number) => x === 19 && y >= 20 && y <= 21;
    expect(scharplaetze(herde("sitzen"), 4, 2, eng)).toHaveLength(1);
  });

  it("Schwimmer und Flieger bleiben an ihren gewohnten Plätzen", () => {
    const ente = { ...herde("schwimmen"), name: "enten" };
    expect(scharplaetze(ente, 3, 1, () => false)).toHaveLength(3);
  });
});
