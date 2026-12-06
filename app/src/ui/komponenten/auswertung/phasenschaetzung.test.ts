/** Tests der stimmigen Spielstärken je Zeile in „In Zahlen“ (Befund der Selbstprüfung, 6.12.2026). */
import { describe, expect, it } from "vitest";
import type { Seitenbilanz } from "../../../spiel/genauigkeit";
import type { Balkenzeile } from "./Genauigkeitsbalken";
import { stimmigeSchaetzungen } from "./phasenschaetzung";

function zeile(art: Balkenzeile["art"], innen: number, mitte: number): Balkenzeile {
  const schaetzung = { tempo: "rapid", mitte, von: mitte - 100, bis: mitte + 100, partien: 50 };
  return {
    art,
    b: { innen, genauigkeit: innen, zuege: 10, schaetzung } as unknown as Seitenbilanz,
  };
}

const GESAMT = { tempo: "rapid", mitte: 100, von: 0, bis: 800, partien: 50 } as const;
const zahlen = (zeilen: readonly Balkenzeile[]) => zeilen.map((z) => z.b.schaetzung?.mitte ?? null);

describe("stimmigeSchaetzungen", () => {
  it("widersprüchliche Reihenfolge: keine Zahl, die Prozent bleiben", () => {
    const aus = stimmigeSchaetzungen(
      [zeile("eroeffnung", 38, 0), zeile("mittelspiel", 20, 800)],
      GESAMT,
    );
    expect(zahlen(aus)).toEqual([null, null]);
    expect(aus[0]?.b.genauigkeit).toBe(38);
  });

  it("stimmige Zahlen bleiben, eine außerhalb der Spanne fällt weg", () => {
    const aus = stimmigeSchaetzungen(
      [zeile("eroeffnung", 60, 600), zeile("mittelspiel", 40, 300), zeile("endspiel", 70, 1500)],
      GESAMT,
    );
    expect(zahlen(aus)).toEqual([600, 300, null]);
  });

  it("ohne Gesamtschätzung keine Zahl", () => {
    expect(zahlen(stimmigeSchaetzungen([zeile("taktik", 60, 600)], null))).toEqual([null]);
  });
});
