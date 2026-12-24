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
    const namen = ["odetteGetroffen", "flohmarktKarteErhalten", "odetteAmSee", "endeAkt3Gesehen"];
    for (let bits = 0; bits < 2 ** namen.length; bits += 1) {
      const wahl = Object.fromEntries(
        namen.map((n, i) => [n, Math.floor(bits / 2 ** i) % 2 === 1]),
      );
      const stand = { nadelMapleFalls: 1, endeAkt1Gesehen: true, ...wahl };
      const orteMitIhr = ["wegMapleCedar.odette", "wegGhostCapital.odette"].filter((k) =>
        erfuellt(wenn(k), stand),
      );
      expect(orteMitIhr, JSON.stringify(stand)).toHaveLength(1);
    }
  });

  it("wartet ungetroffen am Flohmarkt, bis Akt 4 beginnt, dann am See", () => {
    const stand = { nadelMapleFalls: 1, endeAkt1Gesehen: true };
    expect(erfuellt(wenn("wegMapleCedar.odette"), stand)).toBe(true);
    expect(erfuellt(wenn("wegGhostCapital.odette"), { ...stand, endeAkt3Gesehen: true })).toBe(
      true,
    );
  });

  it("bleibt für begonnene Fallen am Flohmarkt und ist nach der Karte am See", () => {
    const stand = { nadelMapleFalls: 1, endeAkt1Gesehen: true, odetteGetroffen: true };
    expect(erfuellt(wenn("wegMapleCedar.odette"), stand)).toBe(true);
    const mitKarte = { ...stand, flohmarktKarteErhalten: true };
    expect(erfuellt(wenn("wegGhostCapital.odette"), mitKarte)).toBe(true);
  });
});
