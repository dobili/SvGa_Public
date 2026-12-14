/**
 * Tests für ohnepfeil.ts: Ohne Pfeil steuert der Durchlauf ein Ziel der Hauptquest nur an, wenn
 * es in gesagten Zeilen genannt wurde; sonst meldet er nach VERLOREN_AB Schritten „verloren“
 * (Grundsatz des Autors 11.12.2026).
 */
import { describe, expect, it } from "vitest";
import { leererAbenteuerstand } from "../../src/abenteuer/regeln/spielstand";
import {
  genanntIn,
  kennungsworte,
  Pfeillosplaner,
  VERLOREN_AB,
  vomPfeil,
  zielworte,
} from "./ohnepfeil";
import type { Ziel } from "./planer";
import { ladeSpieldaten } from "./welt";

const daten = ladeSpieldaten();

/** Versöhnung Schritt 6 (zum Bahnhof), alle übrigen Hauptquests erledigt, Held in Desert Springs. */
/** Index des Schritts von „desertSprings.versoehnung“, der auf diesen Knoten wartet (die Pflichtpartien
 * gegen Tomás und Dot vom 14.12.2026 haben die Nummern verschoben). */
function schrittZu(knoten: string): number {
  const schritte =
    daten.quests.find((q) => q.kennung === "desertSprings.versoehnung")?.schritte ?? [];
  return schritte.findIndex((s) => s.ereignis.art === "dialog" && s.ereignis.knoten === knoten);
}

function standAmBahnhofsschritt() {
  const grund = leererAbenteuerstand(new Date(0), "Kim", null, false);
  const quests = daten.quests
    .filter((q) => q.haupt)
    .map((q) => ({
      kennung: q.kennung,
      schritt:
        q.kennung === "desertSprings.versoehnung"
          ? schrittZu("desert-springs-aussen.bahnhof_ende")
          : 0,
      erledigt: q.kennung !== "desertSprings.versoehnung",
      angenommen: "2026-12-11T08:00:00.000Z",
      erledigtAm: null,
    }));
  const position = { karte: "desertSprings.aussen", x: 10, y: 20, richtung: "unten" as const };
  return { ...grund, position, quests, besuchteOrte: ["desertSprings"] };
}

function hauptziele(planer: Pfeillosplaner, stand: ReturnType<typeof standAmBahnhofsschritt>) {
  const innen = planer as unknown as { hinweise: (s: unknown, a: string) => Ziel[] };
  return innen.hinweise(stand, "haupt");
}

describe("Worte und Nennung", () => {
  it("Kennungen zerfallen in Worte ab vier Buchstaben", () => {
    expect(kennungsworte("antiquariatTuer")).toEqual(["antiquariat", "tuer"]);
    expect(kennungsworte("bahnhof")).toEqual(["bahnhof"]);
  });
  it("genannt als Wortanfang, ohne Groß- und Kleinschreibung", () => {
    expect(genanntIn(["Mira: Komm morgen in die Garage."], ["garage"])).toBe(true);
    expect(genanntIn(["Die Vorgarage ist leer."], ["garage"])).toBe(false);
  });
  it("Zielworte: Figurenname und Kartenname", () => {
    const worte = zielworte(daten, { karte: "desertSprings.garage", name: "mira" });
    expect(worte).toContain("Mira");
    expect(worte).toContain("Desert Springs");
  });
  it("vom Pfeil: Zielhinweis der Hauptquest ja, Nebenquest nein", () => {
    expect(vomPfeil("Zielhinweis")).toBe(true);
    expect(vomPfeil("Was jetzt?")).toBe(true);
    expect(vomPfeil("Zielhinweis Nebenquest")).toBe(false);
    expect(vomPfeil("Umsehen")).toBe(false);
  });
});

describe("Pfeillosplaner", () => {
  it("steuert den Bahnhof erst an, wenn er genannt wurde", () => {
    const zeilen: string[] = ["Mira: Ich muss noch nachdenken."];
    const planer = new Pfeillosplaner(
      daten,
      false,
      () => zeilen,
      () => undefined,
    );
    const stand = standAmBahnhofsschritt();
    expect(hauptziele(planer, stand).some((z) => z.name === "bahnhof")).toBe(false);
    zeilen.push("Mama: Morgen früh hole ich dich am Bahnhof ab.");
    expect(hauptziele(planer, stand).some((z) => z.name === "bahnhof")).toBe(true);
  });

  it("meldet „verloren“ nach VERLOREN_AB Schritten und gibt den Pfeil frei", () => {
    const meldungen: string[] = [];
    const planer = new Pfeillosplaner(
      daten,
      false,
      () => [],
      (t) => meldungen.push(t),
    );
    const stand = standAmBahnhofsschritt();
    for (let i = 0; i <= VERLOREN_AB; i++) planer.naechstes(stand);
    expect(meldungen).toHaveLength(1);
    expect(meldungen[0]).toContain(
      `desertSprings.versoehnung Schritt ${schrittZu("desert-springs-aussen.bahnhof_ende")}`,
    );
    expect(hauptziele(planer, stand).some((z) => z.name === "bahnhof")).toBe(true);
  });

  it("nach einem Aktstand folgt er dem Pfeil bis zum ersten Fortschritt", () => {
    const planer = new Pfeillosplaner(
      daten,
      false,
      () => [],
      () => undefined,
      true,
    );
    const stand = standAmBahnhofsschritt();
    planer.naechstes(stand);
    expect(hauptziele(planer, stand).some((z) => z.name === "bahnhof")).toBe(true);
    const weiter = {
      ...stand,
      quests: stand.quests.map((q) =>
        q.kennung === "desertSprings.versoehnung"
          ? { ...q, schritt: schrittZu("desert-springs-aussen.abend_motel") }
          : q,
      ),
    };
    planer.naechstes(weiter);
    expect(hauptziele(planer, weiter).some((z) => z.name === "motel")).toBe(false);
  });
});
