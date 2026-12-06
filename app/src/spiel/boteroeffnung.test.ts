/**
 * Tests der festen Eröffnungen eigener Bots (Paket 9): Umschalten, Schnellwahl im Variantenbaum,
 * Wahl je Partie mit Vorrang der globalen Wahl, Abweichung je Partie, Namen.
 */
import { describe, expect, it } from "vitest";
import type { EigenerGegner } from "../engine/gegner";
import {
  abweichungDerPartie,
  eroeffnungFuerPartie,
  eroeffnungsname,
  haeufigsteVarianten,
  MAX_BOTEROEFFNUNGEN,
  mitAbweichung,
  abweichungsZug,
  ABWEICHUNG_AB_ZUG,
  ABWEICHUNG_BIS_ZUG,
  zufallDerPartie,
  zugnummerDerStellung,
  mitSchnellwahl,
  umgeschaltet,
} from "./boteroeffnung";
import type { Bandfamilie, Eroeffnungsbaender } from "./eroeffnungsbaender";
import { EROEFFNUNG_PRAXIS } from "./partie";

const ITALIENISCH: Bandfamilie = {
  name: "Italian Game",
  nameDe: "Italienische Partie",
  seite: "w",
  folge: "e4 e5 Nf3 Nc6 Bc4",
  gambit: false,
  buch: "2.3",
  anteil: [1, 2],
  varianten: [
    {
      name: "Italian Game: Giuoco Piano",
      folge: "e4 e5 Nf3 Nc6 Bc4 Bc5",
      gambit: false,
      anzahl: 50,
    },
    {
      name: "Italian Game: Evans Gambit",
      folge: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4",
      gambit: true,
      anzahl: 5,
    },
    {
      name: "Italian Game: Two Knights Defense",
      folge: "e4 e5 Nf3 Nc6 Bc4 Nf6",
      gambit: false,
      anzahl: 40,
    },
    {
      name: "Italian Game: Paris Defense",
      folge: "e4 e5 Nf3 Nc6 Bc4 d6",
      gambit: false,
      anzahl: 1,
    },
  ],
};
const GIUOCO = "praxis:Italian Game: Giuoco Piano";
const ZWEISPRINGER = "praxis:Italian Game: Two Knights Defense";
const EVANS = "praxis:Italian Game: Evans Gambit";
const PARIS = "praxis:Italian Game: Paris Defense";
const LONDON = "praxis:Queen's Pawn Game: London System";

/** Eine feste Folge von Zufallszahlen. */
function folge(...werte: number[]): () => number {
  let i = 0;
  return () => werte[i++ % werte.length] ?? 0;
}

const BOT: EigenerGegner = {
  kennung: "eigen-1",
  name: "Tante Erna",
  stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
  fehlerarten: [],
  stil: 0,
  blindeFlecken: [],
  eroeffnungen: [GIUOCO, LONDON],
  abweichung: 30,
};

describe("Feste Eröffnungen eigener Bots: Auswahl", () => {
  it("schaltet um und hält die Grenze", () => {
    expect(umgeschaltet([], LONDON)).toEqual([LONDON]);
    expect(umgeschaltet([LONDON, GIUOCO], LONDON)).toEqual([GIUOCO]);
    const voll = Array.from({ length: MAX_BOTEROEFFNUNGEN }, (_, i) => `praxis:E${i}`);
    expect(umgeschaltet(voll, LONDON)).toBe(voll);
  });

  it("Schnellwahl: die häufigsten nach Anzahl, ersetzt nur die Varianten dieser Eröffnung", () => {
    expect(haeufigsteVarianten(ITALIENISCH, 2)).toEqual([GIUOCO, ZWEISPRINGER]);
    expect(haeufigsteVarianten(ITALIENISCH, null)).toEqual([GIUOCO, ZWEISPRINGER, EVANS, PARIS]);
    const liste = [LONDON, PARIS];
    expect(mitSchnellwahl(liste, ITALIENISCH, 3)).toEqual([LONDON, GIUOCO, ZWEISPRINGER, EVANS]);
    expect(mitSchnellwahl([LONDON, GIUOCO, EVANS], ITALIENISCH, 1)).toEqual([LONDON, GIUOCO]);
  });
});

