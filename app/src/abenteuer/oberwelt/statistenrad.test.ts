/**
 * Tests zum Bild der Statisten mit Rad (statistenrad.ts): Wer schiebt, geht mit laufenden Bildern
 * (Befund 6 des Autors, 1.1.2027: Die Radlerin glitt mit einem Standbild über die Karte).
 */
import { describe, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));
vi.mock("./figurbilder", () => ({
  fussUrsprungY: () => 1,
  standbild: () => 0,
  uebernimmHoehenfaktor: () => undefined,
}));
import type Phaser from "phaser";
import { aufname } from "./radbild";
import { radaufbeginn } from "./radbogen";
import { zeigeStatistRad } from "./statistenrad";

const INDEX = { spalten: 12, fahren: 9, aufsteigen: 9 };
const BOGEN = "figur:statist.radlerin";
const KACHEL = 16;

/** Kleiner Ersatz eines Phaser-Sprites, der sich die laufende Animation merkt. */
function fakeSprite() {
  const daten = new Map<string, unknown>();
  const anims = {
    isPlaying: false,
    currentAnim: null as { key: string } | null,
    timeScale: 1,
    stop: vi.fn(() => void (anims.isPlaying = false)),
    play: vi.fn((a: string | { key: string }) => {
      anims.isPlaying = true;
      anims.currentAnim = { key: typeof a === "string" ? a : a.key };
    }),
  };
  const sprite = {
    scene: { textures: { exists: () => true }, anims: { exists: () => true } },
    texture: { key: BOGEN },
    anims,
    getData: (k: string) => daten.get(k),
    setData: (k: string, w: unknown) => daten.set(k, w),
    setTexture(k: string) {
      sprite.texture.key = k;
      return sprite;
    },
    setFrame: vi.fn(() => sprite),
    setOrigin: () => sprite,
  };
  return sprite;
}

describe("Statist schiebt sein Rad", () => {
  const rad = { art: "schiebt", index: INDEX } as const;
  const nachRechts = { richtung: "rechts" } as const;

  it("die Schiebebilder laufen durch, statt in jedem Bild neu zu beginnen", () => {
    const s = fakeSprite();
    const sp = s as unknown as Phaser.GameObjects.Sprite;
    zeigeStatistRad(sp, BOGEN, rad, nachRechts, false, KACHEL);
    expect(s.anims.currentAnim?.key).toBe(aufname(BOGEN, "rechts"));
    const angehalten = s.anims.stop.mock.calls.length;
    for (let i = 0; i < 5; i++) zeigeStatistRad(sp, BOGEN, rad, nachRechts, false, KACHEL);
    expect(s.anims.play).toHaveBeenCalledTimes(1);
    expect(s.anims.stop).toHaveBeenCalledTimes(angehalten);
  });

  it("andere Richtung: andere Bilder; bleibt sie stehen, steht auch das Bild", () => {
    const s = fakeSprite();
    const sp = s as unknown as Phaser.GameObjects.Sprite;
    zeigeStatistRad(sp, BOGEN, rad, nachRechts, false, KACHEL);
    zeigeStatistRad(sp, BOGEN, rad, { richtung: "links" }, false, KACHEL);
    expect(s.anims.currentAnim?.key).toBe(aufname(BOGEN, "links"));
    zeigeStatistRad(sp, BOGEN, rad, { richtung: "links" }, true, KACHEL);
    expect(s.anims.isPlaying).toBe(false);
    expect(s.setFrame).toHaveBeenLastCalledWith(radaufbeginn(INDEX, "links"));
  });
});
