/** Tests für Ambroses Auslöser mit Bewertung (Stufe B): je Auslöser ein Fall und die Gegenprobe. */
import { describe, expect, it } from "vitest";
import { fenNach } from "../../spiel/zuege";
import { brettausloeser, type Ambroselage } from "./ambroseambrett";
import { wertungsausloeser, type Urteile, type Wertungsausloeser } from "./ambrosewertung";
import type { Partieverlauf } from "./partiemomente";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Verlauf aus SAN-Zügen; der Held spielt `held`. */
function verlauf(zuege: string, held: "white" | "black" = "white", start = START): Partieverlauf {
  const fens = [start];
  const sans = zuege.split(" ");
  for (const san of sans) {
    const fen = fenNach(fens.at(-1) ?? "", san);
    if (!fen) throw new Error(`Zug geht nicht: ${san}`);
    fens.push(fen);
  }
  const weissBeginnt = start.split(" ")[1] !== "b";
  return {
    fens,
    vomHelden: sans.map((_, i) => ((i % 2 === 0) === weissBeginnt) === (held === "white")),
    held,
  };
}

/** Urteile aus Chancen je Stellung; `stark`: bester Zug und Abstand vor einem Halbzug. */
function urteile(
  chancen: readonly (number | null)[],
  stark?: { readonly vor: number; readonly uci: string; readonly abstand: number },
): Urteile {
  return chancen.map((chance, i) =>
    chance === null
      ? null
      : {
          chance,
          bester: stark?.vor === i ? stark.uci : "",
          abstand: stark?.vor === i ? stark.abstand : 0,
        },
  );
}

const OPFERSTART = "r1b1kb1r/pp4pp/5pq1/5n2/1PN4P/2P3B1/4BPP1/R2Q1RK1 w kq - 1 23";
const OPFERZUEGE = "Bh5 Qxh5 Re1+ Be7 Nd6+ Nxd6 Bxd6 Qf7 Bxe7 g5 Bxf6+ Be6 Bxh8 Ke7 hxg5";

/** Alle Auslöser mit ihrem Halbzug. */
function alle(v: Partieverlauf, u: Urteile): string[] {
  return v.vomHelden.flatMap((_, i) => {
    const a = wertungsausloeser(v, i + 1, u);
    return a ? [`${i + 1} ${a}`] : [];
  });
}

describe("Patzer", () => {
  const v = verlauf("e4 e5 Nf3 Nc6 Nxe5 Nxe5 d4 Ng6");
  it("gilt erst, wenn der Gegner gestraft und der Held geantwortet hat", () => {
    expect(alle(v, urteile([52, 52, 52, 52, 52, 20, 20, 22, 22]))).toEqual(["7 patzer"]);
  });
  it("gilt nicht, wenn das Material ein Opfer war (die Chance blieb)", () => {
    expect(alle(v, urteile([52, 52, 52, 52, 52, 50, 50, 50, 50]))).toEqual([]);
  });
  it("gilt nicht, wenn die Strafe ausblieb oder ein Wert fehlt", () => {
    const ohneStrafe = verlauf("e4 e5 Nf3 Nc6 Nxe5 a6 d4 a5");
    expect(alle(ohneStrafe, urteile([52, 52, 52, 52, 52, 20, 60, 60, 60]))).toEqual([]);
    expect(alle(v, urteile([52, 52, 52, 52, 52, null, 20, 22, 22]))).toEqual([]);
  });
  it("spricht nie nach einem Zug des Gegners", () => {
    const u = urteile([52, 52, 52, 52, 52, 20, 20, 22, 22]);
    for (const h of [2, 4, 6, 8]) expect(wertungsausloeser(v, h, u)).toBeNull();
  });
});

describe("Materialgewinn", () => {
  it("gilt nach einem Fehler des Gegners, wenn der Gewinn hält", () => {
    const v = verlauf("e4 e5 Nf3 Nf6 d3 Nxe4 dxe4 a6 Nc3");
    expect(alle(v, urteile([52, 52, 52, 52, 52, 52, 85, 85, 86, 86]))).toEqual([
      "9 materialgewinn",
    ]);
  });
  it("gilt nicht im Abtausch", () => {
    const v = verlauf("e4 d5 exd5 Qxd5 Nc3 Qa5 d4");
    expect(alle(v, urteile([52, 52, 55, 55, 55, 55, 55, 55]))).toEqual([]);
  });
});

