/**
 * Tests der Partie gegen die Engine: Züge, Rücknahme, Partieende und PGN.
 * Stellungen: Grundstellung, Abb. 1.26 (Kapitel 1), Narrenmatt, Endspiele aus Kapitel 8 und 9.
 */
import { describe, expect, it } from "vitest";
import { partieendeDurchZeit, partieendeNach, pgnErgebnis } from "./ergebnis";
import {
  aktuelleFen,
  amZug,
  gibAuf,
  leserAmZug,
  leserzug,
  neuePartie,
  nimmZurueck,
  stellungen,
  ziehe,
  zugDesLesers,
  type Partie,
  type Partieeinstellung,
  type Partiezug,
} from "./partie";
import { alsPgn, namenNachFarbe, pgnDatum } from "./pgn";
import { partieAusPgn } from "./pgnimport";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const ABB_1_26 = "r1b1kbnr/pp3ppp/1qn1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R w KQkq - 4 6";
const BEGINN = "2026-10-15T08:00:00.000Z";

const EINSTELLUNG: Partieeinstellung = {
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
};

function enginezug(san: string, extra: Partial<Partiezug> = {}): Partiezug {
  return { san, von: "engine", quelle: "engine", fehler: null, verlust: 0, ...extra };
}

function partie(einstellung: Partial<Partieeinstellung> = {}): Partie {
  const neu = neuePartie({ ...EINSTELLUNG, ...einstellung }, "p1", BEGINN);
  if (!neu) throw new Error("Startstellung nicht spielbar");
  return neu;
}

/** Spielt abwechselnd Leser- und Engine-Züge, beginnend mit der Seite am Zug. */
function spiele(start: Partie, ...sans: string[]): Partie {
  return sans.reduce((p, san) => {
    const zug = leserAmZug(p) ? leserzug(san) : enginezug(san);
    const weiter = ziehe(p, zug);
    if (!weiter) throw new Error(`Zug geht nicht: ${san}`);
    return weiter;
  }, start);
}

describe("Partie", () => {
  it("beginnt an jeder spielbaren Stellung, nicht an Lehrbildern ohne König", () => {
    expect(amZug(partie({ startFen: ABB_1_26 }))).toBe("white");
    expect(
      neuePartie({ ...EINSTELLUNG, startFen: "8/8/8/8/8/8/4P3/8 w - - 0 1" }, "x", BEGINN),
    ).toBeNull();
  });

  it("Leser und Engine ziehen abwechselnd; illegale Züge werden abgelehnt", () => {
    const p = spiele(partie(), "e4", "e5", "Nf3");
    expect(stellungen(p)).toHaveLength(4);
    expect(leserAmZug(p)).toBe(false);
    expect(ziehe(p, enginezug("Ke7e6"))).toBeNull();
  });

  it("Rücknahme nimmt den eigenen Zug samt Antwort zurück", () => {
    const p = spiele(partie(), "e4", "e5", "Nf3", "Nc6");
    const zurueck = nimmZurueck(p);
    expect(zurueck?.zuege.map((z) => z.san)).toEqual(["e4", "e5"]);
    expect(zurueck?.ruecknahmen).toBe(1);
    expect(zurueck && leserAmZug(zurueck)).toBe(true);
  });

  it("Rücknahme, während die Engine noch rechnet: nur der eigene Zug", () => {
    const p = spiele(partie(), "e4", "e5", "Nf3");
    expect(nimmZurueck(p)?.zuege).toHaveLength(2);
  });

  it("Rücknahme abgeschaltet oder ohne eigenen Zug: null", () => {
    expect(nimmZurueck(spiele(partie({ ruecknahmeErlaubt: false }), "e4", "e5"))).toBeNull();
    expect(nimmZurueck(partie({ eigeneFarbe: "black" }))).toBeNull();
  });

  it("Narrenmatt: Schwarz gewinnt, die Partie nimmt keine Züge mehr an", () => {
    const p = spiele(partie(), "f3", "e5", "g4", "Qh4#");
    expect(p.ende).toEqual({ art: "matt", sieger: "black" });
    expect(ziehe(p, leserzug("a3"))).toBeNull();
    // Q12-2 (1.11.2026): Nach dem Ende gibt es keine Rücknahme mehr.
    expect(nimmZurueck(p)).toBeNull();
  });

  it("Rücknahme nach Aufgabe: null, die Partie bleibt beendet", () => {
    const p = gibAuf(spiele(partie(), "e4", "e5"));
    expect(p.ende).not.toBeNull();
    expect(nimmZurueck(p)).toBeNull();
  });

  it("Aufgabe", () => {
    const p = gibAuf(spiele(partie(), "e4"));
    expect(p.ende).toEqual({ art: "aufgabe", sieger: "black" });
  });
});

