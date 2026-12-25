// Tests für heldweg.ts: Ein abgelöster Weg des Helden meldet sein Ende (Fund N78, 25.12.2026).
import { describe, expect, it } from "vitest";
import { beginneHeldweg, laufenderHeldweg } from "./heldweg";

describe("heldweg", () => {
  it("beendet den laufenden Weg, sobald ein neuer beginnt", async () => {
    const szene = {};
    const erster = beginneHeldweg(szene);
    const zweiter = beginneHeldweg(szene);
    await expect(erster.ende).resolves.toBeUndefined();
    expect([erster.gilt(), zweiter.gilt()]).toEqual([false, true]);
    // Das späte Ende des ersten lässt den zweiten laufen.
    erster.fertig();
    expect(laufenderHeldweg(szene)).toBe(zweiter.ende);
  });

  it("kennt nur den laufenden Weg der eigenen Szene", async () => {
    const [a, b] = [{}, {}];
    const weg = beginneHeldweg(a);
    expect(laufenderHeldweg(b)).toBeNull();
    weg.fertig();
    await expect(weg.ende).resolves.toBeUndefined();
    expect(laufenderHeldweg(a)).toBeNull();
  });
});
