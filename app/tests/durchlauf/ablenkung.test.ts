/**
 * Ablenkung beim Gehen (ablenkung.ts, abgelenktVor): Gleitet der Held an einem Hindernis, das das
 * Kachelwissen nicht kennt (feine Kollision), seitlich ab, sperrt der Durchlauf den Zugang und plant
 * neu, statt einen Kartenwechsel anzunehmen.
 * Warum: An der Dachbodentreppe in Maple Falls (Geländerpfosten rechts von 2,8) lief der Lauf nach
 * der ersten Partie immer wieder von rechts gegen die Treppe und meldete „kein Ziel mehr“
 * (1.12.2026).
 */
import { describe, expect, it } from "vitest";
import { abgelenktVor } from "./ablenkung";

/** Die Kacheln einer Zeile von rechts nach links. */
const zeile = (von: number, bis: number, y: number) =>
  Array.from({ length: von - bis + 1 }, (_, i) => ({ x: von - i, y }));

describe("Ablenkung beim Gehen", () => {
  it("sperrt die Kachel vor dem Ziel, wenn das Hindernis im Ziel steht", () => {
    // Weg 7,8 → 2,8 nach links, Ziel Treppe 2,8; der Held glitt auf 3,9 ab.
    expect(abgelenktVor(zeile(7, 2, 8), { x: 3, y: 9 }, "links", [{ x: 2, y: 8 }])).toBe("3,8");
  });

  it("sperrt die Kachel des Hindernisses, wenn sie kein Ziel ist", () => {
    expect(abgelenktVor(zeile(7, 2, 8), { x: 5, y: 7 }, "links", [{ x: 2, y: 8 }])).toBe("4,8");
  });

  it("meldet nichts, wenn der Held auf dem Weg oder weit weg steht (Kartenwechsel)", () => {
    expect(abgelenktVor(zeile(7, 2, 8), { x: 4, y: 8 }, "links", [])).toBeNull();
    expect(abgelenktVor(zeile(7, 2, 8), { x: 20, y: 3 }, "links", [])).toBeNull();
    expect(abgelenktVor(zeile(7, 2, 8), null, "links", [])).toBeNull();
  });
});
