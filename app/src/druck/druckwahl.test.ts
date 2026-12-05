/**
 * Tests der Auswahl der Druckansicht (Funktion C): Wert lesen und schreiben, Seiten aufteilen.
 */
import { describe, expect, it } from "vitest";
import { aufSeiten, druckwert, grundwahl, leseDruckwert, spaltenJeSeite } from "./druckwahl";

describe("Auswahl der Druckansicht", () => {
  it("liest die Werte der Einstiege", () => {
    expect(leseDruckwert("abbildungen:5")).toMatchObject({
      quelle: "abbildungen",
      kapitel: 5,
      abschnitt: null,
      jeSeite: 6,
      loesungen: true,
    });
    expect(leseDruckwert("abbildungen:5:5.2").abschnitt).toBe("5.2");
    expect(leseDruckwert("uebungen:7")).toMatchObject({
      quelle: "uebungen",
      kapitel: 7,
      jeSeite: 4,
    });
    expect(leseDruckwert("taktik:spiess")).toMatchObject({
      quelle: "taktik",
      thema: "spiess",
      anzahl: 12,
    });
  });

  it("fällt bei Unbekanntem auf sichere Werte zurück", () => {
    expect(leseDruckwert(null)).toEqual(grundwahl("abbildungen"));
    expect(leseDruckwert("abbildungen:13")).toEqual(grundwahl("abbildungen"));
    expect(leseDruckwert("quatsch:5")).toEqual(grundwahl("abbildungen"));
    expect(leseDruckwert("taktik:gabel").thema).toBe("gemischt");
    // Ein Abschnitt aus einem anderen Kapitel gilt nicht: das ganze Kapitel.
    expect(leseDruckwert("abbildungen:5:6.2").abschnitt).toBeNull();
    expect(leseDruckwert("uebungen:5:5.2").abschnitt).toBeNull();
  });

  it("schreibt den Wert so, dass er wieder dieselbe Auswahl ergibt", () => {
    for (const wert of ["abbildungen:5", "abbildungen:5:5.2", "uebungen:0", "taktik:fesselung"]) {
      expect(druckwert(leseDruckwert(wert))).toBe(wert);
    }
  });

  it("teilt auf Seiten auf und wählt die Spalten", () => {
    const vierzehn = Array.from({ length: 14 }, (_, i) => i);
    expect(aufSeiten(vierzehn, 6).map((s) => s.length)).toEqual([6, 6, 2]);
    expect(aufSeiten([], 6)).toEqual([]);
    expect(spaltenJeSeite(4)).toBe(2);
    expect(spaltenJeSeite(6)).toBe(2);
    expect(spaltenJeSeite(9)).toBe(3);
  });
});
