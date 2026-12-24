/**
 * Tests des Heldenbilds (heldbild.ts) mit einer kleinen Attrappe von Szene und Sprite: draußen auf
 * dem Rad, Absteigen mit Animation, zu Fuß gehen, Aufsteigen und vor dem Hinsetzen zu Fuß.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import type Phaser from "phaser";
// Attrappen der Körperklassen: Der Held der Attrappe hat keinen Körper (instanceof bleibt false).
vi.mock("phaser", () => ({
  default: { Physics: { Arcade: { Body: Map, StaticBody: Set } } },
}));
vi.mock("./radlicht", () => ({ richteRadlichtEin: () => undefined })); // Licht: radlicht.test.ts
import { Heldbild } from "./heldbild";
import { aufsteigedauer } from "./radbild";
import type { Radbild } from "./radbogen";
import { radlage, setzeRadVerfuegbar, vergissRad, wechsleRad } from "./radfahrt";

const RAD: Radbild = {
  adresse: "blob:rad",
  figur: "held-0",
  spalten: 12,
  fahren: 11,
  aufsteigen: 9,
};
const ZUG = { richtung: "rechts", blick: "rechts" } as const;
const GANG = { rennt: false, faktor: 1.3 };

/** Attrappe: Texturen „heldfigur“ und „heldfigur:rad“, Animationen nach Namen, ein Sprite. */
function aufbau() {
  const anims = new Set<string>();
  const szene = {
    textures: { exists: (k: string) => k === "heldfigur" || k === "heldfigur:rad" },
    anims: {
      exists: (k: string) => anims.has(k),
      create: (c: { key: string }) => anims.add(c.key),
      generateFrameNumbers: () => [],
    },
    registry: { get: () => undefined },
  };
  const daten = new Map<string, unknown>();
  const held = {
    scene: szene,
    texture: { key: "heldfigur" },
    frame: { width: 32, height: 32, name: "0" },
    gespielt: [] as string[],
    rueckwaerts: false,
    body: null,
    anims: {
      isPlaying: false,
      timeScale: 1,
      play(name: string) {
        held.gespielt.push(name);
        return held;
      },
      playReverse(name: string) {
        held.rueckwaerts = true;
        held.gespielt.push(name);
        return held;
      },
      stop: () => held,
    },
    getData: (k: string) => daten.get(k),
    setData: (k: string, v: unknown) => (daten.set(k, v), held),
    setTexture(key: string) {
      held.texture.key = key;
      held.frame = { width: key.endsWith(":rad") ? 48 : 32, height: 48, name: "0" };
      return held;
    },
    setFrame: () => held,
    setOrigin: () => held,
    setScale: () => held,
  };
  const bild = new Heldbild(
    szene as unknown as Phaser.Scene,
    held as unknown as Phaser.Physics.Arcade.Sprite,
    "heldfigur",
    RAD,
    16,
  );
  return { bild, held };
}

describe("Heldbild mit Fahrrad", () => {
  afterEach(vergissRad);

  it("sitzt draußen ohne Animation auf dem Rad und fährt mit Tretbildern", () => {
    const { bild, held } = aufbau();
    expect(radlage().verfuegbar).toBe(true);
    expect(bild.faehrt()).toBe(true);
    bild.zeige(ZUG, "rechts", GANG);
    expect(held.texture.key).toBe("heldfigur:rad");
    expect(held.gespielt.at(-1)).toBe("heldfigur:rad:fahr:rechts");
  });

  it("Absteigen spielt die Aufsteigebilder rückwärts, so lange steht er, danach zu Fuß", () => {
    const { bild, held } = aufbau();
    bild.zeige(ZUG, "rechts", GANG);
    wechsleRad();
    bild.schritt(16, "rechts");
    expect(bild.sperrt()).toBe(true);
    expect(held.rueckwaerts).toBe(true);
    expect(held.gespielt.at(-1)).toBe("heldfigur:rad:auf:rechts");
    bild.schritt(aufsteigedauer(RAD), "rechts");
    expect(bild.sperrt()).toBe(false);
    expect(bild.faehrt()).toBe(false);
    bild.zeige(ZUG, "rechts", GANG);
    expect(held.texture.key).toBe("heldfigur");
    expect(held.gespielt.at(-1)).toBe("heldfigur:lauf:rechts");
  });

  it("Aufsteigen spielt vorwärts und fährt danach", () => {
    setzeRadVerfuegbar(true);
    wechsleRad(); // abgestiegen von der Karte davor
    const { bild, held } = aufbau();
    expect(bild.faehrt()).toBe(false);
    wechsleRad();
    bild.schritt(16, "unten");
    expect(held.rueckwaerts).toBe(false);
    expect(held.gespielt.at(-1)).toBe("heldfigur:rad:auf:unten");
    bild.schritt(aufsteigedauer(RAD), "unten");
    expect(bild.faehrt()).toBe(true);
  });

  it("vor dem Hinsetzen sofort zu Fuß", () => {
    const { bild, held } = aufbau();
    bild.zeige(null, "unten", GANG);
    expect(held.texture.key).toBe("heldfigur:rad");
    bild.zuFuss("unten");
    expect(held.texture.key).toBe("heldfigur");
  });

  it("ohne Radbogen kein Rad (drinnen, Erinnerung)", () => {
    const { held } = aufbau();
    vergissRad();
    const ohne = new Heldbild(
      held.scene as unknown as Phaser.Scene,
      held as unknown as Phaser.Physics.Arcade.Sprite,
      "heldfigur",
      null,
      16,
    );
    expect(radlage().verfuegbar).toBe(false);
    expect(ohne.faehrt()).toBe(false);
  });
});
