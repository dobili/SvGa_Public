/** Tests der geschätzten Spielstärke (staerkeverlauf.ts): Verlauf, Vergleich, Untergrenze, ältere Stände. */
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { HOEHE, linienpunkte, staerkeschaetzung, zuwachsSeit } from "./staerkeverlauf";
import { leererAbenteuerstand } from "./spielstand";

const TAG = (tag: number) => `2026-12-0${tag}T12:00:00.000Z`;
/** Partien als [Gegner, Stärke des Gegners, eigene Stärke beim Start], je Tag eine. */
function stand(
  partien: readonly (readonly [string, number, number])[],
  wertung: number,
): Abenteuerstand {
  return {
    ...leererAbenteuerstand(new Date(TAG(1)), "Kim", 600, true),
    wertung,
    wertungPartien: partien.length,
    protokoll: partien.map(([gegner, staerke, held], i) => ({
      ergebnis: { beendet: TAG(i + 1) },
      ort: "mapleFalls",
      gegner,
      staerkevergleich: { gegner: staerke, held },
    })) as unknown as Abenteuerstand["protokoll"],
  };
}
const DREI = [
  ["mapleFalls.sam", 620, 600],
  ["mapleFalls.coachDelgado", 700, 640],
  ["cedarCreek.dex", 720, 690],
] as const;

describe("geschätzte Spielstärke", () => {
  it("zeigt den Weg vom ersten Wert bis heute und den letzten etwa gleich starken Gegner", () => {
    expect(staerkeschaetzung(stand(DREI, 710))).toEqual({
      verlauf: [600, 640, 690, 710],
      start: 600,
      jetzt: 710,
      wie: "cedarCreek.dex",
    });
    expect(staerkeschaetzung(stand(DREI, 900))?.wie).toBeNull();
  });

  it("schweigt vor drei gezählten Partien", () => {
    expect(staerkeschaetzung(stand(DREI.slice(0, 2), 700))).toBeNull();
  });

  it("nennt ohne gespeicherten Anfang nur die heutige Zahl, keinen Startwert (N67)", () => {
    const alt = stand(DREI, 710);
    const ohne = alt.protokoll.map((p) => ({ ergebnis: p.ergebnis, ort: p.ort, gegner: p.gegner }));
    const nur = { verlauf: [710], start: null, jetzt: 710, wie: null };
    expect(staerkeschaetzung({ ...alt, protokoll: ohne })).toEqual(nur);
    // Neues Spiel+: Die Zählung bleibt, das Protokoll beginnt leer und füllt sich dann.
    expect(staerkeschaetzung({ ...alt, protokoll: [], wertungPartien: 42 })).toEqual(nur);
    const zweiter = { ...alt.handlung, durchlauf: 2 };
    expect(staerkeschaetzung({ ...alt, handlung: zweiter })?.start).toBeNull();
    expect(staerkeschaetzung({ ...stand(DREI, 650), wertungPartien: 45 })).toMatchObject({
      verlauf: [600, 640, 690, 650],
      start: null,
      jetzt: 650,
    });
  });

  it("vergleicht nicht, solange die Untergrenze die Anzeige hebt", () => {
    const partien = [["cedarCreek.dex", 720, 700], DREI[1], DREI[2]] as const;
    expect(staerkeschaetzung(stand(partien, 430))).toMatchObject({ jetzt: 700, wie: null });
  });

  it("fällt nie unter den Startwert, auch nicht in der Mitte", () => {
    const s = staerkeschaetzung(stand([DREI[0], ["x", 700, 560], DREI[2]], 540));
    expect(s?.verlauf).toEqual([600, 600, 690, 600]);
    expect(s?.jetzt).toBe(600);
  });

  it("vergleicht nicht mit Ambrose, der in den Lektionen absichtlich schwach spielt", () => {
    expect(staerkeschaetzung(stand([...DREI, ["mapleFalls.ambrose", 710, 705]], 710))?.wie).toBe(
      "cedarCreek.dex",
    );
  });

  it("ordnet Revanchen nach der Zeit ein", () => {
    const mit = {
      ...stand(DREI, 710),
      revanchen: [
        {
          gegner: "mapleFalls.jo",
          ausgang: "sieg" as const,
          beendet: TAG(2),
          staerkevergleich: { gegner: 650, held: 660 },
        },
      ],
    };
    expect(staerkeschaetzung(mit)?.verlauf).toEqual([600, 640, 660, 690, 710]);
  });

  it("nennt den Zuwachs seit einem Zeitpunkt", () => {
    const s = stand(DREI, 710);
    expect(zuwachsSeit(s, TAG(1))).toBe(110);
    expect(zuwachsSeit(s, TAG(3))).toBe(20);
    expect(zuwachsSeit(s, TAG(9))).toBe(0);
  });

  it("die Linie steigt mit dem Wert und übertreibt kleine Schwankungen nicht", () => {
    const [a, b] = linienpunkte([600, 700]);
    expect((a?.[1] ?? 0) > (b?.[1] ?? 0)).toBe(true);
    const klein = linienpunkte([600, 610]);
    expect((klein[0]?.[1] ?? 0) - (klein[1]?.[1] ?? 0)).toBeLessThan(HOEHE / 5);
  });
});
