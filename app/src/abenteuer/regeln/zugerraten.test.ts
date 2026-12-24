/** Tests für regeln/zugerraten.ts: wann das Zugerraten läuft, Trefferprüfung, Vergleich, Hilfen. */
import { describe, expect, it } from "vitest";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import en from "../../../../inhalte/abenteuer/texte/en.json";
import type { Partiemoment, Partieverlauf } from "./partiemomente";
import {
  HINWEIS_ALLGEMEIN,
  HINWEIS_TURM,
  ZEILE_AUFGABE,
  ZEILE_DANEBEN,
  ZEILE_FREI,
  fastSoGut,
  heldKlarVorn,
  hinweisschluessel,
  istTurmzug,
  jederZugGilt,
  ratezeile,
  versuchTrifft,
  zugerratenLaeuft,
} from "./zugerraten";

const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Weißer Turm auf f1 kann nach f7 schlagen (Turmopfer vor dem König). */
const TURMSTELLUNG = "6k1/5p1p/8/8/8/8/6PP/5RK1 w - - 0 1";

/** Verlauf mit `zuege` Halbzügen, der Held (Weiß) zieht die ungeraden. */
function verlauf(halbzuege: number): Partieverlauf {
  return {
    fens: Array.from({ length: halbzuege + 1 }, () => GRUND),
    vomHelden: Array.from({ length: halbzuege }, (_, i) => i % 2 === 0),
    held: "white",
  };
}

const MOMENT: Partiemoment = {
  wenn: { abZug: 2 },
  sprecher: "erzaehler",
  dialog: "capital-arena-halle.halbfinale_turm",
  zugerraten: true,
};

describe("zugerratenLaeuft", () => {
  it("läuft nach dem Moment, bis der Held wieder zieht", () => {
    // Halbzug 3 ist der 2. Zug des Helden: der Moment spricht.
    expect(zugerratenLaeuft([MOMENT], verlauf(3))).toBe(true);
    expect(zugerratenLaeuft([MOMENT], verlauf(4))).toBe(true);
    expect(zugerratenLaeuft([MOMENT], verlauf(5))).toBe(false);
  });

  it("läuft nicht vor dem Moment und nicht ohne zugerraten", () => {
    expect(zugerratenLaeuft([MOMENT], verlauf(2))).toBe(false);
    expect(zugerratenLaeuft([{ ...MOMENT, zugerraten: false }], verlauf(4))).toBe(false);
  });
});

describe("versuchTrifft", () => {
  it("vergleicht in UCI, gleich wie der Zug geschrieben ist", () => {
    expect(versuchTrifft(TURMSTELLUNG, "f1f7", "Rxf7")).toBe(true);
    expect(versuchTrifft(TURMSTELLUNG, "f1f7", "h3")).toBe(false);
  });
});

describe("hinweisschluessel", () => {
  it("fragt beim Turmzug nach dem Turm, sonst allgemein", () => {
    expect(hinweisschluessel(TURMSTELLUNG, "f1f7")).toBe(HINWEIS_TURM);
    expect(hinweisschluessel(TURMSTELLUNG, "h2h3")).toBe(HINWEIS_ALLGEMEIN);
  });
});

describe("istTurmzug", () => {
  it("erkennt den Turmzug für die Ink-Variable zugerratenTurm", () => {
    expect(istTurmzug(TURMSTELLUNG, "f1f7")).toBe(true);
    expect(istTurmzug(TURMSTELLUNG, "g1f2")).toBe(false);
    expect(istTurmzug("kaputt", "f1f7")).toBe(false);
  });
});

describe("heldKlarVorn (Spieltest Akt 4, 268: „Keine Rettung“ bei klarem Vorteil)", () => {
  it("zählt das Material aus Sicht der Seite am Zug", () => {
    // Schwarz am Zug mit zwei Türmen und Springer gegen Turm und Springer (Stellung aus dem Spieltest).
    expect(heldKlarVorn("4rk2/5p2/6p1/1p1n2Pp/2p4P/7K/5r2/2NR4 b - - 0 45")).toBe(true);
    expect(heldKlarVorn("4rk2/5p2/6p1/1p1n2Pp/2p4P/7K/5r2/2NR4 w - - 0 45")).toBe(false);
    expect(heldKlarVorn("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toBe(false);
    expect(heldKlarVorn("kein fen")).toBe(false);
  });
});

describe("fastSoGut", () => {
  const bauern = (wert: number) => ({ art: "bauern", bauern: wert }) as const;
  const matt = (zuege: number) => ({ art: "matt", zuege }) as const;

  it("lässt bis 0,3 Bauern unter dem besten Zug gelten, mit Weiß und mit Schwarz", () => {
    expect(fastSoGut(bauern(1.2), bauern(0.9), true)).toBe(true);
    expect(fastSoGut(bauern(1.2), bauern(0.8), true)).toBe(false);
    expect(fastSoGut(bauern(-1.2), bauern(-0.9), false)).toBe(true);
    expect(fastSoGut(bauern(-1.2), bauern(-0.8), false)).toBe(false);
  });

  it("nimmt jeden Zug, der ebenso gewinnt oder matt setzt", () => {
    expect(fastSoGut(bauern(9), bauern(5.5), true)).toBe(true);
    expect(fastSoGut(matt(3), matt(7), true)).toBe(true);
    expect(fastSoGut(matt(-2), bauern(-6), false)).toBe(true);
    expect(fastSoGut(matt(3), bauern(1), true)).toBe(false);
  });

  it("nimmt jeden Zug, wenn der Held ohnehin matt gesetzt wird, und keinen Zug ins Matt", () => {
    expect(fastSoGut(matt(-4), matt(-2), true)).toBe(true);
    expect(fastSoGut(bauern(-3), matt(-2), true)).toBe(false);
  });
});

describe("Hilfen nach Fehlversuchen", () => {
  const nach = (n: number) => ratezeile(n, TURMSTELLUNG, "f1f7");

  it("gibt erst den Hinweis, dann die Figur, dann jeden Zug frei", () => {
    expect(nach(0)).toEqual({ schluessel: ZEILE_AUFGABE });
    expect(nach(2)).toEqual({ schluessel: ZEILE_DANEBEN });
    expect(nach(3)).toEqual({ schluessel: HINWEIS_TURM });
    expect(nach(5)).toEqual({ schluessel: HINWEIS_TURM });
    expect(nach(6)).toEqual({
      schluessel: "zugerraten.hinweis.figur.rook",
      werte: { feld: "f1" },
    });
    expect(nach(10)).toEqual({ schluessel: ZEILE_FREI });
    expect(jederZugGilt(9)).toBe(false);
    expect(jederZugGilt(10)).toBe(true);
  });

  it("nennt ohne gesuchten Zug keinen Hinweis", () => {
    expect(ratezeile(7, TURMSTELLUNG, null)).toEqual({ schluessel: ZEILE_DANEBEN });
  });

  it("hat für jede Figur einen Text in beiden Sprachen", () => {
    for (const figur of ["pawn", "knight", "bishop", "rook", "queen", "king"]) {
      const schluessel = `zugerraten.hinweis.figur.${figur}`;
      for (const texte of [de, en] as Readonly<Record<string, string>>[])
        expect(texte[schluessel]).toContain("{feld}");
    }
    expect(de["zugerraten.frei"]).toBeTruthy();
    expect(en["zugerraten.frei"]).toBeTruthy();
  });
});
