/** Tests für Ambrose am Brett (docs/spiel/29, Abschnitt 9): Auslöser, Häufigkeit, wo er schweigt. */
import { describe, expect, it } from "vitest";
import begegnungsdatei from "../../../../inhalte/abenteuer/begegnungen.json";
import type { Phase } from "../../schach/phase";
import { fenNach } from "../../spiel/zuege";
import {
  ambrosechance,
  AMBROSEREGELN,
  ambroseSitztDaneben,
  brettausloeser,
  kartenGehenVor,
  satzakt,
  type Ambroselage,
} from "./ambroseambrett";
import type { Partieverlauf } from "./partiemomente";
import { leererAbenteuerstand } from "./spielstand";
import { trifftZu } from "./tischereignisse";
import { tischplan, TISCHREGELN } from "./tischgespraech";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const LAGE: Ambroselage = { phasen: [], theorieende: null, gewoehnlich: true };

/** Verlauf aus SAN-Zügen ab einer Stellung; der Held spielt Weiß, wenn nichts anderes steht. */
function verlauf(zuege: string, held: "white" | "black" = "white", start = START): Partieverlauf {
  const fens = [start];
  const sans = zuege.split(" ");
  for (const san of sans) fens.push(fenNach(fens.at(-1) ?? "", san) ?? "");
  const weissBeginnt = start.split(" ")[1] !== "b";
  return {
    fens,
    vomHelden: sans.map((_, i) => ((i % 2 === 0) === weissBeginnt) === (held === "white")),
    held,
  };
}

/** Ruhiger Verlauf mit `n` Halbzügen: Springer gehen hin und her. */
function ruhig(n: number): Partieverlauf {
  const runde = ["Nf3", "Nf6", "Ng1", "Ng8"];
  return verlauf(Array.from({ length: n }, (_, i) => runde[i % 4]).join(" "));
}

/** Alle Auslöser des Verlaufs mit ihrem Halbzug. */
function alle(v: Partieverlauf, lage: Partial<Ambroselage> = {}): string[] {
  return v.vomHelden.flatMap((_, i) => {
    const a = brettausloeser(v, i + 1, { ...LAGE, ...lage });
    return a ? [`${i + 1} ${a}`] : [];
  });
}

