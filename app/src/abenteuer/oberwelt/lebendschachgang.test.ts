/** Tests des Gehens auf dem Rasenbrett (lebendschachgang.ts, gangart.ts Bremse, begleiterweg.ts WARTET). */
import { afterEach, describe, expect, it, vi } from "vitest";
import { Gangartsteuerung } from "./gangart";
import { merkeJoystick, merkeJoystickRennen, vergissEingaben } from "./gehalteneeingabe";
import { BRETT_TEMPO, Feldhalt, HALT_MS, rueckeZu } from "./lebendschachgang";

vi.mock("phaser", () => ({ default: { Scenes: { Events: { UPDATE: "update" } } } }));
afterEach(vergissEingaben);

const NORMALTEMPO = 56;

describe("Tempo auf dem Brett", () => {
  it("langsamer und ohne Rennen, auch auf dem Rad; ohne Bremse wie bisher", () => {
    const g = new Gangartsteuerung(true);
    merkeJoystickRennen(true);
    const [rennen, rad] = [g.faktor(), g.fahrfaktor()];
    expect(rennen).toBeGreaterThan(1);
    g.bremse = () => BRETT_TEMPO;
    expect(g.rennt()).toBe(false);
    expect(g.faktor()).toBe(BRETT_TEMPO);
    expect(g.fahrfaktor()).toBeLessThan(1);
    g.bremse = () => 1;
    expect([g.faktor(), g.fahrfaktor()]).toEqual([rennen, rad]);
  });

  it("rückt höchstens um die Weite und nie über die Mitte hinaus", () => {
    expect(rueckeZu(5, 8, 1)).toBe(6);
    expect(rueckeZu(5, 4.5, 1)).toBe(4.5);
    expect(rueckeZu(8, 8, 1)).toBe(8);
  });
});

describe("Halt auf dem Zielfeld", () => {
  it("geht bis zur Mitte, hält kurz an und gibt den Helden dann frei", () => {
    const held = {
      x: 0,
      y: 0,
      setPosition(x: number, y: number) {
        this.x = x;
        this.y = y;
      },
    };
    const los = vi.fn();
    const halt = new Feldhalt({ x: 8, y: 0 }, { x: 0, y: 0 }, "rechts", los);
    const BILD = 20;
    let zeit = 0;
    let angekommen = 0;
    while (los.mock.calls.length === 0 && zeit < 5_000) {
      const s = halt.schritt(held, NORMALTEMPO * BRETT_TEMPO, BILD);
      if (s) held.x += (s.vx * BILD) / 1_000;
      else angekommen ||= zeit;
      zeit += BILD;
    }
    expect(held.x).toBe(8);
    expect(los).toHaveBeenCalledOnce();
    expect(zeit - angekommen).toBeGreaterThanOrEqual(HALT_MS);
  });

  it("hält, solange der Daumen drückt (Fund N139)", () => {
    const held = { x: 8, y: 0, setPosition: () => undefined };
    const los = vi.fn();
    const halt = new Feldhalt({ x: 8, y: 0 }, { x: 0, y: 0 }, "rechts", los);
    merkeJoystick({ richtung: "unten", blick: "unten" });
    for (let i = 0; i < 100; i++) expect(halt.schritt(held, NORMALTEMPO, 20)).toBeNull();
    expect(los).not.toHaveBeenCalled();
    merkeJoystick(null);
    halt.schritt(held, NORMALTEMPO, 20);
    expect(los).toHaveBeenCalledOnce();
  });
});
