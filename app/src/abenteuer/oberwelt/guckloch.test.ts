/** Tests des Gucklochs (guckloch.ts, lochschicht.ts): weiches Öffnen und welche Bilder eins bekommen. */
import { describe, expect, it, vi } from "vitest";
import type Phaser from "phaser";
import { AUSSEN, lochBeruehrt, type Loch } from "./guckloch";
import { Lochschicht, oeffnungSchritt } from "./lochschicht";

describe("oeffnungSchritt", () => {
  it("öffnet und schließt weich, nie NaN", () => {
    expect(oeffnungSchritt(0, 1, 125)).toBeCloseTo(0.5);
    expect(oeffnungSchritt(0.2, 0, 125)).toBe(0);
    expect(oeffnungSchritt(0, 1, Number.NaN)).toBe(1);
  });
});

describe("lochBeruehrt", () => {
  it("nur Bilder, die der Kreis erreicht", () => {
    const r = { x: 0, y: 0, breite: 20, hoehe: 20 };
    expect(lochBeruehrt(r, 10, 10)).toBe(true);
    expect(lochBeruehrt(r, 20 + AUSSEN - 1, 10)).toBe(true);
    expect(lochBeruehrt(r, 20 + AUSSEN, 10)).toBe(false);
  });
});

describe("Lochschicht", () => {
  /** Ein Bild dieser Tiefe, `x`: linker Rand. */
  const bild = (depth: number, x = 100) => ({
    bild: { active: true, depth } as unknown as Phaser.GameObjects.Image,
    grenzen: { x, y: 200, breite: 100, hoehe: 50 },
  });
  const rechteck = { x: 110, y: 210, breite: 14, hoehe: 21 };
  const held = { name: "held", rechteck, tiefe: 50, verdeckt: true };

  /** Schicht mit einem Zeichner, der sich nur merkt, was er malen soll. */
  function aufbau() {
    const stand = { loecher: [] as readonly Loch[], anzahl: new Map<object, number>() };
    const schicht = new Lochschicht({
      setze: (l) => {
        stand.loecher = l;
      },
      male: (b, n) => {
        stand.anzahl.set(b, n);
      },
    });
    return { schicht, stand };
  }

  it("alles vor der Figur im Kreis bekommt das Loch, dahinter und weit weg nichts", () => {
    const bilder = [bild(360), bild(300), bild(10), bild(360, 400)];
    const { schicht, stand } = aufbau();
    schicht.schritt(1000, [held], () => bilder);
    expect(stand.loecher).toMatchObject([{ x: 117, y: 220.5, offen: 1 }]);
    expect([...stand.anzahl.values()]).toEqual([1, 1, 0, 0]);
    schicht.schritt(100, [], () => bilder);
    expect(stand.loecher[0]?.offen).toBeCloseTo(0.6);
    schicht.schritt(1000, [], () => bilder);
    expect(stand.loecher).toHaveLength(0);
    expect([...stand.anzahl.values()]).toEqual([0, 0, 0, 0]);
  });

  it("jedes Bild bekommt nur die Löcher der Figuren, vor denen es liegt", () => {
    const bilder = [bild(360), bild(60)];
    const { schicht, stand } = aufbau();
    const juno = { ...held, name: "gefolge:juno", tiefe: 80 };
    schicht.schritt(1000, [juno, held], () => bilder);
    expect([...stand.anzahl.values()]).toEqual([2, 1]);
    // Das erste Loch gehört der flacheren Figur.
    expect(stand.loecher.map((l) => (l as { tiefe?: number }).tiefe)).toEqual([50, 80]);
  });

  it("geht die Figur weiter, wandert das Loch mit", () => {
    const bilder = [bild(360), bild(360, 400)];
    const { schicht, stand } = aufbau();
    schicht.schritt(1000, [held], () => bilder);
    schicht.schritt(16, [{ ...held, rechteck: { ...rechteck, x: 440 } }], () => bilder);
    expect(stand.loecher).toMatchObject([{ x: 447, y: 220.5, offen: 1 }]);
    expect([...stand.anzahl.values()]).toEqual([0, 1]);
  });

  it("ohne verdeckte Figur liest sie die Bilder gar nicht", () => {
    const bilder = vi.fn(() => []);
    aufbau().schicht.schritt(16, [{ ...held, verdeckt: false }], bilder);
    expect(bilder).not.toHaveBeenCalled();
  });
});
