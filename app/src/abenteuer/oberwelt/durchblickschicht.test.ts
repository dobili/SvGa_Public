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
import { darfBlenden, Durchblick, richteDurchblickEin } from "./durchblickschicht";
import type { Moebel } from "./moebel";
import Phaser_ from "phaser";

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

const loecher = vi.hoisted(() => ({ letzte: [] as readonly { offen: number }[] }));
vi.mock("./gucklochfilter", () => ({
  legeGucklochAn: () => ({
    setze: (l: readonly { offen: number }[]) => {
      loecher.letzte = l;
    },
  }),
}));
vi.mock("./sitzumriss", () => ({ sichtbarImSprite: () => null, pixelDesRahmens: () => null }));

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

describe("Haus mit Guckloch (guckloch.ts, 22.12.2026)", () => {
  it("bleibt deckend; wer mit dem Helden geht, bekommt ein eigenes Loch, solange er verdeckt ist", () => {
    const juno = Object.assign(new Phaser_.GameObjects.Sprite({} as never, 0, 0, ""), {
      name: "gefolge:juno",
    });
    const szene = { children: { list: [juno], getByName: () => null } } as unknown as Phaser.Scene;
    const durchblick = new Durchblick(szene);
    const verdeckt = vi
      .spyOn(Durchblick.prototype as unknown as { verdeckt: () => boolean }, "verdeckt")
      .mockReturnValue(true);
    const bild = Object.assign(laterne(), {
      depth: 500,
      frame: { cutWidth: 16, cutHeight: 32 },
    });
    durchblick.merke({ name: "rv8Baeckerei", angabe: {} } as unknown as Moebel, bild);
    const held = {
      depth: 1,
      getBounds: () => ({ x: 0, y: 0, width: 16, height: 32 }),
    } as unknown as Phaser.GameObjects.Sprite;
    Object.assign(juno, held);
    durchblick.schritt(1000, held);
    expect(bild.alpha).toBe(1);
    expect(loecher.letzte).toHaveLength(2);
    // Der Held tritt heraus, Juno steht noch dahinter: Ihr Loch bleibt offen.
    verdeckt.mockImplementation(((_teil: unknown, figur: unknown) => figur === juno) as never);
    durchblick.schritt(1000, held);
    expect(loecher.letzte).toHaveLength(1);
    verdeckt.mockReturnValue(false);
    durchblick.schritt(1000, held);
    expect(loecher.letzte).toHaveLength(0);
    verdeckt.mockRestore();
  });
});

describe("darfBlenden", () => {
  it("lässt Lichtkegel in Ruhe: ihre Deckkraft führt das Tageslicht (Dachboden um 23 Uhr)", () => {
    const moebel = (name: string, art: string) => ({ name, angabe: { art } }) as unknown as Moebel;
    expect(darfBlenden(moebel("mf12Lichtkegel", "licht"))).toBe(false);
    expect(darfBlenden(moebel("rvLaterne", "laterne"))).toBe(true);
  });
});
