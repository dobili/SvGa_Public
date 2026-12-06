/**
 * Tests zum Kalender der Saisonturniere (regeln/saison.ts, 6.12.2026): Winter vom 1. Dezember bis
 * Ende Februar (auch am 29. Februar eines Schaltjahrs), Sommer vom 21. Juni bis 31. August, das
 * Jahr der Saison über den Jahreswechsel und der Preis nur in einem späteren Jahr.
 */
import { describe, expect, it } from "vitest";
import { preisOffen, saisonAm, saisonJahr, saisonvariablen } from "./saison";

/** Ein lokales Datum (Monat wie im Kalender, 1 bis 12), mittags. */
function datum(jahr: number, monat: number, tag: number, stunde = 12): Date {
  return new Date(jahr, monat - 1, tag, stunde);
}

describe("saisonAm", () => {
  it("Winter vom 1. Dezember bis Ende Februar, über den Jahreswechsel", () => {
    expect(saisonAm(datum(2026, 11, 30, 23))).toBeNull();
    expect(saisonAm(datum(2026, 12, 1, 0))).toBe("winter");
    expect(saisonAm(datum(2026, 12, 31, 23))).toBe("winter");
    expect(saisonAm(datum(2027, 1, 1, 0))).toBe("winter");
    expect(saisonAm(datum(2027, 2, 28, 23))).toBe("winter");
    expect(saisonAm(datum(2027, 3, 1, 0))).toBeNull();
  });

  it("Schaltjahr: der 29. Februar gehört noch zum Winter, der 1. März nicht", () => {
    expect(saisonAm(datum(2028, 2, 29))).toBe("winter");
    expect(saisonAm(datum(2028, 3, 1))).toBeNull();
  });

  it("Sommer vom 21. Juni bis 31. August", () => {
    expect(saisonAm(datum(2027, 6, 20, 23))).toBeNull();
    expect(saisonAm(datum(2027, 6, 21, 0))).toBe("sommer");
    expect(saisonAm(datum(2027, 7, 15))).toBe("sommer");
    expect(saisonAm(datum(2027, 8, 31, 23))).toBe("sommer");
    expect(saisonAm(datum(2027, 9, 1, 0))).toBeNull();
  });
});

describe("saisonJahr", () => {
  it("ein Winter zählt zum Jahr seines Dezembers", () => {
    expect(saisonJahr(datum(2026, 12, 6))).toBe(2026);
    expect(saisonJahr(datum(2027, 1, 15))).toBe(2026);
    expect(saisonJahr(datum(2028, 2, 29))).toBe(2027);
    expect(saisonJahr(datum(2027, 12, 1))).toBe(2027);
  });

  it("Sommer zählt zu seinem Jahr, außerhalb 0", () => {
    expect(saisonJahr(datum(2027, 7, 10))).toBe(2027);
    expect(saisonJahr(datum(2027, 4, 1))).toBe(0);
  });

  it("Variablen für Dialoge und Bedingungen", () => {
    expect(saisonvariablen(datum(2026, 12, 6))).toEqual({ saison: "winter", saisonJahr: 2026 });
    expect(saisonvariablen(datum(2027, 4, 1))).toEqual({ saison: "", saisonJahr: 0 });
  });
});

describe("preisOffen", () => {
  it("einmal je Saison und Jahr; ein Rückschritt der Uhr bringt nichts", () => {
    expect(preisOffen(2026, 0)).toBe(true);
    expect(preisOffen(2026, 2026)).toBe(false);
    expect(preisOffen(2027, 2026)).toBe(true);
    expect(preisOffen(2025, 2026)).toBe(false);
    expect(preisOffen(0, 0)).toBe(false);
  });
});
