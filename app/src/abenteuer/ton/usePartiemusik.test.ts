/** Tests des Kampfthemas der Partie in der Hülle (ton/usePartiemusik.ts, partiethema). */
import { describe, expect, it } from "vitest";
import type { Begegnungsdaten } from "../daten/laden";
import { partiethema } from "./usePartiemusik";

/** Eine Begegnung mit den Feldern, die die Regel liest. */
function begegnung(kennung: string, musik?: string): Begegnungsdaten {
  return { kennung, momente: musik ? [{ musik }] : [] } as unknown as Begegnungsdaten;
}

describe("partiethema", () => {
  it("Clubkampf mit eigener Steigerung, sonst das Thema des Akts", () => {
    expect(partiethema(begegnung("mapleFalls.clubkampf"), 1)).toBe("mapleFalls.clubkampf");
    expect(partiethema(begegnung("herausforderer.lockport3"), 3)).toBe("siliconBay.clubkampf");
  });

  it("ohne Begegnung, Spielstand, beim Reisebrett und mit eigener Musik: keins", () => {
    expect(partiethema(null, 1)).toBeNull();
    expect(partiethema(begegnung("mapleFalls.clubkampf"), null)).toBeNull();
    expect(partiethema(begegnung("reisebrett.juno"), 2)).toBeNull();
    expect(partiethema(begegnung("capitalArena.finale", "finale"), 4)).toBeNull();
  });
});
