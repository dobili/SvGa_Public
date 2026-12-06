/**
 * Tests des ersten Siegs je Bot (Sammelalbum, 6.12.2026): frühestes Datum gewinnt, nur gewertete
 * Siege, bleibt nach dem Löschen der Partie, alte Stände werden aus den Partien nachgefüllt,
 * „Wertung zurücksetzen“ leert die Liste.
 */
import { describe, expect, it } from "vitest";
import { albumpartie } from "../ui/komponenten/botalbum/albumpartie.testhilfe";
import { ersteSiegeAus, KEINE_ERSTEN_SIEGE, mitErstemSieg } from "./ersterSieg";
import { legeAb, LEERER_SPIELSTAND, ohnePartien, setzeWertungZurueck } from "./partien";
import { spielstandAus } from "./partienLesen";

const AM_1_11 = "2026-11-01T10:00:00.000Z";
const AM_3_11 = "2026-11-03T10:00:00.000Z";

describe("erster Sieg je Bot", () => {
  it("merkt das früheste Datum eines gewerteten Siegs", () => {
    const spaet = albumpartie({ bot: "tom", ergebnis: "sieg", begonnen: AM_3_11 });
    const frueh = albumpartie({ bot: "tom", ergebnis: "sieg", begonnen: AM_1_11 });
    expect(mitErstemSieg(KEINE_ERSTEN_SIEGE, spaet)).toEqual({ tom: AM_3_11 });
    expect(mitErstemSieg({ tom: AM_3_11 }, frueh)).toEqual({ tom: AM_1_11 });
    expect(mitErstemSieg({ tom: AM_1_11 }, spaet)).toEqual({ tom: AM_1_11 });
  });

  it("zählt Remis, Niederlagen und ungewertete Siege nicht", () => {
    for (const p of [
      albumpartie({ bot: "tom", ergebnis: "remis", begonnen: AM_1_11 }),
      albumpartie({ bot: "tom", ergebnis: "niederlage", begonnen: AM_1_11 }),
      albumpartie({ bot: "tom", ergebnis: "sieg", begonnen: AM_1_11, gewertet: false }),
    ]) {
      expect(mitErstemSieg(KEINE_ERSTEN_SIEGE, p)).toEqual({});
    }
  });

  it("füllt sich beim Ablegen und bleibt, wenn die Partie wegfällt", () => {
    const sieg = albumpartie({ bot: "marie", ergebnis: "sieg", begonnen: AM_1_11 });
    const stand = legeAb(LEERER_SPIELSTAND, sieg);
    expect(stand.ersterSieg).toEqual({ marie: AM_1_11 });
    const ohne = { ...stand, partien: [] };
    const gelesen = spielstandAus(JSON.parse(JSON.stringify(ohne)) as unknown);
    expect(gelesen.ersterSieg).toEqual({ marie: AM_1_11 });
    expect(ohnePartien(stand, new Set([sieg.id])).ersterSieg).toEqual({ marie: AM_1_11 });
  });

  it("füllt alte Stände ohne Feld aus den gespeicherten Partien nach, Unlesbares fällt weg", () => {
    const sieg = albumpartie({ bot: "luis", ergebnis: "sieg", begonnen: AM_3_11 });
    const { ersterSieg: _weg, ...alt } = legeAb(LEERER_SPIELSTAND, sieg);
    expect(_weg).toEqual({ luis: AM_3_11 });
    expect(spielstandAus(JSON.parse(JSON.stringify(alt)) as unknown).ersterSieg).toEqual({
      luis: AM_3_11,
    });
    expect(ersteSiegeAus({ tom: "gestern", marie: 7, "": AM_1_11, clara: AM_1_11 }, [])).toEqual({
      clara: AM_1_11,
    });
    expect(ersteSiegeAus(["tom"], [])).toEqual({});
  });

  it("wird mit der Wertung zurückgesetzt", () => {
    const stand = legeAb(
      LEERER_SPIELSTAND,
      albumpartie({ bot: "tom", ergebnis: "sieg", begonnen: AM_1_11 }),
    );
    expect(setzeWertungZurueck(stand).ersterSieg).toEqual({});
  });
});
