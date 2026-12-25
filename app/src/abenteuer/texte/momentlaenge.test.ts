/**
 * Länge der Momenttexte: Im Kopf der Partie haben sie auf dem Handy (390 Punkte breit) vier Zeilen.
 * Warum (25.12.2026): Beim Spielen auf Englisch fehlte in der Partie gegen Coach Delgado das letzte
 * Wort („where she isn't looking right now.“, 156 Zeichen). Eine Zeile fasst rund 37 Zeichen.
 * Abhängigkeiten: inhalte/abenteuer/texte/de.json und en.json.
 */
import { describe, expect, it } from "vitest";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import en from "../../../../inhalte/abenteuer/texte/en.json";

/** So viele Zeichen passen mit Wortumbruch sicher in vier Zeilen. */
const HOECHSTLAENGE = 140;

/** Setzt für Platzhalter den längsten Fall ein: „Victoria“, sonst ein Fürwort mit vier Zeichen. */
const ausgefuellt = (text: string) =>
  text.replace(/\{rivale\}/g, "Victoria").replace(/\{[^}]+\}/g, "ihre");

describe("Momenttexte passen in den Kopf der Partie", () => {
  it.each([
    ["de", de as Record<string, unknown>],
    ["en", en as Record<string, unknown>],
  ])("%s: keiner ist länger als vier Zeilen", (_sprache, texte) => {
    const momente = Object.entries(texte).filter(([k]) => k.startsWith("moment."));
    expect(momente.length).toBeGreaterThan(20);
    const zuLang = momente.filter(([, t]) => ausgefuellt(String(t)).length > HOECHSTLAENGE);
    expect(zuLang).toEqual([]);
  });
});
