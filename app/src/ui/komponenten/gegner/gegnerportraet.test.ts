/**
 * Tests der offenen Stufen in der Gegnerwahl: aus dem Merker oder die Stufe des Gegners, auch die
 * Gruppe „Zum Spaß“.
 */
import { describe, expect, it } from "vitest";
import { GEGNER, durchschnitt } from "../../../engine/gegner";
import { offeneStufenAnfangs, SPASSGRUPPE } from "./gegnerportraet";

describe("offene Stufen beim ersten Zeigen", () => {
  it("aus dem Merker, unbekannte Nummern fallen weg; leerer Merker: alle zu", () => {
    expect([...offeneStufenAnfangs("2,5,11,x", null)]).toEqual([2, 5]);
    expect(offeneStufenAnfangs("", "egal").size).toBe(0);
  });

  it("ohne Merker die Stufe des gewählten Gegners, ohne Gegner keine", () => {
    const g = GEGNER[0];
    if (!g) throw new Error("keine Gegner");
    expect([...offeneStufenAnfangs(null, g.kennung)]).toEqual([Math.round(durchschnitt(g))]);
    expect(offeneStufenAnfangs(null, null).size).toBe(0);
  });

  it("mit Merker kommt die Stufe des gewählten Gegners dazu (App-Prüfung, 22.12.2026)", () => {
    expect([...offeneStufenAnfangs("1", "kiki")]).toEqual([1, SPASSGRUPPE]);
  });

  it("Gruppe „Zum Spaß“ (0.2.88): Schlüssel 0 im Merker und für einen Spaß-Bot", () => {
    expect([...offeneStufenAnfangs("0,1", null)]).toEqual([SPASSGRUPPE, 1]);
    expect([...offeneStufenAnfangs(null, "kiki")]).toEqual([SPASSGRUPPE]);
  });
});
