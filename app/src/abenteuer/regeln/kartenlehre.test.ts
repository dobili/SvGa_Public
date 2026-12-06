/**
 * Tests der Regeln der Kartenlehre (regeln/kartenlehre.ts): Lehre beim allerersten Spielen, nur
 * mit Ambrose, einmal je Spielstand; Hinweis auf den Langdruck nur bei der ersten.
 */
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { lehreVorWirkung, mitErklaerterKarte, mitLanghinweis } from "./kartenlehre";

const FINGERZEIG = { kennung: "fingerzeig" };

describe("Kartenlehre", () => {
  it("erklärt beim allerersten Spielen, solange Ambrose da ist", () => {
    expect(lehreVorWirkung({}, FINGERZEIG, true)).toBe(true);
    expect(lehreVorWirkung({ erklaerteKarten: ["fingerzeig"] }, FINGERZEIG, true)).toBe(false);
  });

  it("wartet ohne Ambrose", () => {
    expect(lehreVorWirkung({}, FINGERZEIG, false)).toBe(false);
  });

  it("merkt sich jede Sorte einmal", () => {
    const stand = { erklaerteKarten: ["fingerzeig"] } as unknown as Abenteuerstand;
    const neu = mitErklaerterKarte(stand, "waage");
    expect(neu.erklaerteKarten).toEqual(["fingerzeig", "waage"]);
    expect(mitErklaerterKarte(neu, "waage")).toBe(neu);
  });

  it("zeigt den Hinweis auf den Langdruck nur bei der ersten Lehre", () => {
    expect(mitLanghinweis({})).toBe(true);
    expect(mitLanghinweis({ erklaerteKarten: ["fingerzeig"] })).toBe(false);
  });
});
