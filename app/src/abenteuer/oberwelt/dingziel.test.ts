/** Tests für dingziel.ts: Dinge, an denen der Schritt weitergeht, beginnen in ihrer Nähe. */
import { describe, expect, it } from "vitest";
import type { Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import type { Ausloeser } from "./ausloeserebene";
import { dingBeimHelden, dingziele } from "./dingziel";

const quest = (kennung: string, haupt: boolean, schritt: object) => ({
  kennung,
  haupt,
  start: { art: "ort", karte: "o.raum" },
  schritte: [{ text: "t", ereignis: { art: "dialog", knoten: "d.k" }, ...schritt }],
});
const ziel = (objekt: string) => ({ ziel: { karte: "o.raum", objekt } });
const ding = (name: string, dazu: object = {}) => ({
  name,
  art: "gegenstand",
  dialog: `d.${name}`,
  ...dazu,
});
const daten = (quests: object[], ausloeser: object[]) =>
  ({
    quests,
    orte: [{ kennung: "o", figuren: [], ausloeser }],
    runden: [],
    begegnungen: [],
  }) as unknown as Spieldaten;
const stand = (quests: string[], dazu: object = {}) =>
  ({
    dialogvariablen: {},
    quests: quests.map((kennung) => ({ kennung, schritt: 0, angenommen: "", erledigt: null })),
    ...dazu,
  }) as unknown as Abenteuerstand;
const namen = (s: Abenteuerstand, d: Spieldaten, karte = "o.raum") =>
  dingziele(s, d, karte, "o").map((z) => z.figur);

describe("dingziele", () => {
  const HAUPT = daten([quest("h", true, ziel("grab"))], [ding("grab")]);

  it("das Ding des Hauptquestschritts, nur auf seiner Karte", () => {
    expect(namen(stand(["h"]), HAUPT)).toEqual(["grab"]);
    expect(namen(stand(["h"]), HAUPT, "o.flur")).toEqual([]);
  });

  it("einmal je Schritt", () => {
    expect(namen(stand(["h"], { ansprachen: ["h#0:grab"] }), HAUPT)).toEqual([]);
  });

  it("eine Nebenquest nur, wenn man sie verfolgt", () => {
    const neben = daten([quest("n", false, ziel("bank"))], [ding("bank")]);
    expect(namen(stand(["n"]), neben)).toEqual([]);
    expect(namen(stand(["n"], { verfolgteQuest: "n" }), neben)).toEqual(["bank"]);
  });

  it("nicht bei ansprechen: false, Eingängen, Vorbeilauf, Übergängen und Figuren", () => {
    const aus = daten([quest("h", true, { ...ziel("x"), ansprechen: false })], [ding("x")]);
    expect(namen(stand(["h"]), aus)).toEqual([]);
    const andere = [
      ding("x", { hinein: "wahr" }),
      ding("x", { vorbei: { radius: 2, wenn: "a" } }),
      ding("x", { art: "uebergang" }),
      ding("y"),
    ];
    for (const a of andere) {
      expect(namen(stand(["h"]), daten([quest("h", true, ziel("x"))], [a]))).toEqual([]);
    }
  });
});

describe("dingBeimHelden", () => {
  const ZIEL = [{ figur: "werkbank", schluessel: "k" }];
  const BANK: Ausloeser[] = [{ name: "werkbank", typ: "ausloeser", x: 9, y: 5 }];
  const frei = () => true;

  it("bis zwei Felder, auch schräg", () => {
    expect(dingBeimHelden(ZIEL, BANK, { x: 11, y: 7 }, frei)?.figur).toBe("werkbank");
    expect(dingBeimHelden(ZIEL, BANK, { x: 9, y: 8 }, frei)).toBeNull();
  });

  it("nicht durch eine Wand, nicht an einer Figur gleichen Namens", () => {
    expect(dingBeimHelden(ZIEL, BANK, { x: 9, y: 7 }, (_, y) => y !== 6)).toBeNull();
    const figur: Ausloeser[] = [{ name: "werkbank", typ: "figur", x: 9, y: 5 }];
    expect(dingBeimHelden(ZIEL, figur, { x: 9, y: 6 }, frei)).toBeNull();
  });
});
