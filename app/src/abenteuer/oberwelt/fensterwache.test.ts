/**
 * Tests zu den leuchtenden Fenstern (fensterwache.ts) mit den echten Tagesabläufen und Figuren von
 * Maple Falls: wer wann wach ist, und dass die Angaben in fensterglas.json zu den Szenen passen.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  festAuf,
  festgehaltene,
  fortgeschickte,
  personenDerFiguren,
  type Ortsfigur,
  type Tagesablaeufe,
} from "../regeln/tagesablauf";
import glasdaten from "./fensterglas.json" with { type: "json" };
import { istWach } from "./fensterwache";

const INHALTE = "../inhalte/abenteuer";
const lies = <T>(pfad: string): T => JSON.parse(readFileSync(`${INHALTE}/${pfad}`, "utf8")) as T;
const ablaeufe = lies<Tagesablaeufe>("tagesablaeufe.json");
const orte = lies<{ orte: { kennung: string; figuren: Ortsfigur[] }[] }>("orte.json").orte;
const figuren = orte.find((o) => o.kennung === "mapleFalls")?.figuren ?? [];
const { mf4Diner: DINER, mf4VillaWhitlock: HAUS, mf4Schule: SCHULE } = glasdaten.aussen;

/** Mamas Festhalten in Akt 1 ist vorbei, Hector kennt den Helden, der Club auch (Alltag). */
const ALLTAG = {
  ersteNachtGesehen: true,
  treppeAbendGesehen: true,
  ersteLektionBesprochen: true,
  ersterAbendGesehen: true,
  ankunftGesehen: true,
  brettBeruehrt: true,
  dinerAbendErlebt: true,
  dinerAbendGesehen: true,
  samGetroffen: true,
  clubBeigetreten: true,
};

function wach(
  raum: { raum: string; personen: string[] },
  stunde: number,
  variablen: Readonly<Record<string, unknown>> = ALLTAG,
): boolean {
  const zuordnung = personenDerFiguren(figuren, ablaeufe);
  const fest = festgehaltene(figuren, zuordnung, new Set(), variablen, ablaeufe);
  const { hier, anderswo } = festAuf(ablaeufe, raum.raum, variablen);
  for (const p of hier) fest.add(p);
  for (const p of anderswo) fest.delete(p);
  const fort = fortgeschickte(figuren, zuordnung, variablen);
  const lage = { zuordnung, fest, anderswo, fort };
  return istWach(raum, { ...lage, figuren, ablaeufe, variablen, stunde });
}

describe("istWach", () => {
  it("im Alltag: Diner die ganze Nacht, Mama schläft um 3 Uhr, die Schule ist abends leer", () => {
    expect([17, 20, 23, 3].map((h) => wach(DINER, h))).toEqual([true, true, true, true]);
    expect([17, 20, 23, 3].map((h) => wach(HAUS, h))).toEqual([true, true, true, false]);
    expect([17, 20, 23, 3].map((h) => wach(SCHULE, h))).toEqual([true, false, false, false]);
  });

  it("die Geschichte geht vor: Am ersten Abend ist Mama auch um 3 Uhr wach", () => {
    expect(wach(HAUS, 3, { ...ALLTAG, ersteNachtGesehen: false })).toBe(true);
  });

  it("Mama im Diner lässt das Haus dunkel", () => {
    const abend = { ...ALLTAG, dinerLos: true, dinerAbendErlebt: false };
    expect(wach(HAUS, 20, abend)).toBe(false);
    expect(wach(DINER, 20, abend)).toBe(true);
  });
});

describe("fensterglas.json", () => {
  it("die Personen stehen in der Szene ihres Raums", () => {
    for (const { raum, personen } of [DINER, HAUS, SCHULE]) {
      const datei = `szenen/${raum.replace("mapleFalls.", "maple-falls-")}.json`;
      const namen = lies<{ figuren: { name: string }[] }>(datei).figuren.map((f) => f.name);
      expect(namen).toEqual(expect.arrayContaining(personen));
    }
  });
});
