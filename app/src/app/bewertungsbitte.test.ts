/** Prüft, wann die App im Store um eine Bewertung bittet. */
import { describe, expect, it } from "vitest";
import { leereDaten, type Nutzerdaten } from "../speicher/format";
import { BEWERTUNG_AB_LERNTAGEN, bewertungFaellig } from "./bewertungsbitte";

const HEUTE = new Date(2026, 11, 22, 12);

/** Lerntage bis zum genannten Tag im Dezember 2026. */
function mitLerntagen(anzahl: number, letzter = 22): Nutzerdaten {
  const tage = Array.from({ length: anzahl }, (_, i) => `2026-12-${letzter - i}`);
  return {
    ...leereDaten(HEUTE),
    aktivitaet: Object.fromEntries(tage.map((tag) => [tag, { tagesaufgabe: 1 }])),
  };
}

describe("Bitte um eine Bewertung", () => {
  const genug = mitLerntagen(BEWERTUNG_AB_LERNTAGEN);

  it("kommt nur in der App aus dem Store", () => {
    expect(bewertungFaellig(genug, HEUTE, "buch", null)).toBe(true);
    expect(bewertungFaellig(genug, HEUTE, "voll", null)).toBe(false);
    expect(bewertungFaellig(genug, HEUTE, "spiel", null)).toBe(false);
  });

  it("wartet auf fünf Lerntage und einen Erfolg heute", () => {
    expect(bewertungFaellig(mitLerntagen(4), HEUTE, "buch", null)).toBe(false);
    expect(bewertungFaellig(mitLerntagen(6, 21), HEUTE, "buch", null)).toBe(false);
  });

  it("kommt an einem einzigen Tag und nach der Antwort nie wieder", () => {
    expect(bewertungFaellig(genug, HEUTE, "buch", "2026-12-22")).toBe(true);
    expect(bewertungFaellig(genug, HEUTE, "buch", "2026-12-21")).toBe(false);
    expect(bewertungFaellig(genug, HEUTE, "buch", "erledigt")).toBe(false);
  });
});
