/**
 * Titelregel der Bots: Ein Schachtitel im Namen nur ab gemessener Stärke 2400.
 *
 * Rolle im Gesamtbild: Dauertest zur Entscheidung des Autors vom 8.12.2026 (docs/ENTSCHEIDUNGEN.md,
 * „Titel der Bots erst ab 2400“). Er prüft alle Gegnerlisten (engine/gegnerliste*.ts, zusammen
 * in GEGNER) und das Archiv der Messung gegen die gemessene Stärke in engine/botstaerke-daten.ts.
 * Abhängigkeiten: engine/gegnerliste.ts, engine/messung/botarchiv.ts, engine/botstaerke-daten.ts.
 */
import { describe, expect, it } from "vitest";
import de from "../i18n/de.json";
import en from "../i18n/en.json";
import { BOT_STAERKE, STUFEN_STAERKE } from "./botstaerke-daten";
import { GEGNER, type Gegner } from "./gegnerliste";
import { BOTARCHIV } from "./messung/botarchiv";

/**
 * Mindeststärke für einen Titel im Namen (Satz „ohne Maia“, Schnellschach, Lichess-geeicht).
 * Warum 2400: Lichess-Schnellschach liegt im Bereich der Vereinsspieler deutlich über FIDE
 * (1850 bis 2050 entsprechen etwa FIDE 1600 bis 1800). Erst ab 2400 ist ein Titel wie IM oder GM
 * glaubwürdig; darunter wäre „GM Novak“ mit 1850 eine falsche Auskunft an die Leser.
 */
const TITEL_MINDESTSTAERKE = 2400;

/** Titelkürzel am Anfang eines Namens (FIDE-Titel, Frauentitel, Kandidat und Nationaler Meister). */
const TITELKUERZEL = /^(GM|IM|FM|CM|NM|WGM|WIM|WFM|WCM)\s/;

/** Bots mit Titel im Namen und Stärke darunter, als lesbare Zeilen für die Fehlermeldung. */
function titelOhneStaerke(bots: readonly Gegner[]): string[] {
  return bots
    .filter((gegner) => TITELKUERZEL.test(gegner.name))
    .filter((gegner) => (BOT_STAERKE[gegner.kennung] ?? 0) < TITEL_MINDESTSTAERKE)
    .map((gegner) => `${gegner.name} (${gegner.kennung}): ${BOT_STAERKE[gegner.kennung] ?? "?"}`);
}

describe("Titel der Bots erst ab 2400", () => {
  it("jeder Bot der Gegnerlisten mit Titelkürzel hat mindestens 2400", () => {
    expect(titelOhneStaerke(GEGNER)).toEqual([]);
  });

  it("ebenso die Bots im Archiv der Messung", () => {
    expect(titelOhneStaerke(BOTARCHIV)).toEqual([]);
  });

  it("die Regel greift: Titelträger über 2400 gibt es, und sie sind erkannt", () => {
    const mitTitel = GEGNER.filter((gegner) => TITELKUERZEL.test(gegner.name));
    expect(mitTitel.map((gegner) => gegner.kennung)).toContain("gm-berglund");
    expect(GEGNER.find((gegner) => gegner.kennung === "gm-novak")?.name).toBe("Novak");
  });

  it("Stufennamen unter 2400 tragen kein Titelwort (Schlussrunde 8.12.2026: Stufe 9 hieß „Großmeister“ bei 2050)", () => {
    const titelwort = /meister|master/i;
    const texte: Readonly<Record<string, string>>[] = [de, en];
    const falsch = Object.entries(STUFEN_STAERKE)
      .filter(([, staerke]) => staerke < TITEL_MINDESTSTAERKE)
      .flatMap(([nummer]) => texte.map((t) => t[`stufe.${nummer}`] ?? ""))
      .filter((name) => titelwort.test(name));
    expect(falsch).toEqual([]);
  });
});
