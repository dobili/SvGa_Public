/**
 * Tests des gleitenden Tageslichts (tageslicht.ts, Wunsch des Autors, 30.11.2026): mittags hell,
 * ab dem Feierabend der Figuren (aus tagesablaeufe.json gerechnet) klar anders, keine Sprünge,
 * innen dezent, Kontrast bleibt.
 */
import { describe, expect, it } from "vitest";
import ablaeufe from "../../../../inhalte/abenteuer/tagesablaeufe.json" with { type: "json" };
import { MINUTEN_JE_STUNDE, MINUTEN_JE_TAG } from "../regeln/spieluhr";
import type { Tagesablaeufe } from "../regeln/tagesablauf";
import {
  LICHTSCHRITT_MINUTEN,
  lichtminute,
  lichtschritt,
  lichtstaerke,
  tageslicht,
} from "./tageslicht";
import type { Schleier } from "./toenung";

const um = (stunde: number, minute = 0) => MINUTEN_JE_TAG + stunde * MINUTEN_JE_STUNDE + minute;
const staerke = (stunde: number, innen = false, minute = 0) =>
  lichtstaerke(tageslicht(um(stunde, minute), innen).schleier);
/** Ab dieser Stärke sieht man den Unterschied zum Mittag deutlich (Fotos 30.11.2026). */
const DEUTLICH = 0.15;
/** Sichtbar, aber leise. */
const SICHTBAR = 0.05;
/** Größter Unterschied zweier aufeinanderfolgender Lichtschritte (kein Ruck). */
const HOECHSTENS_SCHRITT = 0.07;
/** Innen höchstens so dunkel (Fensterlicht, dezent). */
const INNEN_HOECHSTENS = 0.2;
const STUNDEN_JE_TAG = 24;
const SCHRITTE_JE_TAG = MINUTEN_JE_TAG / LICHTSCHRITT_MINUTEN;

/** Längste Mittagspause zwischen zwei Arbeitsblöcken, die noch kein Feierabend ist (Stunden). */
const PAUSE_HOECHSTENS = 2;
/** Spanne, in der der Feierabend der meisten Figuren liegen soll (Stunden). */
const FEIERABEND_FRUEHESTENS = 17;
const FEIERABEND_SPAETESTENS = 18;
/** Anteil der Arbeitsenden, ab dem der Feierabend im Licht sichtbar sein soll (Teilzeit zählt nicht). */
const FRUEHE_ENDEN_ANTEIL = 0.1;

/**
 * Feierabend je Figur: Ende eines Arbeitsblocks mit festem Ende (nicht rund um die Uhr), nach dem
 * nicht bald ein weiterer beginnt. Seit „Tagesablauf mit Leben“ (16.12.2026) haben viele Figuren
 * eine Mittagspause (Arbeit 9 bis 12, Pause, Arbeit 13 bis 18); das Ende um 12 ist kein Feierabend.
 */
function arbeitsenden(): number[] {
  const figuren = Object.values((ablaeufe as unknown as Tagesablaeufe).figuren);
  return figuren.flatMap((f) => {
    const arbeit = (f.bloecke ?? []).filter((b) => b.art === "arbeit" && b.von !== b.bis);
    const pause = (bis: number, von: number) => (von - bis + STUNDEN_JE_TAG) % STUNDEN_JE_TAG;
    return arbeit
      .filter((a) => !arbeit.some((b) => b !== a && pause(a.bis, b.von) <= PAUSE_HOECHSTENS))
      .map((a) => a.bis);
  });
}

/** Erste Stunde, zu der mehr als die Hälfte der Arbeitenden gegangen ist. */
function feierabendDerMeisten(): number {
  const enden = arbeitsenden();
  for (let s = 0; s < STUNDEN_JE_TAG; s++) {
    if (enden.filter((e) => e <= s).length * 2 > enden.length) return s;
  }
  throw new Error("Kein Feierabend in tagesablaeufe.json");
}

/**
 * Frühester Feierabend, der nicht nur eine Ausnahme ist: das Ende, vor dem höchstens ein Zehntel
 * der Arbeitenden gegangen ist. Seit 16.12.2026 arbeiten einzelne Figuren nur bis mittags (Teilzeit,
 * Schulkinder); deren Ende um 12 Uhr ist kein Zeichen für den Abend.
 */
function fruehesterFeierabend(): number {
  const enden = [...arbeitsenden()].sort((a, b) => a - b);
  return enden[Math.floor(enden.length * FRUEHE_ENDEN_ANTEIL)] ?? STUNDEN_JE_TAG;
}

/** Relative Leuchtdichte nach WCAG eines Kanals 0..1. */
function linear(k: number): number {
  const GRENZE = 0.03928;
  return k <= GRENZE ? k / 12.92 : ((k + 0.055) / 1.055) ** 2.4;
}

