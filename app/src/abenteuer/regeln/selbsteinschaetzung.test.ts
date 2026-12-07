/**
 * Tests für selbsteinschaetzung.ts (R2, Wunsch des Autors 7.12.2026): Punkte → Startstärke,
 * Vorrang der App-Wertung und gezählter Partien, und der Dialog auf dem Dachboden
 * (maple-falls-dachboden.ink, ambrose_fragt) meldet die Summe in beiden Sprachen.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Wirkungen } from "../dialog/geschichte";
import {
  mitSelbsteinschaetzung,
  SELBSTEINSCHAETZUNG_HOECHSTENS,
  staerkeNachSelbsteinschaetzung,
} from "./selbsteinschaetzung";
import { leererAbenteuerstand } from "./spielstand";
import { mitAppWertung } from "./wertung";

const JETZT = new Date("2026-12-07T09:00:00Z");
/** Höchstens so viele Schritte, bis die erste Partie beginnt. */
const MAX_SCHRITTE = 80;

describe("Selbsteinschätzung: Punkte und Startstärke", () => {
  it("ordnet 0 bis 6 Punkte 600 bis 1600 zu und begrenzt Ausreißer", () => {
    const staerken = [0, 1, 2, 3, 4, 5, 6].map(staerkeNachSelbsteinschaetzung);
    expect(staerken).toEqual([600, 600, 800, 1000, 1200, 1400, 1600]);
    expect(staerkeNachSelbsteinschaetzung(-1)).toBe(600);
    expect(staerkeNachSelbsteinschaetzung(SELBSTEINSCHAETZUNG_HOECHSTENS + 3)).toBe(1600);
    expect(staerkeNachSelbsteinschaetzung(Number.NaN)).toBe(600);
  });

  it("setzt A und E bei einem neuen Stand ohne App-Wertung", () => {
    const neu = leererAbenteuerstand(JETZT, "Kim", null, false);
    const geschaetzt = mitSelbsteinschaetzung(neu, 4);
    expect(geschaetzt.wertung).toBe(1200);
    expect(geschaetzt.eingangswertung).toBe(1200);
    // Bei 0 Punkten bleibt der Stand derselbe.
    expect(mitSelbsteinschaetzung(neu, 0)).toBe(neu);
  });

  it("ändert nichts, wenn die App-Wertung schon gilt oder eine Partie für A zählte", () => {
    const mitApp = leererAbenteuerstand(JETZT, "Kim", 900, false);
    expect(mitSelbsteinschaetzung(mitApp, 6)).toBe(mitApp);
    const gespielt = { ...leererAbenteuerstand(JETZT, "Kim", null, false), wertungPartien: 1 };
    expect(mitSelbsteinschaetzung(gespielt, 6)).toBe(gespielt);
  });

  it("weicht einer später erstmals gelesenen App-Wertung", () => {
    const geschaetzt = mitSelbsteinschaetzung(leererAbenteuerstand(JETZT, "Kim", null, false), 6);
    expect(mitAppWertung(geschaetzt, 750).wertung).toBe(750);
  });
});

/** Spielt ambrose_erwacht mit festen Wahlen und gibt die gemeldeten Punkte zurück. */
function punkteImDialog(sprache: "de" | "en", wahl: number, durchlauf = 1): number[] {
  const datei = new URL(
    `../../../../inhalte/abenteuer/dialoge/${sprache}/maple-falls-dachboden.ink`,
    import.meta.url,
  );
  const json =
    new Compiler(readFileSync(datei, "utf8"), new CompilerOptions(null, [], true))
      .Compile()
      .ToJson() ?? "";
  const gemeldet: number[] = [];
  const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, {
    get: (_ziel, name) =>
      name === "schaetzeStaerke" ? (p: number) => gemeldet.push(p) : () => undefined,
  });
  const geschichte = new Geschichte(json, wirkungen, { durchlauf }, "Kim");
  geschichte.starte("ambrose_erwacht");
  for (let i = 0; i < MAX_SCHRITTE; i++) {
    const schritt = geschichte.weiter();
    if (schritt.art === "ende") break;
    if (schritt.art === "wahl") geschichte.waehle(Math.min(wahl, schritt.wahlen.length - 1));
  }
  return gemeldet;
}

describe("Selbsteinschätzung im ersten Gespräch mit Ambrose", () => {
  for (const sprache of ["de", "en"] as const) {
    it(`meldet die Summe der drei Antworten (${sprache})`, () => {
      expect(punkteImDialog(sprache, 0)).toEqual([0]);
      expect(punkteImDialog(sprache, 1)).toEqual([3]);
      expect(punkteImDialog(sprache, 2)).toEqual([6]);
    });

    it(`fragt im Neuen Spiel+ nicht (${sprache})`, () => {
      expect(punkteImDialog(sprache, 2, 2)).toEqual([]);
    });
  }
});
