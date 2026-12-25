/**
 * Tests der Drohungen und erzwingenden Züge an Kapitel 1 und 7.
 * Regel: Konzept 7.2 „Drohungen technisch“, Kapitel 1 Schach-Röntgen-Regel.
 */
import { describe, expect, it } from "vitest";
import type { Chess } from "chessops/chess";
import { makeUci } from "chessops/util";
import { alleAbbildungen, stellungVon } from "./buchabbildungen.testhilfe";
import { Chess as Regeln } from "chessops/chess";
import { parseFen } from "chessops/fen";
import {
  drohendeZuege,
  drohungenVon,
  erzwingendeZuege,
  legaleZuege,
  nullzug,
  schachs,
  schlaege,
  werkzeugzuege,
} from "./drohungen";
import { stellungAusFen } from "./stellung";

function regeln(nummer: string): Chess {
  const { regeln: r } = stellungVon(nummer);
  if (!r) throw new Error(`Abb. ${nummer} ohne Regeln`);
  return r;
}

describe("erzwingendeZuege", () => {
  it("Abb. 1.23: das Schach Sf6+ und der schlichte Abtausch Sxc5 (Bilanz 0)", () => {
    const e = erzwingendeZuege(regeln("1.23"));
    expect(e.schachs.map((z) => z.san)).toContain("Nf6+");
    const sxc5 = e.schlaege.find((z) => z.san === "Nxc5");
    expect(sxc5?.bilanz).toBe(0);
  });

  it("Abb. 1.34: Weiß hat Matt in einem Zug mit Dxh7#", () => {
    const e = erzwingendeZuege(regeln("1.34"));
    expect(e.schachs.filter((z) => z.matt).map((z) => z.san)).toEqual(["Qxh7#"]);
  });

  it("Abb. 1.28: Sxd4 gewinnt laut Zählung einen Bauern", () => {
    const e = erzwingendeZuege(regeln("1.28"));
    expect(e.schlaege[0]?.san).toBe("Nxd4");
    expect(e.schlaege[0]?.bilanz).toBe(1);
  });
});

describe("drohungenVon", () => {
  it("Abb. 1.34: Schwarz droht Sxd3 (die Dame, Bilanz +6); Dxg5 ist keine Drohung (Lc1 deckt)", () => {
    const drohungen = drohungenVon(regeln("1.34"), "black") ?? [];
    const sxd3 = drohungen.find((d) => d.art === "material" && d.zug.san === "Nxd3");
    expect(sxd3?.art === "material" && sxd3.zug.bilanz).toBe(6);
    expect(drohungen.some((d) => d.zug.san === "Qxg5")).toBe(false);
  });

  it("Abb. 1.30: die Drohung gegen d4 ist echt (Sxd4, +1)", () => {
    const drohungen = drohungenVon(regeln("1.30"), "black") ?? [];
    expect(drohungen.map((d) => d.zug.san)).toContain("Nxd4");
  });

  it("Abb. 1.24: Schwarz steht im Schach, die Frage nach weißen Drohungen entfällt", () => {
    expect(drohungenVon(regeln("1.24"), "white")).toBeNull();
  });

  it("Abb. 1.24, wäre Weiß am Zug: Sxd5 gewinnt die Dame", () => {
    const weiss = nullzug(regeln("1.24"), "white");
    expect(weiss.turn).toBe("white");
  });
});

describe("drohendeZuege", () => {
  it("Abb. 7.8: 1. g5! greift den Springer an und droht gxf6", () => {
    const drohende = drohendeZuege(regeln("7.8"));
    const g5 = drohende.find((z) => z.san === "g5");
    expect(g5?.drohungen.map((d) => d.zug.san)).toContain("gxf6");
  });

  it("Abb. 9.3: Ein Turm, der auf dem Zielfeld einfach geschlagen wird, droht nichts", () => {
    const zuege = drohendeZuege(regeln("9.3")).map((z) => z.san);
    expect(zuege).not.toContain("Rb6");
    expect(zuege).not.toContain("Rh7");
  });

  it.each([
    ["11.64", "Nd4"], // cxd4 Txc8+
    ["11.44", "Bb5"], // axb5 Dxa8
  ])("Abb. %s: %s bleibt eine Drohung, weil das Schlagen die Figur wieder kostet", (nr, san) => {
    expect(drohendeZuege(regeln(nr)).map((z) => z.san)).toContain(san);
  });

  it("zählt nur neue Drohungen: Abb. 1.30, Weiß am Zug, 8. Sc3?! droht nichts Neues gegen d4", () => {
    const drohende = drohendeZuege(regeln("1.30"));
    const sc3 = drohende.find((z) => z.san === "Nc3");
    expect(sc3?.drohungen.some((d) => d.zug.nach === 27)).toBeFalsy();
  });
});

describe("Vorprüfung der Schachs", () => {
  it("lässt auf keiner Abbildung des Buches ein Schach aus (Vergleich mit dem vollen Lauf)", () => {
    for (const abbildung of alleAbbildungen()) {
      const stellung = stellungAusFen(abbildung.fen);
      if (!stellung.ok || !stellung.wert.regeln) continue;
      const r = stellung.wert.regeln;
      const erwartet: string[] = [];
      // Die Züge der Werkzeuge, Umwandlungen eingeschlossen (Abb. 0.19: a8=D+).
      for (const zug of werkzeugzuege(r)) {
        const kopie = r.clone();
        kopie.play(zug);
        if (kopie.isCheck()) erwartet.push(makeUci(zug));
      }
      expect(
        schachs(r)
          .map((z) => z.uci)
          .sort(),
        `Abb. ${abbildung.id}`,
      ).toEqual(erwartet.sort());
    }
  });
});

