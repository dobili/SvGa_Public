// Aufgabenrunden: Umfang aus dem Zeitbudget, Schwierigkeit, Bestehen (Regelwerk R30, R31).
import { GRUNDSPRACHE, ladeSprache, setzeSprache } from "../../i18n/sprache";
import { describe, expect, it } from "vitest";
import type { Aufgabenauftrag } from "../schnittstelle/aufgaben";
import {
  antwortergebnis,
  bestehensgrenze,
  BESTEHENSGRENZE,
  mitRundenergebnis,
  motivanzahl,
  naechsteRunde,
  noetigePunkte,
  NOTAUSGANG_AB_VERSUCH,
  NOTAUSGANG_GRENZE,
  punktetext,
  reiheBestanden,
  schwierigkeitAus,
  schwierigkeitDesVersuchs,
  wertung,
  wertungsversuch,
} from "./aufgaben";

const MAPLE_FALLS = { minuten: 12, buchuebungenDesClubs: 3, bloecke: 2 };

const AUFTRAG: Aufgabenauftrag = {
  kennung: "mapleFalls.reiheSam#1",
  runde: "mapleFalls.reiheSam",
  steller: "figur.sam.name",
  kapitel: 0,
  buchuebungen: ["ueb:droh-ignorieren"],
  themen: ["haengend"],
  anzahl: 3,
  schwierigkeit: 2,
  versuch: 1,
  zaehltFuerApp: true,
};

