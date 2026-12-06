// Lesen des Speicherbereichs der Erfolge (6.12.2026): Ungültiges fällt weg, Doppeltes einmal.
import { describe, expect, it } from "vitest";
import { LEERER_ERFOLGSSTAND } from "../abenteuer/schnittstelle/erfolge";
import { erfolgsstandAus } from "./abenteuererfolgeLesen";

describe("erfolgsstandAus", () => {
  it("gibt für Fehlendes und Falsches den leeren Stand", () => {
    expect(erfolgsstandAus(undefined)).toEqual(LEERER_ERFOLGSSTAND);
    expect(erfolgsstandAus("kaputt")).toEqual(LEERER_ERFOLGSSTAND);
  });

  it("behält gültige Einträge einmal und lässt ungültige weg", () => {
    const roh = {
      erreicht: [
        { kennung: "ersterSieg", erreicht: "2026-12-06T10:00:00.000Z" },
        { kennung: "ersterSieg", erreicht: "2026-12-07T10:00:00.000Z" },
        { kennung: 3, erreicht: "x" },
        "ersteNadel",
      ],
      kartenGesehen: ["fingerzeig", "fingerzeig", 5],
    };
    expect(erfolgsstandAus(roh)).toEqual({
      erreicht: [{ kennung: "ersterSieg", erreicht: "2026-12-06T10:00:00.000Z" }],
      kartenGesehen: ["fingerzeig"],
    });
  });
});
