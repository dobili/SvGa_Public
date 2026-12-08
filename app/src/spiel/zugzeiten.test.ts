/** Tests für Uhrstand und Bedenkzeit je Zug (Wunsch des Autors, 8.12.2026). */
import { describe, expect, it } from "vitest";
import { zieheMitUhr } from "./ablauf";
import { leserzug, neuePartie, type Partie, type Partiezug } from "./partie";
import { alsPgn } from "./pgn";
import { bedenkzeit, uhrBeiStelle, uhrNachZug } from "./zugzeiten";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const MINUTE = 60_000;
const SEKUNDE = 1000;

function start(): Partie {
  const neu = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 1,
      uhr: { grundzeitMs: 3 * MINUTE, zuschlagMs: 2 * SEKUNDE },
      ruecknahmeErlaubt: true,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
      gegner: "engine",
      bot: null,
      hilfen: { symbole: true, werkzeuge: true },
      gewertet: true,
    },
    "p",
    "2026-12-08T08:00:00.000Z",
  );
  if (!neu) throw new Error("nicht spielbar");
  return neu;
}

const engine = (san: string): Partiezug => ({
  san,
  von: "engine",
  quelle: "engine",
  fehler: null,
  verlust: 0,
});

/** 1. e4 (bei 0 s) e5 (Schwarz nach 5 s) 2. Sf3 (Weiß nach 12 s) Sc6 (Schwarz nach 1 s). */
function gespielt(): Partie {
  let p = start();
  const schritte: [Partiezug, number][] = [
    [leserzug("e4"), 0],
    [engine("e5"), 5 * SEKUNDE],
    [leserzug("Nf3"), 17 * SEKUNDE],
    [engine("Nc6"), 18 * SEKUNDE],
  ];
  for (const [zug, jetzt] of schritte) {
    const weiter = zieheMitUhr(p, zug, jetzt);
    if (!weiter) throw new Error(zug.san);
    p = weiter;
  }
  return p;
}

describe("Uhrstand je Zug", () => {
  it("merkt die Restzeit beim Ziehen", () => {
    expect(gespielt().zuege.map((z) => z.uhrMs)).toEqual([
      3 * MINUTE,
      3 * MINUTE - 5 * SEKUNDE,
      3 * MINUTE - 12 * SEKUNDE,
      3 * MINUTE - 5 * SEKUNDE + 2 * SEKUNDE - SEKUNDE,
    ]);
  });

  it("rechnet die Bedenkzeit je Zug (erster Zug ohne)", () => {
    const p = gespielt();
    expect([0, 1, 2, 3].map((i) => bedenkzeit(p, i))).toEqual([
      null,
      5 * SEKUNDE,
      12 * SEKUNDE,
      SEKUNDE,
    ]);
  });

  it("zeigt die Uhr an einer früheren Stelle samt Zuschlag", () => {
    const p = gespielt();
    expect(uhrNachZug(p, 1)).toBe(3 * MINUTE - 3 * SEKUNDE);
    expect(uhrBeiStelle(p, 2)?.restMs).toEqual({
      white: 3 * MINUTE,
      black: 3 * MINUTE - 3 * SEKUNDE,
    });
    expect(uhrBeiStelle(p, 0)?.restMs).toEqual({ white: 3 * MINUTE, black: 3 * MINUTE });
  });

  it("gibt bei Zügen ohne Zeit (alte Partien) nichts", () => {
    const p = gespielt();
    const alt: Partie = {
      ...p,
      zuege: p.zuege.map(({ san, von, quelle, fehler, verlust }) => ({
        san,
        von,
        quelle,
        fehler,
        verlust,
      })),
    };
    expect(bedenkzeit(alt, 2)).toBeNull();
    expect(uhrBeiStelle(alt, 2)).toBeNull();
  });

  it("schreibt den Uhrstand als [%clk] in die PGN", () => {
    const text = alsPgn(gespielt(), { ereignis: "E", leser: "L", engine: "B" });
    expect(text).toContain("1. e4 {[%clk 0:03:00]} 1... e5 {[%clk 0:02:57]}");
  });
});
