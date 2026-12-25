/** Tests der Namen in der Sprache der App: Bots („Oma Erna“) und Figuren mitten im Satz. */
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { figurenname } from "../analyse/texte";
import { figurwort, ladeSprache, setzeSprache, t } from "../i18n/sprache";
import { gegnerVon } from "./gegner";

beforeAll(() => ladeSprache("en"));
afterEach(() => {
  setzeSprache("de");
});

const KNIGHT_C3 = { feld: 18, figur: { role: "knight", color: "white" } } as const;

describe("Botnamen", () => {
  it("stehen in der Sprache der App, auch bei den Spaß-Bots", () => {
    expect(gegnerVon("oma-erna")?.name).toBe("Oma Erna");
    setzeSprache("en");
    expect(gegnerVon("oma-erna")?.name).toBe("Grandma Erna");
    expect(gegnerVon("onkel-otto")?.name).toBe("Uncle Otto");
    expect(gegnerVon("herr-wolff")?.name).toBe("Mr. Wolff");
    expect(gegnerVon("kiki")?.name).toBe("Kiki");
  });
});

describe("Figurennamen im Satz", () => {
  it("sind auf Englisch klein, am Satzanfang groß; auf Deutsch immer groß", () => {
    expect(figurenname(KNIGHT_C3)).toBe("Springer c3");
    setzeSprache("en");
    expect(figurwort("q")).toBe("queen");
    expect(figurenname(KNIGHT_C3)).toBe("knight c3");
    expect(t("lap.fazit.tausch", { figur: figurenname(KNIGHT_C3) })).toMatch(/^Knight c3 is/);
    expect(t("planuebung.dein", { figur: figurenname(KNIGHT_C3) })).toBe("your knight c3");
  });
});
