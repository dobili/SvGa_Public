/**
 * Tests für fundglitzern.ts: die Regel, und über alle Daten: Jeder Gegenstand, dessen Dialog gleich
 * einen Fund gibt, ist im Bild zu erkennen oder glitzert (Befund des Autors, 1.1.2027).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { glitzerfelder, glitzertiefe } from "./fundglitzern";
import type { Moebel } from "./moebel";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = (pfad: string): string => readFileSync(new URL(pfad, INHALTE), "utf8");

interface Ort {
  readonly kennung: string;
  readonly karten: readonly { readonly kennung: string; readonly datei: string }[];
  readonly ausloeser?: readonly {
    readonly name: string;
    readonly art: string;
    readonly karte?: string;
    readonly dialog?: string;
    readonly glitzert?: string;
  }[];
}
const orte = (JSON.parse(lies("orte.json")) as { orte: Ort[] }).orte;
const funde = (JSON.parse(lies("funde.json")) as { funde: { kennung: string }[] }).funde;

/** Fundstellen, die man im Bild erkennt: Auslöser → was dort zu sehen ist (durchgesehen 1.1.2027). */
const IM_BILD: Readonly<Record<string, string>> = {
  fundFormular: "Blechdose mit Blatt",
  fundMuenzen: "Kiste",
  durchlass: "Durchlass unter dem Damm",
  fundZahnrad: "Zahnrad",
  fundKonservendose: "treibende Dose",
  fundKegel: "Kegel auf der Bahn",
  fundGlasfunke: "Glasfunke auf dem Schaukasten",
  goldader: "Goldader in der Wand",
  fundOhrstoepsel: "Ohrstöpsel unter der Bank",
  fundMuschel: "Muschel",
  fundNieten: "Brücke von 1879",
  fundNeonK: "Neonröhre",
  postkarten: "Postkartenständer",
  abzeichen: "Abzeichen hinter dem Tresen",
  fundLinse: "Linse auf dem Ständer",
  schliessfach: "Schließfach",
  spurPM1: "Drohne über dem Kanal",
  spurPM3: "Mappe im Gras",
  spurPM4: "Lastwagen",
  spurPM5: "Infotafel",
  seite06: "lose Seite",
  seite09: "lose Seite",
  ...Object.fromEntries(
    ["finchBauerA", "finchBauerB", "finchBauerC", "finchBauerD", "finchBauerE", "finchBauerF"]
      .concat(["finchBauerG", "finchBauerH", "finchLaeuferA", "finchLaeuferB"])
      .concat(["finchTurmA", "finchTurmB"])
      .map((n) => [n, "Finkenzeichen"]),
  ),
  ...Object.fromEntries(
    ["kreide1", "kreide2", "kreide3", "kreide4", "kreide5"].map((n) => [n, "Kreidespringer"]),
  ),
};

/** Der Text eines Ink-Knotens bis zum nächsten Knoten, oder leer. */
function knoten(dialog: string): string {
  const [datei = "", name = ""] = dialog.split(".");
  const teile = lies(`dialoge/de/${datei}.ink`).split(/^===\s*/m);
  return teile.find((t) => t.startsWith(`${name} `)) ?? "";
}

const alle = orte.flatMap((ort) => (ort.ausloeser ?? []).map((a) => ({ ...a, ort })));

describe("Glitzern auf Fundstellen ohne Bild", () => {
  const angaben = [
    { name: "seite00", karte: "weg.a", glitzert: "seite00" },
    { name: "schild", karte: "weg.a" },
  ];
  const objekte = [
    { name: "seite00", x: 87, y: 17 },
    { name: "schild", x: 1, y: 1 },
  ];

  it("glitzert, bis der Fund im Spielstand steht, und nur auf seiner Karte", () => {
    expect(glitzerfelder("weg.a", angaben, objekte, new Set())).toEqual([{ x: 87, y: 17 }]);
    expect(glitzerfelder("weg.a", angaben, objekte, new Set(["seite00"]))).toEqual([]);
    expect(glitzerfelder("weg.b", angaben, objekte, new Set())).toEqual([]);
  });

  it("liegt über dem Möbel, das die Stelle bedeckt, sonst wie eine Figur auf dem Feld", () => {
    const tanne = {
      name: "pw7TanneHoch",
      x: 464,
      y: 880,
      angabe: { breite: 48, hoehe: 112 },
    } as unknown as Moebel;
    const feld = { x: 30, y: 58 };
    expect(glitzertiefe(feld, [], 16)).toBe(943);
    expect(glitzertiefe(feld, [tanne], 16)).toBe(985);
    expect(glitzertiefe({ x: 10, y: 58 }, [tanne], 16)).toBe(943);
  });

  it("jede Angabe nennt einen Fund, den ihr Dialog gibt, und steht auf einer Karte", () => {
    for (const a of alle.filter((x) => x.glitzert)) {
      expect(funde.some((f) => f.kennung === a.glitzert)).toBe(true);
      expect(knoten(a.dialog ?? "")).toContain(`gibFund("${a.glitzert ?? ""}")`);
      const karten = a.ort.karten.filter((k) => !a.karte || k.kennung === a.karte);
      expect(karten.some((k) => lies(k.datei).includes(`"${a.name}"`))).toBe(true);
    }
  });

  it("kein Gegenstand gibt gleich einen Fund, ohne dass man ihn sieht", () => {
    const offen = alle
      .filter((a) => a.art === "gegenstand" && !a.glitzert && !IM_BILD[a.name])
      .filter((a) => a.dialog && knoten(a.dialog).includes("gibFund("))
      .map((a) => `${a.karte ?? a.ort.kennung} ${a.name}`);
    expect(offen).toEqual([]);
  });
});
