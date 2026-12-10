/** Tests der gespiegelten Wiederholung (anbindung/spiegelung.ts, 10.12.2026). */
import { describe, expect, it } from "vitest";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { gespiegelterAuftrag, spiegelduelleAus, versucheBisher } from "./spiegelung";

const FEN = "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1";
const AUFTRAG = {
  begegnung: "mapleFalls.skaterJo",
  farbe: "white",
  startstellung: { art: "fen", fen: FEN },
} as unknown as Partieauftrag;
const LISTE = spiegelduelleAus({ duelle: ["mapleFalls.skaterJo", 3] });

describe("gespiegelterAuftrag", () => {
  it("Versuch 1 wie im Buch, Versuch 2 gespiegelt, Versuch 3 wieder wie im Buch", () => {
    expect(gespiegelterAuftrag(AUFTRAG, LISTE, 0)).toBe(AUFTRAG);
    const zwei = gespiegelterAuftrag(AUFTRAG, LISTE, 1);
    expect(zwei.farbe).toBe("black");
    expect(zwei.startstellung).toEqual({ art: "fen", fen: "4k3/4p3/8/8/8/8/8/4K3 b - - 0 1" });
    expect(gespiegelterAuftrag(AUFTRAG, LISTE, 2)).toBe(AUFTRAG);
  });

  it("nur Duelle der Liste und nur aufgelöste Stellungen", () => {
    const fremd = { ...AUFTRAG, begegnung: "desertSprings.buck" };
    expect(gespiegelterAuftrag(fremd, LISTE, 1)).toBe(fremd);
    const buch = { ...AUFTRAG, startstellung: { art: "abbildung", nummer: "1.21" } };
    expect(gespiegelterAuftrag(buch as Partieauftrag, LISTE, 1)).toBe(buch);
    expect(spiegelduelleAus(null).size).toBe(0);
  });
});

describe("versucheBisher", () => {
  it("zählt die Partien der Begegnung im Protokoll", () => {
    const eintrag = (kennung: string) => ({ ergebnis: { kennung } });
    const stand = {
      protokoll: [
        eintrag("mapleFalls.skaterJo#a"),
        eintrag("x#b"),
        eintrag("mapleFalls.skaterJo#c"),
      ],
    } as unknown as Abenteuerstand;
    expect(versucheBisher(stand, "mapleFalls.skaterJo")).toBe(2);
  });
});
