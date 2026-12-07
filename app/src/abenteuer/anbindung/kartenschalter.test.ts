/**
 * Tests der Schalter für Karten, die über mehrere Züge etwas am Brett zeigen (Wunsch des Autors,
 * 7.12.2026): Fingerzeig, Gefahrenradar, Röntgenblick, Warnsignale und Abzählen lassen sich per
 * Tipp auf die Karte aus- und einblenden; ausgeblendet zeigt die Karte nichts am Brett, Abzählen
 * zählt dann auch beim Antippen einer Figur nicht.
 */
import { describe, expect, it } from "vitest";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import type { Kartensorte, Kartenspiel } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { kartenaktionen } from "./kartenaktionen";
import { sichtbareDauerkarten } from "./useKartendauer";

const SORTEN = kartendatei.karten as unknown as Kartensorte[];
const sorte = (kennung: string): Kartensorte => {
  const s = SORTEN.find((x) => x.kennung === kennung);
  if (!s) throw new Error(`Karte ${kennung} fehlt`);
  return s;
};
const LAGE = { eigeneZuege: 4, halbzug: 8, beendet: false, leserAmZug: true, engineDenkt: false };
const karten = (spiel: Kartenspiel): Partiekarten => ({
  deck: [spiel.kennung],
  gespielt: [spiel],
  wiedereinstieg: false,
  letzterHalbzug: spiel.halbzug,
});
const gespielt = (kennung: string, aus?: boolean): Kartenspiel => ({
  kennung,
  stufe: sorte(kennung).stufe,
  halbzug: 8,
  eigeneZuege: 4,
  ...(aus ? { aus: true } : {}),
});

describe("Schalter der Karten mit Anzeige über mehrere Züge", () => {
  for (const kennung of [
    "fingerzeig",
    "gefahrenradar",
    "roentgenblick",
    "warnsignale",
    "abzaehlen",
  ]) {
    it(`${kennung}: aktiv mit Knopf „Ausblenden“, aus mit „Einblenden“`, () => {
      const an = kartenaktionen(
        sorte(kennung),
        { zustand: "aktiv", grund: null },
        karten(gespielt(kennung)),
        LAGE,
      );
      expect(an).toEqual([{ art: "umschalten", text: "faecher.ausblenden", an: true }]);
      const aus = kartenaktionen(
        sorte(kennung),
        { zustand: "aktiv", grund: null, aus: true },
        karten(gespielt(kennung, true)),
        LAGE,
      );
      expect(aus[0]?.text).toBe("faecher.einblenden");
    });
  }

  it("Abzählen ausgeschaltet steht nicht am Brett, eingeschaltet schon", () => {
    const s = [sorte("abzaehlen")];
    expect(sichtbareDauerkarten(karten(gespielt("abzaehlen")), s, LAGE)).toHaveLength(1);
    expect(sichtbareDauerkarten(karten(gespielt("abzaehlen", true)), s, LAGE)).toHaveLength(0);
  });
});
