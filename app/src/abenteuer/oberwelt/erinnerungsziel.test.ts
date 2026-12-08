/**
 * Test: Zielpfeil zu Aufgaben in einer Erinnerung zeigt von draußen auf den Einstieg
 * (erinnerungsziel.ts, Befund des Autors 8.12.2026: „Züge im Kaffeehaus erraten“ ohne Pfeil).
 * Mit den echten Spieldaten aus inhalte/abenteuer/.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import { erinnerungseinstieg, zielVonHier } from "./erinnerungsziel";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = <T>(p: string): T => JSON.parse(readFileSync(new URL(p, INHALTE), "utf8")) as T;
const daten = {
  quests: lies<Spieldaten>("quests.json").quests,
  orte: lies<Spieldaten>("orte.json").orte,
} as unknown as Spieldaten;
const london = daten.quests.find((q) => q.kennung === "riverton.flashbackLondon");
const SCHACHTISCH = { karte: "erinnerungLondon.kaffeehaus", objekt: "schachtisch" };

describe("Zielpfeil in Erinnerungen (8.12.2026)", () => {
  it("Kaffeehaus in London: von Riverton aus auf die große Uhr in der Bahnhofshalle", () => {
    expect(zielVonHier(SCHACHTISCH, london, "riverton", daten)).toEqual({
      karte: "riverton.bahnhofshalle",
      objekt: "grosseUhr",
    });
  });

  it("in London selbst zeigt er auf den Schachtisch", () => {
    expect(zielVonHier(SCHACHTISCH, london, "erinnerungLondon", daten)).toEqual(SCHACHTISCH);
  });

  it("Siedlung: Einstieg über die Treppe im Laden von Ghost Town", () => {
    expect(erinnerungseinstieg(undefined, "erinnerungSiedlung", daten)).toEqual({
      karte: "ghostTown.laden",
      objekt: "treppe",
    });
  });

  it("Ziele außerhalb von Erinnerungen bleiben, wie sie sind", () => {
    const mutter = { karte: "mapleFalls.wohnzimmer", objekt: "mutter" };
    expect(zielVonHier(mutter, undefined, "riverton", daten)).toEqual(mutter);
  });
});
