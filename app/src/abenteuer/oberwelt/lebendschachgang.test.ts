/** Tests des Gehens auf dem Rasenbrett (lebendschachgang.ts, gangart.ts Bremse, begleiterweg.ts WARTET). */
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Auffuehrung } from "../regeln/lebendschach";
import { Gangartsteuerung } from "./gangart";
import { merkeJoystick, merkeJoystickRennen, vergissEingaben } from "./gehalteneeingabe";
import { BRETT_TEMPO, Brettgang, Feldhalt, HALT_MS, rueckeZu } from "./lebendschachgang";
import { standpunkt } from "./lebendschachstand";

/** Körper des Helden: steht, solange der Test nichts anderes sagt. */
const { Body } = vi.hoisted(() => ({
  Body: class {
    velocity = { lengthSq: () => 0 };
  },
}));
vi.mock("phaser", () => ({
  default: {
    Scenes: { Events: { UPDATE: "update" } },
    Input: { Events: { POINTER_DOWN: "pointerdown" } },
    Physics: { Arcade: { Body } },
  },
}));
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

describe("Einrasten nach dem Loslassen (Befund 32)", () => {
  const K = 16;
  const BRETT = { a1: { x: 9, y: 95 }, h8: { x: 16, y: 88 } } as Auffuehrung;
  const ZIEL = { x: 14, y: 92 };

  /** Ein stehender Held am Punkt `von`; zurück kommt, wo er nach zwei Sekunden steht. */
  function rasteEin(von: { x: number; y: number }, ziel: typeof ZIEL | null) {
    const hoerer: Record<string, (...a: number[]) => void> = {};
    const an = { on: (n: string, f: () => void) => (hoerer[n] = f), off: vi.fn() };
    const held = {
      ...von,
      body: new Body(),
      setPosition(x: number, y: number) {
        Object.assign(this, { x, y });
      },
    };
    const zugang = { szene: { events: an, input: an }, held, kachel: K };
    const gang = new Brettgang(zugang as never, BRETT, { bremse: () => 1 }, vi.fn());
    gang.setzeZiel(ziel);
    for (let i = 0; i < 100; i++) hoerer.update?.(0, 20);
    return { x: held.x, y: held.y };
  }

  const p = standpunkt(ZIEL, K);
  it("nah am Zielfeld rückt er auf dessen Mitte", () => {
    expect(rasteEin({ x: p.x + 11, y: p.y }, ZIEL)).toEqual(p);
  });
  it("weiter weg oder ohne eigenen Zug bleibt er auf seinem Feld", () => {
    const daneben = standpunkt({ x: 15, y: 92 }, K);
    expect(rasteEin({ x: p.x + 14, y: p.y }, ZIEL)).toEqual(daneben);
    expect(rasteEin({ x: p.x + 11, y: p.y }, null)).toEqual(daneben);
  });
});
