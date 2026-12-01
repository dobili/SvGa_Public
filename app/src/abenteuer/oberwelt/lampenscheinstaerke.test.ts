/**
 * Tests zur Stärke des Lampenscheins (lampenscheinstaerke.ts): Mittags kein Schein, abends wachsend, nachts voll,
 * innen auf eigener Skala, dunkle Karten und helle Erzähltönungen ohne Schein.
 */
import { describe, expect, it } from "vitest";
import { lampenscheinStaerke } from "./lampenscheinstaerke";
import { tageslicht } from "./tageslicht";
import { lichtAus } from "./toenung";

const STUNDE = 60;
/** Zweiter Spieltag, damit die Minute nicht am Tagesanfang liegt. */
const TAG = 24 * STUNDE;

function draussen(stunde: number): number {
  return lampenscheinStaerke(tageslicht(TAG + stunde * STUNDE, false));
}

function innen(stunde: number): number {
  return lampenscheinStaerke(tageslicht(TAG + stunde * STUNDE, true));
}

describe("lampenscheinStaerke", () => {
  it("draußen: mittags aus, abends wachsend, nachts voll", () => {
    expect(draussen(12)).toBe(0);
    expect(draussen(17)).toBe(0);
    expect(draussen(18)).toBeGreaterThan(0);
    expect(draussen(19)).toBeGreaterThan(draussen(18));
    expect(draussen(20)).toBeGreaterThan(draussen(19));
    expect(draussen(23)).toBe(1);
    expect(draussen(3)).toBe(1);
  });

  it("innen: nachmittags aus, abends sichtbar, nachts voll", () => {
    expect(innen(12)).toBe(0);
    expect(innen(19)).toBeGreaterThan(0.5);
    expect(innen(23)).toBe(1);
  });

  it("Tönungen der Geschichte", () => {
    expect(lampenscheinStaerke(lichtAus("nacht"))).toBe(1);
    expect(lampenscheinStaerke(lichtAus("abend"))).toBeGreaterThan(0.5);
    expect(lampenscheinStaerke(lichtAus("dunkel"))).toBe(0);
    expect(lampenscheinStaerke(lichtAus("nebel"))).toBe(0);
    expect(lampenscheinStaerke(lichtAus(null))).toBe(0);
  });
});
