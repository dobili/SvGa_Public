/**
 * Tests der Stärkestaffel der Variantenbots (variantenstaerke.ts) und der Sonderformen
 * (abenteuer/varianten/botwahl.ts): monoton in der Elo, ohne große Sprünge, Ränder begrenzt.
 *
 * Warum: Die Staffel ist gemessen (docs/MESSUNG_VARIANTENBOTS.md). Eine spätere Änderung an den
 * Stützpunkten darf die Reihenfolge der Stufen nicht umdrehen: Ein Bot mit höherer Elo sucht nie
 * flacher und wählt nie breiter als ein schwächerer.
 * Abhängigkeiten: variantenstaerke.ts, abenteuer/varianten/botwahl.ts.
 */
import { describe, expect, it } from "vitest";
import {
  botstilFuer,
  spieltAnfaengerzug,
  STAFFEL_SONDERFORMEN,
} from "../../abenteuer/varianten/botwahl";
import {
  ALLE_ZUEGE,
  GRUNDLEITER,
  grundleiter,
  leiterstufe,
  VARIANTENSKALEN,
  variantengrundschicht,
  waehleVariantenzug,
} from "./variantenstaerke";

/** Elo-Zahlen von 100 bis 3200 in Schritten von 50. */
const SCHRITT = 50;
const ELOS = Array.from({ length: 63 }, (_, i) => 100 + i * SCHRITT);
/** Größter erlaubter Sprung von tau zwischen zwei Nachbarn der Grundleiter im Abstand von 50. */
const HOECHSTER_TAU_FAKTOR = 2;

/** Ohne Zufallsanteil, nur der Kern. */
const nurKern = (tau: number) => ({ tau, zufallsanteil: 0 });
/** Die gemessenen Varianten und eine ohne eigene Skala (nimmt die des Hügels). */
const VARIANTEN = [...Object.keys(VARIANTENSKALEN), "ohneSkala"];

describe("Grundschicht der Variantenbots", () => {
  it("je Variante: mehr Elo heißt nie flacher, nie breiter, nie mehr Zufall", () => {
    for (const v of VARIANTEN) {
      for (let i = 1; i < ELOS.length; i++) {
        const vorher = variantengrundschicht(ELOS[i - 1] as number, v);
        const jetzt = variantengrundschicht(ELOS[i] as number, v);
        expect(jetzt.tiefe).toBeGreaterThanOrEqual(vorher.tiefe);
        expect(jetzt.tiefe - vorher.tiefe).toBeLessThanOrEqual(1);
        expect(jetzt.tau).toBeLessThanOrEqual(vorher.tau);
        expect(jetzt.zufallsanteil).toBeLessThanOrEqual(vorher.zufallsanteil);
      }
    }
  });

  it("die Grundleiter springt nicht: tau höchstens Faktor 2 je 50 Stufen", () => {
    for (let i = 1; i < ELOS.length; i++) {
      const vorher = grundleiter(ELOS[i - 1] as number);
      const jetzt = grundleiter(ELOS[i] as number);
      expect(vorher.tau / jetzt.tau).toBeLessThan(HOECHSTER_TAU_FAKTOR);
    }
  });

  it("Skalen steigen in beiden Spalten, Leiter trifft ihre Punkte, Ränder halten", () => {
    for (const skala of Object.values(VARIANTENSKALEN)) {
      for (let i = 1; i < skala.length; i++) {
        expect(skala[i]?.[0]).toBeGreaterThan(skala[i - 1]?.[0] ?? 0);
        expect(skala[i]?.[1]).toBeGreaterThan(skala[i - 1]?.[1] ?? 0);
      }
    }
    for (const [stufe, tiefe, tau, zufallsanteil] of GRUNDLEITER) {
      expect(grundleiter(stufe)).toMatchObject({ tiefe, zufallsanteil });
      expect(grundleiter(stufe).tau).toBeCloseTo(tau, 6);
    }
    expect(grundleiter(-100)).toEqual(grundleiter(0));
    expect(grundleiter(5000)).toEqual(grundleiter(3000));
    expect(leiterstufe(0, "atomic")).toBe(0);
    expect(grundleiter(500).breite).toBe(ALLE_ZUEGE);
    expect(grundleiter(3000).breite).toBeLessThan(ALLE_ZUEGE);
  });

  it("unten wirklich schwach: bis 500 Elo spielt jeder Bot einen Teil seiner Züge zufällig", () => {
    for (const v of VARIANTEN) {
      expect(variantengrundschicht(400, v).zufallsanteil).toBeGreaterThan(0);
      expect(variantengrundschicht(1300, v).zufallsanteil).toBe(0);
    }
  });

  it("wählt mit Zufall 0 den besten Zug, ein Matt zählt über jedem Wert", () => {
    const kandidaten = [
      { zug: "e2e4", wert: { cp: 30 } },
      { zug: "d1h5", wert: { matt: 2 } },
      { zug: "a2a3", wert: { cp: -400 } },
    ];
    expect(waehleVariantenzug(kandidaten, nurKern(1), () => 0)).toBe("d1h5");
    expect(waehleVariantenzug([], nurKern(1), () => 0)).toBeNull();
  });

  it("bleibt auf kleinem tau fast immer beim besten, auf großem nicht; Zufallsanteil wählt gleich", () => {
    const kandidaten = [
      { zug: "a", wert: { cp: 0 } },
      { zug: "b", wert: { cp: -300 } },
    ];
    const zaehle = (schicht: { tau: number; zufallsanteil: number }) =>
      Array.from({ length: 100 }, (_, i) => i / 100).filter(
        (z) => waehleVariantenzug(kandidaten, schicht, () => z) === "b",
      ).length;
    expect(zaehle(nurKern(0.05))).toBeLessThan(5);
    expect(zaehle(nurKern(100))).toBeGreaterThan(40);
    // Zufall 0,3 unter dem Anteil 0,5: dann gleich verteilt, 0,3 · 2 → Index 0 („a“).
    expect(waehleVariantenzug(kandidaten, { tau: 0.05, zufallsanteil: 0.5 }, () => 0.3)).toBe("a");
    expect(waehleVariantenzug(kandidaten, { tau: 0.05, zufallsanteil: 0.5 }, () => 0.6)).toBe("a");
  });
});

