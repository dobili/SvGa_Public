/** Tests für die Stelle im Spiel in einer Meldung (regeln/meldeort.ts). */
import { describe, expect, it } from "vitest";
import { MELDEORT_ZEICHEN, meldeort, type Meldestand } from "./meldeort";

const quest = (kennung: string, schritt: number, angenommen: string, erledigt = false) => ({
  kennung,
  schritt,
  erledigt,
  angenommen,
  erledigtAm: null,
});

const STAND: Meldestand = {
  position: { karte: "mapleFalls.park", x: 12, y: 8, richtung: "unten" },
  handlung: { akt: 1, szene: "", liga: null, durchlauf: 1 },
  quests: [
    quest("mapleFalls.ersterAbend", 4, "2026-12-01T10:00:00Z", true),
    quest("mapleFalls.dasBrett", 1, "2026-12-01T11:00:00Z"),
    quest("mapleFalls.besserWerden", 3, "2026-12-02T10:00:00Z"),
  ],
  laufendePartie: null,
  verfolgteQuest: null,
  spieluhr: 8 * 60,
};

describe("meldeort", () => {
  it("nennt Karte, Feld, Akt, Uhr und die laufenden Quests, neueste zuerst", () => {
    expect(meldeort(STAND)).toBe(
      "mapleFalls.park 12,8 · Akt 1 · 8 Uhr · mapleFalls.besserWerden:3 · mapleFalls.dasBrett:1",
    );
  });

  it("stellt Partie und verfolgte Quest nach vorn", () => {
    const zeile = meldeort({
      ...STAND,
      laufendePartie: "mapleFalls.ersteLektion#2",
      verfolgteQuest: "mapleFalls.dasBrett",
    });
    expect(zeile).toContain("Partie mapleFalls.ersteLektion#2 · mapleFalls.dasBrett:1 · ");
  });

  it("bleibt unter der Grenze des Servers und schneidet keine Quest an", () => {
    const viele = Array.from({ length: 30 }, (_, i) =>
      quest(`stadt.quest${i}`, i, `2026-12-01T10:00:${String(i).padStart(2, "0")}Z`),
    );
    const zeile = meldeort({ ...STAND, quests: viele });
    expect(zeile.length).toBeLessThanOrEqual(MELDEORT_ZEICHEN);
    expect(zeile).toMatch(/stadt\.quest\d+:\d+$/);
  });
});
