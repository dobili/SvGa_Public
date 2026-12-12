/**
 * Tests für vorstellungen.ts: Schlüssel je Karte und Fassung, Merken ohne Doppel, Lesen aus dem
 * gespeicherten Stand und die Knoten, auf die Quests warten.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";
import {
  mitVorstellung,
  vorgestellt,
  vorstellungsschluessel,
  wartendeKnoten,
} from "./vorstellungen";

const QUESTS = new URL("../../../../inhalte/abenteuer/quests.json", import.meta.url);

describe("Vorstellungen der Orte", () => {
  it("jede Fassung einer Karte zählt für sich", () => {
    expect(vorstellungsschluessel("riverton.aussen", null)).toBe("riverton.aussen");
    expect(vorstellungsschluessel("mapleFalls.zimmer", "karten/zimmer-brett.json")).toBe(
      "mapleFalls.zimmer#karten/zimmer-brett.json",
    );
  });

  it("merkt eine Karte einmal und liest sie aus dem gespeicherten Stand zurück", () => {
    const leer = leererAbenteuerstand(new Date("2026-12-10"), "Kim", null, false);
    const einmal = mitVorstellung(leer, "riverton.aussen");
    expect(mitVorstellung(einmal, "riverton.aussen")).toBe(einmal);
    expect(vorgestellt(leer, "riverton.aussen")).toBe(false);
    expect(vorgestellt(einmal, "riverton.aussen")).toBe(true);
    const gelesen = abenteuerstandAus(JSON.parse(JSON.stringify(einmal)) as unknown);
    expect(gelesen?.vorstellungen).toEqual(["riverton.aussen"]);
    const kaputt = abenteuerstandAus({ ...einmal, vorstellungen: [3, "a"] } as unknown);
    expect(kaputt?.vorstellungen).toEqual(["a"]);
  });

  it("wartend sind der Schritt laufender Quests und Starts nicht begonnener", () => {
    const daten = {
      quests: (JSON.parse(readFileSync(QUESTS, "utf8")) as { quests: Spieldaten["quests"] }).quests,
    } as unknown as Spieldaten;
    const leer = leererAbenteuerstand(new Date("2026-12-10"), "Kim", null, false);
    const akademie = (schritt: number, erledigt = false) => ({
      ...leer,
      quests: [
        {
          kennung: "siliconBay.akademie",
          schritt,
          erledigt,
          angenommen: "2026-12-10",
          erledigtAm: null,
        },
      ],
    });
    const ankunft = "silicon-bay-aussen.ankunft_zu_fuss";
    expect(wartendeKnoten(akademie(1), daten).has(ankunft)).toBe(true);
    expect(wartendeKnoten(akademie(2), daten).has(ankunft)).toBe(false);
    expect(wartendeKnoten(akademie(1, true), daten).has(ankunft)).toBe(false);
    // Nicht begonnen: Wards Heft (Start der Erinnerung Hastings) wartet.
    expect(wartendeKnoten(leer, daten).has("summit-city-huette.ward_heft")).toBe(true);
  });
});
