/** Tests der Gesprächsruhe (oberwelt/gespraechsruhe.ts). */
import { describe, expect, it } from "vitest";
import { imGespraech, setzeImGespraech } from "./gespraechsruhe";

describe("Gesprächsruhe", () => {
  it("gilt je Szene, bis sie aufgehoben wird", () => {
    const a = {};
    const b = {};
    setzeImGespraech(a, true);
    expect(imGespraech(a)).toBe(true);
    expect(imGespraech(b)).toBe(false);
    setzeImGespraech(a, false);
    expect(imGespraech(a)).toBe(false);
  });
});
