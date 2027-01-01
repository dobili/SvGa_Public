/** Tests für regeln/umzug.ts: {rivale} geht vom Turniertisch zum Fanshop, statt zur Tür hinaus und herein. */
import { describe, expect, it } from "vitest";
import type { Aufstellung } from "./auftritt";
import { umzuege } from "./umzug";

const figur = (kennung: string, name: string, sprite: string) => ({
  kennung: `capitalArena.${kennung}`,
  name,
  sprite,
});
const FIGUREN = [
  figur("victorTisch", "figur.victor.name", "victor.png"),
  figur("victorFanshop", "figur.victor.name", "victor.png"),
  figur("victor", "figur.victor.name", "victor.png"),
  figur("spielerA", "figur.turnierspieler.name", "a.png"),
  figur("spielerB", "figur.turnierspieler.name", "b.png"),
];
const TISCH = { x: 17, y: 16 };
const vorher = (...namen: string[]): Aufstellung => ({
  karte: "capitalArena.halle",
  figuren: new Map(namen.map((n) => [n, TISCH])),
});

describe("umzuege", () => {
  it("dieselbe Person geht von ihrem letzten Platz zum neuen", () => {
    const u = umzuege(
      vorher("victorTisch"),
      ["victorTisch"],
      FIGUREN,
      (n) => n === "victorFanshop",
    );
    expect(u).toEqual({ start: { victorFanshop: TISCH }, alte: ["victorTisch"] });
  });

  it("verschiedene Leute mit demselben Namen ziehen nicht um", () => {
    const u = umzuege(vorher("spielerA"), ["spielerA"], FIGUREN, (n) => n === "spielerB");
    expect(u.alte).toEqual([]);
  });

  it("wer schon vorher da stand oder gar nicht kommt, zieht nicht um", () => {
    const beide = vorher("victorTisch", "victor");
    expect(umzuege(beide, ["victorTisch"], FIGUREN, (n) => n === "victor").alte).toEqual([]);
    expect(umzuege(vorher("victorTisch"), ["victorTisch"], FIGUREN, () => false).alte).toEqual([]);
    expect(umzuege(null, ["victorTisch"], FIGUREN, () => true).alte).toEqual([]);
  });
});
