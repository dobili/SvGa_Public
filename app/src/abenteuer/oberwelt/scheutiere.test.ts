/**
 * Tests für scheutiere.ts: Pelikane weichen auch im Sitzen vor dem Helden (Befund des Autors,
 * 10.12.2026, Kai im Regen), in jeder Szene, die sie zeigt; andere sitzende Tiere bleiben sitzen.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Belebung, Tierverhalten } from "./belebung";
import { neueBewegung, schritt, steht, type Umgebung } from "./belebungsbewegung";
import { fliehtInRuhe } from "./scheutiere";
import { tierartVon } from "./tiere";

const SZENEN = join(__dirname, "../../../../inhalte/abenteuer/szenen");
/** Schritt der Rechnung in Sekunden und Dauer, nach der die Flucht vorbei ist. */
const DT = 0.05;
const FLUCHT_S = 3;

function tier(name: string, verhalten: Tierverhalten = "sitzen"): Belebung {
  const feld = { x: 5, y: 5 };
  return {
    ...{ name, typ: "tier", feld, von: feld, bis: feld, wann: "immer" },
    ...{ sagt: null, zeigt: null, bild: null, verhalten, sitzt: null },
  };
}

function umgebung(held: { x: number; y: number }): Umgebung {
  return { held, frei: () => true, zufall: () => 0 };
}

describe("scheue Tierarten", () => {
  it("Pelikane fliehen sitzend, stehend und grasend; Katzen und Schlafende nicht", () => {
    for (const v of ["sitzen", "stehen", "grasen"] as const) {
      expect(fliehtInRuhe(tier("pelikane", v))).toBe(true);
    }
    expect(fliehtInRuhe(tier("pelikan"))).toBe(true);
    expect(fliehtInRuhe(tier("pelikan", "schlafen"))).toBe(false);
    expect(fliehtInRuhe(tier("katze"))).toBe(false);
    expect(fliehtInRuhe({ ...tier("pelikan"), typ: "statist" })).toBe(false);
  });

  it("ein sitzender Pelikan weicht dem Helden aus und ruht danach am neuen Platz", () => {
    const v = tier("pelikane");
    const b = neueBewegung(v.feld);
    const u = umgebung({ x: 6, y: 5 });
    schritt(b, v, DT, u);
    expect(b.flieht).toBe(true);
    for (let t = 0; t < FLUCHT_S; t += DT) schritt(b, v, DT, u);
    expect(steht(b)).toBe(true);
    expect(Math.hypot(b.x - 6, b.y - 5)).toBeGreaterThanOrEqual(3);
  });

  it("eine sitzende Katze bleibt sitzen, wenn der Held kommt", () => {
    const v = tier("katze");
    const b = neueBewegung(v.feld);
    for (let t = 0; t < FLUCHT_S; t += DT) schritt(b, v, DT, umgebung({ x: 6, y: 5 }));
    expect([b.x, b.y]).toEqual([5, 5]);
  });

  it("jeder Pelikan in den Szenen ist scheu (überall, Ruhe oder Flug)", () => {
    const pelikane = readdirSync(SZENEN)
      .filter((d) => d.endsWith(".json"))
      .flatMap((d) => {
        const szene = JSON.parse(readFileSync(join(SZENEN, d), "utf8")) as {
          belebung?: { name: string; typ: string; eigenschaften?: { verhalten?: string } }[];
        };
        return (szene.belebung ?? []).filter(
          (o) => o.typ === "tier" && tierartVon(o.name) === "pelikan",
        );
      });
    expect(pelikane.length).toBeGreaterThan(0);
    for (const o of pelikane) {
      const verhalten = (o.eigenschaften?.verhalten ?? "sitzen") as Tierverhalten;
      const flieht = verhalten === "fliegen" || fliehtInRuhe(tier(o.name, verhalten));
      expect(flieht, `${o.name} (${verhalten})`).toBe(true);
    }
  });
});
