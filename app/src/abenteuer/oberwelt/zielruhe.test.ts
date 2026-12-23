/**
 * Tests für oberwelt/zielruhe.ts mit den echten Spieldaten: Tagebuch und „Warten …“ sagen, wann das
 * nächste Ziel wieder da ist (Stahlbrücke in Ironwood, 23.12.2026).
 */
import { describe, expect, it } from "vitest";
import plan from "../../../../inhalte/abenteuer/tagesablaeufe.json";
import orte from "../../../../inhalte/abenteuer/orte.json";
import quests from "../../../../inhalte/abenteuer/quests.json";
import texte from "../../../../inhalte/abenteuer/texte/de.json";
import type { Spieldaten } from "../daten/laden";
import type { Tagesablaeufe } from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { zielruhe } from "./zielruhe";

const daten = { ...quests, ...orte, runden: [], begegnungen: [] } as unknown as Spieldaten;
const ablaeufe = plan as unknown as Tagesablaeufe;
const MINUTEN = 60;
/** Schritt „Einladung“ des Clubkampfs in Ironwood (quests.json, schritt6). */
const EINLADUNG = 6;

/** Der Hinweis zur Stunde, wenn der Clubkampf in Ironwood auf die Einladung wartet. */
function hinweis(stunde: number, dialogvariablen: Record<string, boolean>): string | null {
  const kampf = {
    kennung: "ironwood.clubkampf",
    schritt: EINLADUNG,
    angenommen: "",
    erledigt: null,
  };
  const stand = { dialogvariablen, quests: [kampf], spieluhr: stunde * MINUTEN };
  return zielruhe(stand as unknown as Abenteuerstand, daten, ablaeufe);
}

describe("zielruhe", () => {
  const offen = { einladungVerabredet: true, gusAbendGesehen: true };

  it("nennt nach 23 Uhr den Abend an der Stahlbrücke, vorher nichts", () => {
    for (const h of [7, 19, 22]) expect(hinweis(h, offen)).toBeNull();
    for (const h of [23, 3, 6]) expect(hinweis(h, offen)).toBe("ruht.victorBruecke");
    expect(texte).toHaveProperty("ruht.victorBruecke");
  });

  it("sagt für Erwachsene „bis zum Morgen“ (Gus, vor dem Abend)", () => {
    expect(hinweis(3, { einladungVerabredet: true })).toBe("ruht.morgen");
    expect(hinweis(22, { einladungVerabredet: true })).toBeNull();
  });

  it("weiß, dass Kinder schon um 21 Uhr heimgehen ({rivale} am Werkstor)", () => {
    expect(hinweis(21, {})).toBe("ruht.morgen");
    expect(hinweis(20, {})).toBeNull();
  });
});
