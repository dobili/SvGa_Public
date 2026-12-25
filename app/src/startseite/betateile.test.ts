/**
 * Tests der Beta-Bausteine (betateile.ts): Der E-Book-Kauf steht nur in der Beta der Buchseite.
 */
import { describe, expect, it } from "vitest";
import { teilImBau } from "./betateile";

describe("teilImBau", () => {
  it("setzt gewöhnliche Bausteine immer ein", () => {
    expect(teilImBau("buchkauf", false, "voll")).toBe(true);
    expect(teilImBau("buchkauf", true, "spiel")).toBe(true);
  });

  it("zeigt den E-Book-Kauf nur in der Beta der Buchseite", () => {
    expect(teilImBau("ebookkauf", true, "voll")).toBe(true);
    expect(teilImBau("ebookdatenschutz", true, "voll")).toBe(true);
    expect(teilImBau("ebookkauf", false, "voll")).toBe(false);
    expect(teilImBau("ebookdatenschutz", false, "voll")).toBe(false);
    expect(teilImBau("ebookkauf", true, "spiel")).toBe(false);
  });

  it("bietet das Abenteuer nur an, wo es dabei und sichtbar ist", () => {
    expect(teilImBau("einstiegabenteuer", false, "voll")).toBe(true);
    expect(teilImBau("einstiegabenteuer", false, "buch")).toBe(false);
    expect(teilImBau("einstiegabenteuer", true, "voll", false)).toBe(false);
  });
});
