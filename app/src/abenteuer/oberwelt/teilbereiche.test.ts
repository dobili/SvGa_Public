/**
 * Tests der Teilbereiche (teilbereiche.ts, KARTENREGELN 10.95, Phase 2B 28.11.2026) mit den echten
 * Katalogeinträgen aus inhalte/abenteuer/moebel/:
 * - Villa Port Delacroix (pd7Villa2): Der Held steht auf der Veranda vor der Hauswand und hinter dem
 *   Geländer; Pfosten und Geländer sperren, der Eingang links ist offen.
 * - Musikhaus (pd18MusikhausNeu): Stufen und Verandaboden vor der Tür begehbar, der Held steht dort
 *   vor der Tür.
 * Der Held ist ein Körper von 12 × 12 Pixeln um seinen Fußpunkt (figurbilder.ts, heldtiefe.ts).
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { moebelRechtecke, type Rechteck } from "./feinsperren";
import { heldtiefe, tiefenmoebelAus } from "./heldtiefe";
import type { Moebel, Moebelangabe } from "./moebel";
import { abziehen, bildteile, bodenbereiche, inBildpixeln, tiefeIstVorgabe } from "./teilbereiche";

const KACHEL = 16;
const KOERPER_HALB = 6;
const ORDNER = new URL("../../../../inhalte/abenteuer/moebel/", import.meta.url);
const katalog: Record<string, Moebelangabe> = {};
for (const datei of readdirSync(ORDNER).filter((d) => d.endsWith(".json"))) {
  const inhalt = JSON.parse(readFileSync(new URL(datei, ORDNER), "utf8")) as {
    moebel: Record<string, Moebelangabe>;
  };
  Object.assign(katalog, inhalt.moebel);
}

function moebel(name: string, x: number, y: number): Moebel {
  const angabe = katalog[name];
  if (!angabe) throw new Error(`${name} fehlt im Katalog`);
  return { name, x, y, angabe, adresse: "", schluessel: name };
}

function stoesst(m: Moebel, x: number, y: number): boolean {
  const flaechen: Rechteck[] = moebelRechtecke(m, m.angabe.maske_fein ?? [], KACHEL);
  return flaechen.some(
    (r) =>
      x - KOERPER_HALB < r.x + r.b &&
      r.x < x + KOERPER_HALB &&
      y - KOERPER_HALB < r.y + r.h &&
      r.y < y + KOERPER_HALB,
  );
}

/** Zeichentiefe des Helden neben diesem einen Möbel (Bild 20 × 38 um den Fuß). */
function tiefeDesHelden(m: Moebel, x: number, y: number): number {
  const bild = { x: x - 10, y: y - 28, breite: 20, hoehe: 38 };
  return heldtiefe(x, y, bild, tiefenmoebelAus([m], KACHEL), KACHEL).tiefe;
}

describe("Teilbereiche: Rechnen", () => {
  it("zieht ein Rechteck in bis zu vier Teilen ab", () => {
    expect(abziehen([0, 0, 10, 10], [2, 2, 8, 8])).toEqual([
      [0, 0, 10, 2],
      [0, 8, 10, 10],
      [0, 2, 2, 8],
      [8, 2, 10, 8],
    ]);
    expect(abziehen([0, 0, 10, 10], [20, 20, 30, 30])).toEqual([[0, 0, 10, 10]]);
  });
  it("lässt ein Bild ohne Teilbereiche ganz", () => {
    const teile = bildteile(moebel("pd7Laden1", 0, 0), KACHEL);
    expect(teile).toHaveLength(1);
    expect(teile[0]?.ganz).toBe(true);
  });
  it("lässt ein gedrehtes, gespiegeltes oder beschnittenes Bild ganz", () => {
    const villa = moebel("pd7Villa2", 0, 0);
    const gerade = { drehung: 0, spiegeln: false, massstab: 1 };
    for (const form of [
      { ...gerade, drehung: 180 },
      { ...gerade, spiegeln: true },
      { ...gerade, zuschnitt: [0, 0, 8, 0] as const },
    ])
      expect(bildteile({ ...villa, form }, KACHEL)).toHaveLength(1);
  });
  it("teilt ein skaliertes Bild im selben Verhältnis (Häuser im Maß der Figur, 1.1.2027)", () => {
    const villa = moebel("pd7Villa2", 0, 0);
    const halb = {
      ...villa,
      angabe: {
        ...villa.angabe,
        breite: villa.angabe.breite / 2,
        hoehe: villa.angabe.hoehe / 2,
      },
      form: { drehung: 0, spiegeln: false, massstab: 0.5 },
    };
    const ganz = bildteile(villa, KACHEL);
    const klein = bildteile(halb, KACHEL);
    expect(klein).toHaveLength(ganz.length);
    for (const [i, t] of klein.entries()) {
      expect(t.tiefe).toBe((ganz[i]?.tiefe ?? 0) / 2);
      expect(t.ausschnitt.breite).toBe((ganz[i]?.ausschnitt.breite ?? 0) / 2);
      // Zuschnitt im Bild: derselbe wie ungeformt (Auflösung geteilt durch den Maßstab).
      expect(inBildpixeln(t.ausschnitt, 1 / 0.5)).toEqual(ganz[i]?.ausschnitt);
    }
  });
});

