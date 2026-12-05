/**
 * Tests der Übung „Feld sehen“ (Blindschach): Feldfarben, Diagonalen und der Fragenbau je Stufe.
 */
import { describe, expect, it } from "vitest";
import { ALLE_FELDER, aufDiagonale, feldfarbe, feldsehrunde } from "./blindfelder";
import { festerZufall } from "./zufall";

const RUNDE = 40;

describe("Feldfarbe (Kapitel 0, „Weiß rechts“)", () => {
  it("a1 ist dunkel, h1 hell, e4 hell, d4 dunkel", () => {
    expect(feldfarbe("a1")).toBe("dunkel");
    expect(feldfarbe("h1")).toBe("hell");
    expect(feldfarbe("e4")).toBe("hell");
    expect(feldfarbe("d4")).toBe("dunkel");
    expect(feldfarbe("h8")).toBe("dunkel");
  });

  it("je 32 helle und dunkle Felder", () => {
    expect(ALLE_FELDER).toHaveLength(64);
    expect(ALLE_FELDER.filter((f) => feldfarbe(f) === "hell")).toHaveLength(32);
  });
});

describe("Diagonalen", () => {
  it("c1 und h6 ja, c1 und h7 nein, ein Feld mit sich selbst nein", () => {
    expect(aufDiagonale("c1", "h6")).toBe(true);
    expect(aufDiagonale("a8", "h1")).toBe(true);
    expect(aufDiagonale("c1", "h7")).toBe(false);
    expect(aufDiagonale("e4", "e4")).toBe(false);
  });
});

describe("Runde „Feld sehen“", () => {
  it("leicht fragt nur nach Farben, mit richtiger Antwort", () => {
    const runde = feldsehrunde(RUNDE, festerZufall(1), "leicht");
    expect(runde).toHaveLength(RUNDE);
    for (const frage of runde) {
      expect(frage.art).toBe("farbe");
      if (frage.art === "farbe") expect(frage.antwort).toBe(feldfarbe(frage.feld));
    }
  });

  it("schwer fragt nach Diagonalen; das Nein-Feld hat dieselbe Farbe", () => {
    const runde = feldsehrunde(RUNDE, festerZufall(2), "schwer");
    const diagonalen = runde.filter((f) => f.art === "diagonale");
    expect(diagonalen.length).toBeGreaterThan(RUNDE / 3);
    for (const frage of diagonalen) {
      if (frage.art === "farbe") continue;
      const [a, b] = frage.felder;
      expect(a).not.toBe(b);
      expect(feldfarbe(a)).toBe(feldfarbe(b));
      expect(frage.antwort).toBe(aufDiagonale(a, b) ? "ja" : "nein");
    }
    expect(new Set(diagonalen.map((f) => f.antwort))).toEqual(new Set(["ja", "nein"]));
  });

  it("gemischt bringt alle drei Arten; gleiche Farbe stimmt", () => {
    const runde = feldsehrunde(RUNDE, festerZufall(3), null);
    expect(new Set(runde.map((f) => f.art))).toEqual(new Set(["farbe", "gleicheFarbe", "diagonale"]));
    for (const frage of runde) {
      if (frage.art !== "gleicheFarbe") continue;
      const [a, b] = frage.felder;
      expect(frage.antwort).toBe(feldfarbe(a) === feldfarbe(b) ? "ja" : "nein");
    }
  });
});
