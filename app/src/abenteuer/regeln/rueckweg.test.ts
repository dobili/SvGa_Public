// Rückweg aus Partie und Aufgabenrunde (Regelwerk R18 bis R21, R31) mit nachgebauten Spieldaten.
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import { leererAbenteuerstand } from "./spielstand";
import { standNachPartie, standNachRunde } from "./rueckweg";
import type { Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

const DATEN = {
  gegner: [],
  karten: [],
  quests: [],
  begegnungen: [{ kennung: "mapleFalls.clubkampf", gegner: "mapleFalls.coachDelgado" }],
  orte: [
    {
      kennung: "mapleFalls",
      club: { chef: "mapleFalls.coachDelgado" },
    },
  ],
  runden: [
    { kennung: "mapleFalls.reiheSam", ort: "mapleFalls", reihe: true },
    { kennung: "mapleFalls.reiheJuno", ort: "mapleFalls", reihe: true },
    { kennung: "mapleFalls.todsuenden", ort: "mapleFalls", reihe: false },
  ],
} as unknown as Spieldaten;

function ergebnis(ausgang: Partieergebnis["ausgang"]): Partieergebnis {
  return {
    kennung: "mapleFalls.clubkampf#1",
    appPartieId: "p",
    ausgang,
    ende: null,
    pgn: "",
    halbzuege: 40,
    sekunden: 600,
    gespielteKarten: [],
    ruecknahmen: 0,
    momente: [],
    kipppunkt: null,
    genauigkeit: null,
    geschaetzteStaerke: null,
    beendet: "2026-11-08T05:00:00Z",
  };
}

const STAND = {
  ...leererAbenteuerstand(new Date("2026-11-08T05:00:00Z"), "Kim", 900, true),
  laufendePartie: "mapleFalls.clubkampf#1",
  partiekarten: { deck: [], gespielt: [], wiedereinstieg: false, letzterHalbzug: null },
};

describe("standNachPartie", () => {
  it("stellt die Spieluhr um die Dauer der Partie weiter, beim Abbruch nicht", () => {
    const vorher = STAND.spieluhr ?? 8 * 60;
    const sieg = standNachPartie(STAND, ergebnis("sieg"), DATEN);
    expect(sieg.stand.spieluhr).toBeGreaterThan(vorher);
    const abbruch = standNachPartie(STAND, ergebnis("abgebrochen"), DATEN);
    expect(abbruch.stand.spieluhr ?? vorher).toBe(vorher);
  });

  it("gibt beim Sieg gegen den Clubchef ohne Karten Gold, protokolliert und setzt Variablen", () => {
    const r = standNachPartie(STAND, ergebnis("sieg"), DATEN);
    expect(r.nadel).toBe("gold");
    expect(r.stand.clubs).toEqual([
      { kennung: "mapleFalls", nadel: "gold", aufgabenreihe: false, versuche: 1 },
    ]);
    expect(r.stand.laufendePartie).toBeNull();
    expect(r.stand.protokoll[0]).toMatchObject({ gegner: "mapleFalls.coachDelgado" });
    expect(r.stand.dialogvariablen).toEqual({
      ausgangMapleFallsClubkampf: "sieg",
      siegeMapleFallsClubkampf: 1,
      partienMapleFallsClubkampf: 1,
      zuegeMapleFallsClubkampf: 20,
      endeMapleFallsClubkampf: "",
      nadelMapleFalls: 3,
    });
  });

  it("zählt bei einer Niederlage den Versuch nicht ohne Nadel und behält die alte Nadel", () => {
    const mitGold = standNachPartie(STAND, ergebnis("sieg"), DATEN).stand;
    const r = standNachPartie(
      { ...mitGold, ...STAND, clubs: mitGold.clubs },
      ergebnis("niederlage"),
      DATEN,
    );
    expect(r.nadel).toBeNull();
    expect(r.stand.clubs[0]?.nadel).toBe("gold");
    expect(r.stand.dialogvariablen.ausgangMapleFallsClubkampf).toBe("niederlage");
  });
});

describe("standNachRunde", () => {
  const auftrag = (runde: string) => ({
    kennung: `${runde}#1`,
    runde,
    steller: "figur.sam.name",
    kapitel: 0,
    buchuebungen: [],
    themen: ["haengend"],
    anzahl: 3,
    schwierigkeit: 1,
    versuch: 1,
    zaehltFuerApp: true,
  });
  const bestanden = (kennung: string) => ({
    kennung,
    ergebnisse: ["richtig", "richtig", "richtig"] as const,
    sekunden: 90,
  });

  it("setzt die Aufgabenreihe erst, wenn alle Reihenblöcke bestanden sind", () => {
    const sam = standNachRunde(STAND, auftrag("mapleFalls.reiheSam"), bestanden("a"), DATEN);
    expect(sam.bestanden).toBe(true);
    expect(sam.reiheGeschafft).toBe(false);
    expect(sam.stand.dialogvariablen.reiheSamBestanden).toBe(true);
    const juno = standNachRunde(sam.stand, auftrag("mapleFalls.reiheJuno"), bestanden("b"), DATEN);
    expect(juno.reiheGeschafft).toBe(true);
    expect(juno.stand.clubs[0]?.aufgabenreihe).toBe(true);
    // Eine weitere Runde meldet die Reihe nicht noch einmal.
    const neben = standNachRunde(
      juno.stand,
      auftrag("mapleFalls.todsuenden"),
      bestanden("c"),
      DATEN,
    );
    expect(neben.reiheGeschafft).toBe(false);
    expect(neben.stand.laufendeAufgaben).toBeNull();
  });

  it("lässt im vierten Versuch die Hälfte der Punkte genügen (R31, Notausgang)", () => {
    const mitHilfe = {
      kennung: "a",
      ergebnisse: ["mitHilfe", "mitHilfe", "mitHilfe"] as const,
      sekunden: 90,
    };
    const runde = "mapleFalls.reiheSam";
    const dritter = standNachRunde(STAND, { ...auftrag(runde), versuch: 3 }, mitHilfe, DATEN);
    expect(dritter.bestanden).toBe(false);
    expect(dritter.stand.dialogvariablen.reiheSamBestanden).toBeUndefined();
    const vierter = standNachRunde(STAND, { ...auftrag(runde), versuch: 4 }, mitHilfe, DATEN);
    expect(vierter).toMatchObject({ bestanden: true, punkte: 1.5, moeglich: 3 });
    expect(vierter.stand.dialogvariablen.reiheSamBestanden).toBe(true);
    expect(vierter.stand.dialogvariablen.reiheSamFehlerfrei).toBeUndefined();
    // Eine Probe (`einmal`) misst ehrlich: kein Notausgang.
    const probe = { ...auftrag(runde), versuch: 4, einmal: true };
    expect(standNachRunde(STAND, probe, mitHilfe, DATEN).bestanden).toBe(false);
  });
});

describe("Münzen für Partie und Variante", () => {
  const JO = "mapleFalls.skaterJo";
  const daten = {
    ...DATEN,
    gegner: [{ kennung: JO, rolle: "strasse" }],
    begegnungen: [
      { kennung: "mapleFalls.skaterJo", gegner: JO },
      { kennung: "mapleFalls.koenigsrennen", gegner: JO, variante: "koenigsrennen" },
      { kennung: "mapleFalls.joAtom", gegner: JO, variante: "atomschach" },
    ],
  } as unknown as Spieldaten;
  /** Spielt die Siege nacheinander; Münzen nach jedem. */
  const muenzenNach = (kennungen: readonly string[]) => {
    let stand: Abenteuerstand = { ...STAND, muenzen: 0 };
    return kennungen.map((kennung, i) => {
      stand = standNachPartie(
        stand,
        { ...ergebnis("sieg"), kennung: `${kennung}#${i}` },
        daten,
      ).stand;
      return stand.muenzen;
    });
  };

  it("zahlt je einmal, gleich in welcher Reihenfolge", () => {
    const [partie, rennen, atom] = [JO, "mapleFalls.koenigsrennen", "mapleFalls.joAtom"] as const;
    expect(muenzenNach([rennen, partie, partie, rennen])).toEqual([10, 20, 20, 20]);
    expect(muenzenNach([partie, rennen, partie])).toEqual([10, 20, 20]);
    // Eine zweite Variante gegen dieselbe Person bringt nichts mehr.
    expect(muenzenNach([rennen, atom])).toEqual([10, 10]);
  });

  it("zählt Partien aus Begegnungen, die es nicht mehr gibt, als gewöhnliches Schach", () => {
    const alt = standNachPartie(
      { ...STAND, muenzen: 0 },
      { ...ergebnis("sieg"), kennung: `${JO}#0` },
      daten,
    ).stand;
    const protokoll = alt.protokoll.map((e) => ({
      ...e,
      ergebnis: { ...e.ergebnis, kennung: "mapleFalls.frueher#0" },
    }));
    const nach = (kennung: string) =>
      standNachPartie({ ...alt, protokoll }, { ...ergebnis("sieg"), kennung }, daten).stand.muenzen;
    expect(nach(`${JO}#1`)).toBe(alt.muenzen);
    expect(nach("mapleFalls.koenigsrennen#1")).toBe(alt.muenzen + 10);
  });
});