/** Farbe unter dem Licht (malgenommen oder überdeckt), als Leuchtdichte. */
function leuchtdichteUnter(farbe: number, schleier: Schleier | null): number {
  const kanaele = [16, 8, 0].map((bits) => {
    const k = ((farbe >> bits) & 0xff) / 0xff;
    if (!schleier) return k;
    const s = ((schleier.farbe >> bits) & 0xff) / 0xff;
    if (schleier.mischung) return k * s;
    return k * (1 - schleier.deckkraft) + s * schleier.deckkraft;
  });
  const [r = 0, g = 0, b = 0] = kanaele.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe("Tageslicht nach der Spieluhr", () => {
  it("mittags draußen ohne Schleier, um Mitternacht der Nachtschleier", () => {
    expect(tageslicht(um(12), false)).toEqual({ toenung: null, schleier: null });
    expect(tageslicht(um(0), false).toenung).toBe("nacht");
    expect(tageslicht(um(23), true).toenung).toBe("innennacht");
  });

  it("ab dem Feierabend der meisten Figuren klar anders als mittags", () => {
    const feierabend = feierabendDerMeisten();
    const erste = fruehesterFeierabend();
    // Feierabend der meisten zwischen 17 und 18 Uhr (16.12.2026: viele Abläufe arbeiten bis 18);
    // das Licht ist auf 17 Uhr eingestellt und wird danach nur dunkler.
    expect(feierabend).toBeGreaterThanOrEqual(FEIERABEND_FRUEHESTENS);
    expect(feierabend).toBeLessThanOrEqual(FEIERABEND_SPAETESTENS);
    expect(staerke(erste)).toBeGreaterThanOrEqual(SICHTBAR);
    expect(staerke(feierabend)).toBeGreaterThanOrEqual(DEUTLICH);
    expect(staerke(12)).toBe(0);
  });

  it("wird vom Mittag bis in die Nacht stetig dunkler, morgens stetig heller", () => {
    for (let s = 12; s < 21; s++) expect(staerke(s + 1)).toBeGreaterThanOrEqual(staerke(s));
    for (let s = 5; s < 9; s++) expect(staerke(s + 1)).toBeLessThanOrEqual(staerke(s));
  });

  it("kein Ruck: Nachbarschritte unterscheiden sich wenig, auch beim Übergang in die Nacht", () => {
    for (const innen of [false, true]) {
      for (let i = 0; i < SCHRITTE_JE_TAG; i++) {
        const a = staerke(0, innen, i * LICHTSCHRITT_MINUTEN);
        const b = staerke(0, innen, (i + 1) * LICHTSCHRITT_MINUTEN);
        expect(Math.abs(a - b), `Schritt ${i} innen=${innen}`).toBeLessThanOrEqual(
          HOECHSTENS_SCHRITT,
        );
      }
    }
  });

  it("innen dezent: höchstens etwa ein Fünftel dunkler, mittags gar nicht", () => {
    for (let s = 0; s < STUNDEN_JE_TAG; s++) {
      expect(staerke(s, true)).toBeLessThanOrEqual(INNEN_HOECHSTENS);
    }
    expect(staerke(12, true)).toBe(0);
  });

  // Creme gegen Navy (helle Fläche gegen Umriss): Am Tag und in der Dämmerung mindestens 4,5:1
  // (wie Text), in der Nacht mit dem bekannten Nachtschleier mindestens 3:1 (Grafik, WCAG 1.4.11).
  it("Kontrast bleibt: Creme gegen Navy zu jeder Stunde, draußen und innen", () => {
    const CREME = 0xf5f0e6;
    const NAVY = 0x16253d;
    const TAGS = 4.5;
    const NACHTS = 3;
    for (let i = 0; i < STUNDEN_JE_TAG * 2; i++) {
      const s = i % STUNDEN_JE_TAG;
      const { toenung, schleier: licht } = tageslicht(um(s), i >= STUNDEN_JE_TAG);
      const MINDESTENS = toenung === "nacht" ? NACHTS : TAGS;
      const hell = leuchtdichteUnter(CREME, licht);
      const dunkel = leuchtdichteUnter(NAVY, licht);
      expect((hell + 0.05) / (dunkel + 0.05), `${s} Uhr`).toBeGreaterThanOrEqual(MINDESTENS);
    }
  });

  it("ein Lichtschritt ist eine Viertelstunde", () => {
    expect(lichtschritt(um(16, 14))).toBe(lichtschritt(um(16)));
    expect(lichtschritt(um(16, 15))).toBe(lichtschritt(um(16)) + 1);
    expect(tageslicht(um(16, 14), false)).toEqual(tageslicht(um(16), false));
  });
});

describe("Tageslicht im Winter (Spieltest Akt 3 und 4: 19 Uhr im Dezember war taghell)", () => {
  const um = (stunde: number) => stunde * MINUTEN_JE_STUNDE;
  it("rechnet nachmittags später und morgens früher, mittags gleich", () => {
    expect(lichtminute(um(19), true)).toBe(um(21));
    expect(lichtminute(um(7), true)).toBe(um(6));
    expect(lichtminute(um(12), true)).toBe(um(14));
    expect(lichtminute(um(19), false)).toBe(um(19));
  });
  it("ist um 19 Uhr im Winter draußen Nacht, im Sommer Dämmerung", () => {
    expect(tageslicht(um(19), false, true).toenung).toBe("nacht");
    expect(tageslicht(um(19), false).toenung).not.toBe("nacht");
    expect(tageslicht(um(11), false, true).toenung).toBeNull();
  });
  it("dunkelt im Winter um 17 Uhr stärker als im Sommer", () => {
    const winter = lichtstaerke(tageslicht(um(17), false, true).schleier);
    const sommer = lichtstaerke(tageslicht(um(17), false).schleier);
    expect(winter).toBeGreaterThan(sommer);
  });
});
