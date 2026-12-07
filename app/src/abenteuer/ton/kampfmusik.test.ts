/**
 * Tests der Kampfmusik (ton/kampfmusik.ts): Thema je Akt, eigene Clubkämpfe, Ausnahmen.
 */
import { describe, expect, it } from "vitest";
import { kampfthemaFuer } from "./kampfmusik";

const begegnung = (kennung: string, eigeneMusik = false) => ({ kennung, eigeneMusik });

describe("kampfthemaFuer", () => {
  it("wählt das Thema des Akts für gewöhnliche Partien", () => {
    expect(kampfthemaFuer(begegnung("mapleFalls.jo"), 1)).toBe("mapleFalls.clubkampf");
    expect(kampfthemaFuer(begegnung("herausforderer.lockport3"), 2)).toBe("riverton.clubkampf");
    expect(kampfthemaFuer(begegnung("portDelacroix.remy"), 3)).toBe("siliconBay.clubkampf");
    expect(kampfthemaFuer(begegnung("summitCity.ranger"), 4)).toBe("summitCity.clubkampf");
  });

  it("Clubkämpfe spielen ihre eigene Steigerung, auch mit Momenten", () => {
    expect(kampfthemaFuer(begegnung("ironwood.clubkampf"), 2)).toBe("ironwood.clubkampf");
    expect(kampfthemaFuer(begegnung("riverton.clubkampf", true), 2)).toBe("riverton.clubkampf");
  });

  it("lässt Reisebrett und geplante Musik in Ruhe", () => {
    expect(kampfthemaFuer(begegnung("reisebrett.ambrose"), 1)).toBeNull();
    expect(kampfthemaFuer(begegnung("capitalArena.finale", true), 4)).toBeNull();
  });

  it("Nachspiel und unsinnige Akte bleiben im Rahmen", () => {
    expect(kampfthemaFuer(begegnung("crossroads.wirt"), 5)).toBe("summitCity.clubkampf");
    expect(kampfthemaFuer(begegnung("mapleFalls.jo"), 0)).toBe("mapleFalls.clubkampf");
  });
});
