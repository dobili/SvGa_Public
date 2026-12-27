/** Tests für das Satzgedächtnis: kein Satz kommt wieder, solange es andere gibt. */
import { describe, expect, it } from "vitest";
import { abenteuerstandAus } from "../../speicher/abenteuerstandLesen";
import { frischerSatz, mitSatz, SAETZE_GEMERKT } from "./satzgedaechtnis";
import { leererAbenteuerstand } from "./spielstand";

const STAND = leererAbenteuerstand(new Date("2026-12-27T08:00:00Z"), "Kim", null, false);

describe("Satzgedächtnis", () => {
  it("nimmt den ersten neuen Satz, sonst den ältesten", () => {
    expect(frischerSatz(["a", "b", "c"], [])).toBe("a");
    expect(frischerSatz(["a", "b", "c"], ["a"])).toBe("b");
    expect(frischerSatz(["a", "b", "c"], ["c", "a", "b"])).toBe("c");
    expect(frischerSatz([], ["a"])).toBeNull();
  });

  it("merkt höchstens 30 Sätze, jeden einmal, und beginnt ohne Feld leer", () => {
    let stand = STAND;
    expect(stand.gezeigteSaetze).toBeUndefined();
    for (let i = 0; i < SAETZE_GEMERKT + 5; i++) stand = mitSatz(stand, `s${i}`);
    stand = mitSatz(stand, "s10");
    expect(stand.gezeigteSaetze).toHaveLength(SAETZE_GEMERKT);
    expect(stand.gezeigteSaetze?.at(-1)).toBe("s10");
    expect(stand.gezeigteSaetze).not.toContain("s0");
  });

  it("übersteht das Speichern; ein älterer Stand ohne Feld bleibt lesbar", () => {
    const lies = (stand: unknown) => abenteuerstandAus(JSON.parse(JSON.stringify(stand)));
    expect(lies(mitSatz(STAND, "a"))?.gezeigteSaetze).toEqual(["a"]);
    expect(lies(STAND)).not.toBeNull();
    expect(lies(STAND)?.gezeigteSaetze).toBeUndefined();
    expect(lies({ ...STAND, gezeigteSaetze: 7 })?.gezeigteSaetze).toBeUndefined();
  });
});
