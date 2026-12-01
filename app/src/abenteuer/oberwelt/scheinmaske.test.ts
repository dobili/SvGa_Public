/**
 * Tests für scheinmaske.ts: Der Lampenschein endet innen an den Wänden (Abendfotos 1.12.2026:
 * In der Bibliothek von Cedar Creek schien die Lampe durch die Wand ins Nachbarzimmer), fällt
 * aber durch eine Türöffnung, und Wandlampen leuchten in ihren Raum.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lichtquellenAus } from "./lichtquellen";
import type { Moebelangabe } from "./moebel";
import { moebellage, type Moebelobjekt } from "./moebellage";
import { dunkleRechtecke, lichtursprung, type Wandkarte } from "./scheinmaske";

const KACHEL = 16;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);

function lies<T>(pfad: string): T {
  return JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;
}

/** Wandkarte aus Zeilen: „#“ Wand, „.“ Boden. */
function plan(zeilen: readonly string[]): Wandkarte {
  return {
    breite: zeilen[0]?.length ?? 0,
    hoehe: zeilen.length,
    kachel: KACHEL,
    wand: (x, y) => zeilen[y]?.[x] === "#",
  };
}

/** Wie viel Schein am Pixel (x, y) im Bild bleibt: 1 voll, 0 dunkel. */
function restBei(rechtecke: ReturnType<typeof dunkleRechtecke>, x: number, y: number): number {
  const r = rechtecke.find((d) => x >= d.x && y >= d.y && x < d.x + d.breite && y < d.y + d.hoehe);
  return r ? r.rest : 1;
}

/** Ein Licht in Kartenpixeln. */
interface Licht {
  readonly x: number;
  readonly y: number;
  readonly halbmesser: number;
}

/** Wie viel Schein in der Mitte der Kachel (x, y) bleibt. */
function kachelRest(l: Licht, w: Wandkarte, x: number, y: number): number {
  const r = Math.round(l.halbmesser);
  const px = (x + 0.5) * KACHEL - (Math.round(l.x) - r);
  const py = (y + 0.5) * KACHEL - (Math.round(l.y) - r);
  return restBei(dunkleRechtecke(l, w), px, py);
}

/** Ist die Mitte der Kachel (x, y) im Schein des Lichts ganz dunkel? */
function kachelDunkel(l: Licht, w: Wandkarte, x: number, y: number): boolean {
  return kachelRest(l, w, x, y) === 0;
}

// Zwei Räume nebeneinander, Wand in Spalte 5, Tür in Zeile 5; drei Kacheln Nordwand.
const ZWEI_RAEUME = plan([
  "###########",
  "###########",
  "###########",
  "#....#....#",
  "#....#....#",
  "#.........#",
  "###########",
]);

describe("dunkleRechtecke", () => {
  const lampe = { x: 7.5 * KACHEL, y: 3.5 * KACHEL, halbmesser: 3.5 * KACHEL };
  const bei = (x: number, y: number) => kachelDunkel(lampe, ZWEI_RAEUME, x, y);

  it("lässt den eigenen Raum hell und den Nachbarraum hinter der Wand dunkel", () => {
    expect(bei(7, 4)).toBe(false);
    expect(bei(9, 5)).toBe(false);
    expect(bei(4, 3)).toBe(true);
    expect(bei(4, 4)).toBe(true);
  });

  it("gibt der Nordwand über dem Boden Schein, der Seitenwand nicht", () => {
    expect(bei(10, 4)).toBe(true);
    const rest = (y: number) => kachelRest(lampe, ZWEI_RAEUME, 7, y);
    expect(rest(3)).toBe(1);
    expect(rest(2)).toBeGreaterThan(rest(1));
    expect(rest(1)).toBeGreaterThan(rest(0));
    expect(rest(0)).toBeGreaterThan(0);
  });

  it("lässt das Licht durch die Tür fallen", () => {
    expect(bei(5, 5)).toBe(false);
    const unten = { x: 7.5 * KACHEL, y: 5.5 * KACHEL, halbmesser: 3.5 * KACHEL };
    expect(kachelDunkel(unten, ZWEI_RAEUME, 4, 5)).toBe(false);
    expect(kachelDunkel(unten, ZWEI_RAEUME, 4, 3)).toBe(true);
  });

  it("schneidet in ganzen Pixeln (Raster der Pixelgrafik)", () => {
    for (const r of dunkleRechtecke(lampe, ZWEI_RAEUME)) {
      expect([r.x, r.y, r.breite, r.hoehe].every(Number.isInteger)).toBe(true);
      expect(r.breite).toBeGreaterThan(0);
      expect(r.hoehe).toBeGreaterThan(0);
    }
  });

  it("bleibt leer in einem Raum ohne Wand im Lichtkreis", () => {
    const offen = plan(Array.from({ length: 12 }, () => ".".repeat(12)));
    expect(dunkleRechtecke({ x: 96, y: 96, halbmesser: 48 }, offen)).toEqual([]);
  });
});

