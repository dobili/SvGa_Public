/**
 * Tests der Umschreibung zusammengelegter Karten beim Laden (speicher/kartenzusammenlegung.ts,
 * Wünsche des Autors, 7.12.2026).
 */
import { describe, expect, it } from "vitest";
import { abenteuerstandAus } from "./abenteuerstandLesen";
import { besitzUmgeschrieben, partiekartenUmgeschrieben } from "./kartenzusammenlegung";

describe("Zusammengelegte Karten im Spielstand", () => {
  it("legt alte Karten im Besitz zur neuen zusammen", () => {
    const besitz = besitzUmgeschrieben([
      { kennung: "opposition", anzahl: 1, erhalten: "2026-12-02" },
      { kennung: "turmregel", anzahl: 1, erhalten: "2026-12-01" },
      { kennung: "schwacheFelder", anzahl: 1, erhalten: "2026-11-30" },
      { kennung: "zweiteChance", anzahl: 2, erhalten: "2026-11-01" },
    ]);
    expect(besitz).toEqual([
      { kennung: "endspielfibel", anzahl: 1, erhalten: "2026-12-01" },
      { kennung: "bauernkompass", anzahl: 1, erhalten: "2026-11-30" },
      { kennung: "zweiteChance", anzahl: 2, erhalten: "2026-11-01" },
    ]);
  });

  it("nimmt die neue Karte nur einmal ins Deck und behält gespielte Karten", () => {
    const karten = partiekartenUmgeschrieben({
      deck: ["opposition", "schluesselfelder", "zweiteChance", "zweiteChance"],
      gespielt: [{ kennung: "opposition", stufe: "leicht", halbzug: 4 }],
      wiedereinstieg: false,
      letzterHalbzug: 4,
    });
    expect(karten.deck).toEqual(["endspielfibel", "zweiteChance", "zweiteChance"]);
    expect(karten.gespielt[0]?.kennung).toBe("endspielfibel");
  });

  it("schreibt beim Laden Besitz, Partie und gelesene Lehren um", () => {
    const stand = abenteuerstandAus({
      version: 1,
      begonnen: "2026-11-01",
      held: { name: "Kim", figur: "a" },
      handlung: {},
      karten: [{ kennung: "schwacheFelder", anzahl: 1, erhalten: "x" }],
      partiekarten: { deck: ["turmregel"], gespielt: [] },
      erklaerteKarten: ["opposition", "turmregel"],
    });
    expect(stand?.karten.map((k) => k.kennung)).toEqual(["bauernkompass"]);
    expect(stand?.partiekarten?.deck).toEqual(["endspielfibel"]);
    expect(stand?.erklaerteKarten).toEqual(["endspielfibel"]);
  });
});
