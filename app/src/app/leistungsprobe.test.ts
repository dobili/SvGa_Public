/** Tests der Leistungsprobe (Hardwaremessung): Punkte, Median, Rechenprobe mit künstlicher Uhr. */
import { describe, expect, it } from "vitest";
import { leistungsprobe, mittlerer, punkte, rechenprobe } from "./leistungsprobe";

describe("Leistungsprobe", () => {
  it("der mittlere Wert ist der Median", () => {
    expect(mittlerer([5, 1, 3])).toBe(3);
    expect(mittlerer([])).toBe(0);
  });

  it("Punkte sind Arbeit je Millisekunde, ohne Dauer null", () => {
    expect(punkte(100, 50)).toBe(2);
    expect(punkte(100, 0)).toBe(0);
  });

  it("die Rechenprobe misst mit der gegebenen Uhr und rechnet wirklich", () => {
    let jetzt = 0;
    // Jeder Aufruf der Uhr vergeht 10 ms: Start und Ende eines Durchgangs ergeben 10 ms.
    const dauer = rechenprobe(() => (jetzt += 10));
    expect(dauer).toBe(10);
  });

  it("ohne Leinwand (Test) fehlen die Grafikwerte, die Rechenwerte stehen", () => {
    const ergebnis = leistungsprobe();
    expect(ergebnis.rechenMs).toBeGreaterThan(0);
    expect(ergebnis.rechenPunkte).toBeGreaterThan(0);
    expect(ergebnis.grafikPunkte).toBeNull();
  });
});
