/** Tests: welche Dialoge ein Ort braucht (ortsvorrat.ts, N58), an den echten Orten. */
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import orte from "../../../../inhalte/abenteuer/orte.json";
import { ortsdialoge } from "./ortsvorrat";

const DIALOGE = new Set(
  readdirSync("../inhalte/abenteuer/dialoge/de").map((d) => d.replace(/\.ink$/, "")),
);

describe("Dialoge eines Orts", () => {
  it("nennt jede Datei je Sprache einmal", () => {
    const ort = {
      figuren: [{ dialog: "riverton-aussen.buck" }, { dialog: "riverton-aussen.pops" }],
    };
    expect(ortsdialoge(ort, "en")).toEqual([
      "dialoge/en/riverton-aussen.json",
      "dialoge/de/riverton-aussen.json",
    ]);
    expect(ortsdialoge(ort, "de")).toEqual(["dialoge/de/riverton-aussen.json"]);
  });

  it("findet in jedem Ort mindestens einen Dialog, der wirklich im Spiel ist", () => {
    for (const ort of orte.orte) {
      const da = ortsdialoge(ort, "de").filter((p) =>
        DIALOGE.has(p.slice("dialoge/de/".length, -5)),
      );
      expect(da, ort.kennung).not.toEqual([]);
    }
  });
});
