/** Tests der Niederlagenserie (regeln/niederlagenserie.ts, Regel R34, Punkt 5). */
import { describe, expect, it } from "vitest";
import daten from "../../../../inhalte/abenteuer/begegnungen.json";
import { serienvariablen } from "./niederlagenserie";

const OKAFOR = "cedarCreek.okafor";
const gegen = (gegner: string, ...ausgaenge: string[]) =>
  ausgaenge.map((ausgang) => ({ gegner, ergebnis: { ausgang } }));

describe("serienvariablen", () => {
  it("zählt Niederlagen in Folge je Clubchef", () => {
    const protokoll = [
      ...gegen(OKAFOR, "niederlage", "sieg", "niederlage"),
      ...gegen("ironwood.bigJoe", "niederlage"),
      ...gegen(OKAFOR, "abgebrochen", "niederlage"),
    ];
    expect(serienvariablen(protokoll)).toEqual({
      serieCedarCreekClubkampf: 2,
      serieIronwoodClubkampf: 1,
    });
  });

  it("ein Remis beendet die Serie", () => {
    const protokoll = gegen(OKAFOR, "niederlage", "niederlage", "remis");
    expect(serienvariablen(protokoll).serieCedarCreekClubkampf).toBe(0);
  });

  it("kennt den Gegner jedes Clubkampfs", () => {
    const clubkaempfe = daten.begegnungen.filter((b) => b.kennung.endsWith(".clubkampf"));
    for (const b of clubkaempfe) {
      const ort = b.kennung.split(".")[0] ?? "";
      const name = `serie${ort.charAt(0).toUpperCase()}${ort.slice(1)}Clubkampf`;
      expect(serienvariablen(gegen(b.gegner, "niederlage"))[name], b.kennung).toBe(1);
    }
    expect(clubkaempfe).toHaveLength(8);
  });
});
