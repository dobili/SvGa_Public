/**
 * Tests der Durchblick-Schicht (durchblickschicht.ts), ohne Phaser: Die Szene bekommt einen
 * Ereignisgeber, der POST_UPDATE so aufruft wie Phaser (Systems.step: Zeit, Delta).
 * Fall aus dem Spiel (Befund des Autors 8.12.2026, beta 0.3.153): Laternen und ein Marktstand in
 * Riverton, Bäume im Wald davor verschwanden mitten im Bild bis zum Neuladen. Der Rückruf las das
 * Delta an der falschen Stelle, die Deckkraft wurde NaN.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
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
import { darfBlenden, durchblickDer, richteDurchblickEin } from "./durchblickschicht";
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

const loecher = vi.hoisted(() => ({ jeBild: new Map<object, number>(), webgl: true }));
vi.mock("./gucklochzeichner", () => ({
  kannGucklocher: () => loecher.webgl,
  Gucklochzeichner: class {
    setze(): void {
      // Was gezeichnet wird, misst tests/e2e/abenteuer-guckloch.spec.ts.
    }
    male(bild: object, anzahl: number): void {
      loecher.jeBild.set(bild, anzahl);
    }
  },
}));
// Jedes Bild deckt ganz; der sichtbare Umriss ist der Rahmen.
vi.mock("./sitzumriss", () => ({
  sichtbarImSprite: () => null,
  pixelDesRahmens: (r: { cutWidth: number; cutHeight: number }) =>
    new Uint8Array(r.cutWidth * r.cutHeight * 4).fill(255),
}));

/** Ein Möbelbild mit linker oberer Ecke (x, y), das alles unter sich deckt. */
function moebelbild(x: number, y: number, breite: number, hoehe: number, depth = 500) {
  let alpha = 1;
  const bild = {
    active: true,
    visible: true,
    depth,
    ...{ x, y, originX: 0, originY: 0, scaleX: 1, scaleY: 1, rotation: 0, flipX: false },
    texture: { key: `t${breite}x${hoehe}` },
    frame: { name: "r", cutWidth: breite, cutHeight: hoehe },
    getBounds: () => ({ x, y, width: breite, height: hoehe }),
    get alpha() {
      return alpha;
    },
    setAlpha: (a: number) => {
      alpha = a;
    },
  };
  return bild as unknown as Phaser.GameObjects.Image;
}

/** Eine Figur mit linker oberer Ecke (x, y), 16 × 32, hinter den Möbeln. */
function figur(x: number, y: number, name = "") {
  const sprite = new Phaser_.GameObjects.Sprite({} as never, 0, 0, "");
  const lage = { wo: x };
  const getBounds = () => ({ x: lage.wo, y, width: 16, height: 32 });
  const alles = { name, active: true, visible: true, alpha: 1, depth: 1, getBounds };
  return { sprite: Object.assign(sprite, alles), geh: (nach: number) => (lage.wo = nach) };
}

/** Szene mit Möbeln; `lauf` rechnet ein paar Bilder so, wie Phaser POST_UPDATE ruft. */
function szeneMit(sprites: readonly Phaser.GameObjects.Sprite[], held: Phaser.GameObjects.Sprite) {
  const events = ereignisse();
  const szene = {
    events,
    game: { renderer: null },
    children: {
      list: sprites,
      getByName: (n: string) => sprites.find((s) => s.name === n) ?? null,
    },
  } as unknown as Phaser.Scene;
  const merke = richteDurchblickEin(szene, held);
  const stelle = (name: string, bild: Phaser.GameObjects.Image) =>
    merke({ name, angabe: {} } as unknown as Moebel, bild);
  const [ZEIT, DELTA, BILDER] = [1000, 16, 30];
  const lauf = () => {
    for (let i = 0; i < BILDER; i += 1) events.emit("postupdate", ZEIT + i * DELTA, DELTA);
  };
  return { szene, stelle, lauf };
}

