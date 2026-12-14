/**
 * Tests zu regeln/freievarianten.ts: Ein Sieg in einer Begegnung mit Variante gibt sie für die
 * App frei, Remis und Niederlage nicht, nichts doppelt; der Rückweg schreibt es in den Stand, das
 * Lesen des Spielstands behält es.
 */
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { mitFreierVariante, varianteDerBegegnung } from "./freievarianten";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";

/** Ein Stand, so weit die Regel ihn braucht. */
const STAND = { dialogvariablen: {} } as unknown as Abenteuerstand;

describe("freie Varianten aus dem Spiel", () => {
  it("ein Sieg gibt die Variante frei, einmal", () => {
    const einmal = mitFreierVariante(STAND, "dreischach", "sieg");
    expect(einmal.freieVarianten).toEqual(["dreischach"]);
    expect(mitFreierVariante(einmal, "dreischach", "sieg")).toBe(einmal);
    expect(mitFreierVariante(einmal, "drache", "sieg").freieVarianten).toEqual([
      "dreischach",
      "drache",
    ]);
  });

  it("Remis, Niederlage, Abbruch und Partien ohne Variante geben nichts frei", () => {
    for (const ausgang of ["remis", "niederlage", "abgebrochen"] as const) {
      expect(mitFreierVariante(STAND, "atomschach", ausgang)).toBe(STAND);
    }
    expect(mitFreierVariante(STAND, null, "sieg")).toBe(STAND);
  });

  it("findet die Variante der Begegnung in den Spieldaten", () => {
    const daten = {
      begegnungen: [{ kennung: "a", variante: "koenigsrennen" }, { kennung: "b" }],
    } as unknown as Spieldaten;
    expect(varianteDerBegegnung(daten, "a")).toBe("koenigsrennen");
    expect(varianteDerBegegnung(daten, "b")).toBeNull();
    expect(varianteDerBegegnung(daten, "c")).toBeNull();
  });
  it("übersteht das Speichern und Lesen des Spielstands", () => {
    const leer = leererAbenteuerstand(new Date("2026-12-14"), "Kim", null, false);
    expect(leer.freieVarianten).toBeUndefined();
    const frei = mitFreierVariante(leer, "drache", "sieg");
    const gelesen = abenteuerstandAus(JSON.parse(JSON.stringify(frei)) as unknown);
    expect(gelesen?.freieVarianten).toEqual(["drache"]);
    const kaputt = abenteuerstandAus({ ...frei, freieVarianten: [3, "a"] } as unknown);
    expect(kaputt?.freieVarianten).toEqual(["a"]);
  });
});
