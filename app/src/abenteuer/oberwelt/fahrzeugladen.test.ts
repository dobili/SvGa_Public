/**
 * Fahrzeugbögen nur in eine lebende Szene laden (Wackler im Affentest, 24.12.2026): Beim schnellen
 * Kartenwechsel war die Szene schon abgebaut, wenn die Adressen aus dem Paket kamen.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({
  default: {
    Scenes: { RUNNING: 5, SLEEPING: 7, SHUTDOWN: 8, DESTROYED: 9 },
    Loader: { Events: { COMPLETE: "complete" } },
  },
}));

import type Phaser from "phaser";
import type { Fahrzeugbild } from "./fahrzeugbogen";
import { ladeBoegenInSzene } from "./fahrzeugladen";

const BOEGEN = {
  bus: { adresse: "blob:bus", angabe: { zelle: 96 } },
} as unknown as Record<string, Fahrzeugbild>;

/** Eine Szene im gegebenen Zustand; abgebaut hat sie wie in Phaser keinen Texturspeicher mehr. */
function szene(status: number) {
  const load = { spritesheet: vi.fn(), once: vi.fn(), start: vi.fn() };
  const textures = status === 9 ? null : { exists: () => false };
  return {
    load,
    scene: { load, textures, sys: { settings: { status } } } as never as Phaser.Scene,
  };
}

describe("ladeBoegenInSzene", () => {
  it("lädt in eine laufende und in eine schlafende Szene", () => {
    for (const status of [5, 7]) {
      const s = szene(status);
      const fertig = vi.fn();
      ladeBoegenInSzene(s.scene, BOEGEN, (t) => `f:${t}`, fertig);
      expect(s.load.spritesheet).toHaveBeenCalledWith("f:bus", "blob:bus", {
        frameWidth: 96,
        frameHeight: 96,
      });
      expect(s.load.start).toHaveBeenCalledOnce();
      expect(s.load.once).toHaveBeenCalledWith("complete", fertig);
    }
  });

  it("rührt eine beendete Szene nicht an", () => {
    for (const status of [8, 9]) {
      const s = szene(status);
      const fertig = vi.fn();
      ladeBoegenInSzene(s.scene, BOEGEN, (t) => `f:${t}`, fertig);
      ladeBoegenInSzene(s.scene, {}, (t) => `f:${t}`, fertig);
      expect(s.load.spritesheet).not.toHaveBeenCalled();
      expect(s.load.start).not.toHaveBeenCalled();
      expect(fertig).not.toHaveBeenCalled();
    }
  });
});
