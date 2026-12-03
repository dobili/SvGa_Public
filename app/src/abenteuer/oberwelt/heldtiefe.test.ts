/** Tests der Zeichentiefe des Helden neben, vor und hinter festen Möbeln (heldtiefe.ts). */
import { describe, expect, it } from "vitest";
import {
  heldtiefe,
  sichtbaresHeldbild,
  stehtDahinter,
  tiefenmoebel,
  type Tiefenquelle,
} from "./heldtiefe";

const KACHEL = 16;
/** Ein Haus 64 × 64 auf (0, 0), gesperrt ab der zweiten Reihe; Tiefe 56 (Mitte der letzten Reihe). */
const HAUS = {
  name: "haus",
  x: 0,
  y: 0,
  tiefe: 56,
  angabe: { breite: 64, hoehe: 64, kollision: true, maske: ["....", "####", "####", "####"] },
};
/** Ein Zaunpfahl mit feiner Maske rechts unten in seiner Kachel (wie mf4ZaunSeite). */
const PFAHL = {
  name: "pfahl",
  x: 80,
  y: 32,
  tiefe: 40,
  angabe: { breite: 16, hoehe: 16, kollision: true, maske_fein: ["....", "....", "..##", "..##"] },
};
const moebel = tiefenmoebel([HAUS, PFAHL], KACHEL);
const bild = (x: number, y: number) => ({ x: x - 10, y: y - 28, breite: 20, hoehe: 38 });

describe("Zeichentiefe des Helden", () => {
  it("vor dem Haus: der Fußpunkt bleibt", () => {
    expect(heldtiefe(32, 74, bild(32, 74), moebel, KACHEL)).toEqual({
      tiefe: 74,
      widerspruch: false,
    });
  });

  it("hinter dem Haus (nördlich der Sperre): unter dem Haus", () => {
    const haus = moebel.find((m) => m.name === "haus");
    expect(haus && stehtDahinter(haus, 32, 8, KACHEL)).toBe(true);
    expect(heldtiefe(32, 8, bild(32, 8), moebel, KACHEL).tiefe).toBeLessThan(56);
  });

  it("neben dem Haus und neben dem Pfahl: über beiden", () => {
    // Rechts neben dem Haus, links neben dem Pfahl (Sperrzellen ab x 88), Fuß über beiden Tiefen.
    const t = heldtiefe(72, 36, bild(72, 36), moebel, KACHEL);
    expect(t.widerspruch).toBe(false);
    expect(t.tiefe).toBeGreaterThan(56);
  });

  it("senkt nie: Möbel unter dem Fußpunkt bleiben unten", () => {
    expect(heldtiefe(72, 60, bild(72, 60), moebel, KACHEL).tiefe).toBe(60);
  });

  it("Bäume behalten die einfache Regel (Krone über dem Stamm)", () => {
    const baum = { ...HAUS, name: "baum", angabe: { ...HAUS.angabe, art: "baum" } };
    expect(tiefenmoebel([baum], KACHEL)).toEqual([]);
  });

  it("nur der sichtbare Umriss zählt: leerer Rand des Hauses deckt nicht", () => {
    // Sichtbar nur x 0 bis 56: Rechts daneben (Bild 62 bis 82) berührt der Held das Haus nicht.
    const sichtbar = { x: 0, y: 0, breite: 56, hoehe: 64 };
    const [haus] = tiefenmoebel([{ ...HAUS, sichtbar }], KACHEL);
    expect(haus?.bild).toEqual(sichtbar);
    expect(heldtiefe(72, 36, bild(72, 36), haus ? [haus] : [], KACHEL).tiefe).toBe(36);
  });

  it("Restteil ohne eigene Sperre in den Spalten urteilt mit dem ganzen Bild", () => {
    // Oberer Streifen eines Hauses als Restteil (wie der Bahnhof Riverton neben dem Turmdach).
    const streifen: Tiefenquelle = {
      ...HAUS,
      angabe: { ...HAUS.angabe, maske: ["##..", "####", "####", "####"] },
      ausschnitt: { x: 0, y: 0, breite: 64, hoehe: 16 },
      rest: true,
    };
    const [teil] = tiefenmoebel([streifen], KACHEL);
    // Held bei x 48 über der zweiten Reihe: im Streifen keine Sperre, darunter das Haus.
    expect(teil && stehtDahinter(teil, 48, 4, KACHEL)).toBe(true);
    const ohneRest = tiefenmoebel([{ ...streifen, rest: false }], KACHEL)[0];
    expect(ohneRest && stehtDahinter(ohneRest, 48, 4, KACHEL)).toBe(false);
  });

  it("sichtbares Heldbild: Rahmen 32, Held in den Spalten 5 bis 26, gespiegelt", () => {
    const held = {
      x: 0,
      y: 0,
      depth: 0,
      visible: true,
      frame: { width: 32, height: 32 },
      getBounds: () => ({ x: 100, y: 200, width: 64, height: 64 }),
      setDepth: () => undefined,
    };
    const umriss = { x: 5, y: 0, breite: 21, hoehe: 32 };
    expect(sichtbaresHeldbild(held, umriss)).toEqual({ x: 110, y: 200, breite: 42, hoehe: 64 });
    expect(sichtbaresHeldbild({ ...held, flipX: true }, umriss).x).toBe(112);
    expect(sichtbaresHeldbild(held, null)).toEqual({ x: 100, y: 200, breite: 64, hoehe: 64 });
  });
});
