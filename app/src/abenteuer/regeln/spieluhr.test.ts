/** Tests der Spieluhr (regeln/spieluhr.ts): ungleichmäßige Phasen, Warten, Angaben aus Ink. */
import { describe, expect, it } from "vitest";
import {
  MINUTEN_JE_TAG,
  START_SPIELMINUTE,
  nachWarten,
  naechsteStunde,
  phase,
  rueckeVor,
  spieltag,
  spieluhrNachPartie,
  stundeAus,
  stundeJetzt,
  uhrNachAngabe,
} from "./spieluhr";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";

const MIN = 60_000;
const um = (stunde: number, tag = 1) => (tag - 1) * MINUTEN_JE_TAG + stunde * 60;

describe("Spieluhr", () => {
  it("neuer Stand: erster Morgen, 8 Uhr", () => {
    expect(stundeJetzt({})).toBe(8);
    expect(spieltag({})).toBe(1);
    expect(stundeJetzt({ spieluhr: START_SPIELMINUTE })).toBe(8);
  });

  it("Phasen nach Stunden", () => {
    expect([6, 8, 9, 17, 18, 20, 21, 0, 5].map(phase)).toEqual([
      "morgen", "morgen", "tag", "tag", "abend", "abend", "nacht", "nacht", "nacht",
    ]); // prettier-ignore
  });

  it("ein Spieltag dauert 2 echte Stunden, ungleichmäßig verteilt", () => {
    expect(rueckeVor(um(6), 15 * MIN)).toBeCloseTo(um(9));
    expect(rueckeVor(um(9), 50 * MIN)).toBeCloseTo(um(18));
    expect(rueckeVor(um(18), 15 * MIN)).toBeCloseTo(um(21));
    expect(rueckeVor(um(21), 40 * MIN)).toBeCloseTo(um(6, 2));
    expect(rueckeVor(um(6), 120 * MIN)).toBeCloseTo(um(6, 2));
  });

  it("über Phasengrenzen hinweg im jeweiligen Tempo", () => {
    // 8 Uhr: noch 5 echte Minuten Morgen (12 Spielminuten je Minute), dann 5 Minuten Tag (10,8).
    expect(rueckeVor(um(8), 10 * MIN)).toBeCloseTo(um(9) + 5 * 10.8);
  });

  it("Warten: nächste solche Stunde, nie zurück", () => {
    expect(naechsteStunde(um(14), 22)).toBe(um(22));
    expect(naechsteStunde(um(23), 7)).toBe(um(7, 2));
    expect(naechsteStunde(um(7), 7)).toBe(um(7, 2));
    expect(stundeAus(um(1, 2))).toBe(1);
  });

  it("Warten: eine oder zwei Stunden auf die Minute, auch über Mitternacht (25.12.2026)", () => {
    expect(nachWarten(um(12) + 10, "stunde")).toBe(um(13) + 10);
    expect(nachWarten(um(12), "zweiStunden")).toBe(um(14));
    expect(nachWarten(um(23) + 30, "stunde")).toBe(um(0, 2) + 30);
    expect(spieltag({ spieluhr: nachWarten(um(23), "zweiStunden") })).toBe(2);
    expect(nachWarten(um(14), "nacht")).toBe(um(22));
  });

  it("Angabe aus Ink: Name oder Stunde, gleiche Phase bleibt", () => {
    expect(uhrNachAngabe(um(14), "abend")).toBe(um(19));
    expect(uhrNachAngabe(um(19) + 30, "abend")).toBe(um(19) + 30);
    expect(uhrNachAngabe(um(22) + 10, "22")).toBe(um(22) + 10);
    expect(uhrNachAngabe(um(23), "morgen")).toBe(um(7, 2));
    expect(uhrNachAngabe(um(10), "unsinn")).toBeNull();
    // Nachlauf (Spieltest Akt 1, 7.12.2026): kurz nach dem Ziel bleibt die Uhr, statt einen Tag zu springen.
    expect(uhrNachAngabe(um(22), "abend")).toBe(um(22));
    expect(uhrNachAngabe(um(1, 2), "nacht")).toBe(um(1, 2));
    // Abend und Nacht bis in den frühen Morgen (Spieltest Akt 1, 8.12.2026 abends): „Es wird dunkel“
    // um 23 Uhr springt nicht auf den nächsten Abend.
    expect(uhrNachAngabe(um(23), "abend")).toBe(um(23));
    expect(uhrNachAngabe(um(2, 2), "abend")).toBe(um(2, 2));
    expect(uhrNachAngabe(um(6, 2), "abend")).toBe(um(19, 2));
    expect(uhrNachAngabe(um(23), "mittag")).toBe(um(12, 2));
    expect(uhrNachAngabe(um(16), "mittag")).toBe(um(16));
    // Mehrtägige Sprünge (Spieltest Akt 2, 8.12.2026): „Es dauert neun Tage.“
    expect(uhrNachAngabe(um(22), "morgen+1")).toBe(um(7, 2));
    expect(uhrNachAngabe(um(11), "tag+9")).toBe(um(12, 10));
    expect(uhrNachAngabe(um(11), "15+2")).toBe(um(15, 3));
    expect(uhrNachAngabe(um(11), "tag+0")).toBeNull();
    expect(uhrNachAngabe(um(11), "unsinn+1")).toBeNull();
  });
});

describe("Spieluhr im gespeicherten Stand (23.11.2026)", () => {
  it("übersteht Speichern und Lesen; ältere Stände ohne Uhr bleiben am ersten Morgen", () => {
    const jetzt = new Date("2026-11-23T12:00:00Z");
    const s = { ...leererAbenteuerstand(jetzt, "Kim", 600, false), spieluhr: 23 * 60 };
    const gelesen = abenteuerstandAus(JSON.parse(JSON.stringify(s)));
    expect(gelesen && stundeJetzt(gelesen)).toBe(23);
    const alt = abenteuerstandAus(
      JSON.parse(JSON.stringify(leererAbenteuerstand(jetzt, "Kim", 600, false))),
    );
    expect(alt?.spieluhr).toBeUndefined();
  });
});

describe("spieluhrNachPartie (Spieltest Akt 3 und 4: 13 Partien um 19 Uhr)", () => {
  const neunzehn = 19 * 60;
  it("rückt eine Minute je Zug vor, mindestens 10, höchstens 60", () => {
    expect(spieluhrNachPartie(neunzehn, 60)).toBe(neunzehn + 30);
    expect(spieluhrNachPartie(neunzehn, 3)).toBe(neunzehn + 10);
    expect(spieluhrNachPartie(neunzehn, 200)).toBe(neunzehn + 60);
  });
});
