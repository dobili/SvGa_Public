/**
 * Tests zum Auf- und Absteigen der Begleiter (radbild.ts, Wunsch des Autors 9.12.2026: Juno hat
 * eine eigene Aufsteigeanimation): Wechselt der Held, spielt sie ihre Bilder bis zum Ende.
 */
import { describe, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));
vi.mock("./figurbilder", () => ({
  fussUrsprungY: () => 1,
  standbild: () => 0,
  uebernimmHoehenfaktor: () => undefined,
}));
import { aufsteigedauer, radschluessel, zeigeBegleiterRad } from "./radbild";
import type Phaser from "phaser";

const INDEX = { spalten: 12, fahren: 11, aufsteigen: 9 };
const KACHEL = 16;

/** Kleiner Ersatz eines Phaser-Sprites mit Uhr, Texturen und Animationen. */
function fakeSprite(uhr: { now: number }) {
  const daten = new Map<string, unknown>();
  const sprite = {
    scene: { time: uhr, textures: { exists: () => true }, anims: { exists: () => true } },
    texture: { key: "figur:juno" },
    frame: { height: 48 },
    anims: { stop: vi.fn(), play: vi.fn(), playReverse: vi.fn(), timeScale: 1 },
    getData: (k: string) => daten.get(k),
    setData: (k: string, w: unknown) => daten.set(k, w),
    setTexture(k: string) {
      sprite.texture.key = k;
      return sprite;
    },
    setFrame: () => sprite,
    setOrigin: () => sprite,
  };
  return sprite;
}

const lage = (faehrt: boolean) => ({ faehrt, richtung: null, blick: "unten" as const, tempo: 0 });

describe("Begleiter steigt auf und ab", () => {
  it("erstes Bild ohne Aufsteigen, danach Wechsel mit Animation bis zum Ende", () => {
    const uhr = { now: 0 };
    const s = fakeSprite(uhr);
    const sp = s as unknown as Phaser.GameObjects.Sprite;
    expect(zeigeBegleiterRad(sp, "juno", INDEX, lage(false), KACHEL)).toBe(false);
    expect(s.anims.play).not.toHaveBeenCalled();
    expect(zeigeBegleiterRad(sp, "juno", INDEX, lage(true), KACHEL)).toBe(true);
    expect(s.anims.play).toHaveBeenCalledTimes(1);
    expect(s.texture.key).toBe(radschluessel("figur:juno"));
    uhr.now = aufsteigedauer(INDEX) / 2;
    expect(zeigeBegleiterRad(sp, "juno", INDEX, lage(true), KACHEL)).toBe(true);
    expect(s.anims.play).toHaveBeenCalledTimes(1);
    uhr.now = aufsteigedauer(INDEX) + 1;
    zeigeBegleiterRad(sp, "juno", INDEX, lage(false), KACHEL);
    zeigeBegleiterRad(sp, "juno", INDEX, lage(false), KACHEL);
    expect(s.anims.playReverse).toHaveBeenCalledTimes(1);
  });
});
