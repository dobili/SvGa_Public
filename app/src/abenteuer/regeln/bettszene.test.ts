// Tests zu bettszene.ts: Die erste Nacht beginnt auch im Bett (Befund des Autors, 1.12.2026).
import { describe, expect, it } from "vitest";
import { bettszene } from "./bettszene";

describe("bettszene", () => {
  it("startet nach Mamas Gutenachtwort die erste Nacht", () => {
    expect(bettszene({ ersterAbendGesehen: true })).toBe("maple-falls-dachboden.erste_nacht");
  });
  it("schläft vor dem ersten Abend und nach der ersten Nacht einfach", () => {
    expect(bettszene({})).toBeNull();
    expect(bettszene({ ersterAbendGesehen: true, ersteNachtGesehen: true })).toBeNull();
  });
});
