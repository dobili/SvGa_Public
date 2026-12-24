/** Tests der einmaligen Erklärungen (oberwelt/erklaerungen.ts, Spieltest „einstieg“, R9). */
import { describe, expect, it } from "vitest";
import { leererAbenteuerstand } from "../regeln/spielstand";
import type { Ausgang } from "../schnittstelle/partie";
import type { Protokolleintrag } from "../schnittstelle/spielstand";
import { faelligeErklaerung } from "./erklaerungen";

const LEER = leererAbenteuerstand(new Date("2026-11-15T05:00:00Z"), "Mia", 600, false);

/** Ein Protokolleintrag mit diesem Ausgang; die übrigen Felder braucht die Regel nicht. */
function partie(ausgang: Ausgang): Protokolleintrag {
  return {
    ort: "mapleFalls",
    gegner: "juno",
    ergebnis: { ausgang },
  } as unknown as Protokolleintrag;
}

describe("faelligeErklaerung", () => {
  it("schweigt am Anfang", () => {
    expect(faelligeErklaerung(LEER)).toBeNull();
  });

  it("erklärt die ersten Münzen einmal", () => {
    const mitMuenzen = { ...LEER, muenzen: 10 };
    expect(faelligeErklaerung(mitMuenzen)?.schluessel).toBe("erklaerung.muenzen");
    const erklaert = { ...mitMuenzen, dialogvariablen: { muenzenErklaert: true } };
    expect(faelligeErklaerung(erklaert)).toBeNull();
  });

  it("erklärt die Spielstärke nach der ersten gewerteten Partie mit ihrem Wert", () => {
    const gewertet = { ...LEER, wertungPartien: 1, wertung: 616, protokoll: [partie("sieg")] };
    expect(faelligeErklaerung(gewertet)).toEqual({
      schluessel: "erklaerung.staerke",
      werte: { wertung: 616 },
      variable: "staerkeErklaert",
    });
  });

  it("schiebt die Spielstärke nach einer Niederlage auf, bis eine Partie nicht verloren geht", () => {
    const verloren = {
      ...LEER,
      wertungPartien: 1,
      wertung: 591,
      protokoll: [partie("niederlage")],
    };
    expect(faelligeErklaerung(verloren)).toBeNull();
    // Zweite Niederlage, abgebrochene Partie: weiter aufgeschoben.
    const wieder = {
      ...verloren,
      wertungPartien: 2,
      protokoll: [...verloren.protokoll, partie("niederlage")],
    };
    expect(faelligeErklaerung(wieder)).toBeNull();
    const ab = { ...wieder, protokoll: [...wieder.protokoll, partie("abgebrochen")] };
    expect(faelligeErklaerung(ab)).toBeNull();
    // Nach dem ersten Remis oder Sieg kommt sie, mit der Zahl von dann.
    const remis = { ...wieder, wertung: 600, protokoll: [...wieder.protokoll, partie("remis")] };
    expect(faelligeErklaerung(remis)?.werte).toEqual({ wertung: 600 });
    const sieg = { ...wieder, wertung: 612, protokoll: [...wieder.protokoll, partie("sieg")] };
    expect(faelligeErklaerung(sieg)?.schluessel).toBe("erklaerung.staerke");
    // Einmal gezeigt, bleibt sie weg, auch nach der nächsten Niederlage und dem Sieg danach.
    const erklaert = { ...sieg, dialogvariablen: { staerkeErklaert: true } };
    expect(faelligeErklaerung(erklaert)).toBeNull();
  });

  it("lässt die Münzen auch nach einer Niederlage erklären", () => {
    const stand = { ...LEER, muenzen: 5, wertungPartien: 1, protokoll: [partie("niederlage")] };
    expect(faelligeErklaerung(stand)?.schluessel).toBe("erklaerung.muenzen");
  });
});
