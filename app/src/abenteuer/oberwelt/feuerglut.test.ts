/**
 * Tests zu den nachts leuchtenden Flammen (feuerglut.ts), ohne Phaser: welche Pixel leuchten, wann
 * das Leuchtbild zu sehen ist und dass nur ausgeschnitten wird, was vor dem Feuer steht.
 */
import { describe, expect, it, vi } from "vitest";

const phaser = vi.hoisted(() => {
  class Image {
    readonly gestellt = true;
    constructor(werte: object) {
      Object.assign(this, werte);
    }
  }
  type R = { x: number; y: number; width: number; height: number };
  return {
    BlendModes: { NORMAL: 0, ADD: 1 },
    GameObjects: { Image, Sprite: class extends Image {} },
    Geom: {
      Rectangle: {
        Overlaps: (a: R, b: R) =>
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height,
      },
    },
    Scenes: { Events: { POST_UPDATE: "postupdate", SHUTDOWN: "shutdown" } },
    Textures: { FilterMode: { NEAREST: 1 } },
  };
});
vi.mock("phaser", () => ({ default: phaser }));
const gemerkte = vi.hoisted(() => ({ liste: [] as unknown[] }));
vi.mock("./durchblickschicht", () => ({
  durchblickDer: () => ({ gemerkte: () => gemerkte.liste, begleite: () => undefined }),
}));
vi.mock("./lampenschein", () => ({ UMBLENDEN_MS: 2000 }));

import type Phaser from "phaser";
import { FEUER } from "./feuerloop";
import { Feuerglut, FLAMMEN, istFlamme } from "./feuerglut";

const SCHLEIERTIEFE = 1000;

/** Ein Bild der Karte an einer Stelle, 16 × 32 groß, mit Tiefe. */
function kartenbild(x: number, y: number, depth: number) {
  const bild = new phaser.GameObjects.Image({
    ...{ x, y, depth, visible: true, active: true, alpha: 1, scrollFactorX: 1, blendMode: 0 },
    ...{ scaleX: 1, flipX: false, isCropped: false, displayOriginX: 0, displayOriginY: 0 },
    texture: { key: "t" },
    frame: { name: "0", cutX: 0, cutY: 0, cutWidth: 16, cutHeight: 32, x: 0, y: 0, source: {} },
    getBounds: () => ({ x, y, width: 16, height: 32 }),
    getWorldTransformMatrix: () => ({ a: 1, b: 0, c: 0, d: 1, tx: x, ty: y }),
  });
  return bild;
}

/** Eine Karte mit einem Lagerfeuer bei (100, 100), Tiefe 130, und weiteren Bildern. */
function karteMit(andere: readonly object[]) {
  const feuer = kartenbild(100, 100, 130);
  gemerkte.liste = [
    { moebel: { name: "pwLagerfeuer", x: 100, y: 100, angabe: {} }, bild: feuer, grund: 1 },
  ];
  const drawImage = vi.fn();
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (_, name) =>
      name === "drawImage"
        ? drawImage
        : name === "getImageData"
          ? () => ({ data: new Uint8ClampedArray(4) })
          : () => undefined,
    set: () => true,
  });
  const glut = { alpha: 0 };
  const bild: Record<string, unknown> = glut;
  for (const n of ["Origin", "Scale", "Depth"]) bild[`set${n}`] = () => bild;
  bild["setAlpha"] = (a: number) => Object.assign(bild, { alpha: a });
  bild["getBounds"] = () => ({ x: 100, y: 100, width: 16, height: 26 });
  let schritt = () => {};
  const szene = {
    add: { image: () => bild },
    cameras: { main: { worldView: { x: 0, y: 0, width: 300, height: 300 } } },
    children: { list: [feuer, ...andere] },
    events: { on: (_: string, f: () => void) => (schritt = f), once: () => undefined },
    textures: {
      createCanvas: () => ({
        ...{ width: 16, height: 26, key: "k", getContext: () => ctx },
        ...{ refresh: () => undefined, setFilter: () => undefined },
      }),
    },
    tweens: { killTweensOf: () => undefined },
  } as unknown as Phaser.Scene;
  const schicht = new Feuerglut(szene, SCHLEIERTIEFE + 2, SCHLEIERTIEFE);
  return { schicht, glut, drawImage, schritt: () => schritt() };
}

describe("istFlamme", () => {
  it("nimmt Rot, Orange, Gelb und den hellen Kern, nicht Stein, Holz und Ruß", () => {
    for (const [r, g, b] of [
      [235, 20, 20],
      [255, 140, 20],
      [255, 220, 90],
      [240, 240, 200],
    ] as const)
      expect(istFlamme(r, g, b)).toBe(true);
    for (const [r, g, b] of [
      [150, 140, 130],
      [130, 90, 50],
      [30, 25, 40],
    ] as const)
      expect(istFlamme(r, g, b)).toBe(false);
  });
});

describe("Feuerglut", () => {
  it("kennt die Flamme jedes Feuers außer der Kerze, die noch keine Bildfolge hat", () => {
    expect(Object.keys(FEUER).filter((n) => !(n in FLAMMEN))).toEqual(["el7Kerze"]);
  });

  it("leuchtet nur nachts und zeichnet nur bei einer Änderung neu", () => {
    const { schicht, glut, drawImage, schritt } = karteMit([]);
    schritt();
    expect(glut.alpha).toBe(0);
    expect(drawImage).not.toHaveBeenCalled();
    schicht.zeige(1, true);
    schritt();
    schritt();
    expect(glut.alpha).toBe(1);
    expect(drawImage).toHaveBeenCalledTimes(1);
  });

  it("schneidet aus, wer vor dem Feuer steht, nicht wer dahinter, daneben oder darüber ist", () => {
    const davor = kartenbild(104, 110, 142);
    const dahinter = kartenbild(104, 80, 112);
    const daneben = kartenbild(200, 110, 142);
    const wetter = kartenbild(104, 110, SCHLEIERTIEFE + 5);
    const { schicht, drawImage, schritt } = karteMit([davor, dahinter, daneben, wetter]);
    schicht.zeige(1, true);
    schritt();
    expect(drawImage).toHaveBeenCalledTimes(2); // die Flamme und einmal der davor
  });
});