describe("lichtursprung", () => {
  it("sieht bei einer Wandlampe vom ersten Boden darunter in den Raum", () => {
    const wandlampe = { x: 7.5 * KACHEL, y: 1.5 * KACHEL, halbmesser: 3 * KACHEL };
    expect(lichtursprung(wandlampe, ZWEI_RAEUME)).toEqual([7.5 * KACHEL, 3.5 * KACHEL]);
    expect(kachelDunkel(wandlampe, ZWEI_RAEUME, 7, 4)).toBe(false);
    expect(kachelDunkel(wandlampe, ZWEI_RAEUME, 4, 3)).toBe(true);
  });

  it("gibt null, wenn die Lampe rundum in Wand steckt", () => {
    const voll = plan(Array.from({ length: 9 }, () => "#".repeat(9)));
    expect(lichtursprung({ x: 72, y: 72, halbmesser: 48 }, voll)).toBeNull();
  });
});

const katalog: Record<string, Moebelangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  Object.assign(katalog, lies<{ moebel: Record<string, Moebelangabe> }>(`moebel/${datei}`).moebel);
}

/** Eine Ebene der Kartendatei (Tiled). */
interface Ebene {
  readonly name: string;
  readonly data?: number[];
  readonly objects?: (Moebelobjekt & { name?: string; type?: string })[];
}

/** Kartendatei (Tiled), nur was der Test braucht. */
interface Kartendatei {
  readonly width: number;
  readonly height: number;
  readonly layers: Ebene[];
  readonly tilesets: {
    firstgid: number;
    tiles?: { id: number; properties?: { name: string }[] }[];
  }[];
}

/** Wände wie die Szene: Kacheln der Ebene „waende“ mit Eigenschaft „kollision“. */
function waendeAus(k: Kartendatei): Wandkarte {
  const satz = k.tilesets[0];
  const fest = new Set(
    (satz?.tiles ?? [])
      .filter((t) => t.properties?.some((p) => p.name === "kollision"))
      .map((t) => t.id + (satz?.firstgid ?? 1)),
  );
  const daten = k.layers.find((e) => e.name === "waende")?.data ?? [];
  const wand = (x: number, y: number) => fest.has(daten[y * k.width + x] ?? 0);
  return { breite: k.width, hoehe: k.height, kachel: KACHEL, wand };
}

/** Wände und Lampen einer Kartendatei wie ladeMoebel und die Szene (ohne Bilder). */
function karte(datei: string) {
  const k = lies<Kartendatei>(datei);
  const objekte = k.layers.flatMap((e) => e.objects ?? []);
  const moebel = objekte
    .filter((o) => o.type === "moebel" && o.name && katalog[o.name])
    .map((o) => moebellage(o.name ?? "", katalog[o.name ?? ""] as Moebelangabe, o));
  return { waende: waendeAus(k), lichter: lichtquellenAus(moebel, KACHEL) };
}

/** Alle Kartendateien der Innenräume aus orte.json, mit Fassungen. */
function innenkarten(): string[] {
  type Eintrag = { datei: string; innen?: boolean; zustaende?: Record<string, string> };
  const orte = lies<{ orte: { karten: Eintrag[] }[] }>("orte.json");
  return orte.orte
    .flatMap((o) => o.karten)
    .filter((e) => e.innen)
    .flatMap((e) => [e.datei, ...Object.values(e.zustaende ?? {})]);
}

describe("echte Innenkarten", () => {
  it("Bibliothek Cedar Creek: die Lampe im Lesesaal scheint nicht ins Zimmer hinter der Wand", () => {
    const { waende, lichter } = karte("karten/cedar-creek-bibliothek.json");
    const lampe = lichter.find((l) => Math.floor(l.x / KACHEL) === 17 && !l.tageslicht);
    expect(lampe).toBeDefined();
    if (!lampe) return;
    expect(kachelDunkel(lampe, waende, 16, 9)).toBe(false);
    expect(kachelDunkel(lampe, waende, 19, 8)).toBe(true);
  });

  it("jede Lampe innen beleuchtet ihre eigene Stelle", () => {
    for (const datei of innenkarten()) {
      const { waende, lichter } = karte(datei);
      for (const l of lichter.filter((x) => !x.tageslicht)) {
        const o = lichtursprung(l, waende);
        if (!o) continue;
        const [x, y] = [Math.floor(o[0] / KACHEL), Math.floor(o[1] / KACHEL)];
        expect(kachelDunkel(l, waende, x, y), `${datei} ${x},${y}`).toBe(false);
      }
    }
  });
});