describe("Auslöser", () => {
  it("nennt die Rochade des Helden, nicht die des Gegners", () => {
    const zuege = "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 O-O";
    expect(alle(verlauf(zuege))).toEqual(["7 rochade"]);
    expect(alle(verlauf(zuege, "black"))).toEqual(["10 rochade"]);
  });

  it("nennt eine Rochade ab dem 15. eigenen Zug spät", () => {
    const vorher = Array.from({ length: 6 }, () => "Nc3 Nc6 Nb1 Nb8").join(" ");
    const v = verlauf(`${vorher} e4 e5 Nf3 Nf6 Be2 Be7 O-O O-O`);
    expect(alle(v)).toEqual(["31 spaeteRochade"]);
  });

  it("nennt einen Damentausch, nicht den Verlust einer Dame", () => {
    expect(alle(verlauf("e4 d5 exd5 Qxd5 Qf3 Qxf3 Nxf3 a6"))).toEqual(["7 damentausch"]);
    const einzeln = alle(verlauf("e4 d5 exd5 Qxd5 Qf3 Qxf3 a3 a6 Nxf3 h6"));
    expect(einzeln.filter((a) => a.includes("damentausch"))).toEqual([]);
  });

  it("nennt die Umwandlung nur für den Bauern des Helden", () => {
    const start = "7k/P7/8/8/8/8/p7/7K w - - 0 1";
    expect(alle(verlauf("a8=Q+ Kg7", "white", start))[0]).toBe("1 umwandlung");
    expect(alle(verlauf("Kg2 a1=Q", "white", start))).toEqual([]);
  });

  it("nennt nur die Umwandlung zur Dame, im Atomschach keinen verschwundenen Bauern", () => {
    const start = "1n5k/P7/8/8/8/8/8/7K w - - 0 1";
    expect(alle(verlauf("a8=N Kg7", "white", start))).toEqual([]);
    expect(alle(verlauf("axb8=Q+ Kg7", "white", start))[0]).toBe("1 umwandlung");
    // 1. e4 d5 2. exd5: Beide Bauern sind weg, auch der schlagende.
    const atom: Partieverlauf = {
      fens: [
        "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
        "rnbqkbnr/ppp1pppp/8/8/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2",
      ],
      vomHelden: [true],
      held: "white",
    };
    expect(alle(atom, { gewoehnlich: false })).toEqual([]);
    expect(trifftZu("umwandlung", atom, 1)).toBe(false);
  });

  it("zählt für Vorsprung und Rückstand auch die Steine", () => {
    // Weiß nimmt die Dame und verliert dafür den Turm: vorn an Wert, aber nicht an Zahl.
    const start = "3q3k/2p5/8/8/8/8/8/3R3K w - - 0 1";
    const v = verlauf("Rxd8+ Kg7 Kg2 Kf6", "white", start);
    expect(trifftZu("vorne", v, 3)).toBe(true);
    expect(alle(v)).not.toContain("3 vorne");
  });

  it("im Räuberschach spricht niemand zu Vorsprung und Rückstand", () => {
    const v = verlauf("e4 e5 Nf3 Qf6 Ng5 Qxg5 d3 Qf6 a3 a6");
    expect(trifftZu("hinten", v, 8)).toBe(true);
    expect(trifftZu("hinten", { ...v, ohneSchach: true }, 8)).toBe(false);
  });

  it("wartet bei Vorsprung und Rückstand den Abtausch ab", () => {
    expect(alle(verlauf("e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 d3 Bd6", "black"))).toEqual([]);
    expect(alle(verlauf("e4 e5 Nf3 Qf6 Ng5 Qxg5 d3 Qf6 a3 a6"))).toEqual(["8 hinten"]);
  });

  it("sieht den Sieg erst mit einem Turm mehr, der vier Halbzüge hält", () => {
    const start = "r6k/8/8/8/8/8/8/R5K1 w - - 0 1";
    const v = verlauf("Rxa8+ Kg7 Kf2 Kf6 Ke3 Ke5", "white", start);
    expect(alle(v)).toEqual(["3 vorne", "5 siegInSicht"]);
  });

  it("nennt eine Phase erst nach sechs Halbzügen Bestand und nur einmal", () => {
    const folge = (text: string): (Phase | null)[] =>
      [...text].map((z) => (z === "e" ? "eroeffnung" : z === "m" ? "mittelspiel" : "endspiel"));
    // Beim ersten Anlauf springt sie zurück, danach hält sie.
    const phasen = folge("eeemmeemmmmmmmmmssssssss");
    const v = ruhig(phasen.length - 1);
    expect(alle(v, { phasen })).toEqual(["13 mittelspiel", "22 endspiel"]);
  });

  it("nennt die Eröffnung beim Verlassen der Theorie und die lange Partie einmal", () => {
    expect(alle(ruhig(12), { theorieende: 9 })).toEqual(["9 eroeffnung"]);
    expect(alle(ruhig(AMBROSEREGELN.langePartie + 10))).toEqual(["100 langePartie"]);
  });

  it("schweigt in Varianten zu Material, Phase und Eröffnung", () => {
    const v = verlauf("e4 e5 Nf3 Qf6 Ng5 Qxg5 d3 Qf6 a3 a6");
    expect(alle(v, { gewoehnlich: false, theorieende: 6 })).toEqual([]);
  });
});

describe("Häufigkeit", () => {
  // Viele Auslöser: jede Partie hat Eröffnung, Rochade, Damentausch und zwei Phasen.
  const zuege =
    "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 Nc3 O-O h3 h6 a3 a6 Be3 Bxe3 fxe3 Be6 Bxe6 fxe6 " +
    "Qe1 Qe8 Qg3 Qg6 Qxg6+ Kh8 Qxf6 Rxf6";
  const v = verlauf(zuege);
  const phasen = v.fens.map((_, i): Phase => (i < 8 ? "eroeffnung" : "mittelspiel"));
  const lage = { ...LAGE, phasen, theorieende: 10 };
  const plaene = Array.from({ length: 400 }, (_, i) =>
    tischplan(v, `partie-${i}`, { ambrose: lage, zeitnotNach: 28 }),
  );

  it("höchstens zwei Kommentare mit Abstand, nie zwei Zeilen zu einem Halbzug", () => {
    for (const plan of plaene) {
      const seine = plan.filter((z) => z.sprecher === "ambrose").map((z) => z.halbzug);
      expect(seine.length).toBeLessThanOrEqual(AMBROSEREGELN.hoechstens);
      if (seine.length === 2)
        expect((seine[1] ?? 0) - (seine[0] ?? 0)).toBeGreaterThanOrEqual(
          AMBROSEREGELN.abstandHalbzuege,
        );
      for (const h of seine) {
        const davor = plan.filter((z) => z.halbzug < h).at(-1)?.halbzug ?? -Infinity;
        expect(h - davor).toBeGreaterThan(TISCHREGELN.pauseHalbzuege);
        const amZug = plan.filter((z) => z.halbzug === h && z.ereignis !== "zeitnot");
        expect(amZug.length).toBeLessThanOrEqual(1);
      }
    }
  });

  it("schweigt oft ganz, obwohl es Anlässe gibt", () => {
    const stumm = plaene.filter((p) => p.every((z) => z.sprecher !== "ambrose")).length;
    expect(stumm / plaene.length).toBeGreaterThan(0.25);
    expect(stumm / plaene.length).toBeLessThan(0.7);
  });

  it("ohne Lage spricht er nie, und derselbe Verlauf gibt denselben Plan", () => {
    expect(tischplan(v, "partie-1", { zeitnotNach: 28 }).map((z) => z.sprecher)).not.toContain(
      "ambrose",
    );
    expect(tischplan(v, "partie-1", { ambrose: lage, zeitnotNach: 28 })).toEqual(plaene[1]);
  });

  it("im Endspiel halb so oft, außer zu seinem Beginn", () => {
    expect(ambrosechance("rochade", "mittelspiel")).toBe(0.25);
    expect(ambrosechance("rochade", "endspiel")).toBe(0.125);
    expect(ambrosechance("endspiel", "endspiel")).toBe(0.3);
  });
});

