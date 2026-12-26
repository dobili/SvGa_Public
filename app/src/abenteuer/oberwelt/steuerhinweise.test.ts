/** Tests der einmaligen Hinweise zur Steuerung (oberwelt/steuerhinweise.ts, 20.11.2026). */
import { describe, expect, it } from "vitest";
import { leererAbenteuerstand } from "../regeln/spielstand";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import {
  faelligerHinweis,
  GELESEN_MS,
  gelesen,
  hakeAb,
  hinweisvariable,
  type Hinweislage,
} from "./steuerhinweise";

/** Ein neues Spiel, vor dem Dachboden. */
const NEU = leererAbenteuerstand(new Date("2026-11-20T05:00:00Z"), "Mia", 600, false);
/** Dasselbe nach der ersten Partie auf dem Dachboden: Ab da gibt es Tagebuch und Menü (26.12.2026). */
const LEER = {
  ...NEU,
  dialogvariablen: { ...NEU.dialogvariablen, ersteLektionBesprochen: true },
};
const FREI: Hinweislage = { frei: true, erinnerung: false, aktionSichtbar: false };
/** Freie Welt, im Tagebuch eine Aufgabe mit Pfeil. */
const MIT_PFEIL: Hinweislage = { ...FREI, pfeilImTagebuch: true };
const QUEST = {
  kennung: "mapleFalls.ankunft",
  schritt: 0,
  erledigt: false,
  angenommen: "2026-11-20T05:00:00Z",
  erledigtAm: null,
};

/** Hakt der Reihe nach ab, was fällig ist, und gibt die Folge zurück. */
function folge(stand: Abenteuerstand, lage: Hinweislage): string[] {
  const gezeigt: string[] = [];
  let s = stand;
  for (let h = faelligerHinweis(s, lage); h !== null; h = faelligerHinweis(s, lage)) {
    gezeigt.push(h);
    s = hakeAb(s, h);
  }
  return gezeigt;
}

