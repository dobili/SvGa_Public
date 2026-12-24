/**
 * Tests des offenen Gesprächs im Spielstand (oberwelt/offenesgespraech.ts), auch mit alten Ständen.
 * Warum: Wer mitten im Gespräch nach dem Finale neu lud, verlor die Siegerehrung (24.12.2026).
 */
import { describe, expect, it } from "vitest";
import { abenteuerstandAus } from "../../speicher/abenteuerstandLesen";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import {
  beimLaden,
  mitGespeicherterZeit,
  mitOffenemGespraech,
  ohneOffenesGespraech,
  WIEDERVERSUCHE,
} from "./offenesgespraech";

const VICTOR = "capital-arena-halle.victor";
const FELD = { karte: "capitalArena.halle", x: 14, y: 8, richtung: "rechts" } as const;

/** Ein Stand, wie ihn 0.4.8 und 0.4.25 schrieben: ohne das Feld `gespraechVersuche`. */
const alt = (dazu: object = {}): Abenteuerstand => {
  const stand = abenteuerstandAus({
    version: 1,
    begonnen: "2026-11-08T05:00:00.000Z",
    held: { name: "Kim", figur: "held-0" },
    handlung: { akt: 4, szene: "akt4.finale", liga: null, durchlauf: 1 },
    position: FELD,
    dialogvariablen: { finaleTischGesehen: true },
    ...dazu,
  });
  if (!stand) throw new Error("Stand nicht lesbar");
  return stand;
};

describe("offenes Gespräch", () => {
  it("alte Stände ohne offenes Gespräch laden wie bisher", () => {
    expect(beimLaden(alt())).toBeNull();
    // Mitten im Gespräch entstanden (bis 0.4.26): Der Merker steht schon, sonst nichts.
    const mitten = alt({ dialogvariablen: { finaleBesprochen: true }, rueckmeldungOffen: null });
    expect(beimLaden(mitten)).toBeNull();
    expect(mitten.dialogvariablen.finaleBesprochen).toBe(true);
  });

  it("eine offene Rückmeldung aus einem alten Stand öffnet sich weiter", () => {
    expect(beimLaden(alt({ rueckmeldungOffen: VICTOR }))?.verweis).toBe(VICTOR);
  });

  it("öffnet sich nach dem Laden wieder, aber nicht endlos", () => {
    let stand = mitOffenemGespraech(alt(), VICTOR, FELD);
    for (let i = 1; i <= WIEDERVERSUCHE; i++) {
      const offen = beimLaden(stand);
      expect(offen?.verweis).toBe(VICTOR);
      // Der Versuch übersteht das Speichern und Lesen.
      stand = abenteuerstandAus(JSON.parse(JSON.stringify(offen?.stand))) ?? stand;
      expect(stand.gespraechVersuche).toBe(i);
    }
    const danach = beimLaden(stand);
    expect(danach?.verweis).toBeNull();
    expect(danach?.stand.rueckmeldungOffen).toBeNull();
  });

  it("das Ende räumt beides ab", () => {
    const stand = ohneOffenesGespraech({
      ...alt({ rueckmeldungOffen: VICTOR }),
      gespraechVersuche: 2,
    });
    expect(stand.rueckmeldungOffen).toBeNull();
    expect(stand.gespraechVersuche).toBe(0);
  });

  it("behält die Spielzeit, die im Gespräch in den Speicher kam", () => {
    const hier = alt({ spielzeitSekunden: 10, spielzeitJeOrt: { capitalArena: 10 } });
    const weggelegt = {
      ...hier,
      spielzeitSekunden: 41,
      spielzeitJeOrt: { capitalArena: 41 },
      zuletztGespielt: "2026-12-24T16:00:00.000Z",
      muenzen: hier.muenzen + 5,
    };
    const ende = mitGespeicherterZeit(hier, weggelegt);
    expect(ende).toEqual({ ...weggelegt, muenzen: hier.muenzen });
    // Älterer Speicher, kein Speicher und ein anderer Spielstand ändern nichts.
    expect(mitGespeicherterZeit(weggelegt, hier)).toBe(weggelegt);
    expect(mitGespeicherterZeit(hier, null)).toBe(hier);
    expect(mitGespeicherterZeit(hier, { ...weggelegt, begonnen: "anders" })).toBe(hier);
  });
});
