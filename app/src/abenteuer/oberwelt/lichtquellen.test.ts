/**
 * Tests für lichtquellen.ts: welche Möbel im Dunkeln leuchten, wo und wie weit, und dass die
 * beiden dunklen Stollen (Goldmine, Steinbruch) ihre Grubenlampen als Lichtquellen haben
 * (Befund der Sichtprüfung, 30.11.2026: außer um den Helden alles schwarz).
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leuchtweite, lichtquellenAus, MEHR_NICHT, type Leuchtmoebel } from "./lichtquellen";
import type { Moebelangabe } from "./moebel";
import { moebellage, type Moebelobjekt } from "./moebellage";
import { toenungAusKarte } from "./toenung";

const KACHEL = 16;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);

function lies<T>(pfad: string): T {
  return JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;
}

const katalog: Record<string, Moebelangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  Object.assign(katalog, lies<{ moebel: Record<string, Moebelangabe> }>(`moebel/${datei}`).moebel);
}

/** Möbel einer Kartendatei wie ladeMoebel (ohne Bilder). */
function moebelDerKarte(datei: string): { karte: object; moebel: Leuchtmoebel[] } {
  const karte = lies<{
    layers: { objects?: (Moebelobjekt & { name?: string; type?: string })[] }[];
  }>(datei);
  const objekte = karte.layers.flatMap((e) => e.objects ?? []);
  const moebel = objekte
    .filter((o) => o.type === "moebel" && o.name && katalog[o.name])
    .map((o) => moebellage(o.name ?? "", katalog[o.name ?? ""] as Moebelangabe, o));
  return { karte, moebel };
}

function lampe(x: number, y: number, angabe: Partial<Leuchtmoebel["angabe"]> = {}): Leuchtmoebel {
  return { x, y, angabe: { art: "lampe", breite: 16, hoehe: 32, ...angabe } };
}

describe("leuchtweite", () => {
  it("erkennt Lichtquellen an der Art im Katalog", () => {
    expect(leuchtweite({ art: "lampe", breite: 1, hoehe: 1 })).toBe(3.5);
    expect(leuchtweite({ art: "feuer", breite: 1, hoehe: 1 })).toBeGreaterThan(3.5);
    expect(leuchtweite({ art: "kerze", breite: 1, hoehe: 1 })).toBeLessThan(3);
    expect(leuchtweite({ art: "tisch", breite: 1, hoehe: 1 })).toBeNull();
    expect(leuchtweite({ breite: 1, hoehe: 1 })).toBeNull();
  });

  it("folgt der Markierung im Katalog", () => {
    expect(leuchtweite({ art: "lampe", leuchtet: false, breite: 1, hoehe: 1 })).toBeNull();
    expect(leuchtweite({ art: "deko", leuchtet: true, breite: 1, hoehe: 1 })).toBe(3);
    expect(leuchtweite(katalog.ccBankerlampeAus as Moebelangabe)).toBeNull();
  });
});

describe("lichtquellenAus", () => {
  it("setzt das Licht in die Mitte des Bildes, den Halbmesser in Pixeln", () => {
    expect(lichtquellenAus([lampe(312, 168)], KACHEL)).toEqual([
      { x: 320, y: 184, halbmesser: 3.5 * KACHEL },
    ]);
  });

  it("nimmt den Lichtpunkt des Katalogs, gespiegelt seitenverkehrt", () => {
    const turm = lampe(0, 0, { breite: 96, hoehe: 192, lichtpunkt: [40, 30] });
    expect(lichtquellenAus([turm], KACHEL)[0]).toMatchObject({ x: 40, y: 30 });
    const gespiegelt = { ...turm, form: { spiegeln: true } };
    expect(lichtquellenAus([gespiegelt], KACHEL)[0]).toMatchObject({ x: 56, y: 30 });
  });

  it("zählt dicht beieinander hängende Lampen einmal, die weitere gilt", () => {
    const feuer = lampe(316, 170, { art: "feuer" });
    const liste = lichtquellenAus([lampe(312, 168), feuer], KACHEL);
    expect(liste).toHaveLength(1);
    expect(liste[0]?.halbmesser).toBe(4.5 * KACHEL);
  });

  it("begrenzt die Zahl der Lichtkreise", () => {
    const viele = Array.from({ length: MEHR_NICHT + 5 }, (_, i) => lampe(i * 3 * KACHEL, 0));
    expect(lichtquellenAus(viele, KACHEL)).toHaveLength(MEHR_NICHT);
  });
});

describe("dunkle Stollen haben Licht", () => {
  it.each([
    ["karten/goldmine-stollen.json", 5],
    ["karten/steinbruch-stollen.json", 5],
  ])("%s: Grubenlampen und Eingangslicht leuchten", (datei, lampen) => {
    const { karte, moebel } = moebelDerKarte(datei);
    expect(toenungAusKarte(karte)).toBe("dunkel");
    const lichter = lichtquellenAus(moebel, KACHEL);
    const grubenlampen = moebel.filter((m) => m.angabe.art === "lampe");
    expect(grubenlampen).toHaveLength(lampen);
    // Jede Grubenlampe und das einfallende Tageslicht am Eingang geben einen Lichtkreis.
    expect(lichter).toHaveLength(lampen + 1);
  });
});