describe("faelligerHinweis", () => {
  it("schweigt, solange die Welt nicht frei ist", () => {
    expect(faelligerHinweis(LEER, { ...FREI, frei: false })).toBeNull();
  });

  it("nennt zuerst das Steuerkreuz und danach nichts ohne Aktionsknopf und Quest", () => {
    expect(folge(LEER, FREI)).toEqual(["steuerkreuz"]);
  });

  it("erklärt den Aktionsknopf, sobald er erscheint", () => {
    expect(folge(LEER, { ...FREI, aktionSichtbar: true })).toEqual(["steuerkreuz", "aktion"]);
  });

  it("zeigt Tagebuch und Menü erst mit der ersten Quest, nie in einer Erinnerung", () => {
    const mitQuest = { ...LEER, quests: [QUEST] };
    expect(folge(mitQuest, MIT_PFEIL)).toEqual(["steuerkreuz", "tagebuch", "menue"]);
    expect(folge(mitQuest, { ...MIT_PFEIL, erinnerung: true })).toEqual(["steuerkreuz"]);
  });

  it("erklärt vor dem Dachboden nur Joystick und Aktionsknopf (erste halbe Stunde, 26.12.2026)", () => {
    const mitQuest = { ...NEU, quests: [QUEST] };
    const amKarton = { ...MIT_PFEIL, aktionSichtbar: true };
    expect(folge(mitQuest, amKarton)).toEqual(["steuerkreuz", "aktion"]);
  });

  it("lässt keinen Hinweis ausfallen: Nach dem Dachboden und in Akt 2 kommen alle nach", () => {
    const vorher = hakeAb(hakeAb({ ...NEU, quests: [QUEST] }, "steuerkreuz"), "aktion");
    const danach = {
      ...vorher,
      dialogvariablen: { ...vorher.dialogvariablen, ersteLektionBesprochen: true },
    };
    expect(folge(danach, MIT_PFEIL)).toEqual(["tagebuch", "menue"]);
    // Ein Stand aus Akt 2 ohne diese Variable (Simulation, alte Stände) bekommt sie trotzdem.
    const akt2 = { ...vorher, handlung: { ...vorher.handlung, akt: 2 } };
    expect(folge(akt2, { ...MIT_PFEIL, draussen: true })).toEqual(["tagebuch", "menue", "rennen"]);
  });

  it("schweigt zum Pfeil, solange im Tagebuch keiner steht, und holt es nach (22.12.2026)", () => {
    const luecke = { ...LEER, quests: [{ ...QUEST, erledigt: true }] };
    expect(folge(luecke, FREI)).toEqual(["steuerkreuz", "menue"]);
    const spaeter = hakeAb(hakeAb(luecke, "steuerkreuz"), "menue");
    expect(faelligerHinweis(spaeter, MIT_PFEIL)).toBe("tagebuch");
  });

  it("erklärt das Rennen zuletzt, erst ab Akt 2 und nur draußen (21.11.2026)", () => {
    const mitQuest = { ...LEER, quests: [QUEST] };
    const akt2 = { ...mitQuest, handlung: { ...mitQuest.handlung, akt: 2 } };
    const draussen = { ...MIT_PFEIL, draussen: true };
    expect(folge(akt2, draussen)).toEqual(["steuerkreuz", "tagebuch", "menue", "rennen"]);
    expect(folge(mitQuest, draussen)).toEqual(["steuerkreuz", "tagebuch", "menue"]);
    expect(folge(akt2, MIT_PFEIL)).toEqual(["steuerkreuz", "tagebuch", "menue"]);
  });

  describe("Warten in der Nacht (23.12.2026)", () => {
    const VORHER = ["steuerkreuz", "tagebuch", "menue"];
    const um = (
      stunde: number,
      variablen: Record<string, boolean> = { clubBeigetreten: true },
    ) => ({
      ...LEER,
      quests: [QUEST],
      spieluhr: (24 + stunde) * 60,
      dialogvariablen: { ...LEER.dialogvariablen, ...variablen },
    });

    it("kommt zwischen 23 und 7 Uhr, einmal, gleich nach dem Steuerkreuz", () => {
      for (const stunde of [23, 0, 3, 6]) {
        expect(folge(um(stunde), MIT_PFEIL)).toEqual([
          "steuerkreuz",
          "warten",
          "tagebuch",
          "menue",
        ]);
      }
    });

    it("schweigt am Tag, abends, vor dem Beitritt, in Erinnerungen und solange die Welt nicht frei ist", () => {
      for (const stunde of [7, 12, 22]) expect(folge(um(stunde), MIT_PFEIL)).toEqual(VORHER);
      expect(folge(um(3, {}), MIT_PFEIL)).toEqual(VORHER);
      expect(folge(um(3), { ...MIT_PFEIL, erinnerung: true })).toEqual(["steuerkreuz"]);
      expect(folge(um(3), { ...MIT_PFEIL, frei: false })).toEqual([]);
    });

    it("kommt auch in einem alten Spielstand, der die übrigen Hinweise schon kennt", () => {
      const alt = { clubBeigetreten: true, hinweisSteuerkreuz: true, hinweisAktion: true };
      const stand = um(3, { ...alt, hinweisTagebuch: true, hinweisMenue: true });
      expect(folge(stand, { ...MIT_PFEIL, aktionSichtbar: true })).toEqual(["warten"]);
    });
  });

  it("merkt sich jeden Hinweis in einer Dialogvariablen", () => {
    expect(hinweisvariable("tagebuch")).toBe("hinweisTagebuch");
    expect(hakeAb(LEER, "menue").dialogvariablen["hinweisMenue"]).toBe(true);
  });
});

describe("gelesen (S1, 11.12.2026: Joystick-Hinweis zweimal)", () => {
  it("ab GELESEN_MS gilt ein unterbrochener Hinweis als gelesen, kürzer nicht", () => {
    expect(gelesen(1000, 1000 + GELESEN_MS)).toBe(true);
    expect(gelesen(1000, 1000 + GELESEN_MS - 1)).toBe(false);
  });
});