describe("Wo er daneben sitzt", () => {
  const JO = {
    variablen: { ersteLektionBesprochen: true },
    begegnung: { kennung: "mapleFalls.jo", gegner: "mapleFalls.jo" },
    rolle: "strasse",
    kurzform: false,
  } as const;
  const moment = { wenn: { zug: 3 }, sprecher: "jo", text: "x" };

  it.each([
    ["vor der ersten Lektion", { variablen: {} }],
    ["im Tiefpunkt", { variablen: { ...JO.variablen, tiefpunktGesehen: true } }],
    ["nach dem Abschied", { variablen: { ...JO.variablen, abschiedGesehen: true } }],
    ["im Finale", { begegnung: { ...JO.begegnung, kennung: "capitalArena.finale" } }],
    ["im Halbfinale", { begegnung: { ...JO.begegnung, kennung: "capitalArena.halbfinale" } }],
    [
      "in seiner Erinnerung von 1858",
      { begegnung: { ...JO.begegnung, kennung: "desertSprings.erinnerung1858" } },
    ],
    ["bei geschriebenen Momenten", { begegnung: { ...JO.begegnung, momente: [moment] } }],
    ["gegen Clubchefs", { rolle: "clubchef" as const }],
    ["in kurzen Partieformen", { kurzform: true }],
    ["solange die Begegnung lädt", { begegnung: null }],
  ])("nicht %s", (_, anders) => {
    expect(ambroseSitztDaneben({ ...JO, ...anders })).toBe(false);
  });

  it("nicht, wo er selbst gegenübersitzt: Reisebrett, Blindschach, Tische in Crossroads", () => {
    const seine = begegnungsdatei.begegnungen.filter((b) => b.gegner === "mapleFalls.ambrose");
    expect(seine.length).toBeGreaterThan(10);
    for (const { kennung, gegner } of seine) {
      const lage = { ...JO, begegnung: { kennung, gegner } };
      expect(ambroseSitztDaneben(lage), kennung).toBe(false);
    }
  });

  it("neben einer gewöhnlichen Partie", () => {
    expect(ambroseSitztDaneben(JO)).toBe(true);
  });

  it("lässt Karten vor: kurz nach jeder Karte und solange der Schutzengel wacht", () => {
    const zuege = (n: number) => Array.from({ length: n }, (_, i) => i % 2 === 0);
    const karten = { deck: [], gespielt: [], wiedereinstieg: false, letzterHalbzug: 12 };
    expect(kartenGehenVor(null, zuege(13))).toBe(false);
    expect(kartenGehenVor(karten, zuege(13))).toBe(true);
    expect(kartenGehenVor(karten, zuege(15))).toBe(false);
    const engel = { kennung: "schutzengel", stufe: "stark" as const, halbzug: 12 };
    expect(kartenGehenVor({ ...karten, gespielt: [engel] }, zuege(17))).toBe(true);
    const verbraucht = { ...engel, ausgeloest: true };
    expect(kartenGehenVor({ ...karten, gespielt: [verbraucht] }, zuege(17))).toBe(false);
  });
});

describe("Sätze nach Akt", () => {
  const stand = leererAbenteuerstand(new Date("2026-12-27T08:00:00Z"), "Kim", null, false);
  const mit = (akt: number, variablen = {}, besuchteOrte: string[] = []) =>
    satzakt({ handlung: { ...stand.handlung, akt }, dialogvariablen: variablen, besuchteOrte });

  it("nimmt den Akt der Handlung, nach dem letzten den vierten", () => {
    expect([1, 2, 3, 4, 5].map((akt) => mit(akt))).toEqual([1, 2, 3, 4, 4]);
  });

  it("ist gleich nach der Versöhnung noch nicht wieder frech", () => {
    const versoehnt = { tiefpunktGesehen: true, versoehnungGesehen: true };
    expect(mit(3, versoehnt, ["desertSprings"])).toBe(2);
    expect(mit(3, versoehnt, ["desertSprings", "ghostTown"])).toBe(3);
  });
});
