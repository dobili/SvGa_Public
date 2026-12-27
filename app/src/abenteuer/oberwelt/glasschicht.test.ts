/**
 * Tests zu den Fensterscheiben in der Szene (glasschicht.ts), ohne Phaser: Scheibe und Schein eines
 * Hauses blenden mit derselben Uhr (Tweens der Szene) über dieselbe Dauer.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({
  default: {
    BlendModes: { ADD: 1, MULTIPLY: 2 },
    Scenes: { Events: { POST_UPDATE: "postupdate", SHUTDOWN: "shutdown" } },
    Textures: { FilterMode: { NEAREST: 1 } },
  },
}));
const gemerkte = vi.hoisted(() => ({ liste: [] as unknown[] }));
vi.mock("./durchblickschicht", () => ({
  durchblickDer: () => ({ gemerkte: () => gemerkte.liste, begleite: () => undefined }),
}));
vi.mock("./vordergrund", () => ({ moebelbilderDerArt: () => [] }));

import type Phaser from "phaser";
import { Glasschicht } from "./glasschicht";

interface Tween {
  targets: unknown;
  duration: number;
  alpha?: number;
  staerke?: number;
}

/** Eine Szene, die Tweens nur aufschreibt, mit einem Möbel (Vorgabe: der Diner). */
function szeneMit(moebel: object = { name: "mf4Diner" }, rahmen = "") {
  const tweens: Tween[] = [];
  const bilder: { alpha: number }[] = [];
  const bild = () => {
    const b: Record<string, unknown> = { alpha: 1 };
    for (const n of ["Origin", "Scale", "Angle", "Flip", "Depth", "Tint", "BlendMode", "Crop"])
      b[`set${n}`] = () => b;
    b["setAlpha"] = (a: number) => Object.assign(b, { alpha: a });
    bilder.push(b as { alpha: number });
    return b;
  };
  const szene = {
    add: { image: bild },
    children: { moveAbove: () => undefined },
    events: { on: () => undefined, once: () => undefined },
    textures: { exists: () => true },
    tweens: { killTweensOf: () => undefined, add: (t: Tween) => tweens.push(t) },
  } as unknown as Phaser.Scene;
  const haus = {
    frame: { name: rahmen },
    x: 0,
    y: 0,
    alpha: 1,
    scaleX: 1,
    scaleY: 1,
    getTopLeft: () => ({ x: 0, y: 0 }),
  };
  gemerkte.liste = [
    { moebel: { angabe: {}, ...moebel }, bild: haus, zuschnitt: undefined, grund: 1 },
  ];
  const schicht = new Glasschicht(szene, 1, { breite: 500, hoehe: 500 });
  return { schicht, tweens, haus, bilder, scheibe: () => bilder[0]?.alpha };
}

describe("Glasschicht", () => {
  it("schaltet Scheibe und Schein zusammen aus, wenn drinnen alle schlafen", () => {
    const { schicht, tweens, scheibe } = szeneMit();
    schicht.setzeWache(["mapleFalls.diner"]);
    schicht.zeige(1, true);
    expect(scheibe()).toBe(1);
    expect(tweens).toEqual([]);
    schicht.setzeWache([]);
    schicht.zeige(1, false);
    const aus = tweens.filter((t) => t.staerke === 0 || t.alpha === 0);
    expect(aus.filter((t) => t.staerke === 0)).toHaveLength(1);
    expect(aus.filter((t) => t.alpha === 0).length).toBeGreaterThan(0);
    expect(new Set(aus.map((t) => t.duration)).size).toBe(1);
  });

  it("beginnt das Blenden nicht neu, wenn sich nichts ändert", () => {
    const { schicht, tweens } = szeneMit();
    schicht.setzeWache(["mapleFalls.diner"]);
    schicht.zeige(1, false);
    const anzahl = tweens.length;
    schicht.zeige(1, false);
    expect(tweens).toHaveLength(anzahl);
  });

  it("zeigt bei einer Schiebetür nur die Scheibe der Stufe, die gerade offen steht", () => {
    const name = "rv8GlastuerNord";
    const folge = [name, `${name}Zwischen1`, `${name}Zwischen2`, `${name}Offen`];
    const { schicht, haus, bilder } = szeneMit({ name, tuerbilder: { folge } }, name);
    const sichtbar = () => {
      schicht.zeige(1, true);
      return bilder.map((b) => b.alpha);
    };
    expect(sichtbar()).toEqual([1, 0, 0]);
    haus.frame.name = `${name}Zwischen2`;
    expect(sichtbar()).toEqual([0, 0, 1]);
    haus.frame.name = `${name}Offen`;
    expect(sichtbar()).toEqual([0, 0, 0]);
  });

  it("Laternenglas leuchtet bei Dunkelheit ohne Bewohner, tagsüber nicht", () => {
    const { schicht, scheibe } = szeneMit({ name: "mf4Laterne" });
    schicht.zeige(1, true);
    expect(scheibe()).toBe(1);
    schicht.zeige(0, true);
    expect(scheibe()).toBe(0);
  });

  it("dasselbe Bild in einem anderen Ort: Der Diner in Desert Springs richtet sich nach dem Haus", () => {
    const { schicht, scheibe } = szeneMit({ name: "mf4Diner", x: 9 * 16, y: 6 * 16 });
    schicht.setzeWache(["haus:mf4Diner"]);
    schicht.zeige(1, true);
    expect(scheibe()).toBe(1);
  });

  it("zwei gleiche Häuser: Nur das auf dem genannten Feld leuchtet", () => {
    const an = (x: number, y: number) => {
      const { schicht, scheibe } = szeneMit({ name: "iw5StadthausGrau", x: x * 16, y: y * 16 });
      schicht.setzeWache(["haus:iw5StadthausGrau@21,35"]);
      schicht.zeige(1, true);
      return scheibe();
    };
    expect(an(21, 35)).toBe(1);
    expect(an(28, 17)).toBe(0);
  });

  it("hellt ein Schaufenster mit Waren nur auf, die Tür daneben leuchtet voll", () => {
    const { schicht, bilder } = szeneMit({ name: "sa8LadenC" });
    schicht.setzeWache(["riverton.spielwarenladen"]);
    schicht.zeige(1, true);
    const hell = bilder.map((b) => b.alpha).filter((a) => a > 0);
    expect(Math.max(...hell)).toBe(1);
    expect(Math.min(...hell)).toBeLessThan(0.5);
  });
});
