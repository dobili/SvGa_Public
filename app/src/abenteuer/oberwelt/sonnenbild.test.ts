/**
 * Tests des Pixelbilds der Sonnenstandsanzeige (sonnenbild.ts, sonnenlandschaft.ts, Wunsch des
 * Autors, 30.11.2026: „grafisch schöner, realistischer“): Sonne mittags oben mit Strahlen und
 * gelb, am Abend tief, größer und rot; Mond mit Phase; Sterne nur nachts; das Fenster im
 * Häuschen leuchtet abends; Streifen geben das Bild ohne Verlust wieder.
 */
import { describe, expect, it } from "vitest";
import { MINUTEN_JE_STUNDE, MINUTEN_JE_TAG } from "../regeln/spieluhr";
import {
  bahnpunkt,
  BILD_BREITE,
  BILD_HOEHE,
  mondHell,
  sonnenbild,
  streifen,
  tiefstand,
} from "./sonnenbild";
import { sonnenlage } from "./sonnenstand";

const um = (stunde: number, minute = 0) => MINUTEN_JE_TAG + stunde * MINUTEN_JE_STUNDE + minute;
const rot = (f: number) => (f >> 16) & 0xff;
const gruen = (f: number) => (f >> 8) & 0xff;
const blau = (f: number) => f & 0xff;
const punkt = (punkte: readonly number[], x: number, y: number) => punkte[y * BILD_BREITE + x] ?? 0;

/** Wie viele Punkte die Scheibe hat: gelbe bis rote, deutlich wärmer als der Himmel. */
function sonnenpunkte(stunde: number): number {
  const lage = sonnenlage(um(stunde));
  const { punkte, gestirn } = sonnenbild(lage);
  let anzahl = 0;
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const f = punkt(punkte, gestirn.x + dx, gestirn.y + dy);
      if (rot(f) > 200 && rot(f) - blau(f) > 120) anzahl++;
    }
  }
  return anzahl;
}

describe("Sonnenbild", () => {
  it("Bahn: links am Horizont auf, mittags oben in der Mitte, rechts unter", () => {
    expect(bahnpunkt(0)).toEqual({ x: 3, y: 13 });
    expect(bahnpunkt(0.5)).toEqual({ x: 16, y: 3 });
    expect(bahnpunkt(1).x).toBe(29);
    expect(tiefstand(0.5)).toBe(0);
    expect(tiefstand(0)).toBe(1);
  });

  it("mittags gelbe Sonne oben, blauer Himmel in der Ecke, keine Sterne", () => {
    const bild = sonnenbild(sonnenlage(um(13, 30)));
    expect(bild.gestirn).toEqual({ x: 16, y: 3 });
    const mitte = punkt(bild.punkte, 16, 3);
    expect(rot(mitte)).toBeGreaterThan(240);
    expect(gruen(mitte)).toBeGreaterThan(200);
    const ecke = punkt(bild.punkte, 0, 0);
    expect(blau(ecke)).toBeGreaterThan(rot(ecke));
    expect(bild.sterne).toEqual([]);
  });

  it("tief stehende Sonne am Abend ist größer und röter als mittags", () => {
    expect(sonnenpunkte(19)).toBeGreaterThan(sonnenpunkte(13.5));
    const abend = sonnenbild(sonnenlage(um(19)));
    const rand = punkt(abend.punkte, abend.gestirn.x + 2, abend.gestirn.y);
    expect(rot(rand) - gruen(rand)).toBeGreaterThan(60);
  });

  it("nachts Sterne und Mond, das Fenster im Häuschen leuchtet; mittags nicht", () => {
    const nacht = sonnenbild(sonnenlage(um(1, 30)));
    expect(nacht.sterne.length).toBeGreaterThan(4);
    expect(nacht.sterne.every((s) => s.deckkraft === 1)).toBe(true);
    const FENSTER = { x: 19, y: 14 };
    expect(punkt(nacht.punkte, FENSTER.x, FENSTER.y)).toBe(0xffd070);
    const mittag = sonnenbild(sonnenlage(um(12)));
    expect(punkt(mittag.punkte, FENSTER.x, FENSTER.y)).not.toBe(0xffd070);
  });

  it("Mondphase: Neumond dunkel, Vollmond ganz hell, zunehmend rechts, abnehmend links", () => {
    expect(mondHell(0.5, 1, 0)).toBe(false);
    expect([-0.9, 0, 0.9].every((x) => mondHell(x, 1, 0.5))).toBe(true);
    expect(mondHell(0.5, 1, 0.25)).toBe(true);
    expect(mondHell(-0.5, 1, 0.25)).toBe(false);
    expect(mondHell(-0.5, 1, 0.75)).toBe(true);
    expect(mondHell(0.5, 1, 0.75)).toBe(false);
  });

  it("Landschaft unten in jeder Stunde: Hügel decken den Horizont, die Ecke unten ist Gras", () => {
    for (const stunde of [3, 6, 12, 19, 22]) {
      const { punkte } = sonnenbild(sonnenlage(um(stunde)));
      const unten = punkt(punkte, 0, BILD_HOEHE - 1);
      expect(gruen(unten)).toBeGreaterThanOrEqual(rot(unten));
    }
  });

  it("Streifen geben jedes Bild vollständig und mit weniger Rechtecken wieder", () => {
    const { punkte } = sonnenbild(sonnenlage(um(17)));
    const teile = streifen(punkte);
    const zurueck = new Array<number>(punkte.length).fill(-1);
    for (const s of teile) {
      for (let i = 0; i < s.breite; i++) zurueck[s.y * BILD_BREITE + s.x + i] = s.farbe;
    }
    expect(zurueck).toEqual(punkte);
    expect(teile.length).toBeLessThan(punkte.length / 2);
  });
});
