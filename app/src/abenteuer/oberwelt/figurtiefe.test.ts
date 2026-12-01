/**
 * Tests für figurtiefe.ts: Der Held liegt hinter Figuren, die weiter unten stehen, und vor denen
 * darüber, auch wenn ihn die Möbelregel gehoben hat (Befund des Autors, 30.11.2026 abends).
 */
import { describe, expect, it } from "vitest";
import { andereFiguren, GEHOBEN, tiefeBeiFiguren } from "./figurtiefe";

/** Bild einer Figur (21 × 21, PixelLab bei 2/3) um ihren Punkt, Füße 8 Pixel darunter. */
function bild(x: number, y: number) {
  return { x: x - 10, y: y - 13, breite: 21, hoehe: 21 };
}

describe("tiefeBeiFiguren", () => {
  it("ohne überlappende Figur bleibt die Tiefe der Möbelregel", () => {
    expect(tiefeBeiFiguren(215.01, 200, bild(100, 200), [])).toBe(215.01);
    const weit = { tiefe: 212, bild: bild(160, 212) };
    expect(tiefeBeiFiguren(215.01, 200, bild(100, 200), [weit])).toBe(215.01);
  });

  it("Gehweg Maple Falls: der Statist eine Reihe tiefer liegt vor dem Helden", () => {
    const statist = { tiefe: 216, bild: bild(108, 216) };
    // Neben dem Zaun hob die Möbelregel den Helden auf 220,01: Er deckte den Statisten zu.
    expect(tiefeBeiFiguren(220.01, 200, bild(100, 200), [statist])).toBeCloseTo(215.99);
    expect(tiefeBeiFiguren(200, 200, bild(100, 200), [statist])).toBe(200);
  });

  it("eine Figur dahinter bleibt hinter dem Helden, auch wenn ihn ein Möbel senkt", () => {
    const dahinter = { tiefe: 190, bild: bild(104, 190) };
    expect(tiefeBeiFiguren(185, 200, bild(100, 200), [dahinter])).toBeCloseTo(190.01);
  });

  it("gehobene Stehende: es zählt ihr Punkt (Ada am Marktstand, gehoben auf 284)", () => {
    const ada = { tiefe: 284.01, bild: bild(104, 264), fuss: 264 };
    expect(tiefeBeiFiguren(270, 270, bild(100, 270), [ada])).toBeCloseTo(284.02);
    expect(tiefeBeiFiguren(250, 250, bild(100, 250), [ada])).toBe(250);
  });
});

describe("andereFiguren", () => {
  const sprite = (x: number, y: number, depth: number, type = "Sprite") => ({
    type,
    x,
    y,
    depth,
    visible: true,
    getBounds: () => ({ x: x - 10, y: y - 13, width: 21, height: 21 }),
  });

  it("nimmt nur Sprites in der Nähe, stehend oder sitzend, ohne den Helden", () => {
    const held = sprite(100, 200, 200);
    const liste = [
      held,
      sprite(108, 216, 216),
      sprite(108, 216, 216, "Image"), // Möbelbild
      sprite(300, 200, 200), // weit weg
      sprite(100, 210, 242), // liegt im Bett (zwei Kacheln tiefer gezeichnet)
      sprite(96, 190, 100000), // Vogel im Flug
    ];
    expect(andereFiguren(held, liste, 16)).toEqual([
      { tiefe: 216, bild: { x: 98, y: 203, breite: 21, hoehe: 21 } },
    ]);
  });

  it("gehobene Stehende zählen mit ihrem Punkt, auch weiter als eine Kachel über ihm", () => {
    const held = sprite(100, 270, 270);
    const ada = { ...sprite(104, 264, 284.01), getData: (k: string) => k === GEHOBEN };
    expect(andereFiguren(held, [held, ada], 16)).toEqual([
      { tiefe: 284.01, bild: { x: 94, y: 251, breite: 21, hoehe: 21 }, fuss: 264 },
    ]);
  });
});
