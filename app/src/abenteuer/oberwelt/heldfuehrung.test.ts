/**
 * Tests der Heldenführung (heldfuehrung.ts): Blick bleibt beim Versatz quer, kein Pendeln um einen
 * Punkt bei langsamen Bildern, Neuplanung statt Sprung, und ein Ende auch dann, wenn der Held sich
 * bewegt, aber nicht ankommt.
 *
 * Warum: Spieler-Durchlauf 3.12.2026 (Dialog hing am Steg von Cedar Creek, Held zitterte vor dem
 * Ziel) und Befund des Autors 7.12.2026 (Blick flackert links/rechts, Held hängt; Spieltest P7).
 */
import { describe, expect, it, vi } from "vitest";
import { Heldfuehrung, zielfeldMit } from "./heldfuehrung";
import type { Wegpunkt } from "./wegpunkte";

/** Tempo des Helden (szene.ts, TEMPO) und ein Bild bei 60 Bildern je Sekunde (ms). */
const TEMPO = 56;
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

/** Bewegt den Helden ein Bild lang mit der Geschwindigkeit der Führung (ohne Physik). */
function laufe(f: Heldfuehrung, h: ReturnType<typeof held>, ms = BILD_MS) {
  const s = f.schritt(h, TEMPO, ms);
  if (s) h.setPosition(h.x + (s.vx * ms) / 1000, h.y + (s.vy * ms) / 1000);
  return s;
}

describe("Heldfuehrung", () => {
  it("behält den Blick des Kachelschritts beim Versatz quer (Bahnwechsel auf dem Steg)", () => {
    const punkte: Wegpunkt[] = [
      { x: 24, y: 8, blick: "rechts" },
      { x: 24, y: 4, blick: "rechts" },
      { x: 40, y: 4, blick: "rechts" },
    ];
    const fertig = vi.fn();
    const f = new Heldfuehrung(punkte, { x: 2, y: 0 }, fertig);
    const h = held(8, 8);
    const blicke = new Set<string>();
    for (let i = 0; i < 200 && !fertig.mock.calls.length; i++) {
      const s = laufe(f, h);
      if (s) blicke.add(s.blick);
    }
    expect(fertig).toHaveBeenCalled();
    expect([...blicke]).toEqual(["rechts"]);
    expect(h).toMatchObject({ x: 40, y: 4 });
  });

  it("pendelt bei langen Bildern nicht um den Punkt (Bild von 80 ms, 4,5 Pixel je Bild)", () => {
    const fertig = vi.fn();
    const f = new Heldfuehrung([{ x: 40, y: 8, blick: "rechts" }], { x: 2, y: 0 }, fertig);
    const h = held(8, 8);
    const richtungen: number[] = [];
    for (let i = 0; i < 40 && !fertig.mock.calls.length; i++) {
      const s = laufe(f, h, 80);
      if (s) richtungen.push(Math.sign(s.vx));
    }
    expect(fertig).toHaveBeenCalled();
    expect(richtungen.every((r) => r >= 0)).toBe(true);
  });

  it("plant neu, wenn der Held feststeckt, statt ihn durchs Hindernis zu setzen", () => {
    const fertig = vi.fn();
    const umweg: Wegpunkt[] = [
      { x: 8, y: 24, blick: "unten" },
      { x: 40, y: 24, blick: "rechts" },
    ];
    const neuPlanen = vi.fn(() => umweg);
    const f = new Heldfuehrung(
      [{ x: 40, y: 8, blick: "rechts" }],
      { x: 2, y: 1 },
      fertig,
      neuPlanen,
    );
    const h = held(8, 8);
    // Ein Statist steht im Weg: Der Held bleibt stehen, solange er nach rechts will.
    for (let i = 0; i < 300 && !fertig.mock.calls.length; i++) {
      const s = f.schritt(h, TEMPO, BILD_MS);
      if (s && s.vx === 0) h.setPosition(h.x, h.y + (s.vy * BILD_MS) / 1000);
      else if (s && neuPlanen.mock.calls.length) h.setPosition(h.x + (s.vx * BILD_MS) / 1000, h.y);
    }
    expect(neuPlanen).toHaveBeenCalledTimes(1);
    expect(fertig).toHaveBeenCalled();
    expect(h).toMatchObject({ x: 40, y: 24 });
  });

  it("rückt weiter, wenn der Held vor dem Punkt hin und her pendelt und keine Planung hilft", () => {
    const fertig = vi.fn();
    const f = new Heldfuehrung([{ x: 40, y: 8, blick: "rechts" }], { x: 2, y: 0 }, fertig);
    const h = held(30, 8);
    let schritte = 0;
    while (!fertig.mock.calls.length && schritte < 200) {
      f.schritt(h, TEMPO, BILD_MS);
      h.x = h.x === 30 ? 34 : 30;
      schritte += 1;
    }
    expect(fertig).toHaveBeenCalled();
    expect(schritte).toBeLessThan(100);
  });
});

describe("Blick am Ziel (Oberflächentest abenteuer-portraet, 9.12.2026)", () => {
  it("merkt sich Feld und Blick am Ende des Wegs", () => {
    const ziel = zielfeldMit(
      [
        { x: 16, y: 7 },
        { x: 17, y: 8 },
      ],
      "oben",
    );
    expect(ziel).toEqual({ x: 17, y: 8, blick: "oben" });
    const f = new Heldfuehrung([{ x: 40, y: 8, blick: "unten" }], ziel, () => undefined);
    // Das Ziel bleibt ein Feld, der Blick gilt fürs Sichern mitten im Weg (szene.ts, position).
    expect(f.ziel).toEqual({ x: 17, y: 8 });
    expect(f.zielblick).toBe("oben");
  });

  it("nimmt den Blick aus dem Feldziel des Auftrags (vor das Gesicht, heldplatz.ts)", () => {
    const auftrag = { wer: "held", ziel: { feld: { x: 17, y: 8 }, blick: "oben" as const } };
    expect(zielfeldMit([{ x: 17, y: 8 }], null, auftrag)?.blick).toBe("oben");
  });

  it("ohne Weg kein Ziel, ohne Figur am Ziel kein Blick", () => {
    expect(zielfeldMit([], "oben")).toBeNull();
    expect(new Heldfuehrung([], { x: 1, y: 1 }, () => undefined).zielblick).toBeNull();
  });
});
