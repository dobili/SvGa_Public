/**
 * Buchrätsel im Spiel (Auftrag F, 5.12.2026): Dialogvariable, Münzen und Rückweg der Runde.
 * Die Wertung der Karte prüft anbindung/buchraetsel.test.ts, den Dialog dialog/hectorsets.test.ts.
 */
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import type { Aufgabenauftrag } from "../schnittstelle/aufgaben";
import {
  BUCHRAETSEL_GELOEST,
  BUCHRAETSEL_VARIABLE,
  buchraetselMuenzen,
  buchraetselVariablen,
  KEIN_BUCH,
  MUENZEN_JE_BUCHRAETSEL,
} from "./buchraetsel";
import { standNachRunde } from "./rueckweg";
import { leererAbenteuerstand } from "./spielstand";

const DATEN = {
  gegner: [],
  karten: [],
  quests: [],
  begegnungen: [],
  orte: [{ kennung: "mapleFalls", club: { chef: "mapleFalls.coachDelgado" } }],
  runden: [{ kennung: "mapleFalls.hectorSets", ort: "mapleFalls", reihe: false }],
} as unknown as Spieldaten;

const STAND = leererAbenteuerstand(new Date("2026-12-05T10:00:00Z"), "Kim", 900, true);

const AUFTRAG: Aufgabenauftrag = {
  kennung: "mapleFalls.hectorSets#1",
  runde: "mapleFalls.hectorSets",
  steller: "figur.hector.name",
  kapitel: 1,
  buchuebungen: [],
  themen: [],
  anzahl: 3,
  schwierigkeit: 1,
  versuch: 1,
  zaehltFuerApp: true,
  buchraetsel: true,
};

describe("Dialogvariable buchraetsel", () => {
  it("ohne Dienst (Tests, Gesamtsimulation) gilt: kein Buch", () => {
    expect(buchraetselVariablen(undefined)).toEqual({ [BUCHRAETSEL_VARIABLE]: KEIN_BUCH });
  });

  it("nimmt die Zahl des Dienstes: −1 allein, 0 nichts fällig, sonst die fälligen", () => {
    expect(buchraetselVariablen(() => KEIN_BUCH)[BUCHRAETSEL_VARIABLE]).toBe(-1);
    expect(buchraetselVariablen(() => 0)[BUCHRAETSEL_VARIABLE]).toBe(0);
    expect(buchraetselVariablen(() => 4)[BUCHRAETSEL_VARIABLE]).toBe(4);
  });
});

describe("Münzen der Buchrätsel", () => {
  it("je auf Anhieb gelöstes Rätsel, ein Fehlversuch bringt nichts", () => {
    expect(buchraetselMuenzen(["richtig", "falsch", "richtig"])).toBe(2 * MUENZEN_JE_BUCHRAETSEL);
    expect(buchraetselMuenzen(["falsch"])).toBe(0);
  });

  it("der Rückweg zahlt sie jedes Mal und setzt die Zahl der gelösten", () => {
    const zwei = {
      kennung: AUFTRAG.kennung,
      ergebnisse: ["richtig", "falsch", "richtig"] as const,
      sekunden: 60,
    };
    const erst = standNachRunde(STAND, AUFTRAG, zwei, DATEN);
    expect(erst.stand.muenzen).toBe(2 * MUENZEN_JE_BUCHRAETSEL);
    expect(erst.stand.dialogvariablen[BUCHRAETSEL_GELOEST]).toBe(2);
    // Am nächsten Tag wieder: wieder Münzen (anders als eine bestandene Runde, die nur einmal zahlt).
    const keins = { ...zwei, ergebnisse: ["falsch"] as const };
    const dann = standNachRunde(erst.stand, AUFTRAG, keins, DATEN);
    expect(dann.stand.dialogvariablen[BUCHRAETSEL_GELOEST]).toBe(0);
    const wieder = standNachRunde(dann.stand, AUFTRAG, zwei, DATEN);
    expect(wieder.stand.muenzen).toBe(4 * MUENZEN_JE_BUCHRAETSEL);
  });
});
