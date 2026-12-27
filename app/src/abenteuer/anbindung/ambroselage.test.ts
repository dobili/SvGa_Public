/** Tests für Ambroses Lage: Name der Eröffnung an der echten Liste, Beginn der Zeitnot. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Eroeffnungsliste } from "../../daten/generiert/eroeffnungsliste";
import { baueTheoriebaum } from "../../schach/theorie";
import type { Partie } from "../../spiel/partie";
import { fenNach } from "../../spiel/zuege";
import { GRUNDSTELLUNG } from "./partiestart";
import { eroeffnungBisZum } from "./useAmbroselage";
import { zeitnotNach } from "./zeitnot";

const LISTE = JSON.parse(
  readFileSync(
    new URL("../../../public/daten/de/eroeffnungen-lichess.json", import.meta.url),
    "utf-8",
  ),
) as Eroeffnungsliste;
const QUELLEN = { baum: baueTheoriebaum(LISTE), buch: null };

describe("Name der Eröffnung", () => {
  const nach = (zuege: string, start = GRUNDSTELLUNG) => {
    const fens = [start];
    const sans = zuege.split(" ");
    for (const san of sans) fens.push(fenNach(fens.at(-1) ?? "", san) ?? "");
    return eroeffnungBisZum(QUELLEN, fens, sans);
  };

  it("kommt erst, wenn die Partie die Theorie verlässt", () => {
    expect(nach("e4 e5 Nf3 Nc6 Bb5 a6 Ba4")).toBeNull();
    expect(nach("e4 e5 Nf3 Nc6 Bb5 a6 Ba4 h5 O-O")).toEqual({
      halbzug: 8,
      name: "Spanische Partie",
    });
  });

  it("fehlt, wenn schon der zweite Zug keine Theorie mehr ist", () => {
    expect(nach("Nf3 h5 h4 a5")).toBeNull();
  });

  it("fehlt bei einer eigenen Startstellung", () => {
    expect(nach("Kd2 Kd7", "4k3/8/8/8/8/8/8/4K3 w - - 0 1")).toBeNull();
  });
});

describe("Beginn der Zeitnot", () => {
  const partie = (...zeiten: (number | undefined)[]) =>
    ({
      zuege: zeiten.map((uhrMs, i) => ({ von: i % 2 === 0 ? "leser" : "engine", uhrMs })),
    }) as unknown as Partie;

  it("ist der Stand, in dem die eigene Uhr unter 30 Sekunden fiel, auch nach dem Neuladen", () => {
    expect(zeitnotNach(partie(60_000, 10_000), false)).toBeNull();
    expect(zeitnotNach(partie(60_000, 10_000), true)).toBe(2);
    expect(zeitnotNach(partie(60_000, 10_000, 25_000, 9_000, 20_000), true)).toBe(2);
  });

  it("gibt es ohne Uhr nicht", () => {
    expect(zeitnotNach(partie(undefined, undefined), false)).toBeNull();
  });
});
