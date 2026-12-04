/**
 * Tests der Regeln „Nochmal versuchen“ (Q5-1a): wo es den Knopf gibt, wann ein Zug gefunden ist,
 * wann Hinweis und Lösung kommen und welche Pfeile das Brett zeigt.
 * Regel: Kapitel 12, Denkroutine („erst selbst denken und dann vergleichen“).
 */
import { describe, expect, it } from "vitest";
import de from "../../../i18n/de.json";
import { leserzug, neuePartie, ziehe, type Partie, type Partiezug } from "../../../spiel/partie";
import type { Partieeintrag } from "../../../speicher/partieeintrag";
import type { Rateurteil } from "../../../training/rateurteil";
import type { Moment } from "./momente";
import {
  ANFANG,
  nachUrteil,
  nochmalaufgabe,
  nochmalhinweis,
  nochmalpfeile,
  soforturteil,
  urteilAusVergleich,
  type Nochmalaufgabe,
} from "./nochmal";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const VOR_DH5 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";

function enginezug(san: string): Partiezug {
  return { san, von: "engine", quelle: "engine", fehler: null, verlust: 0 };
}

/** 1. e4 e5 2. Dh5 Sc6 3. Lc4 Sf6 4. Dxf7#, Leser Weiß; optional mit Abenteuervariante. */
function partie(variante?: string): Partie {
  const start = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 1,
      uhr: null,
      ruecknahmeErlaubt: true,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
      gegner: "engine",
      bot: null,
      hilfen: { symbole: true, werkzeuge: true },
      gewertet: true,
      ...(variante ? { abenteuer: { kennung: "probe", variante } } : {}),
    },
    "p",
    "2026-10-15T08:00:00.000Z",
  );
  const zuege = ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"].map((san, i) =>
    i % 2 === 0 ? leserzug(san) : enginezug(san),
  );
  const fertig = zuege.reduce<Partie | null>((p, z) => (p ? ziehe(p, z) : null), start);
  if (!fertig) throw new Error("Zug geht nicht");
  return fertig;
}

/** Eintrag mit besten Zügen: bei 2. Dh5 war 2. Sf3 besser, sonst der gespielte Zug. */
function eintrag(p: Partie = partie()): Partieeintrag {
  const beste = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "h5f7", ""];
  return { partie: p, werte: beste.map(() => 0), beste, abstaende: [], varianten: [] };
}

const FEHLER: Moment = { art: "fehler", index: 2, klasse: "fehler", zahl: 0 };

/** Ein Urteil der Engine mit Art und Abstand. */
function vergleich(art: Rateurteil["art"]): Rateurteil {
  const wert = { art: "bauern", bauern: 0 } as const;
  return { art, unterschied: 0, eigenerWert: wert, partieWert: wert, eigeneFolge: [] };
}

describe("Nochmal versuchen: Aufgabe", () => {
  it("eigener Fehler: Stellung davor, bester und gespielter Zug", () => {
    expect(nochmalaufgabe(eintrag(), FEHLER)).toEqual({
      index: 2,
      fen: VOR_DH5,
      bester: "g1f3",
      besterSan: "Nf3",
      gespielt: "Qh5",
    });
  });

  it("auch an der ersten klaren Abweichung und bei „Verpasst“", () => {
    expect(nochmalaufgabe(eintrag(), { ...FEHLER, art: "abweichung" })).not.toBeNull();
    expect(nochmalaufgabe(eintrag(), { ...FEHLER, klasse: "verpasst" })).not.toBeNull();
  });

  it("kein Knopf: Zug der Engine, andere Momente, „ungenau“, bester Zug gespielt", () => {
    const e = eintrag();
    expect(nochmalaufgabe(e, { ...FEHLER, index: 1 })).toBeNull();
    expect(nochmalaufgabe(e, { ...FEHLER, art: "ende" })).toBeNull();
    expect(nochmalaufgabe(e, { ...FEHLER, klasse: "ungenau" })).toBeNull();
    expect(nochmalaufgabe(e, { ...FEHLER, index: 4 })).toBeNull();
  });

  it("kein Knopf in Partien mit eigenen Regeln (Schach960), wohl aber blind", () => {
    expect(nochmalaufgabe(eintrag(partie("schach960")), FEHLER)).toBeNull();
    expect(nochmalaufgabe(eintrag(partie("blind")), FEHLER)).not.toBeNull();
  });
});

describe("Nochmal versuchen: Urteil und Stand", () => {
  const aufgabe = nochmalaufgabe(eintrag(), FEHLER) as Nochmalaufgabe;

  it("bester Zug sofort gefunden, Fehlerzug sofort falsch, sonst rechnet die Engine", () => {
    expect(soforturteil(aufgabe, "Nf3")).toBe("gefunden");
    expect(soforturteil(aufgabe, "Qh5")).toBe("falsch");
    expect(soforturteil(aufgabe, "d4")).toBe("pruefen");
  });

  it("gleichwertig oder stärker gilt als gefunden, schwächer als falsch", () => {
    expect(urteilAusVergleich(vergleich("gleichwertig"))).toBe("gefunden");
    expect(urteilAusVergleich(vergleich("staerker"))).toBe("gefunden");
    expect(urteilAusVergleich(vergleich("schwaecher"))).toBe("falsch");
    expect(urteilAusVergleich(null)).toBeNull();
  });

  it("erst Hinweis, beim zweiten Fehlversuch die Lösung mit goldenem Pfeil", () => {
    const eins = nachUrteil(ANFANG, "Qh5", "falsch");
    expect(eins).toMatchObject({ art: "offen", fehlversuche: 1 });
    expect(nochmalpfeile(aufgabe, eins)).toEqual([
      { typ: "pfeil", farbe: "rot", von: "d1", nach: "h5" },
    ]);
    const zwei = nachUrteil(eins, "Bc4", "falsch");
    expect(zwei.art).toBe("loesung");
    expect(nochmalpfeile(aufgabe, zwei)).toEqual([
      { typ: "pfeil", farbe: "rot", von: "f1", nach: "c4" },
      { typ: "pfeil", farbe: "gold", von: "g1", nach: "f3" },
    ]);
  });

  it("gefunden: goldener Pfeil; nicht prüfbar: kein Fehlversuch, kein Pfeil", () => {
    const gefunden = nachUrteil(ANFANG, "Nc3", "gefunden");
    expect(nochmalpfeile(aufgabe, gefunden)).toEqual([
      { typ: "pfeil", farbe: "gold", von: "b1", nach: "c3" },
    ]);
    const offen = nachUrteil(ANFANG, "d4", null);
    expect(offen).toMatchObject({ art: "offen", fehlversuche: 0, unpruefbar: true });
    expect(nochmalpfeile(aufgabe, offen)).toEqual([]);
  });
});

describe("Nochmal versuchen: Hinweis aus der Denkroutine", () => {
  it("je Finde-Kategorie ein Satz mit ihrer Fundstelle, sonst Kapitel 12", () => {
    expect(nochmalhinweis("F4")).toEqual({
      text: "nochmal.hinweis.F4",
      quelle: "buchbezug.F4.quelle",
    });
    expect(nochmalhinweis(null)).toEqual({
      text: "nochmal.hinweis.allgemein",
      quelle: "nochmal.hinweis.quelle",
    });
  });

  it("kein Hinweis verrät den Zug: keine Platzhalter in den Sätzen", () => {
    const kennungen = ["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10"] as const;
    for (const k of [...kennungen, null]) {
      expect(de[nochmalhinweis(k).text]).not.toMatch(/\{/);
    }
  });
});
