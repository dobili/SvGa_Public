/** Tests der Porträtsammlung: Umfang, Gruppen, frühere Kennungen, Beschreibungen, Bilddateien. */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import de from "../i18n/de.json";
import en from "../i18n/en.json";
import {
  ALTERSGRUPPEN,
  gruppeVon,
  istPortraetwahl,
  JE_GRUPPE,
  PORTRAETWAHL,
  portraetwahlAus,
} from "./portraetwahl";

const SAMMLUNG = resolve(__dirname, "../../public/gegner/sammlung");

describe("Porträtsammlung", () => {
  it("120 Porträts, je 24 in jeder Altersgruppe, Kennungen eindeutig", () => {
    expect(PORTRAETWAHL).toHaveLength(ALTERSGRUPPEN.length * JE_GRUPPE);
    for (const gruppe of ALTERSGRUPPEN) {
      expect(PORTRAETWAHL.filter((p) => p.gruppe === gruppe)).toHaveLength(JE_GRUPPE);
    }
    expect(new Set(PORTRAETWAHL.map((p) => p.kennung)).size).toBe(PORTRAETWAHL.length);
    expect(gruppeVon("bild-025")).toBe("jugendlich");
  });

  it("jedes Porträt hat eine Beschreibung in beiden Sprachen und eine Bilddatei", () => {
    const texte: Record<string, Record<string, string>> = { de, en };
    for (const { kennung } of PORTRAETWAHL) {
      for (const sprache of ["de", "en"]) {
        expect(texte[sprache]?.[`portraet.${kennung}`], `${sprache} ${kennung}`).toBeTruthy();
      }
      expect(existsSync(resolve(SAMMLUNG, `${kennung}.png`)), kennung).toBe(true);
    }
  });

  it("frühere Kennungen gehen auf dieselbe Gruppe und dasselbe Geschlecht über", () => {
    expect(portraetwahlAus("wahl-01")).toBe("bild-001");
    expect(portraetwahlAus("wahl-04")).toBe("bild-013");
    expect(portraetwahlAus("wahl-07")).toBe("bild-025");
    expect(portraetwahlAus("wahl-30")).toBe("bild-111");
    expect(portraetwahlAus("wahl-31")).toBeNull();
    expect(portraetwahlAus("lotta")).toBeNull();
    expect(istPortraetwahl("bild-120")).toBe(true);
    expect(istPortraetwahl("bild-121")).toBe(false);
  });
});
