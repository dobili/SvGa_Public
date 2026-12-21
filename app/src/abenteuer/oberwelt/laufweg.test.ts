/**
 * Tests für laufweg.ts und seine Anbindung (belebung.ts, belebungsbewegung.ts, scharwahl.ts):
 * Statistenwege mit mehreren Punkten, Wegarten hin_zurueck, runde, durch und Halte
 * (Freigabe des Autors 20.12.2026).
 */
import { describe, expect, it } from "vitest";
import type { Belebung } from "./belebung";
import { neueBewegung, schritt, steht, type Umgebung } from "./belebungsbewegung";
import {
  FORT_SEKUNDEN,
  liesHalte,
  liesWeg,
  mehrpunktweg,
  umkehrziel,
  verschobenerWeg,
  wegkacheln,
  wegziel,
  type Mehrpunktweg,
} from "./laufweg";

const OHNE_HELD: Umgebung = { held: { x: 90, y: 90 }, frei: () => true, zufall: () => 0 };
const TAKT = 0.05;

function statist(weg: Mehrpunktweg | undefined): Belebung {
  const start = weg?.punkte[0] ?? { x: 0, y: 0 };
  return {
    name: "jogger",
    typ: "statist",
    feld: start,
    von: start,
    bis: weg?.punkte.at(-1) ?? start,
    wann: "immer",
    sagt: null,
    zeigt: null,
    bild: null,
    verhalten: "sitzen",
    sitzt: null,
    ...(weg ? { weg } : {}),
  };
}

function weg(punkte: string, art?: string, halt?: string): Mehrpunktweg | undefined {
  return mehrpunktweg(punkte, art, halt) ?? undefined;
}

/** Läuft in kleinen Schritten und schreibt jeden Punkt auf, an dem die Figur ankommt. */
function stationen(v: Belebung, sekunden: number): string[] {
  const b = neueBewegung(v.feld);
  const besucht: string[] = [];
  let lief = false;
  for (let t = 0; t < sekunden; t += TAKT) {
    schritt(b, v, TAKT, OHNE_HELD);
    if (lief && steht(b) && b.fort === undefined) besucht.push(`${b.x},${b.y}`);
    lief = !steht(b);
  }
  return besucht;
}

/** Läuft, bis die Figur an `ziel` steht (höchstens `sekunden`), und gibt die Bewegung zurück. */
function bisAn(v: Belebung, ziel: string, sekunden: number) {
  const b = neueBewegung(v.feld);
  for (let t = 0; t < sekunden && !(`${b.x},${b.y}` === ziel && steht(b)); t += TAKT)
    schritt(b, v, TAKT, OHNE_HELD);
  return b;
}

describe("Format", () => {
  it("liest Punkte und lehnt Ungültiges ab", () => {
    expect(liesWeg("3,41 30,41  60,48")).toEqual([
      { x: 3, y: 41 },
      { x: 30, y: 41 },
      { x: 60, y: 48 },
    ]);
    expect(liesWeg("3,41")).toBeNull();
    expect(liesWeg("3,41 x,2")).toBeNull();
    expect(liesWeg("3,41 2,2,2")).toBeNull();
    expect(liesWeg(undefined)).toBeNull();
  });

  it("liest Halte und lässt Ungültiges weg", () => {
    expect(liesHalte("30,48:8 1,2:x 4,4:-1 5,5:0")).toEqual({ "30,48": 8, "5,5": 0 });
  });

  it("nimmt hin_zurueck als Vorgabe, auch für fremde Wegarten (statistenweg.py meldet sie)", () => {
    expect(weg("1,1 2,1")?.art).toBe("hin_zurueck");
    expect(weg("1,1 2,1", "kreis")?.art).toBe("hin_zurueck");
    expect(mehrpunktweg(undefined, "runde", undefined)).toBeNull();
  });

  it("verschiebt Punkte und Halte mit (Schwarm, scharwahl.ts)", () => {
    const w = weg("1,1 3,1", "runde", "3,1:5");
    expect(w && verschobenerWeg(w, 2, -1)).toEqual({
      punkte: [
        { x: 3, y: 0 },
        { x: 5, y: 0 },
      ],
      art: "runde",
      halte: { "5,0": 5 },
    });
  });
});