describe("Feste Eröffnungen eigener Bots: im Spiel", () => {
  it("wählt je Partie zufällig eine; der Haken gibt der globalen Wahl Vorrang", () => {
    const lage = { botEroeffnungen: [GIUOCO, LONDON], ueberschreiben: false, global: "praxis" };
    expect(eroeffnungFuerPartie(lage, folge(0))).toBe(GIUOCO);
    expect(eroeffnungFuerPartie(lage, folge(0.99))).toBe(LONDON);
    expect(eroeffnungFuerPartie({ ...lage, ueberschreiben: true }, folge(0))).toBe("praxis");
    expect(eroeffnungFuerPartie({ ...lage, botEroeffnungen: [] }, folge(0))).toBe("praxis");
  });

  it("Abweichung je Partie (N1083): 0 nie, 100 immer, dazwischen etwa der Anteil der Partien", () => {
    expect(abweichungsZug(0, folge(0))).toBeNull();
    expect(abweichungsZug(30, folge(0.31))).toBeNull();
    expect(abweichungsZug(30, folge(0.29, 0))).toBe(ABWEICHUNG_AB_ZUG);
    expect(abweichungsZug(100, folge(0.999, 0.999))).toBe(ABWEICHUNG_BIS_ZUG);
    // Über viele Partien etwa der eingestellte Anteil
    const PARTIEN = 1000;
    const ausgelost = Array.from({ length: PARTIEN }, (_, i) =>
      abweichungsZug(50, zufallDerPartie(`partie-${i}`)),
    );
    const abweichend = ausgelost.filter((z) => z !== null).length;
    expect(abweichend).toBeGreaterThan(PARTIEN * 0.45);
    expect(abweichend).toBeLessThan(PARTIEN * 0.55);
    // Dieselbe Partie lost immer gleich aus (Neuladen mitten in der Eröffnung)
    expect(abweichungsZug(50, zufallDerPartie("p7"))).toBe(
      abweichungsZug(50, zufallDerPartie("p7")),
    );
  });

  it("folgt der Eröffnung bis zum ausgelosten Zug, danach wie Menschen", () => {
    expect(mitAbweichung(GIUOCO, 3, 4)).toBe(GIUOCO);
    expect(mitAbweichung(GIUOCO, 4, 4)).toBe(EROEFFNUNG_PRAXIS);
    expect(mitAbweichung(GIUOCO, 12, null)).toBe(GIUOCO);
    expect(mitAbweichung(null, 5, 1)).toBeNull();
    expect(zugnummerDerStellung("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1")).toBe(
      1,
    );
    expect(zugnummerDerStellung("8/8/8/8/8/8/8/k6K w - - 0 23")).toBe(23);
  });

  it("die Abweichung gilt nur für eine der festen Eröffnungen des Bots", () => {
    expect(abweichungDerPartie(BOT, LONDON)).toBe(30);
    expect(abweichungDerPartie(BOT, "praxis")).toBe(0);
    expect(abweichungDerPartie(undefined, LONDON)).toBe(0);
    expect(abweichungDerPartie({ ...BOT, abweichung: undefined }, LONDON)).toBe(0);
  });

  it("Namen zur Anzeige: Buch wie gespeichert, Praxis ohne Vorsilbe, deutsch mit Eröffnung", () => {
    const daten = { familien: [ITALIENISCH] } as unknown as Eroeffnungsbaender;
    expect(eroeffnungsname("Italienische Partie", daten, true)).toBe("Italienische Partie");
    expect(eroeffnungsname(EVANS, null, true)).toBe("Italian Game: Evans Gambit");
    expect(eroeffnungsname(EVANS, daten, true)).toBe("Italienische Partie: Evans Gambit");
    expect(eroeffnungsname("praxis:Italian Game", daten, false)).toBe("Italian Game");
  });
});
