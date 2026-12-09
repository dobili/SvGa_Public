/** Tests zu gesichtsfeld.ts: Der Held stellt sich zum Ansprechen vor das Gesicht der Figur. */
import { describe, expect, it } from "vitest";
import { gesichtsfeld, gesichtsrichtung, MAX_UMWEG } from "./gesichtsfeld";

const WOLFF = { x: 38, y: 37 };
const frei = () => true;
/** Schritte wie um eine Figur herum: Manhattan, durch das Feld der Figur zwei mehr. */
const umDieFigur = (von: { x: number; y: number }) => (ziel: { x: number; y: number }) => {
  const d = Math.abs(ziel.x - von.x) + Math.abs(ziel.y - von.y);
  return von.x === ziel.x && Math.abs(ziel.y - von.y) === 2 ? d + 2 : d;
};

describe("gesichtsrichtung", () => {
  it("Stehende zeigen ihr Gesicht nach unten, wenn dort frei ist", () => {
    expect(gesichtsrichtung({ sitzt: false, blick: "links" }, true)).toBe("unten");
  });

  it("Sitzende und Figuren hinter dem Tresen sprechen in ihre Blickrichtung", () => {
    expect(gesichtsrichtung({ sitzt: true, blick: "rechts" }, true)).toBe("rechts");
    expect(gesichtsrichtung({ sitzt: false, blick: "links" }, false)).toBe("links");
    expect(gesichtsrichtung({ sitzt: false, blick: null }, false)).toBe("unten");
  });
});

describe("gesichtsfeld (Herr Wolff, Spieltest 8.12.2026)", () => {
  it("Held über Wolff geht einmal um ihn herum nach unten", () => {
    const held = { x: 38, y: 36 };
    expect(gesichtsfeld(WOLFF, "unten", held, frei, umDieFigur(held))).toEqual({ x: 38, y: 38 });
  });

  it("von der Seite sind es zwei Schritte", () => {
    const held = { x: 37, y: 37 };
    expect(gesichtsfeld(WOLFF, "unten", held, frei, umDieFigur(held))).toEqual({ x: 38, y: 38 });
  });

  it("bleibt, wenn er schon davor steht, das Feld nicht frei oder der Weg zu lang ist", () => {
    const unten = { x: 38, y: 38 };
    expect(gesichtsfeld(WOLFF, "unten", unten, frei, umDieFigur(unten))).toBeNull();
    const held = { x: 38, y: 36 };
    expect(gesichtsfeld(WOLFF, "unten", held, () => false, umDieFigur(held))).toBeNull();
    expect(gesichtsfeld(WOLFF, "unten", held, frei, () => MAX_UMWEG + 1)).toBeNull();
    expect(gesichtsfeld(WOLFF, "unten", held, frei, () => null)).toBeNull();
  });
});