describe("Aufgabenrunden", () => {
  it("rechnet die Schwierigkeit aus der Wertung nach der Tabelle R30", () => {
    expect(schwierigkeitAus(null)).toBe(1);
    expect(schwierigkeitAus(699)).toBe(1);
    expect(schwierigkeitAus(700)).toBe(2);
    expect(schwierigkeitAus(1299)).toBe(3);
    expect(schwierigkeitAus(1300)).toBe(4);
    expect(schwierigkeitAus(2000)).toBe(5);
  });

  it("verteilt das Zeitbudget nach Abzug der Buchübungen auf die Blöcke", () => {
    // 12 Minuten, drei Buchübungen à 120 s → 360 s für Motive; Schwierigkeit 2: 60 s → 6, je Block 3.
    const block = { buchuebungen: ["ueb:x"], themen: ["haengend"], anzahl: null, ...MAPLE_FALLS };
    expect(motivanzahl(block, 2)).toBe(3);
    // Schwierigkeit 5: 150 s → 2 Motive, je Block 1.
    expect(motivanzahl(block, 5)).toBe(1);
    // Feste Zahl geht vor; ohne Themen gibt es keine Motive.
    expect(motivanzahl({ ...block, anzahl: 5 }, 2)).toBe(5);
    expect(motivanzahl({ ...block, themen: [] }, 2)).toBe(0);
  });

  it("deckelt die Motive des Budgets mit `hoechstens` (Dex in Cedar Creek: fünf statt sieben)", () => {
    const cedarCreek = { minuten: 15, buchuebungenDesClubs: 3, bloecke: 2 };
    const dex = { buchuebungen: ["ueb:a", "ueb:b"], themen: ["matt1"], anzahl: null };
    // 900 − 360 = 540 s; Schwierigkeit 1: 50 s → 10, je Block 5; gedeckelt 3.
    expect(motivanzahl({ ...dex, ...cedarCreek }, 1)).toBe(5);
    expect(motivanzahl({ ...dex, ...cedarCreek, hoechstens: 3 }, 1)).toBe(3);
    // Starke Spieler bekommen nicht mehr als bisher: Schwierigkeit 4 → 4 Motive, je Block 2.
    expect(motivanzahl({ ...dex, ...cedarCreek, hoechstens: 3 }, 4)).toBe(2);
    // Eine feste Zahl geht vor der Obergrenze.
    expect(motivanzahl({ ...dex, ...cedarCreek, anzahl: 6, hoechstens: 3 }, 1)).toBe(6);
  });

  it("macht den zweiten Versuch eine Stufe leichter, nie unter 1", () => {
    expect(schwierigkeitDesVersuchs(3, 1)).toBe(3);
    expect(schwierigkeitDesVersuchs(3, 2)).toBe(2);
    expect(schwierigkeitDesVersuchs(1, 4)).toBe(1);
  });

  it("besteht ab 70 Prozent, mit Hilfe zählt halb", () => {
    const e = (...ergebnisse: ("richtig" | "mitHilfe" | "falsch")[]) => ({
      kennung: "k",
      ergebnisse,
      sekunden: 10,
    });
    expect(
      wertung(e("richtig", "richtig", "richtig", "richtig", "richtig", "richtig", "mitHilfe")),
    ).toEqual({ punkte: 6.5, moeglich: 7, bestanden: true });
    expect(wertung(e("richtig", "falsch", "falsch")).bestanden).toBe(false);
    expect(wertung(e()).bestanden).toBe(false);
  });

  it("lässt ab dem vierten Versuch die Hälfte der Punkte genügen (R31, Notausgang)", () => {
    const e = (...ergebnisse: ("richtig" | "mitHilfe" | "falsch")[]) => ({
      kennung: "k",
      ergebnisse,
      sekunden: 10,
    });
    const allesMitHilfe = e("mitHilfe", "mitHilfe", "mitHilfe");
    expect(bestehensgrenze(NOTAUSGANG_AB_VERSUCH - 1)).toBe(BESTEHENSGRENZE);
    expect(bestehensgrenze(NOTAUSGANG_AB_VERSUCH)).toBe(NOTAUSGANG_GRENZE);
    expect(wertung(allesMitHilfe).bestanden).toBe(false);
    expect(wertung(allesMitHilfe, 3).bestanden).toBe(false);
    expect(wertung(allesMitHilfe, 4)).toEqual({ punkte: 1.5, moeglich: 3, bestanden: true });
    expect(wertung(allesMitHilfe, 7).bestanden).toBe(true);
    // Auch im Notausgang: Wer nur die Lösung zeigen lässt, besteht nicht.
    expect(wertung(e("mitHilfe", "falsch", "falsch"), 4).bestanden).toBe(false);
    expect(wertung(e("falsch", "falsch", "falsch"), 9).bestanden).toBe(false);
    expect(noetigePunkte(3, 3)).toBe(2.5);
    expect(noetigePunkte(3, 4)).toBe(1.5);
    expect(noetigePunkte(10, 4)).toBe(5);
    expect(noetigePunkte(7, 5)).toBe(3.5);
  });

  it("wertet Proben und Buchrätsel immer wie einen ersten Versuch", () => {
    expect(wertungsversuch({ versuch: 4 })).toBe(4);
    expect(wertungsversuch({ versuch: 4, einmal: true })).toBe(1);
    expect(wertungsversuch({ versuch: 9, buchraetsel: true })).toBe(1);
  });

  it("besteht die Runde im vierten Versuch mit lauter Hilfen, vorher nicht", () => {
    const allesMitHilfe = {
      kennung: "k",
      ergebnisse: ["mitHilfe", "mitHilfe", "mitHilfe"] as const,
      sekunden: 10,
    };
    let runden: ReturnType<typeof mitRundenergebnis> = [];
    for (const versuch of [1, 2, 3]) {
      runden = mitRundenergebnis(runden, { ...AUFTRAG, versuch }, allesMitHilfe);
      expect(runden[0]).toMatchObject({ bestanden: false, versuche: versuch });
    }
    runden = mitRundenergebnis(runden, { ...AUFTRAG, versuch: 4 }, allesMitHilfe);
    expect(runden[0]).toMatchObject({ bestanden: true, versuche: 4, punkte: 1.5 });
  });

  it("wertet gelöst mit Hinweis oder Fehlversuch als „mitHilfe“, Lösung zeigen als falsch", () => {
    expect(antwortergebnis(true, false)).toBe("richtig");
    expect(antwortergebnis(true, true)).toBe("mitHilfe");
    expect(antwortergebnis(false, false)).toBe("falsch");
    expect(antwortergebnis(false, true)).toBe("falsch");
  });

  it("verspricht nur dann eine leichtere Runde, wenn sie leichter wird", () => {
    expect(naechsteRunde({ versuch: 1, schwierigkeit: 2 })).toBe("leichter");
    expect(naechsteRunde({ versuch: 1, schwierigkeit: 1 })).toBe("gleich");
    expect(naechsteRunde({ versuch: 2, schwierigkeit: 1 })).toBe("gleich");
    expect(naechsteRunde({ versuch: 3, schwierigkeit: 1 })).toBe("notausgang");
    expect(naechsteRunde({ versuch: 3, schwierigkeit: 3 })).toBe("notausgang");
    expect(naechsteRunde({ versuch: 6, schwierigkeit: 1 })).toBe("notausgang");
  });

  it("nennt die nötigen Punkte in halben Schritten, passend zur Wertung", async () => {
    await ladeSprache("en");
    expect(noetigePunkte(3)).toBe(2.5);
    expect(noetigePunkte(4)).toBe(3);
    expect(noetigePunkte(7)).toBe(5);
    expect(noetigePunkte(10)).toBe(7);
    expect(punktetext(2.5)).toBe("2,5");
    expect(punktetext(3)).toBe("3");
    setzeSprache("en");
    expect(punktetext(2.5)).toBe("2.5");
    setzeSprache(GRUNDSPRACHE);
    // Wer genau die nötigen Punkte hat, besteht.
    for (const moeglich of [1, 2, 3, 4, 5, 6, 7, 10, 13]) {
      const noetig = noetigePunkte(moeglich);
      expect(noetig >= moeglich * BESTEHENSGRENZE).toBe(true);
      expect(noetig - 0.5 < moeglich * BESTEHENSGRENZE).toBe(true);
    }
  });

  it("merkt sich bestandene Runden und zählt Versuche; die Reihe braucht alle Blöcke", () => {
    const erst = mitRundenergebnis([], AUFTRAG, {
      kennung: AUFTRAG.kennung,
      ergebnisse: ["falsch", "falsch", "richtig"],
      sekunden: 60,
    });
    expect(erst[0]).toMatchObject({ bestanden: false, versuche: 1, punkte: 1, moeglich: 3 });
    const dann = mitRundenergebnis(erst, AUFTRAG, {
      kennung: AUFTRAG.kennung,
      ergebnisse: ["richtig", "richtig", "richtig"],
      sekunden: 60,
    });
    expect(dann).toHaveLength(1);
    expect(dann[0]).toMatchObject({ bestanden: true, versuche: 2 });
    expect(reiheBestanden(dann, ["mapleFalls.reiheSam", "mapleFalls.reiheJuno"])).toBe(false);
    const juno = mitRundenergebnis(
      dann,
      { ...AUFTRAG, runde: "mapleFalls.reiheJuno" },
      {
        kennung: "x",
        ergebnisse: ["richtig"],
        sekunden: 1,
      },
    );
    expect(reiheBestanden(juno, ["mapleFalls.reiheSam", "mapleFalls.reiheJuno"])).toBe(true);
    expect(reiheBestanden(juno, [])).toBe(false);
  });
});
