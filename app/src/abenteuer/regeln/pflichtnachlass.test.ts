/**
 * Tests für regeln/pflichtnachlass.ts: welche Partien Pflicht sind, wie die Serie zählt und wie
 * stark der Nachlass wird; dazu der ganze Weg über oberwelt/auftraege.ts mit den Spieldaten.
 */
import { describe, expect, it } from "vitest";
import begegnungen from "../../../../inhalte/abenteuer/begegnungen.json";
import gegner from "../../../../inhalte/abenteuer/gegner.json";
import quests from "../../../../inhalte/abenteuer/quests.json";
import type { Questdaten, Spieldaten } from "../daten/laden";
import { auftragFuer } from "../oberwelt/auftraege";
import type { Abenteuerstand, Protokolleintrag } from "../schnittstelle/spielstand";
import { niederlagenserie, pflichtausgaenge, pflichtnachlass } from "./pflichtnachlass";

const QUESTS = quests.quests as unknown as readonly Questdaten[];
const HALBFINALE = "capitalArena.halbfinale";

function eintrag(ausgang: string, begegnung = HALBFINALE, wiedereinstieg = false) {
  return {
    gegner: "capitalArena.kade",
    wiedereinstieg,
    ergebnis: { kennung: `${begegnung}#1`, ausgang },
  } as unknown as Protokolleintrag;
}

const niederlagen = (n: number) => Array.from({ length: n }, () => eintrag("niederlage"));

describe("pflichtausgaenge", () => {
  it("kennt, was weiterbringt, und lässt Partien ohne Hürde aus", () => {
    expect(pflichtausgaenge(HALBFINALE, QUESTS)).toEqual(new Set(["sieg"]));
    expect(pflichtausgaenge("mapleFalls.clubkampf", QUESTS)).toEqual(new Set(["sieg", "remis"]));
    expect(pflichtausgaenge("capitalArena.finale", QUESTS)).toBeNull();
    expect(pflichtausgaenge("bully.kip", QUESTS)).toBeNull();
  });
});

describe("niederlagenserie", () => {
  const sieg = new Set(["sieg"]);
  const siegOderRemis = new Set(["sieg", "remis"]);

  it("zählt Niederlagen dieser Begegnung seit dem letzten Erfolg", () => {
    const protokoll = [
      eintrag("niederlage"),
      eintrag("sieg"),
      ...niederlagen(2),
      eintrag("niederlage", "bully.kip"),
    ];
    expect(niederlagenserie(HALBFINALE, protokoll, sieg)).toBe(2);
  });

  it("lässt ein Remis die Serie nur beenden, wenn es weiterbringt", () => {
    const protokoll = [eintrag("niederlage"), eintrag("remis"), eintrag("niederlage")];
    expect(niederlagenserie(HALBFINALE, protokoll, sieg)).toBe(2);
    expect(niederlagenserie(HALBFINALE, protokoll, siegOderRemis)).toBe(1);
  });

  it("zählt einen verlorenen Wiedereinstieg nicht extra", () => {
    const protokoll = [eintrag("niederlage"), eintrag("niederlage", HALBFINALE, true)];
    expect(niederlagenserie(HALBFINALE, protokoll, sieg)).toBe(1);
  });
});

describe("pflichtnachlass", () => {
  it("beginnt mit der vierten Niederlage und wächst um 100", () => {
    expect([0, 3, 4, 7].map((n) => pflichtnachlass(n, 1450, 800))).toEqual([0, 0, 100, 400]);
  });

  it("macht den Gegner nie schwächer als die Wertung des Lesers minus 100", () => {
    expect(pflichtnachlass(30, 1450, 800)).toBe(750);
    expect(pflichtnachlass(30, 650, 800)).toBe(0);
  });
});

describe("Zielstärke im Partieauftrag", () => {
  const daten = {
    begegnungen: begegnungen.begegnungen,
    gegner: gegner.gegner,
    quests: QUESTS,
  } as unknown as Spieldaten;
  const ziel = (begegnung: string, protokoll: readonly Protokolleintrag[]) =>
    auftragFuer(begegnung, daten, {
      wertung: 800,
      eingangswertung: 800,
      protokoll,
      figuren: [],
      dialogvariablen: {},
      handlung: { durchlauf: 1 },
    } as unknown as Abenteuerstand)?.staerke.zielElo;

  it("bleibt in den ersten vier Versuchen gleich und sinkt danach", () => {
    expect([0, 1, 2, 3].map((n) => ziel(HALBFINALE, niederlagen(n)))).toEqual([
      1450, 1450, 1450, 1450,
    ]);
    expect(ziel(HALBFINALE, niederlagen(4))).toBe(1350);
    expect(ziel(HALBFINALE, niederlagen(20))).toBe(700);
  });

  it("gilt nicht im Finale, das bei jedem Ausgang weitergeht", () => {
    const verloren = Array.from({ length: 8 }, () => eintrag("niederlage", "capitalArena.finale"));
    expect(ziel("capitalArena.finale", verloren)).toBe(ziel("capitalArena.finale", []));
  });
});
