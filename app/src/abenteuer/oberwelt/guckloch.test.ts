/** Tests des Gucklochs (guckloch.ts, gucklochhaus.ts): Umrechnung ins Hausbild und weiches Öffnen. */
import { describe, expect, it, vi } from "vitest";
import type Phaser from "phaser";
import type { Bildlage } from "./durchblick";
import { AUSSEN, INNEN, lochUm, type Loch } from "./guckloch";

const gesetzt = vi.hoisted(() => new Map<object, readonly unknown[]>());
vi.mock("./gucklochfilter", () => ({
  legeGucklochAn: (bild: object) => ({
    setze: (l: readonly unknown[]) => gesetzt.set(bild, l),
  }),
}));
import { Gucklochhaus, oeffnungSchritt } from "./gucklochhaus";

const haus: Bildlage = {
  x: 100,
  y: 200,
  ursprungX: 0,
  ursprungY: 0,
  massstabX: 0.5,
  massstabY: 0.5,
  drehung: 0,
  spiegeln: false,
  breite: 200,
  hoehe: 100,
};

describe("lochUm", () => {
  it("rechnet Weltpunkt und Radien in Pixel des Hausbildes um", () => {
    expect(lochUm(haus, 110, 210, 1)).toEqual({
      x: 20,
      y: 20,
      innen: INNEN * 2,
      aussen: AUSSEN * 2,
      offen: 1,
    });
  });

  it("gespiegelt zählt x von rechts; die Mitte darf über dem First liegen", () => {
    expect(lochUm({ ...haus, spiegeln: true }, 110, 195, 1)).toMatchObject({ x: 180, y: -10 });
  });
});

describe("oeffnungSchritt", () => {
  it("öffnet und schließt weich, nie NaN", () => {
    expect(oeffnungSchritt(0, 1, 125)).toBeCloseTo(0.5);
    expect(oeffnungSchritt(0.2, 0, 125)).toBe(0);
    expect(oeffnungSchritt(0, 1, Number.NaN)).toBe(1);
  });
});

describe("Gucklochhaus", () => {
  const bild = (depth: number) => ({ active: true, depth }) as unknown as Phaser.GameObjects.Image;
  const rechteck = { x: 110, y: 210, breite: 14, hoehe: 21 };
  const loecher = (b: object) => (gesetzt.get(b) ?? []) as readonly Loch[];

  it("alle Teile vor der Figur bekommen das Loch, Teile hinter ihr nicht; danach schließt es", () => {
    const [vorn, hinten] = [bild(360), bild(10)];
    const h = new Gucklochhaus(() => haus);
    h.nimm(vorn);
    h.nimm(hinten);
    h.schritt(1000, [{ name: "held", rechteck, tiefe: 50, verdeckt: true }]);
    expect(loecher(vorn)).toHaveLength(1);
    expect(loecher(vorn)[0]?.offen).toBe(1);
    expect(loecher(hinten)).toHaveLength(0);
    h.schritt(100, []);
    expect(loecher(vorn)[0]?.offen).toBeCloseTo(0.6);
    h.schritt(1000, []);
    expect(loecher(vorn)).toHaveLength(0);
  });
});
