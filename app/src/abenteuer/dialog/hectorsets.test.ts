/**
 * Hectors Tischsets (maple-falls-diner.ink, Auftrag F, 5.12.2026): Mit Buch und fälligen Karten
 * bietet Hector die Rätsel an; ohne Buch (Chessfare allein, `buchraetsel` = −1) fällt kein Wort
 * davon; ist nichts fällig (0), sagt er freundlich, dass gerade nichts ansteht.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "./geschichte";

const DATEI = new URL(
  "../../../../inhalte/abenteuer/dialoge/de/maple-falls-diner.ink",
  import.meta.url,
);
const RUNDE = "mapleFalls.hectorSets";

const quelle =
  new Compiler(readFileSync(DATEI, "utf8"), new CompilerOptions(null, [], true))
    .Compile()
    .ToJson() ?? "";

/** Spielt ab `knoten` bis zur ersten Wahl oder zum Ende; merkt Zeilen und gestartete Runden. */
function gespraech(knoten: string, variablen: Dialogvariablen, wahl: number | null = null) {
  const runden: string[] = [];
  const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, {
    get: (_, name) =>
      name === "beginneAufgaben" ? (r: string) => runden.push(r) : () => undefined,
  });
  const geschichte = new Geschichte(quelle, wirkungen, variablen, "Kim");
  geschichte.starte(knoten);
  const zeilen: string[] = [];
  let wahlen: readonly string[] = [];
  for (let schritt = geschichte.weiter(); schritt.art !== "ende"; schritt = geschichte.weiter()) {
    if (schritt.art === "zeile") zeilen.push(schritt.zeile.text);
    if (schritt.art !== "wahl") continue;
    wahlen = schritt.wahlen;
    if (wahl === null) break;
    geschichte.waehle(wahl);
    wahl = null;
  }
  return { zeilen, wahlen, runden };
}

describe("Hectors Tischsets", () => {
  it("ohne Buch (Chessfare allein): kein Angebot, keine Runde", () => {
    const { zeilen, wahlen, runden } = gespraech("hector", { hectorGetroffen: true });
    expect(zeilen.join(" ")).not.toMatch(/Tischset|Sets von dieser Woche/);
    expect(wahlen).toEqual([]);
    expect(runden).toEqual([]);
  });

  it("Buch da, nichts fällig: ein freundlicher Satz, keine Runde", () => {
    const { zeilen, wahlen, runden } = gespraech("hector_sets", { buchraetsel: 0 });
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0]).toMatch(/alle gelöst/);
    expect(wahlen).toEqual([]);
    expect(runden).toEqual([]);
  });

  it("fällige Rätsel: Hector bietet sie an, „Die Rätsel lösen“ startet die Runde", () => {
    const angebot = gespraech("hector", { hectorGetroffen: true, buchraetsel: 2 });
    expect(angebot.zeilen.join(" ")).toMatch(/Tischset/);
    expect(angebot.wahlen).toEqual(["Die Rätsel lösen", "Nicht jetzt."]);
    expect(gespraech("hector_sets", { buchraetsel: 2 }, 0).runden).toEqual([RUNDE]);
    expect(gespraech("hector_sets", { buchraetsel: 2 }, 1).runden).toEqual([]);
  });

  it("beim ersten Treffen noch kein Angebot (erst essen)", () => {
    const { zeilen, runden } = gespraech("hector", { buchraetsel: 2 }, 0);
    expect(zeilen.join(" ")).not.toMatch(/legt dir ein Tischset/);
    expect(runden).toEqual([]);
  });

  it("danach greift Hector das Ergebnis auf", () => {
    const gut = gespraech("hector_sets_danach", { buchraetselGeloest: 2 }).zeilen.join(" ");
    const keins = gespraech("hector_sets_danach", { buchraetselGeloest: 0 }).zeilen.join(" ");
    expect(gut).toMatch(/Wie machst du das/);
    expect(keins).toMatch(/bis du wiederkommst/);
  });
});
