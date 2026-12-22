/** Umriss verschneiter Dächer (winterumriss.ts): gleiche Farben wie in schneeflaechen.py. */
import { describe, expect, it } from "vitest";
import { faerbeDaten } from "./jahreszeitfarben";
import { winterangaben } from "./winterumriss";

const DUNKEL = [58, 58, 80, 255];
const BRAUN = [123, 91, 58, 255];
const SCHNEE = [214, 213, 211, 255];

/** 3 × 4 Pixel: dunkler Rand um zwei braune Dachpixel in der Mitte. */
function dach(): Uint8ClampedArray {
  const mitte = [DUNKEL, BRAUN, DUNKEL].flat();
  const rand = [DUNKEL, DUNKEL, DUNKEL].flat();
  return Uint8ClampedArray.from([rand, mitte, mitte, rand].flat());
}
const pixel = (d: Uint8ClampedArray, i: number) => [...d.slice(i * 4, i * 4 + 4)];

describe("Dachumriss im Schnee (Wasserturm Riverton, 22.12.2026)", () => {
  it("behält mit dach_umriss den dunklen Rand, das Dach wird Schnee", () => {
    const d = dach();
    faerbeDaten("haus", "winter", d, 3, 4, { dach: [[0, 0, 3, 4]], umriss: true });
    expect(pixel(d, 0)).toEqual(DUNKEL);
    expect(pixel(d, 3)).toEqual(DUNKEL);
    expect(pixel(d, 4)).toEqual(SCHNEE);
  });

  it("lässt andere Dächer wie bisher (Rand wird Schnee)", () => {
    const d = dach();
    faerbeDaten("haus", "winter", d, 3, 4, { dach: [[0, 0, 3, 4]] });
    expect(pixel(d, 0)).not.toEqual(DUNKEL);
  });

  it("winterangaben nennt nur gesetzte Felder", () => {
    const grund = { quelle: "", breite: 48, hoehe: 112, kollision: true };
    expect(winterangaben(grund)).toEqual({});
    expect(winterangaben({ ...grund, dach: 50, dach_umriss: true, boden_hell: true })).toEqual({
      dach: 50,
      umriss: true,
      hell: true,
    });
  });
});
