/**
 * Tests des Sammelalbums der Bots (6.12.2026): Bilanz je Zeitklasse aus gewerteten Partien,
 * Zählung „N von 84“, die zuletzt besiegten für die Profilkarte, Reihenfolge wie die Gegnerwahl
 * und die Zeile zum ersten Sieg.
 */
import { describe, expect, it } from "vitest";
import { GEGNER } from "../../../engine/gegner";
import { KEINE_BESIEGTEN } from "../../../speicher/besiegt";
import { botfolge } from "../gegner/botfolge";
import { albumpartie, BLITZ, KLASSISCH } from "./albumpartie.testhilfe";
import {
  besiegteAnzahl,
  bilanzJeTempo,
  ersterSiegText,
  gesamtbilanz,
  partienDer,
  zuletztBesiegt,
} from "./botalbum";

const TAG = "2026-11-01T10:00:00.000Z";

describe("Bilanz gegen einen Bot", () => {
  it("zählt Siege, Remis und Niederlagen je Zeitklasse, nur gewertet und nur gegen diesen Bot", () => {
    const partien = [
      albumpartie({ bot: "tom", ergebnis: "sieg", begonnen: TAG, uhr: BLITZ }),
      albumpartie({ bot: "tom", ergebnis: "sieg", begonnen: TAG }),
      albumpartie({ bot: "tom", ergebnis: "remis", begonnen: TAG }),
      albumpartie({ bot: "tom", ergebnis: "niederlage", begonnen: TAG, uhr: KLASSISCH }),
      albumpartie({ bot: "tom", ergebnis: "sieg", begonnen: TAG, gewertet: false }),
      albumpartie({ bot: "marie", ergebnis: "sieg", begonnen: TAG }),
    ];
    const je = bilanzJeTempo(partien, "tom");
    expect(je.blitz).toEqual({ siege: 1, remis: 0, niederlagen: 0 });
    expect(je.rapid).toEqual({ siege: 1, remis: 1, niederlagen: 0 });
    expect(je.classical).toEqual({ siege: 0, remis: 0, niederlagen: 1 });
    expect(gesamtbilanz(je)).toEqual({ siege: 2, remis: 1, niederlagen: 1 });
    expect(partienDer(gesamtbilanz(je))).toBe(4);
    expect(partienDer(gesamtbilanz(bilanzJeTempo(partien, "luis")))).toBe(0);
  });
});

describe("Sammlung", () => {
  it("umfasst alle 84 Bots in der Folge der Gegnerwahl, Spaß-Bots vorn", () => {
    const folge = botfolge();
    expect(folge).toHaveLength(GEGNER.length);
    expect(GEGNER).toHaveLength(84);
    expect(new Set(folge.map((g) => g.kennung)).size).toBe(84);
    expect((folge[0]?.zufallszuege ?? 0) > 0).toBe(true);
  });

  it("zählt besiegte Bots über alle Zeitklassen einmal, ohne eigene Gegner", () => {
    const besiegt = { blitz: ["tom", "eigen-1"], rapid: ["tom", "marie"], classical: [] };
    expect(besiegteAnzahl(besiegt)).toBe(2);
    expect(besiegteAnzahl(KEINE_BESIEGTEN)).toBe(0);
  });

  it("zeigt die zuletzt besiegten, neuester erster Sieg zuerst, ohne Datum danach", () => {
    const besiegt = { blitz: [], rapid: ["luis", "tom", "marie", "clara"], classical: [] };
    const ersterSieg = { tom: "2026-11-01T10:00:00.000Z", marie: "2026-11-03T10:00:00.000Z" };
    const namen = zuletztBesiegt(besiegt, ersterSieg, 3).map((g) => g.kennung);
    expect(namen).toEqual(["marie", "tom", "clara"]);
  });

  it("nennt das Datum des ersten Siegs oder nur „besiegt“", () => {
    expect(ersterSiegText({ tom: TAG }, "tom")).toMatch(/^Erster Sieg: .*2026/);
    expect(ersterSiegText({}, "tom")).toBe("besiegt");
  });
});
