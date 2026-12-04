/**
 * Tests: Laufhilfe am Zaun (heldlauf.ts, rueckeZurMitte) und Rettung an den Kartenanfang
 * (kartenanfang.ts). Befund des Autors 4.12.2026: Er lief schräg an einem Zaun entlang, stand danach
 * auf der anderen Seite und steckte fest. Die Laufhilfe setzte die Lage an der Physik vorbei, auch
 * in die Sperre hinein; die Physik trennte ihn dort nicht mehr heraus. Geprüft wird, dass sie den
 * Fußstreifen nie auf eine gesperrte Zelle rückt, gleich wo er vor dem Zaun steht.
 */
import type Phaser from "phaser";
import { describe, expect, it } from "vitest";
import type { Tiledkarte } from "./begehbar";
import { KOERPER_MITTE } from "./heldkoerper";
import { rueckeZurMitte } from "./heldlauf";
import { anfangsausloeser } from "./kartenanfang";
import { koerperFrei } from "./laufhilfe";

const KACHEL = 16;
/** Bilder, die der Held am Zaun entlangläuft. */
const BILDER = 40;

/** Zellraster: Zellreihe `zaun` gesperrt, sonst frei (Zaun quer über die Karte). */
function zaunraster(zaun: number): (zx: number, zy: number) => boolean {
  return (_zx, zy) => zy !== zaun;
}

/** Ein Held, wie Phaser ihn liefert: Körpermitte folgt der Lage des Bildes. */
function heldBei(x: number, y: number): Phaser.Physics.Arcade.Sprite {
  const held = { x, y } as { x: number; y: number; body?: unknown };
  held.body = {
    get center() {
      return { x: held.x, y: held.y + KOERPER_MITTE };
    },
  };
  return held as unknown as Phaser.Physics.Arcade.Sprite;
}

describe("Laufhilfe am Zaun", () => {
  it("rückt den Fußstreifen nie in eine gesperrte Zelle", () => {
    for (const zaun of [7, 8, 9, 10, 11]) {
      const frei = zaunraster(zaun);
      for (let y = 0; y < 2 * KACHEL * 3; y++) {
        const held = heldBei(40, y);
        const mitte = () => ({ x: held.x, y: held.y + KOERPER_MITTE });
        if (!koerperFrei(mitte(), frei)) continue;
        const seite = Math.sign(mitte().y - zaun * 4);
        for (let b = 0; b < BILDER; b++) rueckeZurMitte(held, "rechts", KACHEL, frei);
        expect(koerperFrei(mitte(), frei)).toBe(true);
        expect(Math.sign(mitte().y - zaun * 4)).toBe(seite);
      }
    }
  });
});

describe("koerperFrei", () => {
  it("prüft den ganzen Fußstreifen von 12 × 4 Pixeln", () => {
    const frei = zaunraster(25); // y 100..104
    expect(koerperFrei({ x: 40, y: 106 }, frei)).toBe(true);
    expect(koerperFrei({ x: 40, y: 105 }, frei)).toBe(false);
    expect(koerperFrei({ x: 40, y: 98 }, frei)).toBe(true);
  });
});

describe("anfangsausloeser", () => {
  const karte = (namen: readonly string[]): Tiledkarte =>
    ({ layers: [{ objects: namen.map((name) => ({ name })) }] }) as unknown as Tiledkarte;

  it("nimmt den Start, sonst den ersten Übergang", () => {
    expect(anfangsausloeser(karte(["start", "tuer"]), ["tuer"])).toBe("start");
    expect(anfangsausloeser(karte(["stadt", "see"]), ["stadt", "see"])).toBe("stadt");
    expect(anfangsausloeser(karte([]), [])).toBeNull();
  });
});
