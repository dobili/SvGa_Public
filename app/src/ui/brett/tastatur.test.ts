/** Tests der Tastaturbedienung des Brettes (tastatur.ts, Prüfung rv2, 12/2026). */
import { describe, expect, it } from "vitest";
import { alleFelder } from "./geometrie";
import { istFeldtaste, nachbarfeld, tabfeld } from "./tastatur";

describe("nachbarfeld", () => {
  it("geht in Richtung des Bildschirms", () => {
    expect(nachbarfeld("e4", "ArrowUp", false)).toBe("e5");
    expect(nachbarfeld("e4", "ArrowDown", false)).toBe("e3");
    expect(nachbarfeld("e4", "ArrowRight", false)).toBe("f4");
    expect(nachbarfeld("e4", "ArrowLeft", false)).toBe("d4");
  });

  it("dreht die Richtungen mit dem Brett (Sicht von Schwarz)", () => {
    expect(nachbarfeld("e4", "ArrowUp", true)).toBe("e3");
    expect(nachbarfeld("e4", "ArrowRight", true)).toBe("d4");
  });

  it("bleibt am Rand stehen und kennt nur Pfeiltasten", () => {
    expect(nachbarfeld("h8", "ArrowUp", false)).toBe("h8");
    expect(nachbarfeld("h8", "ArrowRight", false)).toBe("h8");
    expect(nachbarfeld("a1", "ArrowUp", true)).toBe("a1");
    expect(nachbarfeld("e4", "Enter", false)).toBeNull();
    expect(nachbarfeld("z9", "ArrowUp", false)).toBeNull();
    expect(istFeldtaste("ArrowLeft")).toBe(true);
    expect(istFeldtaste(" ")).toBe(false);
  });
});

describe("tabfeld", () => {
  const felder = alleFelder(false);
  it("nimmt das zuletzt besuchte Feld, sonst Auswahl, sonst eigene Figur, sonst oben links", () => {
    expect(tabfeld("c3", "e2", ["d2"], felder)).toBe("c3");
    expect(tabfeld(null, "e2", ["d2"], felder)).toBe("e2");
    expect(tabfeld(null, null, ["d2"], felder)).toBe("d2");
    expect(tabfeld(null, null, [], felder)).toBe("a8");
    expect(tabfeld(null, null, [], alleFelder(true))).toBe("h1");
  });
});
