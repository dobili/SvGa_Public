/** Tests der Uhr der Bots in der Partie: Abzug der simulierten Zeit, Zeitverlust, Wartezeit. */
import { describe, expect, it } from "vitest";
import { GEFUEHLTE_ZEITNOT_MS, wahlRestzeit, zieheBotMitUhr, zuglage } from "./botzeit";
import { leserzug, neuePartie, ziehe, type Partie, type Partiezug } from "./partie";
import { druecke, halte, neueUhr } from "./uhr";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const MINUTEN_5 = 300_000;
const ZUSCHLAG = 3_000;
const UHR = { grundzeitMs: MINUTEN_5, zuschlagMs: ZUSCHLAG };
const NACH_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

function enginezug(san: string): Partiezug {
  return { san, von: "engine", quelle: "engine", fehler: null, verlust: 0 };
}

/** 5 + 3, Leser Weiß hat 1. e4 gespielt und die Uhr gedrückt; die Uhr von Schwarz läuft. */
function partie(): Partie {
  const start = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 3,
      uhr: { grundzeitMs: MINUTEN_5, zuschlagMs: ZUSCHLAG },
      ruecknahmeErlaubt: false,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
      gegner: "engine",
      bot: null,
      hilfen: { symbole: true, werkzeuge: true },
      gewertet: true,
    },
    "p",
    "2026-10-20T08:00:00.000Z",
  );
  if (!start) throw new Error("Partie fehlt");
  const nachE4 = ziehe(start, leserzug("e4"));
  if (!nachE4?.uhr || !nachE4.einstellung.uhr) throw new Error("Uhr fehlt");
  // Schwarz läuft seit Zeitpunkt 0 (der erste Zug von Weiß drückt ohne Abzug).
  const uhr = druecke(
    { ...nachE4.uhr, laeuft: "white", seitMs: 0 },
    nachE4.einstellung.uhr,
    "white",
    0,
  );
  return { ...nachE4, uhr };
}

describe("Uhr der Bots", () => {
  it("zieht die simulierte Bedenkzeit ab statt der echten Zeit, dazu den Zuschlag", () => {
    const vorher = partie();
    const rest = vorher.uhr?.restMs.black ?? 0;
    const nachher = zieheBotMitUhr(vorher, enginezug("e5"), 7_000, 1_000);
    expect(nachher?.uhr?.restMs.black).toBe(rest - 7_000 + ZUSCHLAG);
    expect(nachher?.ende).toBeNull();
  });

  it("reicht die Zeit nicht, verliert der Bot auf Zeit, ohne zu ziehen", () => {
    const vorher = partie();
    const nachher = zieheBotMitUhr(vorher, enginezug("e5"), MINUTEN_5 + 1, 1_000);
    expect(nachher?.ende).not.toBeNull();
    expect(nachher?.zuege).toHaveLength(vorher.zuege.length);
  });

  // Die Bedenkzeit gehört zum Zug: Zieht der Bot, während die App im Hintergrund ist (Uhr
  // angehalten), zählt sie genauso; die Uhr des Lesers bleibt danach stehen.
  // Regel: Kapitel 12, Zeiteinteilung (Fischer-Uhr mit Zuschlag je Zug).
  it("zieht die Bedenkzeit auch ab, wenn die Uhr im Hintergrund angehalten ist", () => {
    const vorher = partie();
    const rest = vorher.uhr?.restMs.black ?? 0;
    const angehalten = { ...vorher, uhr: halte(vorher.uhr ?? neueUhr(UHR), 0) };
    const nachher = zieheBotMitUhr(angehalten, enginezug("e5"), 7_000, 1_000, false);
    expect(nachher?.uhr?.restMs.black).toBe(rest - 7_000 + ZUSCHLAG);
    expect(nachher?.uhr?.laeuft).toBeNull();
    expect(nachher?.zuege).toHaveLength(vorher.zuege.length + 1);
  });

  it("vor dem ersten Zug der Partie steht die Uhr noch: kein Abzug", () => {
    const start = partie();
    const ohneZug = {
      ...start,
      zuege: [],
      uhr: neueUhr(UHR),
      einstellung: { ...start.einstellung, startFen: NACH_E4, eigeneFarbe: "white" as const },
    };
    const nachher = zieheBotMitUhr(ohneZug, enginezug("e5"), 7_000, 1_000);
    expect(nachher?.uhr?.restMs.black).toBe(MINUTEN_5);
  });

  it("Wiederschlag erkannt", () => {
    let p = partie();
    p = ziehe(p, enginezug("d5")) ?? p;
    p = ziehe(p, leserzug("exd5")) ?? p;
    expect(zuglage(p, "d8d5", 2)).toBe("wiederschlag");
    expect(zuglage(p, "g8f6", 1)).toBe("einzig");
  });
});

function mitZeitnot(p: Partie, bis: number): Partie {
  return { ...p, einstellung: { ...p.einstellung, abenteuer: { kennung: "x", zeitnotBis: bis } } };
}

describe("Gefühlte Zeitnot (Spruch „Großes Maul“)", () => {
  it("ohne Spruch gilt die echte Restzeit", () => {
    const p = partie();
    expect(wahlRestzeit(p, 0)).toBe(p.uhr?.restMs.black);
  });

  it("bis vor zeitnotBis glaubt der Bot, er habe kaum Zeit, auch ohne Uhr", () => {
    const p = mitZeitnot(partie(), 5);
    expect(wahlRestzeit(p, 0)).toBe(GEFUEHLTE_ZEITNOT_MS);
    const ohneUhr = { ...p, uhr: null, einstellung: { ...p.einstellung, uhr: null } };
    expect(wahlRestzeit(ohneUhr, 0)).toBe(GEFUEHLTE_ZEITNOT_MS);
  });

  it("ab zeitnotBis spielt der Bot wieder mit der echten Zeit", () => {
    const p = mitZeitnot(partie(), 1);
    expect(wahlRestzeit(p, 0)).toBe(p.uhr?.restMs.black);
  });
});

describe("Stärkewechsel mitten in der Partie (Halbfinale des Abenteuers)", () => {
  it("ab dem Halbzug häufiger Fehler, vorher unverändert", async () => {
    const { wahlHaeufigkeit } = await import("./botzeit");
    const p = partie();
    const mit = (halbzug: number): Partie => ({
      ...p,
      einstellung: {
        ...p.einstellung,
        abenteuer: { kennung: "x", abgelenktAb: { halbzug, faktor: 1.5 } },
      },
    });
    expect(wahlHaeufigkeit(p, 1.2)).toBe(1.2);
    expect(wahlHaeufigkeit(mit(40), 1.2)).toBe(1.2);
    expect(wahlHaeufigkeit(mit(1), 1.2)).toBeCloseTo(1.8);
  });
});
