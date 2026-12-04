/**
 * Tests: Kürzen der Partienliste (partieeintrag.ts, gekuerzt). Abenteuerpartien fallen zuerst,
 * damit Begegnungen die eigenen Partien des Lesers nicht verdrängen (Bericht 4.12.2026).
 */
import { describe, expect, it } from "vitest";
import type { Partie } from "../spiel/partie";
import { gekuerzt, type Partieeintrag } from "./partieeintrag";

/** Ein Eintrag nur mit dem, was gekuerzt liest. */
function eintrag(id: string, abenteuer: boolean): Partieeintrag {
  const partie = {
    id,
    einstellung: abenteuer ? { abenteuer: { kennung: id } } : {},
  } as unknown as Partie;
  return { partie, werte: [], beste: [], abstaende: [], varianten: [] };
}

const ids = (liste: readonly Partieeintrag[]) => liste.map((e) => e.partie.id);

describe("gekuerzt", () => {
  it("lässt eine kurze Liste unverändert", () => {
    const liste = [eintrag("a", false), eintrag("b", true)];
    expect(gekuerzt(liste, 2)).toBe(liste);
  });

  it("entfernt zuerst die ältesten Abenteuerpartien", () => {
    const liste = [
      eintrag("neu", false),
      eintrag("b1", true),
      eintrag("e1", false),
      eintrag("b2", true),
      eintrag("e2", false),
    ];
    expect(ids(gekuerzt(liste, 3))).toEqual(["neu", "e1", "e2"]);
    expect(ids(gekuerzt(liste, 4))).toEqual(["neu", "b1", "e1", "e2"]);
  });

  it("kürzt ohne Abenteuerpartien wie bisher von hinten", () => {
    const liste = [eintrag("a", false), eintrag("b", false), eintrag("c", false)];
    expect(ids(gekuerzt(liste, 2))).toEqual(["a", "b"]);
  });
});
