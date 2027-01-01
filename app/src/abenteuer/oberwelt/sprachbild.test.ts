/** Tests der Schilder in der Sprache des Spiels (sprachbild.ts, skripte/abenteuerpaket-moebel.mjs). */
import { describe, expect, it } from "vitest";
import { mitTuerbildern, nebenbilder } from "../../../skripte/abenteuerpaket-moebel.mjs";
import { inSprache } from "./sprachbild";

type Lage = readonly [number, number, number, number];
const DEUTSCH = {
  breite: 48,
  fein: 2.5,
  bogen: "mapleFalls-1",
  rahmen: [0, 0, 120, 80] as Lage,
  sprachbild: { en: "schildEn" },
};
const ENGLISCH = { breite: 48, bogen: "mapleFalls-1", rahmen: [200, 0, 48, 32] as Lage };

describe("Schild je Sprache", () => {
  it("englisch: Bild der Sprachfassung, ohne die Feinheit des Grundbilds", () => {
    const alle = { schild: DEUTSCH, schildEn: ENGLISCH };
    const bild = inSprache<Partial<typeof DEUTSCH>>(DEUTSCH, alle, "en");
    expect(bild).toMatchObject({ breite: 48, bogen: "mapleFalls-1", rahmen: [200, 0, 48, 32] });
    expect(bild).not.toHaveProperty("fein");
  });

  it("deutsch oder ohne Fassung im Paket bleibt das Grundbild", () => {
    expect(inSprache(DEUTSCH, { schild: DEUTSCH }, "de")).toBe(DEUTSCH);
    expect(inSprache(DEUTSCH, { schild: DEUTSCH }, "en")).toBe(DEUTSCH);
    expect(inSprache(undefined, {}, "en")).toBeUndefined();
  });

  it("der Paketbau nimmt die Sprachfassung mit", () => {
    expect(nebenbilder(DEUTSCH)).toEqual(["schildEn"]);
    const alle = { schild: DEUTSCH, schildEn: ENGLISCH, anderes: {} };
    expect(Object.keys(mitTuerbildern({ schild: DEUTSCH }, alle))).toEqual(["schild", "schildEn"]);
  });
});
