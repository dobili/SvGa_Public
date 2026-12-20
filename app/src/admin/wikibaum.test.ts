// Tests des Baums der Wiki-Seitenleiste (wikibaum.ts, Wunsch des Autors 20.12.2026).
import { describe, expect, it } from "vitest";
import type { Wikieintrag } from "./schnittstelle";
import { baum, vorfahren } from "./wikibaum";

const seite = (pfad: string, titel: string): Wikieintrag => ({
  pfad,
  titel,
  bereich: "projekt",
  quelle: "docs/x.md",
  laenge: 1,
  stand: null,
  zeit: "2026-12-20 10:00:00",
});

const SEITEN = [
  seite("projekt/regelwerk/wege", "Regelwerk: Wege"),
  seite("projekt/regelwerk", "Regelwerk"),
  seite("projekt/regelwerk/wege/bruecken", "Regelwerk: Wege: Brücken"),
  seite("projekt/welt", "Welt"),
];

describe("Baum der Seitenleiste", () => {
  it("hängt geteilte Seiten unter ihre Übersicht, auch in falscher Reihenfolge", () => {
    const wurzeln = baum(SEITEN);
    expect(wurzeln.map((k) => k.seite.pfad)).toEqual(["projekt/regelwerk", "projekt/welt"]);
    const wege = wurzeln[0]?.kinder[0];
    expect(wege?.kurztitel).toBe("Wege");
    expect(wege?.kinder.map((k) => k.kurztitel)).toEqual(["Brücken"]);
  });

  it("nennt die Vorfahren zum Aufklappen", () => {
    expect(vorfahren("projekt/regelwerk/wege/bruecken", SEITEN)).toEqual([
      "projekt/regelwerk/wege",
      "projekt/regelwerk",
    ]);
    expect(vorfahren("projekt/welt", SEITEN)).toEqual([]);
  });
});
