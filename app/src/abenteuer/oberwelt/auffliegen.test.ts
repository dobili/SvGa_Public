/**
 * Tests für auffliegen.ts (Befund des Autors 12.12.2026): Landvögel fliegen auf, wenn der Held nah
 * kommt, landen weiter weg auf einem freien Feld, fliegen über Wände und Figuren, sind im Flug kein
 * Hindernis und kehren heim, wenn der Held fort ist. Andere Tiere bleiben, wie sie sind. Dazu die
 * Bilder: das Liegebild der Huftiere.
 */
import { describe, expect, it } from "vitest";
import { AUFFLIEGEN_AB, FLUGWEITE, fliegtAuf } from "./auffliegen";
import type { Belebung, Tierverhalten } from "./belebung";
import { neueBewegung, schritt, steht, type Umgebung } from "./belebungsbewegung";
import { amBodenJetzt, sperreAus } from "./tierweg";
import { standbasis, TIERBILDER, type Tierbild } from "./tiere";

const DT = 0.05;
/** Lang genug für jeden Flug (6 Kacheln mit 5 Kacheln je Sekunde, dazu Umwege). */
const FLUG_S = 4;
const HEIMKEHR_S = 31;

function tier(name: string, verhalten: Tierverhalten = "sitzen"): Belebung {
  const feld = { x: 10, y: 10 };
  return {
    ...{ name, typ: "tier", feld, von: feld, bis: feld, wann: "immer" },
    ...{ sagt: null, zeigt: null, bild: null, verhalten, sitzt: null },
  };
}

/** Karte 30 × 30; eine Mauer quer auf Spalte 13 (frei nur außerhalb), Zufall in der Mitte. */
function umgebung(held: { x: number; y: number }): Umgebung {
  const frei = (x: number, y: number) => x >= 0 && y >= 0 && x < 30 && y < 30 && x !== 13;
  return { held, frei, zufall: () => 1 / 2 };
}

function fliege(b: ReturnType<typeof neueBewegung>, v: Belebung, u: Umgebung, sekunden: number) {
  for (let t = 0; t < sekunden; t += DT) schritt(b, v, DT, u);
}

describe("Landvögel fliegen auf", () => {
  it("welche Arten: Pelikan, Möwe, Reiher, Taube, Krähe; nicht Katze, schwimmende Ente, Flieger", () => {
    for (const n of ["pelikane", "moewe", "reiher", "taube", "kraehe"]) {
      expect(fliegtAuf(tier(n))).toBe(true);
    }
    expect(fliegtAuf(tier("taube", "ausweichen"))).toBe(true);
    expect(fliegtAuf(tier("katze"))).toBe(false);
    expect(fliegtAuf(tier("ente", "schwimmen"))).toBe(false);
    // Seit B22 (18.12.2026) auch Vögel mit Flugroute, aber nur, wo sie sitzen (Test unten).
    expect(fliegtAuf(tier("moewe", "fliegen"))).toBe(true);
    expect(fliegtAuf(tier("adler", "fliegen"))).toBe(false);
    expect(fliegtAuf({ ...tier("pelikan"), typ: "statist" })).toBe(false);
  });

  it("der Held kommt nah: auffliegen, über die Mauer, weit weg vom Helden landen", () => {
    const v = tier("pelikane");
    const b = neueBewegung(v.feld);
    const u = umgebung({ x: 8, y: 10 });
    schritt(b, v, DT, u);
    expect(b.fliegt).toBe(true);
    expect(amBodenJetzt(v, b)).toBe(false);
    expect(sperreAus(v, b)).toBe(true);
    fliege(b, v, u, FLUG_S);
    expect(b.fliegt).toBe(false);
    expect(steht(b)).toBe(true);
    expect(b.x).toBeGreaterThan(13); // jenseits der Mauer
    expect(Math.hypot(b.x - 8, b.y - 10)).toBeGreaterThanOrEqual(FLUGWEITE - 1);
    expect(u.frei(Math.round(b.x), Math.round(b.y))).toBe(true);
  });

  it("später fliegt er heim, wenn der Held fort ist, und sitzt dort wieder", () => {
    const v = tier("pelikane");
    const b = neueBewegung(v.feld);
    fliege(b, v, umgebung({ x: 8, y: 10 }), FLUG_S);
    expect(b.x).not.toBe(10);
    const fern = umgebung({ x: 0, y: 29 });
    fliege(b, v, fern, HEIMKEHR_S + FLUG_S);
    expect([b.x, b.y]).toEqual([10, 10]);
    expect(b.heim ?? null).toBeNull();
    expect(b.fliegt).toBe(false);
  });

  it("bleibt der Held nah am alten Platz, bleibt der Vogel fern", () => {
    const v = tier("pelikane");
    const b = neueBewegung(v.feld);
    const u = umgebung({ x: 8, y: 10 });
    fliege(b, v, u, FLUG_S + HEIMKEHR_S);
    expect(Math.hypot(b.x - 8, b.y - 10)).toBeGreaterThanOrEqual(AUFFLIEGEN_AB);
    expect(b.heim).toEqual({ x: 10, y: 10 });
  });

  it("Möwe mit Flugroute: sitzt sie, fliegt sie auf; unterwegs fliegt sie ihre Route weiter (B22)", () => {
    const sitzt = tier("moewe", "fliegen");
    const b = neueBewegung(sitzt.feld);
    b.pause = 5; // sitzt am Ende ihrer Route
    schritt(b, sitzt, DT, umgebung({ x: 9, y: 10 }));
    expect(b.fliegt).toBe(true);
    const unterwegs = { ...tier("moewe", "fliegen"), bis: { x: 20, y: 10 } };
    const c = neueBewegung(unterwegs.feld);
    c.ziel = { x: 20, y: 10 };
    schritt(c, unterwegs, DT, umgebung({ x: 9, y: 10 }));
    expect(c.fliegt ?? false).toBe(false);
  });

  it("eine Katze fliegt nicht, sie bleibt sitzen", () => {
    const v = tier("katze");
    const b = neueBewegung(v.feld);
    schritt(b, v, DT, umgebung({ x: 9, y: 10 }));
    expect(b.fliegt ?? false).toBe(false);
    expect([b.x, b.y]).toEqual([10, 10]);
  });
});

describe("Liegebild der Huftiere (S3, 12.12.2026)", () => {
  it("„liegen“ ist ein Zustandsbild wie „grasen“ (Reihe 2 nach der Liste des Bogens)", () => {
    const kuh = { ...TIERBILDER.kuh, zustaende: ["liegen", "grasen"] } as Tierbild;
    expect(standbasis(kuh, "liegen")).toBe(48);
    expect(standbasis(kuh, "grasen")).toBe(52);
  });
});