describe("Bodenbereiche (boden_bereiche aus bauteilregeln.py)", () => {
  const angabe: Moebelangabe = {
    quelle: "probe.png",
    breite: 32,
    hoehe: 48,
    kollision: true,
    sortierlinie: 32,
    // Sperre in den Pixelreihen 0 bis 32, darunter frei (12 Reihen zu je 4 Pixeln).
    maske_fein: Array.from({ length: 12 }, (_, r) => (r < 8 ? "########" : "........")),
    boden_bereiche: [[8, 16, 24, 40]],
  };
  const probe: Moebel = { name: "probe", x: 100, y: 100, angabe, adresse: "", schluessel: "probe" };
  it("zeichnet den Helden mit dem Fuß im Bodenbereich über dem Bild", () => {
    expect(bodenbereiche(probe)).toEqual([{ x: 108, y: 116, breite: 16, hoehe: 24 }]);
    const tiefe = tiefeDesHelden(probe, 116, 120);
    expect(tiefe).toBeGreaterThan(132);
  });
  it("wächst und schrumpft mit dem Maßstab, gilt gedreht nicht", () => {
    const form = { drehung: 0, spiegeln: false, massstab: 2 };
    expect(bodenbereiche({ ...probe, form })).toEqual([{ x: 116, y: 132, breite: 32, hoehe: 48 }]);
    expect(bodenbereiche({ ...probe, form: { ...form, drehung: 90 } })).toEqual([]);
  });
});

describe("Teilbereiche: Villa mit Veranda (pd7Villa2)", () => {
  const villa = moebel("pd7Villa2", 160, 320);
  const teile = bildteile(villa, KACHEL);
  it("deckt das Bild genau ab: Geländer mit Linie 198, Pfosten 176, Haus (Rest) 162", () => {
    // Bauteil-Ableitung (bauteiltiefe.vorbauten, 28.11.2026): Geländer und Pfosten vor der Hauswand
    // bekommen ihren Fuß als Linie, der Rest des Bildes die Linie am Fuß der Hauswand.
    // Seit 29.11.2026 eine halbe Kachel höher (bauteiltiefe.HALBE_KACHEL), wie die Standardtiefe des Kartenbaus.
    const flaeche = teile.reduce((s, t) => s + t.ausschnitt.breite * t.ausschnitt.hoehe, 0);
    expect(flaeche).toBe(villa.angabe.breite * villa.angabe.hoehe);
    const tiefen = new Set(teile.map((t) => t.tiefe - 320));
    expect([...tiefen].sort((a, b) => a - b)).toEqual([162, 176, 198]);
  });
  it("lässt den Helden auf die Veranda und zeichnet ihn vor der Wand, hinter dem Geländer", () => {
    const x = 160 + 80;
    const y = 320 + 176;
    expect(stoesst(villa, x, y)).toBe(false);
    const tiefe = tiefeDesHelden(villa, x, y);
    expect(tiefe).toBeGreaterThan(320 + 162);
    expect(tiefe).toBeLessThan(320 + 198);
  });
  it("sperrt Geländer und Pfosten, der Eingang vorn links ist offen", () => {
    expect(stoesst(villa, 160 + 80, 320 + 204)).toBe(true); // Fuß des Geländers rechts
    expect(stoesst(villa, 160 + 8, 320 + 190)).toBe(true); // Geländer und Mauer links
    expect(stoesst(villa, 160 + 36, 320 + 194)).toBe(false);
    expect(stoesst(villa, 160 + 36, 320 + 210)).toBe(false); // über die Schwelle hinaus
  });
});

describe("Teilbereiche: Musikhaus mit Veranda (pd18MusikhausNeu)", () => {
  const haus = moebel("pd18MusikhausNeu", 0, 400);
  it("lässt den Helden die Stufen hinauf vor die Tür und zeichnet ihn davor", () => {
    const x = 104;
    const y = 400 + 136;
    expect(stoesst(haus, x, y)).toBe(false);
    expect(tiefeDesHelden(haus, x, y)).toBeGreaterThan(400 + 128);
  });
  it("sperrt das Geländer neben der Tür", () => {
    expect(stoesst(haus, 60, 400 + 140)).toBe(true);
  });
});

describe("Teilbereiche an flachen Bildern (Fußbrücke cc7Fussbruecke, Befund 2.12.2026)", () => {
  // Der Kartenbau schreibt Bildern der Bodenebene die Tiefe 1; sie zählt wie keine Angabe.
  const bruecke: Moebel = { ...moebel("cc7Fussbruecke", 816, 128), tiefe: 1 };
  const teile = bildteile(bruecke, KACHEL);
  it("teilt die Brücke: Geländer mit eigener Linie, Deck auf der Bodenebene", () => {
    expect(tiefeIstVorgabe(bruecke, KACHEL)).toBe(true);
    const tiefen = teile.map((t) => t.tiefe);
    expect(tiefen).toContain(128 + 24); // Südgeländer
    expect(tiefen).toContain(128); // Nordgeländer
    expect(tiefen).toContain(1); // Deck und Rest
  });
  it("legt das Südgeländer über den Helden auf dem Deck, das Nordgeländer unter ihn", () => {
    const y = 128 + 16; // Punkt des Helden mitten auf dem Deck
    const sued = teile.find((t) => t.ausschnitt.y === 24);
    const nord = teile.find((t) => t.ausschnitt.y === 0 && t.ausschnitt.hoehe === 8);
    expect(sued?.tiefe).toBeGreaterThan(y);
    expect(nord?.tiefe).toBeLessThan(y);
  });
  it("bleibt ganz mit einer Ebene aus dem Karteneditor (eigene Tiefe)", () => {
    const gehoben = { ...bruecke, tiefe: 3 };
    expect(tiefeIstVorgabe(gehoben, KACHEL)).toBe(false);
    expect(bildteile(gehoben, KACHEL)).toHaveLength(1);
  });
});
