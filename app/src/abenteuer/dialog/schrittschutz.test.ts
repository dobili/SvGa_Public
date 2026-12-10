/** Tests der Schutzzeit neuer Gesprächszeilen (schrittschutz.ts). */
import { describe, expect, it } from "vitest";
import { BILDSCHUTZ_MS, ERSTSCHUTZ_MS, schutzdauer, ZEILENSCHUTZ_MS } from "./schrittschutz";

const zeile = (tags: Record<string, string> = {}) => ({
  art: "zeile" as const,
  zeile: { text: "Ein Satz.", tags },
});

describe("Schutzzeit neuer Zeilen (Durchlauf „eilig“, 9.12.2026)", () => {
  it("eine schlichte Zeile 250 ms, die erste eines Gesprächs 300 ms", () => {
    expect(schutzdauer(zeile(), false)).toBe(ZEILENSCHUTZ_MS);
    expect(schutzdauer(zeile(), true)).toBe(ERSTSCHUTZ_MS);
  });

  it("Zeilen mit Brett oder Bild 600 ms", () => {
    expect(schutzdauer(zeile({ brett: "gabel" }), false)).toBe(BILDSCHUTZ_MS);
    expect(schutzdauer(zeile({ bild: "zeitung1858" }), true)).toBe(BILDSCHUTZ_MS);
  });

  it("Wahlen und Ende schützt der Wahlschutz, nicht diese Zeit", () => {
    expect(schutzdauer({ art: "wahl", wahlen: ["Ja"] }, false)).toBe(0);
    expect(schutzdauer({ art: "ende" }, true)).toBe(0);
  });
});
