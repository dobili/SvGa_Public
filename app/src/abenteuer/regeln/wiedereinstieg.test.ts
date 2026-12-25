/** Tests der Erinnerung nach einer Pause (regeln/wiedereinstieg.ts, 20.11.2026). */
import { describe, expect, it } from "vitest";
import type { Questdaten } from "../daten/laden";
import type { Abenteuerstand, Queststand } from "../schnittstelle/spielstand";
import { abenteuerstandAus, leererAbenteuerstand } from "./spielstand";
import { erinnerungNachPause, erinnerungsquest, PAUSE_MS, rueckblickFuer } from "./wiedereinstieg";
import questdaten from "../../../../inhalte/abenteuer/quests.json";
import textDe from "../../../../inhalte/abenteuer/texte/de.json";
import textEn from "../../../../inhalte/abenteuer/texte/en.json";

const JETZT = new Date("2026-11-20T18:00:00Z");
const ZWEI_TAGE = new Date(JETZT.getTime() - 2 * PAUSE_MS).toISOString();
const EINE_STUNDE = new Date(JETZT.getTime() - PAUSE_MS / 24).toISOString();

/** Kleine Questdaten: Hauptquest mit zwei Schritten, Nebenquest mit einem. */
const QUESTS = [
  {
    kennung: "mapleFalls.ersterAbend",
    titel: "quest.ersterAbend.titel",
    haupt: true,
    schritte: [{ text: "quest.ersterAbend.schritt1" }, { text: "quest.ersterAbend.schritt2" }],
  },
  {
    kennung: "mapleFalls.samsDame",
    titel: "quest.samsDame.titel",
    haupt: false,
    schritte: [{ text: "quest.samsDame.schritt1" }],
  },
] as unknown as readonly Questdaten[];

function quest(kennung: string, schritt: number, angenommen: string): Queststand {
  return { kennung, schritt, erledigt: false, angenommen, erledigtAm: null };
}

function stand(quests: Queststand[], zuletzt?: string): Abenteuerstand {
  const s = { ...leererAbenteuerstand(JETZT, "Kim", 600, false), quests };
  return zuletzt ? { ...s, zuletztGespielt: zuletzt } : s;
}

const BEIDE = [
  quest("mapleFalls.ersterAbend", 1, "2026-11-18T10:00:00Z"),
  quest("mapleFalls.samsDame", 0, "2026-11-18T11:00:00Z"),
];

describe("erinnerungNachPause", () => {
  it("erinnert nach zwei Tagen an die Hauptquest und ihren nächsten Schritt", () => {
    expect(erinnerungNachPause(stand(BEIDE, ZWEI_TAGE), QUESTS, JETZT)).toEqual({
      titel: "quest.ersterAbend.titel",
      schritt: "quest.ersterAbend.schritt2",
      rueckblick: { text: "wiedereinstieg.quest.mapleFalls.ersterAbend", von: "ambrose" },
    });
  });

  it("schweigt nach kurzer Pause und in alten Ständen ohne Zeitstempel", () => {
    expect(erinnerungNachPause(stand(BEIDE, EINE_STUNDE), QUESTS, JETZT)).toBeNull();
    expect(erinnerungNachPause(stand(BEIDE), QUESTS, JETZT)).toBeNull();
  });

  it("schweigt ohne laufende Aufgabe", () => {
    expect(erinnerungNachPause(stand([], ZWEI_TAGE), QUESTS, JETZT)).toBeNull();
  });
});

describe("erinnerungsquest", () => {
  it("nimmt die verfolgte Quest vor der Hauptquest", () => {
    const s = { ...stand(BEIDE), verfolgteQuest: "mapleFalls.samsDame" };
    expect(erinnerungsquest(s, QUESTS)?.kennung).toBe("mapleFalls.samsDame");
  });

  it("der Zeitstempel übersteht das Laden des Spielstands", () => {
    const geladen = abenteuerstandAus(JSON.parse(JSON.stringify(stand(BEIDE, ZWEI_TAGE))));
    expect(geladen?.zuletztGespielt).toBe(ZWEI_TAGE);
  });
});

describe("rueckblickFuer", () => {
  const mit = (kennung: string, variablen: Record<string, boolean> = {}) => ({
    ...stand([quest(kennung, 0, "2026-11-18T10:00:00Z")]),
    dialogvariablen: variablen,
  });
  const HAUPT = questdaten.quests.filter((q) => "haupt" in q && q.haupt);
  const DORT = {
    ambroseErwachtGesehen: true,
    mamaFotoGesehen: true,
    ankunftSiliconBayGesehen: true,
    ankunftSummitGesehen: true,
  };
  const echte = HAUPT as unknown as readonly Questdaten[];

  it("jede Hauptquest hat in beiden Sprachen einen Rückblick mit höchstens zwei Sätzen", () => {
    expect(HAUPT.length).toBeGreaterThan(15);
    const staende: Record<string, boolean>[] = [{}, DORT];
    for (const { kennung, variablen } of HAUPT.flatMap((q) =>
      staende.map((variablen) => ({ ...q, variablen })),
    ))
      for (const texte of [textDe, textEn] as Record<string, string>[]) {
        const text = texte[rueckblickFuer(mit(kennung, variablen), echte)?.text ?? ""];
        expect(text, kennung).toBeTruthy();
        expect((text ?? "").match(/[.!?](?=\s|$)/g)?.length, kennung).toBeLessThanOrEqual(2);
        // Passt zu jedem Schritt und jeder Pause: keine Zeitangabe.
        expect(text, kennung).not.toMatch(/gestern|heute|morgen|yesterday|today|tomorrow/i);
      }
  });

  it("nennt keinen Ort, an dem man noch nicht war, und kein gelüftetes Geheimnis", () => {
    const schluessel = (k: string, v = {}) =>
      rueckblickFuer(mit(k, v), echte)?.text.split(".").pop();
    expect(schluessel("siliconBay.akademie")).toBe("unterwegs");
    expect(schluessel("siliconBay.akademie", DORT)).toBe("akademie");
    expect(schluessel("summitCity.endspiel")).toBe("unterwegs");
    expect(schluessel("ironwood.mamasFinale", DORT)).toBe("erzaehlt");
    expect(schluessel("mapleFalls.dasBrett", DORT)).toBe("wach");
  });

  it("Ambrose spricht nur, wenn er da ist", () => {
    expect(rueckblickFuer(mit("mapleFalls.einzug"), echte)?.von).toBe("erzaehler");
    expect(rueckblickFuer(mit("riverton.parkclub"), echte)?.von).toBe("ambrose");
    const stumm = mit("summitCity.endspiel", { tiefpunktGesehen: true });
    expect(rueckblickFuer(stumm, echte)).toBeNull();
    const versoehnt = { tiefpunktGesehen: true, ambroseSprichtWieder: true };
    expect(rueckblickFuer(mit("summitCity.endspiel", versoehnt), echte)?.von).toBe("ambrose");
    expect(
      rueckblickFuer(mit("crossroads.treffpunkt", { ...versoehnt, abschiedGesehen: true }), echte),
    ).toBeNull();
  });
});
