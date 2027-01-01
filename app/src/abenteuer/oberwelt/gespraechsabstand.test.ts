/**
 * Abstand im Gespräch (gespraechsabstand.ts): Der Held steht beim Sprechen nie in der Figur.
 * Befund des Autors, 1.1.2027 (Slick im Pavillon, {rivale} in der Halle der Capital Arena).
 */
import { describe, expect, it } from "vitest";
import { ruecktritt, stehenIneinander } from "./gespraechsabstand";
import { fusskachel, KOERPER_HOEHE } from "./heldkoerper";

const KACHEL = 16;
const mitte = (x: number, y: number) => ({ x: x * KACHEL + 8, y: y * KACHEL + 8 });

describe("Abstand im Gespräch", () => {
  const slick = mitte(6, 11);

  it("tritt auf die Feldmitte zurück, wenn der Held in der Figur steht", () => {
    const held = { x: slick.x, y: slick.y + KOERPER_HOEHE };
    expect(stehenIneinander(held, slick)).toBe(true);
    const feld = fusskachel(held, KACHEL);
    expect(feld).toEqual({ x: 6, y: 12 });
    expect(ruecktritt(held, [slick], mitte(feld.x, feld.y))?.nach).toEqual(mitte(6, 12));
  });

  it("lässt jede Lage, in die der Held von unten, oben oder der Seite laufen kann, auseinander", () => {
    // Der Fußstreifen der Figur hält den Helden 4 Pixel darunter oder darüber, 12 daneben auf.
    for (let dx = -16; dx <= 16; dx++) {
      for (let dy = -16; dy <= 16; dy++) {
        if (Math.abs(dx) < 12 && Math.abs(dy) < KOERPER_HOEHE) continue;
        const held = { x: slick.x + dx, y: slick.y + dy };
        const feld = fusskachel(held, KACHEL);
        if (feld.x === 6 && feld.y === 11) continue; // auf ihrem Feld: kein Platz auf der Mitte
        const ende = ruecktritt(held, [slick], mitte(feld.x, feld.y))?.nach ?? held;
        expect(stehenIneinander(ende, slick), `${dx}, ${dy}`).toBe(false);
      }
    }
  });

  it("bleibt stehen, wenn der Abstand stimmt oder die Feldmitte in einer anderen Figur läge", () => {
    expect(ruecktritt(mitte(6, 12), [slick], mitte(6, 12))).toBeNull();
    expect(ruecktritt(mitte(7, 11), [slick], mitte(7, 11))).toBeNull();
    const held = { x: slick.x, y: slick.y + KOERPER_HOEHE };
    const andere = { x: slick.x, y: slick.y + 20 };
    expect(ruecktritt(held, [slick, andere], mitte(6, 12))).toBeNull();
  });
});
