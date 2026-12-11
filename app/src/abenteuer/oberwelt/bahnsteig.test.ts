/**
 * Auslösefläche am Bahnsteig von Desert Springs (Grundsatz des Autors 11.12.2026: am Zielort muss
 * klar sein, wo man stehen muss). Vorher erschien „Ansehen“ nur an einer Stelle; jetzt trägt jedes
 * Pflasterfeld des Bahnsteigs den Auslöser `bahnhof` (Szene `bereich`, kartentiled.py).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { liesAusloeser, triffAusloeser, type Tiledobjekt } from "./ausloeserebene";

const KACHEL = 16;
const KARTE = new URL(
  "../../../../inhalte/abenteuer/karten/desert-springs-aussen.json",
  import.meta.url,
);

function ausloeserDerKarte() {
  const karte = JSON.parse(readFileSync(KARTE, "utf8")) as {
    layers: { name: string; objects?: Tiledobjekt[] }[];
  };
  const ebene = karte.layers.find((e) => e.name === "ausloeser");
  return liesAusloeser(ebene?.objects ?? [], KACHEL);
}

describe("Bahnsteig Desert Springs", () => {
  const alle = ausloeserDerKarte();
  it.each([
    [19, 6],
    [25, 8],
    [36, 7],
  ])("auf dem Bahnsteig (%i, %i) trifft der Held den Bahnhof", (x, y) => {
    const { treffer } = triffAusloeser(alle, { x, y, richtung: "oben" });
    expect(treffer?.name).toBe("bahnhof");
  });
  it("neben dem Bahnsteig nicht", () => {
    expect(triffAusloeser(alle, { x: 10, y: 7, richtung: "oben" }).treffer?.name).not.toBe(
      "bahnhof",
    );
  });
});
