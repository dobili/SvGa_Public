/**
 * Tests für sanduhr.ts (R20, R25): Der Knopf „Mit Sanduhr ab hier“ steht nur da, wo „Gold bleibt
 * möglich“ stimmt; die gespielte Sanduhr hebt die Grenze Silber im Wiedereinstieg auf.
 */
import { describe, expect, it } from "vitest";
import begegnungen from "../../../../inhalte/abenteuer/begegnungen.json";
import karten from "../../../../inhalte/abenteuer/karten.json";
import orte from "../../../../inhalte/abenteuer/orte.json";
import type { Spieldaten } from "../daten/laden";
import { clubnadel } from "../regeln/karten";
import type { Kartensorte, Kartenspiel } from "../schnittstelle/karten";
import type { Abenteuerstand, Partiekarten } from "../schnittstelle/spielstand";
import { gespielteSanduhr, ohneSanduhr, sanduhrMoeglich } from "./sanduhr";

const SORTEN = karten.karten as unknown as readonly Kartensorte[];
const DATEN = {
  begegnungen: begegnungen.begegnungen,
  orte: orte.orte,
} as unknown as Pick<Spieldaten, "begegnungen" | "orte">;
type Teil = Pick<Abenteuerstand, "karten" | "clubs">;
const STAND: Teil = { karten: [{ kennung: "sanduhr", anzahl: 1, erhalten: "" }], clubs: [] };
const CHEFS = new Set(DATEN.orte.flatMap((o) => (o.club ? [o.club.chef] : [])));
const CLUBKAMPF = DATEN.begegnungen.find((b) => CHEFS.has(b.gegner))?.kennung ?? "";
const FINGERZEIG: Kartenspiel = { kennung: "fingerzeig", stufe: "leicht", halbzug: 12 };

describe("Sanduhr auf der Ergebniskarte", () => {
  it("steht nach jedem verlorenen Clubkampf da, sonst nirgends", () => {
    expect(CHEFS.size).toBeGreaterThan(5);
    for (const b of DATEN.begegnungen)
      expect(sanduhrMoeglich(b.kennung, [], DATEN, STAND), b.kennung).toBe(CHEFS.has(b.gegner));
  });

  it("fehlt ohne Sanduhr, mit schon gewonnenem Gold und nach einer gespielten Karte", () => {
    expect(sanduhrMoeglich(CLUBKAMPF, [], DATEN, { ...STAND, karten: [] })).toBe(false);
    expect(sanduhrMoeglich(CLUBKAMPF, [FINGERZEIG], DATEN, STAND)).toBe(false);
    const chef = DATEN.begegnungen.find((b) => b.kennung === CLUBKAMPF)?.gegner;
    const ort = DATEN.orte.find((o) => o.club?.chef === chef)?.kennung ?? "";
    const club = (nadel: "gold" | "silber") =>
      [{ kennung: ort, nadel, aufgabenreihe: true, versuche: 1 }] as Teil["clubs"];
    expect(sanduhrMoeglich(CLUBKAMPF, [], DATEN, { ...STAND, clubs: club("gold") })).toBe(false);
    expect(sanduhrMoeglich(CLUBKAMPF, [], DATEN, { ...STAND, clubs: club("silber") })).toBe(true);
  });

  it("wird abgezogen und lässt im Wiedereinstieg Gold zu", () => {
    expect(ohneSanduhr(STAND).karten).toEqual([]);
    const gespielt = gespielteSanduhr(SORTEN);
    expect(gespielt).toEqual([{ kennung: "sanduhr", stufe: "mittel", halbzug: 0 }]);
    const partie = { wiedereinstieg: true, gespielt } as unknown as Partiekarten;
    expect(clubnadel("sieg", partie)).toBe("gold");
    expect(clubnadel("sieg", { ...partie, gespielt: [] })).toBe("silber");
  });
});
