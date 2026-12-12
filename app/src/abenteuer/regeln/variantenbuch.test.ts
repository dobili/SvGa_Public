/**
 * Tests für regeln/variantenbuch.ts (Wunsch des Autors 12.12.2026, Varianten sichtbar machen):
 * neu gelernt erkennen, Ort und Lehrer beim ersten Mal merken, Liste fürs Tagebuch. Dazu: Jede
 * Variable gibt es in einem Dialog, jede Variante hat Name und Regel in beiden Sprachen.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import en from "../../../../inhalte/abenteuer/texte/en.json";
import { gelernteVarianten, mitLernort, neuGelernt, VARIANTEN } from "./variantenbuch";

const DIALOGE = join(__dirname, "../../../../inhalte/abenteuer/dialoge/de");
const BELL = { ort: "ort.wegSummitCrossroads.name", lehrer: "figur.bell.name" };

describe("Gelernte Schachvarianten", () => {
  it("erkennt neu Gelerntes, nicht schon Gelerntes", () => {
    const neu = neuGelernt(
      { varianteDreischachGelernt: true },
      { varianteDreischachGelernt: true, varianteAtomschachGelernt: true },
    );
    expect(neu.map((v) => v.kennung)).toEqual(["atomschach"]);
    expect(neuGelernt({}, {})).toEqual([]);
  });

  it("merkt Ort und Lehrer beim ersten Mal und behält sie", () => {
    const atom = VARIANTEN.filter((v) => v.kennung === "atomschach");
    const einmal = mitLernort({ varianteAtomschachGelernt: true }, atom, BELL);
    const nochmal = mitLernort(einmal, atom, { ort: "ort.anders.name", lehrer: "" });
    const [v] = gelernteVarianten(nochmal);
    expect(v).toEqual({
      kennung: "atomschach",
      name: "variante.atomschach.name",
      regel: "variante.atomschach.regel",
      ...BELL,
    });
  });

  it("alte Spielstände ohne Ort: Variante steht da, Ort und Lehrer leer", () => {
    const [v] = gelernteVarianten({ varianteTandemGelernt: true });
    expect(v?.ort).toBe("");
    expect(v?.lehrer).toBe("");
  });

  it("jede Variable setzt ein Dialog, jede Variante hat Name und Regel (de, en)", () => {
    const ink = readdirSync(DIALOGE)
      .filter((d) => d.endsWith(".ink"))
      .map((d) => readFileSync(join(DIALOGE, d), "utf8"))
      .join("\n");
    const texte = [de, en] as readonly Readonly<Record<string, string>>[];
    for (const v of VARIANTEN) {
      expect(ink, v.variable).toMatch(new RegExp(`~\\s*${v.variable}\\s*=\\s*true`));
      for (const t of texte) {
        expect(t[`variante.${v.kennung}.name`], v.kennung).toBeTruthy();
        expect(t[`variante.${v.kennung}.regel`], v.kennung).toBeTruthy();
      }
    }
  });
});
