/** Tests der Ruhe ohne Tipp (useKurzsperre.ts, Ruhezaehler): Aktseite und Abspann. */
import { describe, expect, it } from "vitest";
import { Ruhezaehler } from "./useKurzsperre";

/** Zeiten der Takte → beim wievielten ist Ruhe (0: nie)? */
function ruheNach(zeiten: readonly number[], z = new Ruhezaehler(0)): number {
  return zeiten.findIndex((t) => z.takt(t)) + 1;
}
const TAKTE = [100, 200, 300, 400, 500, 600, 700];

describe("Ruhezaehler", () => {
  it("ist nach sechs Takten ohne Tipp frei; ein Tipp beginnt von vorn", () => {
    expect(ruheNach(TAKTE)).toBe(6);
    const z = new Ruhezaehler(0);
    expect(ruheNach(TAKTE.slice(0, 5), z)).toBe(0);
    z.tipp();
    expect(ruheNach([600, 700, 800, 900, 1000, 1100], z)).toBe(6);
  });

  it("gibt nach einem Stillstand nicht sofort frei: Der nachgeholte Tipp kommt noch davor", () => {
    const z = new Ruhezaehler(0);
    expect(ruheNach([100, 200, 300, 400, 500, 1300], z)).toBe(0);
    z.tipp(); // stand seit dem Stillstand an
    expect(z.takt(1400)).toBe(false);
  });

  it("wird auch frei, wenn jeder Takt zu spät kommt", () => {
    expect(ruheNach(Array.from({ length: 20 }, (_, i) => (i + 1) * 300))).toBe(12);
  });
});
