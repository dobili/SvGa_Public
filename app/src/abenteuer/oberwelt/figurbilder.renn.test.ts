/**
 * Tests zu figurbilder.ts: Eine Rennanimation, die zu einem Bogen ohne Rennreihe angelegt wurde,
 * wird ersetzt, sobald der Bogen die Rennreihe hat (Befund des Autors, 9.12.2026: Renntempo mit
 * Gehbildern).
 */
import { describe, expect, it, vi } from "vitest";
import type Phaser from "phaser";
vi.mock("phaser", () => ({ default: {} }));
import { erzeugeLaufanimationen, RENN_BEGINN, rennname } from "./figurbilder";

type Anim = { frames: { frame: { name: number } }[] };

/** Kleine Attrappe der Szene: globale Animationen und eine Textur mit `rahmen` Bildern. */
function szeneMit(anims: Map<string, Anim>, rahmen: number): Phaser.Scene {
  return {
    textures: { exists: () => true, get: () => ({ frameTotal: rahmen + 1 }) },
    anims: {
      exists: (k: string) => anims.has(k),
      get: (k: string) => anims.get(k),
      remove: (k: string) => anims.delete(k),
      create: (c: { key: string; frames: { frame: number }[] }) =>
        anims.set(c.key, { frames: c.frames.map((f) => ({ frame: { name: f.frame } })) }),
      generateFrameNumbers: (_s: string, o: { start: number; end: number }) =>
        Array.from({ length: o.end - o.start + 1 }, (_, i) => ({ frame: o.start + i })),
    },
  } as unknown as Phaser.Scene;
}

describe("Rennanimation nach einem Bogen ohne Rennreihe", () => {
  it("zeigt Rennbilder, sobald der Bogen sie hat", () => {
    const anims = new Map<string, Anim>();
    erzeugeLaufanimationen(szeneMit(anims, 100), "heldfigur"); // noch ohne Rennreihe
    expect(anims.get(rennname("heldfigur", "rechts"))?.frames[0]?.frame.name).toBeLessThan(
      RENN_BEGINN,
    );
    erzeugeLaufanimationen(szeneMit(anims, 216), "heldfigur"); // echter Bogen mit Rennreihe
    expect(
      anims.get(rennname("heldfigur", "rechts"))?.frames[0]?.frame.name,
    ).toBeGreaterThanOrEqual(RENN_BEGINN);
  });
});
