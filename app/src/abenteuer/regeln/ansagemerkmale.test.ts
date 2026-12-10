/**
 * Tests der Merkmale „Ansage gegen Spiel“ (regeln/ansagemerkmale.ts): früher Damenzug, Schachs,
 * Abtausch, Damentausch, Damenverlust, früher Königszug, Gabel, Länge der gespielten Linie.
 */
import { describe, expect, it } from "vitest";
import { linienlaengeIn, partiemerkmale, systemtreu } from "./ansagemerkmale";

const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

describe("partiemerkmale", () => {
  it("Schäfermatt: Dame im zweiten Zug, ein Schach, Linie Wayward Queen gespielt", () => {
    const m = partiemerkmale(GRUND, ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"], "white", [
      "e4",
      "e5",
      "Qh5",
    ]);
    expect(m.ersterDamenzug).toBe(2);
    expect(m.schachs).toBe(1);
    expect(m.linienlaenge).toBe(3);
    expect(m.dameVerloren).toBe(false);
  });

  it("Damentausch, den Schwarz beginnt, und ein Abtausch", () => {
    const zuege = ["d4", "d5", "c4", "dxc4", "e3", "Qxd4", "Qxd4"];
    const schwarz = partiemerkmale(GRUND, zuege, "black");
    expect(schwarz.dameVerloren).toBe(true);
    const tausch = partiemerkmale(
      GRUND,
      ["e4", "e5", "d4", "exd4", "Qxd4", "Qh4", "Qxh4"],
      "white",
    );
    expect(tausch.damentausch).toBe(false);
    const echt = partiemerkmale(
      GRUND,
      ["e4", "e5", "d4", "exd4", "Qxd4", "Qf6", "Qxf6", "Nxf6"],
      "white",
    );
    expect(echt.damentauschSelbst).toBe(true);
    expect(echt.abtausche).toBe(1);
  });

  it("eingestellte Figur: Lg5 hxg5 zählt, ein Tausch nicht (Schlussrunde, Clubchefs)", () => {
    // 1.d4 d5 2.Bg5 h6 3.Nc3 hxg5: Weiß stellt den Läufer ein.
    const ein = partiemerkmale(GRUND, ["d4", "d5", "Bg5", "h6", "Nc3", "hxg5"], "white");
    expect(ein.figurEingestellt).toBe(true);
    // 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6: Läufer gegen Springer getauscht.
    const tausch = partiemerkmale(
      GRUND,
      ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6"],
      "white",
    );
    expect(tausch.figurEingestellt).toBe(false);
  });

  it("früher Königszug ohne Schach zählt, Rochade nicht", () => {
    const koenig = partiemerkmale(GRUND, ["e4", "e5", "Ke2"], "white");
    expect(koenig.koenigFrueh).toBe(true);
    const rochade = partiemerkmale(GRUND, ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O"], "white");
    expect(rochade.koenigFrueh).toBe(false);
    expect(rochade.rochiert).toBe(true);
    expect(koenig.rochiert).toBe(false);
  });

  it("Springergabel auf König und Turm", () => {
    const fen = "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1";
    expect(partiemerkmale(fen, ["Nc7+"], "white").gabeln).toBe(1);
    expect(partiemerkmale(fen, ["Nc3"], "white").gabeln).toBe(0);
  });
});

describe("linienlaengeIn", () => {
  it("zählt den gemeinsamen Anfang", () => {
    expect(linienlaengeIn(["d4", "d5", "c4"], ["d4", "d5", "c4", "e6"])).toBe(3);
    expect(linienlaengeIn(["d4", "b6"], ["d4", "d5", "c4"])).toBe(1);
  });
});

describe("Systemtreue (Bullies, 10.12.2026)", () => {
  it("zählt nur die eigenen Züge, gleich was der Leser zieht", () => {
    expect(systemtreu(["e4", "c5", "f4"], ["e4", "e5", "f4"], true)).toBe(true);
    expect(systemtreu(["e4", "c5", "Nf3"], ["e4", "e5", "f4"], true)).toBe(false);
  });

  it("prüft mit Schwarz die Antworten und genügt mit einem Zug, wenn die Linie nur einen hat", () => {
    expect(systemtreu(["e4", "f5"], ["d4", "f5"], false)).toBe(true);
    expect(systemtreu(["e3", "a6"], ["f4"], true)).toBe(false);
    expect(systemtreu(["f4", "a6"], ["f4"], true)).toBe(true);
  });
});
