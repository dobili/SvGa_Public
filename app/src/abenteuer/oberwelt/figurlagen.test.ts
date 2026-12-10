/** Tests des Speichers der Figurenlagen (figurlagen.ts, Durchläufe 9.12.2026, S5 Punkt 5). */
import { describe, expect, it } from "vitest";
import { behalteNurKarte, lagenAuf, merkeLage, vergissLage } from "./figurlagen";

const HUETTE = "summitCity.huette";
const MAMA = { wer: "mutterHuette", feld: { x: 6, y: 6 }, liegt: false, sitzt: "rechts" as const };

describe("Gemerkte Figurenlagen", () => {
  it("merkt die letzte Lage je Figur und Karte", () => {
    merkeLage(HUETTE, { wer: "mutterHuette", feld: { x: 6, y: 7 }, liegt: false });
    merkeLage(HUETTE, MAMA);
    expect(lagenAuf(HUETTE)).toEqual([MAMA]);
  });

  it("vergisst eine gegangene Figur", () => {
    merkeLage(HUETTE, { wer: "victorHuette", feld: { x: 9, y: 4 }, liegt: false });
    vergissLage(HUETTE, "victorHuette");
    expect(lagenAuf(HUETTE).map((l) => l.wer)).toEqual(["mutterHuette"]);
  });

  it("vergisst andere Karten, sobald eine neue aufgebaut wird", () => {
    merkeLage("ghostTown.saloon", { wer: "victorSaloon", feld: { x: 3, y: 3 }, liegt: false });
    behalteNurKarte(HUETTE);
    expect(lagenAuf("ghostTown.saloon")).toEqual([]);
    expect(lagenAuf(HUETTE)).toEqual([MAMA]);
    behalteNurKarte("summitCity.aussen");
    expect(lagenAuf(HUETTE)).toEqual([]);
  });
});
