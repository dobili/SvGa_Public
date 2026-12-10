/**
 * Datenvertrag der Bullies (docs/spiel/auftraege/bullies_auftraege_10-12.md): drei Gegner mit
 * Bully-Modus und großspurigem Temperament, je eine Begegnung im Blitz oder Bullet, eine mit
 * Zeitvorgabe (doppelte Grundzeit für den Helden) und eine langsamere mit 3 + 2 nach zwei
 * Niederlagen. Ink ruft die Begegnungen mit beginnePartie; ändert sich hier etwas, müssen die
 * Dialoge mit.
 */
import { describe, expect, it } from "vitest";
import begegnungen from "../../../../inhalte/abenteuer/begegnungen.json";
import gegner from "../../../../inhalte/abenteuer/gegner.json";

const BULLIES = [
  { name: "zane", gegner: "riverton.bullyZane", sekunden: 180 },
  { name: "rae", gegner: "siliconBay.bullyRae", sekunden: 180 },
  { name: "kip", gegner: "capitalArena.bullyKip", sekunden: 60 },
] as const;
const LANGSAM = { sekunden: 180, zuschlag: 2 };

function begegnung(kennung: string) {
  return begegnungen.begegnungen.find((b) => b.kennung === kennung);
}

describe("Datenvertrag der Bullies", () => {
  it("die Gegner flaggen und sind großspurig", () => {
    for (const b of BULLIES) {
      const profil = gegner.gegner.find((g) => g.kennung === b.gegner);
      expect(profil?.flaggen, b.gegner).toBe(true);
      expect(profil?.temperament, b.gegner).toBe("grossspurig");
    }
  });

  it("je Bully die Partie, die Zeitvorgabe und die langsame Fassung", () => {
    for (const b of BULLIES) {
      const kennung = `bully.${b.name}`;
      expect(begegnung(kennung)?.zeit, kennung).toEqual({ sekunden: b.sekunden, zuschlag: 0 });
      const vorgabe = begegnung(`${kennung}Vorgabe`);
      expect(vorgabe && "vorgabe" in vorgabe ? vorgabe.vorgabe : null, kennung).toBe(b.sekunden);
      expect(begegnung(`${kennung}Langsam`)?.zeit, kennung).toEqual(LANGSAM);
      for (const k of [kennung, `${kennung}Vorgabe`, `${kennung}Langsam`]) {
        expect(begegnung(k)?.gegner, k).toBe(b.gegner);
      }
    }
  });
});
