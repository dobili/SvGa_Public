/**
 * Tests der Heldenführung (fuehrungsschicht.ts, Heldfuehrung): Ein geführter Weg endet auch dann,
 * wenn der Held sich bewegt, aber nicht ankommt.
 *
 * Warum: Im Spieler-Durchlauf (3.12.2026) hing der Dialog am Steg von Cedar Creek („Mrs. Okafor
 * geht mit der Thermoskanne voraus …“, `#gehe:held>34,20`) minutenlang: Der Held zitterte vor dem
 * Ziel, und die Führung zählte nur echten Stillstand als festgefahren.
 */
import { describe, expect, it, vi } from "vitest";

// Die Führung braucht nur Position und setPosition des Helden; Phaser selbst wird nicht geladen.
vi.mock("phaser", () => ({ default: {} }));

const { Heldfuehrung } = await import("./fuehrungsschicht");

const KACHEL = 16;
/** Ein Bild bei 60 Bildern je Sekunde (ms). */
const BILD_MS = 16;

/** Ein Held, der sich nur über setPosition und von außen bewegt. */
function held(x: number, y: number) {
  const h = {
    x,
    y,
    setPosition(nx: number, ny: number) {
      h.x = nx;
      h.y = ny;
      return h;
    },
  };
  return h;
}

describe("Heldfuehrung", () => {
  it("rückt weiter, wenn der Held vor dem Feld hin und her pendelt", () => {
    const fertig = vi.fn();
    const f = new Heldfuehrung([{ x: 2, y: 0 }], KACHEL, fertig);
    // Ziel ist die Mitte von (2, 0): x = 40. Der Held pendelt zwischen 34 und 30, kommt nie näher.
    const h = held(30, 8);
    let schritte = 0;
    while (!fertig.mock.calls.length && schritte < 200) {
      f.richtung(h as never, BILD_MS);
      h.x = h.x === 30 ? 34 : 30;
      schritte += 1;
    }
    expect(fertig).toHaveBeenCalled();
    expect(schritte).toBeLessThan(100);
  });

  it("lässt einen Helden laufen, der näherkommt", () => {
    const fertig = vi.fn();
    const f = new Heldfuehrung([{ x: 3, y: 0 }], KACHEL, fertig);
    const h = held(8, 8);
    for (let i = 0; i < 20; i++) {
      expect(f.richtung(h as never, BILD_MS)).toBe("rechts");
      h.x += 1;
    }
    expect(fertig).not.toHaveBeenCalled();
  });
});