describe("Wegarten", () => {
  it("ohne weg bleibt es bei von ↔ bis", () => {
    const b = { zumBis: true };
    const v = { von: { x: 1, y: 1 }, bis: { x: 4, y: 1 } };
    expect([wegziel(b, v), wegziel(b, v), wegziel(b, v)]).toEqual([v.bis, v.von, v.bis]);
  });

  it("hin_zurueck geht alle Punkte ab und kehrt an den Enden um", () => {
    const folge = stationen(statist(weg("0,0 3,0 3,2")), 60);
    expect(folge.slice(0, 5)).toEqual(["3,0", "3,2", "3,0", "0,0", "3,0"]);
  });

  it("runde geht vom letzten Punkt zum ersten weiter", () => {
    const folge = stationen(statist(weg("0,0 2,0 2,2", "runde")), 60);
    expect(folge.slice(0, 4)).toEqual(["2,0", "2,2", "0,0", "2,0"]);
  });

  it("an Zwischenpunkten keine Pause, mit halt die angegebene", () => {
    expect(bisAn(statist(weg("0,0 2,0 2,2")), "2,0", 3).pause).toBe(0);
    expect(bisAn(statist(weg("0,0 2,0 2,2", undefined, "2,0:7")), "2,0", 3).pause).toBeCloseTo(7);
  });

  it("durch verschwindet am letzten Punkt und kommt am ersten wieder", () => {
    const v = statist(weg("0,0 3,0", "durch"));
    const b = neueBewegung(v.feld);
    for (let t = 0; t < 4 && b.fort === undefined; t += TAKT) schritt(b, v, TAKT, OHNE_HELD);
    expect(b.fort).toBeGreaterThanOrEqual(FORT_SEKUNDEN[0]);
    expect(b.x).toBe(3);
    for (let t = 0; t < FORT_SEKUNDEN[1] + 1 && b.fort !== undefined; t += TAKT)
      schritt(b, v, TAKT, OHNE_HELD);
    expect(b.fort).toBeUndefined();
    expect({ x: b.x, y: b.y }).toEqual({ x: 0, y: 0 });
    let abgaenge = 0;
    for (let t = 0, vorher = false; t < 120; t += TAKT) {
      schritt(b, v, TAKT, OHNE_HELD);
      if (b.fort !== undefined && !vorher) abgaenge += 1;
      vorher = b.fort !== undefined;
    }
    expect(abgaenge).toBeGreaterThanOrEqual(2);
  });

  it("kehrt um, wenn der Held im Weg steht: zurück zum vorigen Punkt", () => {
    const hin = { ...statist(weg("0,0 2,0 2,2")) };
    const b = { wegIndex: 2, wegSchritt: 1 };
    expect(umkehrziel(b, hin)).toEqual({ x: 2, y: 0 });
    expect(wegziel(b, hin)).toEqual({ x: 0, y: 0 });
    const runde = statist(weg("0,0 2,0 2,2", "runde"));
    const r = { wegIndex: 0, wegSchritt: 1 };
    expect(umkehrziel(r, runde)).toEqual({ x: 2, y: 2 });
    expect(wegziel(r, runde)).toEqual({ x: 0, y: 0 });
    const alt = { zumBis: false };
    expect(umkehrziel(alt, { von: { x: 1, y: 1 }, bis: { x: 4, y: 1 } })).toEqual({ x: 1, y: 1 });
  });

  it("zählt die Kacheln jeder Wegart (begehbar.ts, laufwege)", () => {
    const k = (w: Mehrpunktweg | undefined) => (w ? wegkacheln(w).map((f) => `${f.x},${f.y}`) : []);
    expect(k(weg("0,0 2,0 2,1"))).toEqual(["0,0", "1,0", "2,0", "2,1"]);
    // Runde: der Rückweg 2,1 → 0,0 geht erst waagerecht über (1,1), (0,1).
    expect(k(weg("0,0 2,0 2,1", "runde"))).toEqual(["0,0", "1,0", "2,0", "2,1", "1,1", "0,1"]);
    // Schülerin Maple Falls: nur die Gehwegreihe, nicht das Rechteck bis zur Reihe darunter.
    expect(k(weg("49,24 62,24", "durch"))).toHaveLength(14);
  });
});
