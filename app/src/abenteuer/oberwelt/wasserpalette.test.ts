/**
 * Tests für wasserpalette.ts: Paketwasser in Möbelbildern bekommt den Wasserton der Karte
 * (Sichtprüfung 30.11.2026, Seerosen auf hellcyanfarbenen Quadraten). Die Tabelle rechnet die
 * Pipeline (pipeline/abenteuer/wasserpalette.py, Dauertest dort).
 */
import { describe, expect, it } from "vitest";
import { toeneWasserDaten, wassertonDer } from "./wasserpalette";

/** Zwei Pixel: Paketwasser und ein blaues Auto. */
function probe(): Uint8ClampedArray {
  return Uint8ClampedArray.from([60, 163, 178, 255, 40, 90, 200, 255]);
}

describe("Wasserpalette", () => {
  it("liest den Wasserton der Karte", () => {
    expect(wassertonDer({ properties: [{ name: "wasserton", value: "kanal" }] })).toBe("kanal");
    expect(wassertonDer({ properties: [{ name: "wasserton", value: "lava" }] })).toBeNull();
    expect(wassertonDer({})).toBeNull();
  });

  it("färbt nur Paketwasser, wie der Hintergrund", () => {
    const kanal = probe();
    toeneWasserDaten(kanal, "kanal", false);
    expect([...kanal]).toEqual([73, 142, 121, 255, 40, 90, 200, 255]);
    const winter = probe();
    toeneWasserDaten(winter, "kanal", true);
    expect([...winter.slice(0, 3)]).toEqual([56, 125, 109]);
  });

  it("lässt das Bild ohne Wasserton und ohne Schnee, wie es ist", () => {
    const ohne = probe();
    toeneWasserDaten(ohne, null, false);
    expect([...ohne]).toEqual([...probe()]);
  });
});
