/**
 * Tests der Kartenvorstellung (regeln/kartenvorstellung.ts): neue Sorten, Altbestand, Merken.
 */
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { mitAltbestand, mitVorgestellterKarte, neueKarten } from "./kartenvorstellung";

const karte = (kennung: string, erhalten: string, anzahl = 1) => ({ kennung, anzahl, erhalten });
const stand = (teil: Partial<Abenteuerstand>) => ({ karten: [], ...teil }) as Abenteuerstand;

describe("Kartenvorstellung", () => {
  it("nennt neue Sorten in der Reihenfolge des Erhalts", () => {
    const s = stand({
      karten: [karte("waage", "2026-12-07T10:00"), karte("fingerzeig", "2026-12-07T09:00")],
      vorgestellteKarten: [],
    });
    expect(neueKarten(s)).toEqual(["fingerzeig", "waage"]);
    expect(neueKarten(mitVorgestellterKarte(s, "fingerzeig"))).toEqual(["waage"]);
  });

  it("übernimmt ältere Stände still und zeigt erst die nächste neue Karte", () => {
    const alt = stand({ karten: [karte("fingerzeig", "2026-12-01")] });
    expect(neueKarten(alt)).toEqual([]);
    const uebernommen = mitAltbestand(alt);
    expect(uebernommen.vorgestellteKarten).toEqual(["fingerzeig"]);
    const neu = { ...uebernommen, karten: [...uebernommen.karten, karte("waage", "2026-12-07")] };
    expect(neueKarten(neu)).toEqual(["waage"]);
  });

  it("merkt jede Sorte nur einmal und übergeht verbrauchte Karten", () => {
    const s = stand({ karten: [karte("tee", "2026-12-07", 0)], vorgestellteKarten: ["waage"] });
    expect(neueKarten(s)).toEqual([]);
    expect(mitVorgestellterKarte(s, "waage")).toBe(s);
  });
});
