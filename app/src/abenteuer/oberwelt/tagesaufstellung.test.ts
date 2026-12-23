/**
 * Tests für oberwelt/tagesaufstellung.ts: Wen ein laufender Questschritt festhält (Regel 1), mit den
 * echten Spieldaten. Fund 23.12.2026: Nach dem Sieg gegen Jojo gingen Zane und Dante hinaus, Jojo
 * blieb stehen, weil der Umweg des Pfeils den Sieg im Protokoll noch nicht kannte.
 */
import { describe, expect, it } from "vitest";
import ablaeufe from "../../../../inhalte/abenteuer/tagesablaeufe.json";
import orte from "../../../../inhalte/abenteuer/orte.json";
import quests from "../../../../inhalte/abenteuer/quests.json";
import type { Ortdaten, Spieldaten } from "../daten/laden";
import type { Tagesablaeufe } from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { geschichtslage } from "./tagesaufstellung";

const HALLE = "riverton.bahnhofshalle";
const NACHMITTAG = 14;

/** Wer in der Bahnhofshalle festgehalten wird; `ausProtokoll`: Werte, die erst das Protokoll kennt. */
function festgehalten(ausProtokoll: Record<string, boolean>): string[] {
  const dialogvariablen = {
    ankunftRivertonGesehen: true,
    bullyErsterBesiegt: false,
    bullyZaneBesiegt: true,
    bullyDanteBesiegt: true,
  };
  const clique = { kennung: "riverton.bullyClique", schritt: 0, angenommen: "", erledigt: null };
  const stand = { dialogvariablen, quests: [clique] } as unknown as Abenteuerstand;
  const daten = { ...quests, ...orte, runden: [], begegnungen: [] } as unknown as Spieldaten;
  const ort = orte.orte.find((o) => o.kennung === "riverton") as unknown as Ortdaten;
  const variablen = { ...dialogvariablen, ...ausProtokoll };
  const plan = ablaeufe as unknown as Tagesablaeufe;
  const lage = geschichtslage(HALLE, ort, stand, daten, variablen, plan, NACHMITTAG);
  return ["zane", "dante", "jojo"].filter((name) => lage.fest.has(name));
}

describe("geschichtslage", () => {
  it("hält die Clique, solange Jojo nicht besiegt ist", () => {
    expect(festgehalten({})).toEqual(["zane", "dante", "jojo"]);
  });

  it("lässt nach dem dritten Sieg alle drei gehen, auch wenn nur das Protokoll ihn kennt", () => {
    expect(festgehalten({ bullyJojoBesiegt: true })).toEqual([]);
  });
});

describe("Noch nicht begonnene Hauptaufgaben (23.12.2026)", () => {
  /** Hält eine Hauptaufgabe, die so beginnt, ihre Figur fest, bevor sie läuft? */
  const haelt = (start: object): boolean => {
    const schritt = { ereignis: { art: "ort", karte: "x.y" }, ziel: { objekt: "abe" } };
    const quest = { kennung: "x.probe", haupt: true, start, schritte: [schritt] };
    const daten = { quests: [quest], runden: [], begegnungen: [] } as unknown as Spieldaten;
    const stand = { dialogvariablen: {}, quests: [] } as unknown as Abenteuerstand;
    const figuren = [{ kennung: "x.abe", sprite: "figuren/abe.png" }];
    const ort = { kennung: "x", figuren } as unknown as Ortdaten;
    const plan = { figuren: { abe: { ort: "x", bloecke: [] } } } as unknown as Tagesablaeufe;
    return geschichtslage("x.y", ort, stand, daten, {}, plan, NACHMITTAG).fest.has("abe");
  };

  it("halten ihre Figur, wenn sie beim Betreten eines Orts beginnen", () => {
    expect(haelt({ art: "ort", karte: "x.y" })).toBe(true);
  });

  it("halten sie nicht, wenn sie mit einem Gespräch beginnen: Dann laufen sie schon vorher", () => {
    expect(haelt({ art: "dialog", knoten: "x.start" })).toBe(false);
  });
});

describe("Mama in der Nacht (Nachtleben, 23.12.2026)", () => {
  const NACHTS = 3;
  const mamaBleibt = (werte: Record<string, boolean>, laufend: readonly object[] = []): boolean => {
    const dialogvariablen = {
      ankunftGesehen: true,
      ersteNachtGesehen: true,
      treppeAbendGesehen: true,
      ersteLektionBesprochen: true,
      ersterAbendGesehen: true,
      junoGetroffen: true,
      clubBeigetreten: true,
      endeAkt1Gesehen: true,
      ...werte,
    };
    const stand = { dialogvariablen, quests: laufend } as unknown as Abenteuerstand;
    const daten = { ...quests, ...orte, runden: [], begegnungen: [] } as unknown as Spieldaten;
    const ort = orte.orte.find((o) => o.kennung === "mapleFalls") as unknown as Ortdaten;
    const plan = ablaeufe as unknown as Tagesablaeufe;
    const variablen = { ...dialogvariablen, stunde: NACHTS };
    const karte = "mapleFalls.wohnzimmer";
    return geschichtslage(karte, ort, stand, daten, variablen, plan, NACHTS).fest.has("mutter");
  };

  it("ist um drei Uhr nicht da, auch wenn noch die Einladung ins Diner offen ist", () => {
    expect(mamaBleibt({ joGetroffen: true })).toBe(false);
  });

  it("schläft auch, wenn ein laufender Schritt sie braucht (die Geschichte ruht)", () => {
    const turnier = { kennung: "ironwood.turnier", schritt: 0, angenommen: "", erledigt: null };
    expect(mamaBleibt({}, [turnier])).toBe(false);
  });

  it("bleibt in der ersten Nacht", () => {
    expect(mamaBleibt({ ersteNachtGesehen: false })).toBe(true);
  });
});
