/**
 * Tests der Verkleinerung der Radbilder (skripte/radmassstab.mjs, Befund des Autors 20.12.2026:
 * der Held wuchs beim Aufsteigen) und ihres Einbaus in den Radbogen (skripte/figurrad.mjs).
 */
import { describe, expect, it } from "vitest";
import { radfaktor, radfaktoren, verkleinere } from "../../../skripte/radmassstab.mjs";

const KANAELE = 4;

/** Ein Rohbild: oben eine rote, unten eine schwarze deckende Hälfte, Rand durchsichtig. */
function probe(groesse: number): Buffer {
  const daten = Buffer.alloc(groesse * groesse * KANAELE);
  for (let y = 2; y < groesse - 2; y++) {
    for (let x = 2; x < groesse - 2; x++) {
      const i = (y * groesse + x) * KANAELE;
      daten[i] = y < groesse / 2 ? 200 : 20;
      daten[i + 3] = 255;
    }
  }
  return daten;
}

describe("radmassstab", () => {
  it("verkleinert auf die gerundete Größe und behält nur Farben des Rohbilds", () => {
    const klein = verkleinere(probe(48), 48, 48, 0.81);
    expect([klein.breite, klein.hoehe]).toEqual([39, 39]);
    const farben = new Set<string>();
    for (let i = 0; i < klein.daten.length; i += KANAELE) {
      expect([0, 255]).toContain(klein.daten[i + 3]);
      if (klein.daten[i + 3]) farben.add(`${klein.daten[i]},${klein.daten[i + 1]}`);
    }
    expect([...farben].sort()).toEqual(["20,0", "200,0"]);
  });

  it("lässt Bilder ohne Faktor oder mit Faktor ab 1 unverändert", () => {
    const roh = probe(32);
    expect(verkleinere(roh, 32, 32, 1).daten).toBe(roh);
    expect(verkleinere(roh, 32, 32, 1.2).breite).toBe(32);
  });

  it("liest die Faktoren je Figur, Zustand und Richtung; fehlt einer, gilt 1", () => {
    const tabelle = { "held-0": { radfahren: { east: 0.8 } } };
    expect(radfaktor(tabelle, "held-0", "radfahren", "east")).toBe(0.8);
    expect(radfaktor(tabelle, "held-0", "radaufsteigen", "east")).toBe(1);
    expect(radfaktor(tabelle, "niemand", "radfahren", "east")).toBe(1);
  });

  it("verkleinert zurzeit niemanden: der Maßstab folgt dem Kopf (23.12.2026)", () => {
    expect(radfaktoren()).toEqual({});
  });
});
