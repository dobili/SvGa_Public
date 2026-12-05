/**
 * Tests des Wochenrückblicks „Deine Schwächen“ (Punkt A): nur Partien der letzten sieben Tage,
 * Zählen nach Partien, erst ab zwei Partien, höchstens drei, Reihenfolge, „geübt“ nach dem Üben,
 * Sichtbarkeit des Reiters.
 * Abhängigkeiten: Opernpartie als Grundlage (spiel/buchzuege.testhilfe.ts), vitest.
 */
import { describe, expect, it } from "vitest";
import type { Buchkennung } from "../spiel/buchbezug";
import { BUCHBEZUG_REGELN } from "../spiel/buchkuerzel";
import { opernauswertung } from "../spiel/buchzuege.testhilfe";
import { leereDaten, type Nutzerdaten } from "../speicher/format";
import type { Partieeintrag } from "../speicher/partien";
import { hatWochenschwaechen, SCHWAECHEN_HOECHSTENS, wochenrueckblick } from "./wochenschwaechen";

const OPER = opernauswertung();
const JETZT = new Date("2026-12-05T12:00:00.000Z");

/** Eine ausgewertete Partie mit diesen Kürzeln (je Eintrag ein Patzer), am Dezembertag `tag`. */
function partie(kuerzel: readonly Buchkennung[], tag: number, nummer = 0): Partieeintrag {
  const begonnen = `2026-12-${String(tag).padStart(2, "0")}T10:00:00.000Z`;
  return {
    ...OPER,
    partie: { ...OPER.partie, id: `p${tag}-${nummer}-${kuerzel.join("")}`, begonnen },
    abstaende: [],
    varianten: [],
    buchbezug: {
      regeln: BUCHBEZUG_REGELN,
      zuege: kuerzel.map((k, index) => ({ index, klasse: "patzer", kuerzel: [k] })),
    },
  };
}

function daten(partien: readonly Partieeintrag[], roentgenGeuebt = ""): Nutzerdaten {
  const d = leereDaten(JETZT);
  const trainer = roentgenGeuebt
    ? { roentgen: { durchgaenge: 1, aufgaben: 5, richtig: 4, zuletzt: roentgenGeuebt } }
    : {};
  return {
    ...d,
    spiel: { ...d.spiel, partien },
    fortschritt: { ...d.fortschritt, trainer },
  };
}

const WOCHE = [
  partie(["W3", "W1"], 5),
  partie(["W3"], 4),
  partie(["W3", "W1", "W1"], 3),
  partie(["W2"], 2),
  partie(["W2"], 1, 1),
  partie(["W5"], 1, 2),
];

describe("Wochenrückblick", () => {
  it("zählt Partien, nicht Züge, und ordnet nach Häufigkeit", () => {
    const r = wochenrueckblick(daten(WOCHE), JETZT);
    expect(r.partien).toBe(6);
    expect(r.schwaechen.map((s) => [s.kennung, s.anzahl])).toEqual([
      ["W3", 3],
      // Gleichstand: das kleinere Kapitel zuerst (W2 Kapitel 1 vor W1 Kapitel 4), wie beim Muster.
      ["W2", 2],
      ["W1", 2],
    ]);
  });

  it("eine Kategorie aus nur einer Partie ist keine Schwäche", () => {
    const r = wochenrueckblick(daten(WOCHE), JETZT);
    expect(r.schwaechen.some((s) => s.kennung === "W5")).toBe(false);
  });

  it("Partien vor mehr als sieben Tagen zählen nicht", () => {
    const alt = [partie(["W4"], 4), partie(["W4"], 1)];
    const r = wochenrueckblick(daten(alt), new Date("2026-12-10T12:00:00.000Z"));
    expect(r.partien).toBe(1);
    expect(r.schwaechen).toEqual([]);
  });

  it("höchstens drei Schwächen", () => {
    const viele = [1, 2].flatMap((tag) => [partie(["W1", "W2", "W3", "W4", "W5"], tag)]);
    expect(wochenrueckblick(daten(viele), JETZT).schwaechen).toHaveLength(SCHWAECHEN_HOECHSTENS);
  });

  it("„geübt“, wenn der Trainer nach der letzten Partie mit der Schwäche geübt wurde", () => {
    const nachher = wochenrueckblick(daten(WOCHE, "2026-12-05T11:00:00.000Z"), JETZT);
    expect(nachher.schwaechen.find((s) => s.kennung === "W3")?.geuebt).toBe(true);
    const vorher = wochenrueckblick(daten(WOCHE, "2026-12-04T11:00:00.000Z"), JETZT);
    expect(vorher.schwaechen.find((s) => s.kennung === "W3")?.geuebt).toBe(false);
  });

  it("der Reiter erscheint nur mit einer Schwäche", () => {
    expect(hatWochenschwaechen(daten(WOCHE), JETZT)).toBe(true);
    expect(hatWochenschwaechen(daten([]), JETZT)).toBe(false);
  });
});
