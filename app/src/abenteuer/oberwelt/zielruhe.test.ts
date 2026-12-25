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
import { tSpiel } from "../texte/texte";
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
    for (const h of [23, 3, 6]) expect(hinweis(h, offen)).toBe(tSpiel("ruht.victorBruecke"));
    expect(texte).toHaveProperty("ruht.victorBruecke");
  });

  it("sagt für Erwachsene „bis zum Morgen“ (Gus, vor dem Abend)", () => {
    expect(hinweis(3, { einladungVerabredet: true })).toBe(tSpiel("ruht.morgen"));
    expect(hinweis(22, { einladungVerabredet: true })).toBeNull();
  });

  it("weiß, dass Kinder schon um 21 Uhr heimgehen ({rivale} am Werkstor)", () => {
    expect(hinweis(21, {})).toBe(tSpiel("ruht.morgen"));
    expect(hinweis(20, {})).toBeNull();
  });

  it("sagt bei Slicks Dosen dasselbe wie das Ding: wer fehlt und ab wann (Hauptschritt)", () => {
    const quest = quests.quests.find((q) => q.kennung === "riverton.parkclub");
    const schritt = quest?.schritte.findIndex(
      (x) => "ziel" in x && x.ziel?.objekt === "dosentrophaeen",
    );
    const stand = (stunde: number) =>
      ({
        dialogvariablen: { rivertonMontagGesehen: true, slickGetroffen: true },
        quests: [{ kennung: "riverton.parkclub", schritt, angenommen: "", erledigt: null }],
        spieluhr: stunde * MINUTEN,
        position: { karte: "riverton.aussen" },
        protokoll: [],
        gegenstaende: [],
        karten: [],
        kosmetik: [],
        funde: [],
      }) as unknown as Abenteuerstand;
    const name = tSpiel("figur.slick.name");
    expect(zielruhe(stand(3), daten, ablaeufe)).toBe(tSpiel("ruht.person", { name, um: 7 }));
    expect(zielruhe(stand(12), daten, ablaeufe)).toBeNull();
  });

  it("nennt die verfolgte Quest, wenn nur ihr Ziel schläft (Céleste, N77)", () => {
    const quest = quests.quests.find((q) => q.kennung === "portDelacroix.wiederaufbau");
    const titel = tSpiel(quest?.titel ?? "");
    const satz = tSpiel("ruht.quest", { titel, wann: tSpiel("ruht.morgen") });
    const stand = (stunde: number, verfolgteQuest: string | null) =>
      ({
        // „Was jetzt?“ meint das Brett im Zimmer; ein Ding schläft nie.
        dialogvariablen: { ersterAbendGesehen: true },
        quests: [
          { kennung: "portDelacroix.wiederaufbau", schritt: 1, angenommen: "", erledigt: null },
        ],
        verfolgteQuest,
        spieluhr: stunde * MINUTEN,
      }) as unknown as Abenteuerstand;
    expect(zielruhe(stand(23, quest?.kennung ?? ""), daten, ablaeufe)).toBe(satz);
    expect(zielruhe(stand(12, quest?.kennung ?? ""), daten, ablaeufe)).toBeNull();
    expect(zielruhe(stand(23, null), daten, ablaeufe)).toBeNull();
  });
});