describe("Partieende", () => {
  it("Patt (Kapitel 8, König und Bauer gegen König)", () => {
    expect(partieendeNach(["k7/P7/1K6/8/8/8/8/8 b - - 0 1"])).toEqual({ art: "patt" });
  });

  it("zu wenig Material und 50-Züge-Regel", () => {
    expect(partieendeNach(["8/8/4k3/8/8/3NK3/8/8 w - - 0 60"])).toEqual({ art: "material" });
    expect(partieendeNach(["8/8/4k3/8/8/3RK3/8/8 w - - 100 90"])).toEqual({ art: "fuenfzigZuege" });
  });

  it("dreifache Wiederholung", () => {
    const p = spiele(partie(), "Nf3", "Nf6", "Ng1", "Ng8", "Nf3", "Nf6", "Ng1", "Ng8");
    expect(p.ende).toEqual({ art: "wiederholung" });
  });

  // Regel: Kapitel 0, Remisregeln. Buch-FENs nennen oft ein en-passant-Feld, auf dem niemand
  // schlagen kann, oder ein Rochaderecht ohne Turm; die Startstellung zählt trotzdem mit.
  it("dreifache Wiederholung mit der Startstellung einer Buch-FEN (nicht schlagbares e3)", () => {
    const start = partie({
      startFen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
      eigeneFarbe: "black",
    });
    const p = spiele(start, "Nf6", "Nf3", "Ng8", "Ng1", "Nf6", "Nf3", "Ng8", "Ng1");
    expect(p.ende).toEqual({ art: "wiederholung" });
  });

  it("dreifache Wiederholung mit Rochaderecht ohne Turm in der Start-FEN", () => {
    const start = partie({ startFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBN1 w KQkq - 0 1" });
    const p = spiele(start, "Nf3", "Nf6", "Ng1", "Ng8", "Nf3", "Nf6", "Ng1", "Ng8");
    expect(p.ende).toEqual({ art: "wiederholung" });
  });

  it("Zeit: verloren, außer der Gegner kann nicht mehr mattsetzen", () => {
    expect(partieendeDurchZeit(GRUNDSTELLUNG, "white")).toEqual({ art: "zeit", sieger: "black" });
    expect(partieendeDurchZeit("8/8/4k3/8/8/3RK3/8/8 w - - 0 1", "white")).toEqual({
      art: "zeitRemis",
    });
    expect(pgnErgebnis({ art: "zeitRemis" })).toBe("1/2-1/2");
  });
});

describe("PGN", () => {
  const KOPF = { ereignis: "Partie gegen die Engine, Stufe 1", leser: "Du", engine: "Engine" };

  it("Grundstellung: Kopf mit sieben Angaben, Züge mit Nummern, Ergebnis", () => {
    const p = spiele(partie({ eigeneFarbe: "black" }), "f3", "e5", "g4", "Qh4#");
    const pgn = alsPgn(p, KOPF);
    expect(pgn).toContain('[Date "2026.10.15"]');
    expect(pgn).toContain('[White "Engine"]');
    expect(pgn).toContain('[Result "0-1"]');
    expect(pgn).not.toContain("SetUp");
    expect(pgn.trim().endsWith("1. f3 e5 2. g4 Qh4# 0-1")).toBe(true);
  });

  it("Datum im Kopf nach Ortszeit, auch kurz nach Mitternacht (Fehlertest 1.11.2026)", () => {
    const mitternacht = new Date(2026, 10, 1, 0, 30).toISOString();
    const p = { ...spiele(partie({}), "e4"), begonnen: mitternacht };
    expect(alsPgn(p, KOPF)).toContain('[Date "2026.11.01"]');
    expect(pgnDatum(mitternacht, "-")).toBe("2026-11-01");
  });

  it("eigene Startstellung mit Schwarz am Zug und Kommentar zum Engine-Fehler", () => {
    const p = spiele(partie({ startFen: ABB_1_26 }), "a3", "c4");
    const pgn = alsPgn(p, KOPF, new Map([[0, "Gut"]]), new Map([[1, "?!"]]));
    expect(pgn).toContain(`[FEN "${ABB_1_26}"]`);
    expect(pgn.trim().endsWith("6. a3 {Gut} 6... c4?! *")).toBe(true);
    expect(aktuelleFen(p).split(" ")[1]).toBe("w");
  });
});

describe("PGN ohne Engine: Namen nach Brettfarbe (Prüfung RV2, Befund 4)", () => {
  const FARBEN = { weiss: "Weiß", schwarz: "Schwarz" };
  const eingelesen = (farbe: "white" | "black") => {
    const pgn = '[White "Anna"]\n[Black "Ben"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
    const e = partieAusPgn(pgn, farbe, "imp", new Date(BEGINN));
    if (!e.ok) throw new Error("nicht eingelesen");
    return e.partie;
  };

  it("eingelesene Partie behält ihre Namen, auch wenn der Leser Schwarz gewählt hat", () => {
    const p = eingelesen("black");
    const namen = namenNachFarbe(p, FARBEN);
    expect(namen).toEqual({ weiss: "Anna", schwarz: "Ben" });
    // So baut PgnTeilen.tsx den Kopf; vorher stand dort [White "Schwarz"] [Black "Weiß"].
    const pgn = alsPgn(p, {
      ereignis: "Partie Mensch gegen Mensch",
      leser: "Weiß",
      engine: "Schwarz",
      ...(namen ? { namen } : {}),
    });
    expect(pgn).toContain('[White "Anna"]');
    expect(pgn).toContain('[Black "Ben"]');
  });

  it("Mensch gegen Mensch: Weiß und Schwarz nach Farbe; gegen die Engine keine Namen", () => {
    const mensch = partie({ gegner: "mensch", eigeneFarbe: "black" });
    expect(namenNachFarbe(mensch, FARBEN)).toEqual(FARBEN);
    expect(namenNachFarbe(partie({}), FARBEN)).toBeUndefined();
  });
});

describe("Eigene Züge des Lesers (Prüfung RV2, Befund 5)", () => {
  it("eingelesene Partie: nur die gewählte Farbe; Mensch gegen Mensch: beide", () => {
    const e = partieAusPgn("1. e4 f6 2. d4 g5 3. Qh5# 1-0", "white", "imp", new Date(BEGINN));
    if (!e.ok) throw new Error("nicht eingelesen");
    expect([0, 1, 2, 3, 4].map((i) => zugDesLesers(e.partie, i))).toEqual([
      true,
      false,
      true,
      false,
      true,
    ]);
    // Ab einer Stellung mit Schwarz am Zug ist der erste Halbzug der von Schwarz.
    const ab = partieAusPgn(
      '[FEN "4k3/8/8/8/8/8/4P3/4K3 b - - 0 30"]\n\n30... Kd7 31. e4 1-0',
      "black",
      "fen",
      new Date(BEGINN),
    );
    if (!ab.ok) throw new Error("nicht eingelesen");
    expect([zugDesLesers(ab.partie, 0), zugDesLesers(ab.partie, 1)]).toEqual([true, false]);
    const mensch = spiele(partie({ gegner: "mensch" }), "e4", "e5");
    expect([zugDesLesers(mensch, 0), zugDesLesers(mensch, 1)]).toEqual([true, true]);
  });
});