describe("Gucklöcher statt ganzer Bilder (Wunsch des Autors, 22.12. und 27.12.2026)", () => {
  it.each([
    ["Haus", 384, 368],
    ["Baumkrone", 48, 64],
    ["Laterne", 16, 48],
  ])("%s bleibt deckend und bekommt ein Loch, solange der Held dahinter steht", (name, b, h) => {
    loecher.webgl = true;
    const held = figur(0, 8);
    const { stelle, lauf } = szeneMit([], held.sprite);
    const bild = moebelbild(0, 0, b, h);
    stelle(name, bild);
    lauf();
    expect(bild.alpha).toBe(1);
    expect(loecher.jeBild.get(bild)).toBe(1);
    held.geh(1000);
    lauf();
    expect(bild.alpha).toBe(1);
    expect(loecher.jeBild.get(bild)).toBe(0);
  });

  it("wer mitgeht oder spricht, hat ein eigenes Loch, auch wenn der Held heraustritt", () => {
    loecher.webgl = true;
    const [held, juno, sam] = [figur(0, 8), figur(40, 8, "gefolge:juno"), figur(80, 8, "sam")];
    const { szene, stelle, lauf } = szeneMit([juno.sprite, sam.sprite], held.sprite);
    const bild = moebelbild(0, 0, 200, 100);
    stelle("haus", bild);
    lauf();
    expect(loecher.jeBild.get(bild)).toBe(2);
    durchblickDer(szene)?.beteilige("sam");
    lauf();
    expect(loecher.jeBild.get(bild)).toBe(3);
    held.geh(1000);
    lauf();
    expect(loecher.jeBild.get(bild)).toBe(2);
    durchblickDer(szene)?.entlasse();
    lauf();
    expect(loecher.jeBild.get(bild)).toBe(1);
  });

  it("ist im Gespräch nur die Sprechende verdeckt, öffnet sich allein ihr Loch", () => {
    loecher.webgl = true;
    const [held, okafor] = [figur(1000, 8), figur(0, 8, "okafor")];
    const { szene, stelle, lauf } = szeneMit([okafor.sprite], held.sprite);
    const [haus, beimHelden] = [moebelbild(0, 0, 200, 100), moebelbild(1100, 0, 48, 64)];
    stelle("haus", haus);
    stelle("krone", beimHelden);
    lauf();
    // Vor dem Gespräch zählt sie nicht: Wer nur dasteht, darf hinter dem Haus verschwinden.
    expect(loecher.jeBild.get(haus) ?? 0).toBe(0);
    durchblickDer(szene)?.beteilige("okafor");
    lauf();
    expect(loecher.jeBild.get(haus)).toBe(1);
    expect(loecher.jeBild.get(beimHelden)).toBe(0);
    durchblickDer(szene)?.entlasse();
    lauf();
    expect(loecher.jeBild.get(haus)).toBe(0);
  });

  it("zwischen zwei Kronen öffnet es sich in beiden; die leuchtende Scheibe hat dasselbe Loch", () => {
    loecher.webgl = true;
    const { szene, stelle, lauf } = szeneMit([], figur(40, 8).sprite);
    const [links, rechts] = [moebelbild(0, 0, 48, 64), moebelbild(48, 0, 48, 64)];
    const scheibe = moebelbild(0, 0, 48, 64);
    stelle("krone", links);
    stelle("krone", rechts);
    durchblickDer(szene)?.begleite(scheibe);
    lauf();
    for (const b of [links, rechts, scheibe]) expect(loecher.jeBild.get(b)).toBe(1);
  });

  it("ohne WebGL blendet das ganze Bild, mit dem Delta von Phaser und nie auf NaN", () => {
    loecher.webgl = false;
    const held = figur(0, 8);
    const { stelle, lauf } = szeneMit([], held.sprite);
    const bild = moebelbild(0, 0, 16, 48);
    stelle("rvLaterne", bild);
    lauf();
    expect(bild.alpha).toBe(DURCHSICHT);
    held.geh(1000);
    lauf();
    expect(bild.alpha).toBe(1);
  });
});

/** Arten im Möbelkatalog, hinter denen eine Figur verschwinden kann. */
const GROSSE_ARTEN = [
  ...["gebaeude", "gebaeude_teil", "haus", "baum", "fahrzeug", "bruecke", "stand", "zelt"],
  ...["kiosk", "fels", "tribuene", "mauer", "boot", "regal", "schrank", "buecherregal"],
];

describe("Möbelkatalog", () => {
  it("jedes Gebäude, jeder Baum und jedes hohe Möbel bekommt ein Loch, keins ist ausgenommen", () => {
    const ordner = join(import.meta.dirname, "../../../../inhalte/abenteuer/moebel");
    const eintraege = readdirSync(ordner).flatMap((datei) => {
      const d = JSON.parse(readFileSync(join(ordner, datei), "utf8")) as {
        moebel?: Record<string, { art?: string }>;
      };
      return Object.entries(d.moebel ?? {});
    });
    const grosse = eintraege.filter(([, a]) => GROSSE_ARTEN.includes(a.art ?? ""));
    expect(grosse.length).toBeGreaterThan(700);
    const ohne = grosse.filter(([name, angabe]) => !darfBlenden({ name, angabe } as Moebel));
    expect(ohne.map(([name]) => name)).toEqual([]);
  });
});

describe("darfBlenden", () => {
  it("lässt Lichtkegel in Ruhe: ihre Deckkraft führt das Tageslicht (Dachboden um 23 Uhr)", () => {
    const moebel = (name: string, art: string) => ({ name, angabe: { art } }) as unknown as Moebel;
    expect(darfBlenden(moebel("mf12Lichtkegel", "licht"))).toBe(false);
    expect(darfBlenden(moebel("rvLaterne", "laterne"))).toBe(true);
  });
});
