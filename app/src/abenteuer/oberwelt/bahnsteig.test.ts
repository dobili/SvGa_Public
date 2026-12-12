/**
 * Auslösefläche am Bahnsteig von Desert Springs (Grundsatz des Autors 11.12.2026: am Zielort muss
 * klar sein, wo man stehen muss). Seit dem Befund des Autors 12.12.2026 (Foto: man fand die Stelle
 * auf dem Bahnsteig nicht) steht dort eine Fahrplantafel (29, 6); den Auslöser `bahnhof` tragen die
 * drei Felder davor (Szene `bereich` 29–31 auf Reihe 8, kartentiled.py), nicht mehr der ganze Bahnsteig.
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
    [29, 8],
    [30, 8],
    [31, 8],
  ])("vor dem Fahrplan (%i, %i) trifft der Held den Bahnhof", (x, y) => {
    const { treffer } = triffAusloeser(alle, { x, y, richtung: "oben" });
    expect(treffer?.name).toBe("bahnhof");
  });
  it.each([
    [10, 7],
    [20, 7],
  ])("neben dem Bahnsteig und am anderen Ende (%i, %i) nicht", (x, y) => {
    expect(triffAusloeser(alle, { x, y, richtung: "oben" }).treffer?.name).not.toBe("bahnhof");
  });
});
