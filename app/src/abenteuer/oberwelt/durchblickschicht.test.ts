/**
 * Tests der Durchblick-Schicht (durchblickschicht.ts), ohne Phaser: Die Szene bekommt einen
 * Ereignisgeber, der POST_UPDATE so aufruft wie Phaser (Systems.step: Zeit, Delta).
 * Fall aus dem Spiel (Befund des Autors 8.12.2026, beta 0.3.153): Laternen und ein Marktstand in
 * Riverton, Bäume im Wald davor verschwanden mitten im Bild bis zum Neuladen. Der Rückruf las das
 * Delta an der falschen Stelle, die Deckkraft wurde NaN.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => {
  /** Platzhalter für instanceof in figurenImGespraech (hier ohne Figuren im Gespräch). */
  class Sprite {
    readonly name = "";
  }
  return {
    default: {
      Scenes: { Events: { POST_UPDATE: "postupdate", SHUTDOWN: "shutdown" } },
      GameObjects: { Sprite },
    },
  };
});

import type Phaser from "phaser";
import { DURCHSICHT } from "./durchblick";
import { Durchblick, richteDurchblickEin } from "./durchblickschicht";
import type { Moebel } from "./moebel";

/** Ein kleiner Ereignisgeber mit on, off, once und emit, wie Phaser ihn hat. */
function ereignisse() {
  const hoerer = new Map<string, ((...a: unknown[]) => void)[]>();
  return {
    on: (n: string, f: (...a: unknown[]) => void) => hoerer.set(n, [...(hoerer.get(n) ?? []), f]),
    once: (n: string, f: (...a: unknown[]) => void) => hoerer.set(n, [...(hoerer.get(n) ?? []), f]),
    off: (n: string, f: (...a: unknown[]) => void) =>
      hoerer.set(
        n,
        (hoerer.get(n) ?? []).filter((g) => g !== f),
      ),
    emit: (n: string, ...a: unknown[]) => (hoerer.get(n) ?? []).forEach((f) => f(...a)),
  };
}

/** Eine Laterne, die den Helden verdeckt (die Prüfung selbst ist ersetzt). */
function laterne() {
  let alpha = 1;
  const bild = {
    active: true,
    get alpha() {
      return alpha;
    },
    setAlpha: (a: number) => {
      alpha = a;
    },
  };
  return bild as unknown as Phaser.GameObjects.Image;
}

describe("richteDurchblickEin", () => {
  it("blendet mit dem Delta, das Phaser nach jedem update mitgibt, und nie auf NaN", () => {
    const events = ereignisse();
    const szene = {
      events,
      children: { getByName: () => null },
    } as unknown as Phaser.Scene;
    const held = { active: true } as unknown as Phaser.GameObjects.Sprite;
    const verdeckt = vi
      .spyOn(Durchblick.prototype as unknown as { verdeckt: () => boolean }, "verdeckt")
      .mockReturnValue(true);
    const merke = richteDurchblickEin(szene, held);
    const bild = laterne();
    merke({ name: "rvLaterne", angabe: {} } as unknown as Moebel, bild);
    const [ZEIT, DELTA, BILDER] = [1000, 16, 30];
    for (let i = 0; i < BILDER; i += 1) events.emit("postupdate", ZEIT + i * DELTA, DELTA);
    expect(bild.alpha).toBe(DURCHSICHT);
    verdeckt.mockReturnValue(false);
    for (let i = 0; i < BILDER; i += 1) events.emit("postupdate", ZEIT + i * DELTA, DELTA);
    expect(bild.alpha).toBe(1);
    verdeckt.mockRestore();
  });
});
