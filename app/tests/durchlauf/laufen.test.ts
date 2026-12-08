/**
 * Herangehen des Spieler-Durchlaufs (laufen.ts, hauptaktion): Knöpfe ohne Auslöser (Bank, Bett,
 * Tier) zählen nicht als Aktion für das Ziel.
 * Warum: Neben der Bank hinter Doktor Falk (Bergstation Summit City) zeigte der Knopf „Ausruhen“;
 * die Probe drehte sich nicht zu ihm und öffnete „Warten …“ statt des Gesprächs (Botprobe,
 * 3.12.2026). Die Texte kommen aus inhalte/abenteuer/texte/de.json; ändern sie sich, muss die Liste
 * in laufen.ts mit.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { aktionFuerZiel, hauptaktion } from "./laufen";

/** Die deutschen Spieltexte. */
const TEXTE = JSON.parse(
  readFileSync(join(__dirname, "../../../inhalte/abenteuer/texte/de.json"), "utf8"),
) as Record<string, string>;

describe("hauptaktion", () => {
  it("nimmt Sprechen und Ansehen", () => {
    expect(hauptaktion(TEXTE["oberwelt.aktion.sprechen"] ?? "")).toBe(true);
    expect(hauptaktion(TEXTE["oberwelt.aktion.ansehen"] ?? "")).toBe(true);
  });

  it("übergeht Ausruhen, Schlafen und Verscheuchen und einen fehlenden Knopf", () => {
    for (const schluessel of [
      "oberwelt.aktion.ausruhen",
      "oberwelt.aktion.schlafen",
      "oberwelt.verscheuchen",
    ]) {
      expect(hauptaktion(TEXTE[schluessel] ?? ""), schluessel).toBe(false);
    }
    expect(hauptaktion(null)).toBe(false);
  });
});

// Capital Arena, Akt 4 (Durchlauf P1, Szenen 256 bis 260): Held neben Turnierleiterin und Nova,
// Blick auf Nova. Der Knopf war da, meinte aber Nova; ohne Prüfung des Ziels lief fünfmal ihr Satz.
describe("aktionFuerZiel", () => {
  const sprechen = TEXTE["oberwelt.aktion.sprechen"] ?? "";

  it("nimmt den Knopf nur, wenn er das gesuchte Ding meint", () => {
    const lage = { aktion: sprechen, aktionZiel: "nova" };
    expect(aktionFuerZiel(lage, "turnierleiterin")).toBe(false);
    expect(aktionFuerZiel(lage, "nova")).toBe(true);
  });

  it("nimmt ohne Namen oder ohne Angabe der App jede Hauptaktion, nie eine Nebenaktion", () => {
    expect(aktionFuerZiel({ aktion: sprechen, aktionZiel: "nova" })).toBe(true);
    expect(aktionFuerZiel({ aktion: sprechen, aktionZiel: null }, "turnierleiterin")).toBe(true);
    const bank = { aktion: TEXTE["oberwelt.aktion.ausruhen"] ?? "", aktionZiel: null };
    expect(aktionFuerZiel(bank, "turnierleiterin")).toBe(false);
  });
});
