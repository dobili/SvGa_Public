/**
 * Tests der Sonnenstandsanzeige (sonnenstand.ts, Sonnenstand.tsx, Wunsch des Autors, 30.11.2026):
 * Sonne von Aufgang bis Untergang, Mond in der Nacht, Worte statt Ziffern, Feierabend passend zu
 * den Tagesabläufen.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MINUTEN_JE_STUNDE, MINUTEN_JE_TAG } from "../regeln/spieluhr";
import { abschnittZur, sonnenlage, SONNENAUFGANG, SONNENUNTERGANG } from "./sonnenstand";
import { Sonnenstand } from "./Sonnenstand";

const um = (stunde: number, minute = 0) => MINUTEN_JE_TAG + stunde * MINUTEN_JE_STUNDE + minute;

describe("Sonnenstand", () => {
  it("Sonne geht links auf, steht am Mittag oben und geht rechts unter", () => {
    expect(sonnenlage(um(SONNENAUFGANG))).toMatchObject({ koerper: "sonne", anteil: 0 });
    expect(sonnenlage(um(13, 30)).anteil).toBeCloseTo(0.5);
    expect(sonnenlage(um(SONNENUNTERGANG - 1)).koerper).toBe("sonne");
    expect(sonnenlage(um(SONNENUNTERGANG))).toMatchObject({ koerper: "mond", anteil: 0 });
    expect(sonnenlage(um(1, 30)).anteil).toBeCloseTo(0.5);
  });

  it("Himmel: mittags blau, nachts dunkel", () => {
    const blau = (f: number) => f & 0xff;
    const rot = (f: number) => (f >> 16) & 0xff;
    expect(blau(sonnenlage(um(12)).himmel)).toBeGreaterThan(rot(sonnenlage(um(12)).himmel));
    expect(sonnenlage(um(2)).himmel).toBe(0x0b1424);
  });

  it("Abschnitte passen zu den Tagesabläufen: ab 16 Uhr Feierabend, ab 18 Uhr Abend", () => {
    expect([7, 10, 12, 15, 16, 17, 18, 22, 3].map(abschnittZur)).toEqual([
      "morgen",
      "vormittag",
      "mittag",
      "nachmittag",
      "feierabend",
      "feierabend",
      "abend",
      "nacht",
      "nacht",
    ]);
  });

  it("zeigt keine Ziffern, nennt die Tageszeit in Worten als zugänglichen Namen", () => {
    const html = renderToStaticMarkup(<Sonnenstand spielminute={um(17)} />);
    expect(html).toContain(
      'aria-label="Tageszeit: Später Nachmittag. Viele machen jetzt Feierabend."',
    );
    expect(html).toContain('data-koerper="sonne"');
    expect(html.replace(/<[^>]*>/g, "")).not.toMatch(/\d/);
    const nachts = renderToStaticMarkup(<Sonnenstand spielminute={um(23)} />);
    expect(nachts).toContain('data-koerper="mond"');
    expect(nachts).toContain("Tageszeit: Nacht.");
  });
});