describe("Gabel", () => {
  // Springer c7 greift König e8 und Turm a8 an, schlägt den Turm und entkommt.
  const start = "r3k3/pp3ppp/8/1N6/8/8/PP3PPP/4K3 w - - 0 1";
  const v = verlauf("Nc7+ Kd7 Nxa8 h6 Kd2", "white", start);
  it("gilt, wenn die Figur eines ihrer Ziele schlug und der Gewinn hält", () => {
    expect(alle(v, urteile([70, 70, 75, 80, 85, 90]))).toEqual(["5 gabel"]);
  });
  it("gilt nicht ohne Schlag", () => {
    const ohne = verlauf("Nc7+ Kd7 Nb5 h6 Kd2", "white", start);
    expect(alle(ohne, urteile([70, 70, 75, 50, 50, 50]))).toEqual([]);
  });
});

describe("Opfer", () => {
  // Aus einer gespielten Partie: Weiß lässt den Läufer auf h5 stehen, nach Sd6+ und Lxf6+ ist alles
  // mit Zinsen zurück.
  const ruhig = Array.from({ length: 30 }, () => 90);
  it("gilt erst mit Zinsen und nur einmal", () => {
    const v = verlauf(OPFERZUEGE, "white", OPFERSTART);
    expect(alle(v, urteile(ruhig)).filter((t) => t.endsWith("opfer"))).toHaveLength(1);
    expect(alle(v, urteile(ruhig)).at(-1)).toMatch(/opfer$/);
  });
  it("gilt nicht, wenn das Hergeben ein Fehler war", () => {
    const v = verlauf(OPFERZUEGE, "white", OPFERSTART);
    const u = urteile([90, 50, ...ruhig]);
    expect(alle(v, u).filter((t) => t.endsWith("opfer"))).toEqual([]);
  });
  it("gilt nicht im bloßen Abtausch", () => {
    const tausch = verlauf("e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O Bd6 d3");
    expect(alle(tausch, urteile(Array.from({ length: 12 }, () => 70)))).toEqual([]);
  });
});

describe("Starker Zug des Gegners", () => {
  // Schwarz gibt auf b4 Schach: der klar beste Zug laut Engine.
  const v = verlauf("d4 e5 Nf3 Bb4+ c3");
  const chancen = [50, 50, 52, 52, 45, 45];
  it("gilt nach der Antwort des Helden, bei Schlag oder Schach", () => {
    const u = urteile(chancen, { vor: 3, uci: "f8b4", abstand: 1.5 });
    expect(alle(v, u)).toEqual(["5 starkerZug"]);
  });
  it("gilt nicht, wenn ein anderer Zug fast so gut war oder er nicht der beste war", () => {
    expect(alle(v, urteile(chancen, { vor: 3, uci: "f8b4", abstand: 0.4 }))).toEqual([]);
    expect(alle(v, urteile(chancen, { vor: 3, uci: "e5e4", abstand: 1.5 }))).toEqual([]);
  });
  it("gilt beim Schlag nur für ein Opfer, das der Held annahm", () => {
    // 5… Sxe4 6. Sxe4 ist ein Opfer, 3… dxe4 4. Sxe4 nur ein Abtausch.
    const opfer = verlauf("e4 e5 Bc4 Nf6 Nc3 Nxe4 Nxe4");
    const abtausch = verlauf("e4 d5 Nc3 dxe4 Nxe4");
    const ruhig = [50, 50, 50, 50, 50, 50, 50, 50];
    expect(alle(opfer, urteile(ruhig, { vor: 5, uci: "f6e4", abstand: 2 }))).toEqual([
      "7 starkerZug",
    ]);
    expect(alle(abtausch, urteile(ruhig, { vor: 3, uci: "d5e4", abstand: 2 }))).toEqual([]);
  });
  it("gilt nicht als Strafe für einen Fehler", () => {
    const u = urteile([50, 50, 52, 30, 30, 30], { vor: 3, uci: "f8b4", abstand: 1.5 });
    expect(alle(v, u)).toEqual([]);
  });
});

describe("Zusammen mit den sichtbaren Auslösern", () => {
  const v = verlauf("e4 e5 Nf3 Nc6 Bc4 Bc5 O-O");
  const lage = (w: [number, Wertungsausloeser][], gewoehnlich = true): Ambroselage => ({
    phasen: [],
    theorieende: null,
    gewoehnlich,
    wertung: new Map(w),
  });
  it("geht die Bewertung vor, in Varianten gilt sie nicht", () => {
    expect(brettausloeser(v, 7, lage([[7, "patzer"]]))).toBe("patzer");
    expect(brettausloeser(v, 7, lage([]))).toBe("rochade");
    expect(brettausloeser(v, 7, lage([[7, "patzer"]], false))).toBe("rochade");
  });
});
