/**
 * Odette Finch steht nie an zwei Orten zugleich (Zusage an den Hauptchat, 23.12.2026).
 *
 * Zweck: Wer ihre Fallen am Flohmarkt begonnen, aber die Karte noch nicht hat, trifft sie auch nach
 * Akt 1 dort. Ohne die Gegenbedingung am Seeufer (wegGhostCapital.odette) gäbe es sie in Akt 4 doppelt.
 * Abhängigkeiten: inhalte/abenteuer/orte.json, bedingung.ts.
 */
import { describe, expect, it } from "vitest";
import orte from "../../../../inhalte/abenteuer/orte.json";
import { erfuellt } from "./bedingung";

/** Das `wenn` einer Figur aus orte.json. */
function wenn(kennung: string): string {
  const figuren = orte.orte.flatMap((o) => o.figuren as { kennung: string; wenn?: string }[]);
  return figuren.find((f) => f.kennung === kennung)?.wenn ?? "";
}

describe("Odette", () => {
  it("steht nach Akt 1 in jedem Stand an genau einem Ort", () => {
    const wahl = [false, true];
    for (const odetteGetroffen of wahl)
      for (const flohmarktKarteErhalten of wahl)
        for (const odetteAmSee of wahl) {
          const stand = {
            nadelMapleFalls: 1,
            endeAkt1Gesehen: true,
            odetteGetroffen,
            flohmarktKarteErhalten,
            odetteAmSee,
          };
          const orteMitIhr = ["wegMapleCedar.odette", "wegGhostCapital.odette"].filter((k) =>
            erfuellt(wenn(k), stand),
          );
          expect(orteMitIhr, JSON.stringify(stand)).toHaveLength(1);
        }
  });

  it("bleibt für begonnene Fallen am Flohmarkt und ist nach der Karte am See", () => {
    const stand = { nadelMapleFalls: 1, endeAkt1Gesehen: true, odetteGetroffen: true };
    expect(erfuellt(wenn("wegMapleCedar.odette"), stand)).toBe(true);
    const mitKarte = { ...stand, flohmarktKarteErhalten: true };
    expect(erfuellt(wenn("wegGhostCapital.odette"), mitKarte)).toBe(true);
  });
});