describe("Staffel der Sonderformen (Ente, Tandem, Nebel)", () => {
  it("monoton: mehr Elo heißt tiefer, enger, weniger Anfängerzüge", () => {
    for (let i = 1; i < ELOS.length; i++) {
      const vorher = botstilFuer(ELOS[i - 1] as number);
      const jetzt = botstilFuer(ELOS[i] as number);
      expect(jetzt.tiefe ?? 0).toBeGreaterThanOrEqual(vorher.tiefe ?? 0);
      expect(jetzt.spielraumCp).toBeLessThanOrEqual(vorher.spielraumCp);
      expect(jetzt.zufallsanteil ?? 0).toBeLessThanOrEqual(vorher.zufallsanteil ?? 0);
      expect(jetzt.varianten).toBeLessThanOrEqual(vorher.varianten);
    }
  });

  it("trifft die Stützpunkte, begrenzt die Ränder", () => {
    for (const [elo, varianten, spielraumCp, tiefe, anteil] of STAFFEL_SONDERFORMEN) {
      expect(botstilFuer(elo)).toMatchObject({
        varianten,
        spielraumCp,
        tiefe,
        zufallsanteil: anteil,
      });
    }
    const unten = STAFFEL_SONDERFORMEN[0]?.[0] ?? 0;
    expect(botstilFuer(0).spielraumCp).toBe(botstilFuer(unten).spielraumCp);
    expect(botstilFuer(4000).zufallsanteil).toBe(0);
  });

  it("Anfängerzug nur mit Anteil, und dann nach dem Zufall", () => {
    expect(spieltAnfaengerzug({ varianten: 1, spielraumCp: 0, zufall: () => 0 })).toBe(false);
    const stil = { varianten: 1, spielraumCp: 0, zufallsanteil: 0.3 };
    expect(spieltAnfaengerzug({ ...stil, zufall: () => 0.1 })).toBe(true);
    expect(spieltAnfaengerzug({ ...stil, zufall: () => 0.5 })).toBe(false);
  });
});
