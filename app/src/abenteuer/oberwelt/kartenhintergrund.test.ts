/**
 * Tests zum Hintergrundbild der Karte (kartenhintergrund.ts) mit einer nachgebauten Textur, die sich beim
 * Standardrahmen wie Phaser verhält: Ohne Rahmennamen gilt der zuerst angelegte eigene Rahmen.
 */
import type Phaser from "phaser";
import { afterEach, describe, expect, it, vi } from "vitest";
import { zeigeHintergrund } from "./kartenhintergrund";

// texturanbindung.ts lädt Phaser, das ohne Browser nicht startet.
vi.mock("./texturanbindung", () => ({ mitAdresse: (art: string, a: string) => `${art}:${a}` }));

const GANZES_BILD = "__BASE";

/** Eine Szene, deren Texturen den Wechsel zwischen Karten überdauern, und alle gezeichneten Rahmen. */
function szene() {
  const rahmen = new Set<string>([GANZES_BILD]);
  let vorgabe = GANZES_BILD;
  const textur = {
    getSourceImage: () => ({ width: 640, height: 480 }),
    has: (name: string) => rahmen.has(name),
    add: (name: string) => {
      rahmen.add(name);
      if (vorgabe === GANZES_BILD) vorgabe = name; // Texture.add in Phaser
    },
  };
  const gezeichnet: string[] = [];
  const bild = new Proxy({}, { get: (_z, _n, ich) => () => ich as unknown });
  const zeichne = (name: string | undefined) => {
    gezeichnet.push(name ?? vorgabe);
    return bild;
  };
  const add = {
    image: (_x: number, _y: number, _s: string, name?: string) => zeichne(name),
    tileSprite: (_x: number, _y: number, _b: number, _h: number, _s: string, name?: string) =>
      zeichne(name),
  };
  return { gezeichnet, szene: { textures: { get: () => textur }, add } as unknown as Phaser.Scene };
}

/** Zeichenfläche mit einfarbigem oder buntem Rand. */
function zeichenflaeche(einfarbig: boolean) {
  const data = Uint8ClampedArray.from({ length: 400 }, (_, i) => (einfarbig ? 90 : (i * 37) % 256));
  const getContext = () => ({ drawImage: () => undefined, getImageData: () => ({ data }) });
  vi.stubGlobal("document", { createElement: () => ({ getContext }) });
}

afterEach(() => vi.unstubAllGlobals());

describe("zeigeHintergrund", () => {
  it.each([
    ["mit gespiegeltem Rand", false],
    ["als Insel", true],
  ])("zeigt beim zweiten Besuch wieder das ganze Bild, %s (Fund N86)", (_name, einfarbig) => {
    zeichenflaeche(einfarbig);
    const s = szene();
    for (let besuch = 1; besuch <= 3; besuch += 1) {
      s.gezeichnet.length = 0;
      zeigeHintergrund(s.szene, { hintergrund: "karte.png" }, 0);
      expect(s.gezeichnet[0], `Besuch ${besuch}`).toBe(GANZES_BILD);
      expect(s.gezeichnet).toHaveLength(einfarbig ? 5 : 9);
    }
  });
});
