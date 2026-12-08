// Karten in Herausforderungen (Wunsch des Autors, 7.12.2026; docs/spiel/33_Botbegegnungen.md,
// Abschnitt 9): erlaubt; seit 8.12.2026 (Entscheidung des Autors) wie R38: freie und leichte Karten
// lassen die Partie gewertet, mittlere und starke nicht. Prüft die Regel und den Rückweg in A.
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import type { Kartenspiel } from "../schnittstelle/karten";
import type { Partieergebnis } from "../schnittstelle/partie";
import { herausforderungGewertet } from "./herausforderer";
import { standNachPartie } from "./rueckweg";
import { leererAbenteuerstand } from "./spielstand";

const LEICHT: Kartenspiel = { kennung: "fingerzeig", stufe: "leicht", halbzug: 12 };
const MITTEL: Kartenspiel = { kennung: "fluestern", stufe: "mittel", halbzug: 14 };
const FREI: Kartenspiel = { kennung: "mentorzug", stufe: "stark", halbzug: 20, frei: true };

describe("herausforderungGewertet", () => {
  it("wertet eine Herausforderung ohne mittlere oder starke Karte", () => {
    expect(herausforderungGewertet("herausforderer.luca", [])).toBe(true);
    expect(herausforderungGewertet("herausforderer.luca", [LEICHT])).toBe(true);
    expect(herausforderungGewertet("herausforderer.luca", [MITTEL])).toBe(false);
    expect(herausforderungGewertet("herausforderer.luca", [FREI])).toBe(true);
  });

  it("lässt andere Begegnungen bei R38", () => {
    expect(herausforderungGewertet("ironwood.clubkampf", [LEICHT])).toBe(true);
    expect(herausforderungGewertet("herausforderer.gibtEsNicht", [LEICHT])).toBe(true);
  });
});

const BEGEGNUNG = "herausforderer.luca";
const DATEN = {
  gegner: [{ kennung: BEGEGNUNG, rolle: "herausforderer" }],
  karten: [],
  quests: [],
  begegnungen: [{ kennung: BEGEGNUNG, gegner: BEGEGNUNG }],
  orte: [],
  runden: [],
} as unknown as Spieldaten;

/** Sieg gegen Luca mit diesen Karten. */
function sieg(karten: readonly Kartenspiel[]): Partieergebnis {
  return {
    kennung: `${BEGEGNUNG}#1`,
    appPartieId: "p",
    ausgang: "sieg",
    ende: null,
    pgn: "",
    halbzuege: 60,
    sekunden: 900,
    gespielteKarten: karten,
    ruecknahmen: 0,
    momente: [],
    kipppunkt: null,
    genauigkeit: null,
    geschaetzteStaerke: null,
    beendet: "2026-12-07T10:00:00Z",
  };
}

const STAND = {
  ...leererAbenteuerstand(new Date("2026-12-07T09:00:00Z"), "Kim", 400, true),
  laufendePartie: `${BEGEGNUNG}#1`,
  laufendeWertung: { zielElo: 945, zaehlt: true, zustand: null },
  partiekarten: { deck: [], gespielt: [], wiedereinstieg: false, letzterHalbzug: null },
};

describe("Rückweg einer Herausforderung", () => {
  it("hebt die Abenteuerwertung nach einem Sieg ohne Karte", () => {
    const r = standNachPartie(STAND, sieg([]), DATEN);
    expect(r.stand.wertung).toBeGreaterThan(STAND.wertung);
    expect(r.stand.wertungPartien).toBe(STAND.wertungPartien + 1);
  });

  it("zählt einen Sieg mit leichter Karte (R38)", () => {
    const r = standNachPartie(STAND, sieg([LEICHT]), DATEN);
    expect(r.stand.wertungPartien).toBe(STAND.wertungPartien + 1);
  });

  it("lässt sie nach einem Sieg mit mittlerer Karte stehen, Münzen und Bilanz gibt es trotzdem", () => {
    const r = standNachPartie(STAND, sieg([MITTEL]), DATEN);
    expect(r.stand.wertung).toBe(STAND.wertung);
    expect(r.stand.wertungPartien).toBe(STAND.wertungPartien);
    expect(r.stand.muenzen).toBeGreaterThan(STAND.muenzen);
    expect(r.stand.dialogvariablen.ausgangHerausfordererLuca).toBe("sieg");
  });
});