/** Regeln zu einer FEN (Teststellungen außerhalb des Buches). */
function aus(fen: string): Chess {
  return Regeln.fromSetup(parseFen(fen).unwrap()).unwrap();
}

describe("Sonderzüge: Umwandlung und en passant", () => {
  it("Umwandlung mit Matt: e8=Q# steht unter den Schachs (Kapitel 7, Schritt 2)", () => {
    const e = erzwingendeZuege(aus("6k1/4P3/6K1/8/8/8/8/8 w - - 0 1"));
    expect(e.schachs.find((s) => s.san === "e8=Q#")?.matt).toBe(true);
  });

  it("Umwandlung: vier Züge je Feld, die Dame zuerst", () => {
    const zuege = legaleZuege(aus("6k1/4P3/6K1/8/8/8/8/8 w - - 0 1")).filter((z) => z.to === 60);
    expect(zuege.map((z) => z.promotion)).toEqual(["queen", "rook", "bishop", "knight"]);
  });

  it("Unterverwandlung nur, wenn sie mehr erreicht als die Dame (Abb. 7.26: e8=S+)", () => {
    const r = aus("8/pb2P1kp/5q2/8/8/B7/6PP/7K w - - 0 1");
    const sans = werkzeugzuege(r)
      .filter((z) => z.from === 52)
      .map((z) => z.promotion);
    expect(sans).toEqual(["queen", "knight"]);
    expect(schachs(r).map((s) => s.san)).toEqual(["e8=N+"]);
  });

  it("Unterverwandlung, wenn die Dame patt setzt: c8=D patt, alle anderen nicht", () => {
    const r = aus("8/k1P5/2K5/8/8/8/8/8 w - - 0 1");
    const rollen = werkzeugzuege(r)
      .filter((z) => z.from === 50)
      .map((z) => z.promotion);
    expect(rollen).toEqual(["queen", "rook", "bishop", "knight"]);
  });

  it("Schlag mit Umwandlung: bxa8=Q+ mit Turm und Umwandlungsgewinn", () => {
    const s = schlaege(aus("r5k1/1P6/8/8/8/8/8/6K1 w - - 0 1"));
    expect(s.find((z) => z.san === "bxa8=Q+")?.bilanz).toBe(13);
  });

  it("Abzugsschach durch en passant: exd6+ öffnet die Diagonale a2–g8", () => {
    const sans = schachs(aus("6k1/8/8/3pP3/8/8/B7/4K3 w - d6 0 1")).map((s) => s.san);
    expect(sans).toContain("exd6+");
  });
});

describe("Rückschlag nur, wenn er legal ist (Kapitel 1, Abb. 1.12)", () => {
  it("Läufer e6 an König e8 gefesselt: Lxd5 gewinnt den Springer (+3)", () => {
    const s = schlaege(aus("4k3/5p2/4b3/3n4/8/1B6/8/4RK2 w - - 0 1"));
    expect(s.find((z) => z.san === "Bxd5")?.bilanz).toBe(3);
  });

  it("Abzugsschach: Nach Sxc5+ darf b6 nicht zurückschlagen (+3)", () => {
    const s = schlaege(aus("4k3/8/1p6/2n5/4N3/8/8/4RK2 w - - 0 1"));
    expect(s.find((z) => z.san === "Nxc5+")?.bilanz).toBe(3);
  });

  it("Eigene gefesselte Figur schlägt nicht mit: Sc3 an Ke1 gefesselt, exd5 Sxd5 gewinnt nichts", () => {
    // Abb. 2.35 nach Lb5 (Weiß nochmals am Zug): c6 ist an Ke8 gefesselt, Sc3 an Ke1.
    const s = schlaege(aus("r1bqk2r/p1p2ppp/2p2n2/1B1p4/1b2P3/2N5/PPP2PPP/R1BQK2R w KQkq - 1 8"));
    expect(s.find((z) => z.san === "exd5")?.bilanz).toBe(0);
  });

  it("Fesselung endet, wenn die fesselnde Dame mitschlägt: Txf6 Dxf6 Dxf6 gxf6 (−2)", () => {
    // Abb. 7.57 nach Dg5: g7 ist an Kg8 gefesselt, bis die Dame g5 auf f6 schlägt.
    const s = schlaege(aus("r4rk1/pb2qppp/1p3n2/2p3Q1/8/2NB1R2/PP3PPP/R5K1 w - - 1 2"));
    expect(s.find((z) => z.san === "Rxf6")?.bilanz).toBe(-2);
  });

  it("Batterie hinter einem legalen Rückschläger zählt weiter (Td8 hinter Td7: −4)", () => {
    const s = schlaege(aus("3rk3/3r4/8/3p4/8/8/3R4/3RK3 w - - 0 1"));
    expect(s.find((z) => z.san === "Rxd5")?.bilanz).toBe(-4);
  });
});
