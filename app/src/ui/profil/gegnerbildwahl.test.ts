/** Tests des Porträts eigener Bots: lesen, schreiben, speichern. */
import { describe, expect, it } from "vitest";
import { FEHLERARTEN } from "../../engine/fehlerart";
import type { EigenerGegner } from "../../engine/gegner";
import { eigenerGegnerAus } from "../../speicher/gegner";
import { bildVon, mitBild } from "./gegnerbildwahl";

const STUFE = 3;
const BOT: EigenerGegner = {
  kennung: "eigen-bild",
  name: "Bauklotz",
  stufenJePhase: { eroeffnung: STUFE, mittelspiel: STUFE, endspiel: STUFE },
  fehlerarten: FEHLERARTEN,
  stil: 0,
  blindeFlecken: [],
  portraet: "bild-003",
};

describe("Porträt eigener Bots", () => {
  it("liest das gewählte Porträt als Profilbild", () => {
    expect(bildVon(BOT)).toEqual({ art: "wahl", kennung: "bild-003" });
  });

  it("ein anderes Bild ersetzt die Kennung, kein Bild entfernt sie", () => {
    const anders = mitBild(BOT, { art: "wahl", kennung: "bild-120" });
    expect(anders.portraet).toBe("bild-120");
    expect(mitBild(anders, null).portraet).toBeUndefined();
  });

  it("übersteht Speichern und Laden; ein früher gebautes Bild fällt weg", () => {
    const geladen = eigenerGegnerAus(JSON.parse(JSON.stringify(BOT)));
    expect(geladen?.portraet).toBe("bild-003");
    const gebaut = eigenerGegnerAus({
      ...BOT,
      portraet: undefined,
      portraetBau: { svg: "<svg/>" },
    });
    expect(gebaut?.portraet).toBeUndefined();
  });
});
