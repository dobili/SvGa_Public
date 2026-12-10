/**
 * Tests für vorstellung.ts: Ein Knoten, der nur erzählt und schwenkt, ist eine Vorstellung; eine
 * Wahl, eine gesetzte Variable, eine Wirkung, ein bleibender Tag (#uhr) oder ein Knoten, auf den
 * eine Quest wartet, machen ihn zu mehr.
 */
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { nurVorstellung } from "./vorstellung";

/** Wie riverton-aussen.ankunft_zu_fuss, gekürzt. */
const INK = `
EXTERNAL setzeSzene(kennung)
VAR gesehen = false
=== ankunft ===
{gesehen:
    Der Feldweg endet am Bahnhof. #sprecher:erzaehler #schwenk:bahnhof
    -> END
}
~ gesehen = true
Riverton riecht nach Regen. #sprecher:erzaehler
-> END
=== mit_uhr ===
Es wird Abend. #sprecher:erzaehler #uhr:abend
-> END
=== mit_wahl ===
+ [Weiter.]
    -> END
=== mit_wirkung ===
~ setzeSzene("akt2")
Ein Anruf. #sprecher:erzaehler
-> END
`;

const JSON_TEXT = new Compiler(INK, new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
const KEINE = new Set<string>();
const probe = (knoten: string, v: Record<string, boolean> = {}, quests = KEINE) =>
  nurVorstellung(JSON_TEXT, { datei: "ort", knoten }, v, "Kim", quests);

describe("nurVorstellung", () => {
  it("zweites Ankommen: nur eine Zeile mit Schwenk → Vorstellung", () => {
    expect(probe("ankunft", { gesehen: true })).toBe(true);
  });

  it("erstes Ankommen setzt eine Variable → mehr als eine Vorstellung", () => {
    expect(probe("ankunft", { gesehen: false })).toBe(false);
  });

  it("bleibende Tags, Wahlen und Wirkungen machen ihn zu mehr", () => {
    expect(probe("mit_uhr")).toBe(false);
    expect(probe("mit_wahl")).toBe(false);
    expect(probe("mit_wirkung")).toBe(false);
  });

  it("ein Knoten, auf den eine Quest wartet, läuft immer", () => {
    expect(probe("ankunft", { gesehen: true }, new Set(["ort.ankunft"]))).toBe(false);
  });

  it("unbekannter Knoten → keine Vorstellung (der Dialog meldet den Fehler)", () => {
    expect(probe("gibt_es_nicht")).toBe(false);
  });
});
