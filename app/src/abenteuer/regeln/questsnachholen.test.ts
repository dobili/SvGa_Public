/**
 * Tests zu schonEingetreten und dem Nachholen in werteEreignisAus (regeln/quests.ts): Ein Schritt,
 * dessen Runde oder Partie der Spieler schon vorher erledigt hat, zählt, sobald die Quest bei ihm
 * ankommt (Auftrag „Quests verfehlen“, 20.11.2026; der Aufschieber fand riverton.parkclub hängend
 * bei Schritt 4, wenn Tamsins Reihe vor dem Gespräch mit Slick gelöst war).
 */
import { describe, expect, it } from "vitest";
import questdatei from "../../../../inhalte/abenteuer/quests.json";
import type { Questdaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { schonEingetreten, werteEreignisAus } from "./quests";
import { leererAbenteuerstand } from "./spielstand";

const QUESTS = questdatei.quests as unknown as Questdaten[];
const JETZT = new Date("2026-11-20T20:00:00Z");
const START = leererAbenteuerstand(JETZT, "Kim", 800, true);
/** Schritt 3 von riverton.parkclub (Index 2): das Gespräch mit Slick. */
const BEI_SLICK = 2;

/** Stand mit riverton.parkclub vor dem Gespräch mit Slick und den gegebenen Runden. */
function standMit(runden: Abenteuerstand["runden"]): Abenteuerstand {
  return {
    ...START,
    runden,
    quests: [
      {
        kennung: "riverton.parkclub",
        schritt: BEI_SLICK,
        erledigt: false,
        angenommen: JETZT.toISOString(),
        erledigtAm: null,
      },
    ],
  };
}

const runde = (kennung: string, bestanden: boolean) => ({
  kennung,
  bestanden,
  versuche: 1,
  punkte: 5,
  moeglich: 6,
});

describe("Schritte, deren Ereignis schon eingetreten ist", () => {
  it("Tamsins Reihe vor Slick gelöst: nach Slick steht die Quest bei Rays Reihe", () => {
    const stand = standMit([runde("riverton.reiheTamsin", true)]);
    const q = werteEreignisAus(
      stand,
      QUESTS,
      { art: "dialog", knoten: "riverton-pavillon.slick" },
      JETZT,
    );
    expect(q.stand.quests[0]?.schritt).toBe(BEI_SLICK + 2);
    expect(q.fortgeschritten).toEqual(["riverton.parkclub"]);
  });

  it("nicht bestanden oder nie gespielt: die Quest wartet beim nächsten Schritt", () => {
    const stand = standMit([runde("riverton.reiheTamsin", false)]);
    const q = werteEreignisAus(
      stand,
      QUESTS,
      { art: "dialog", knoten: "riverton-pavillon.slick" },
      JETZT,
    );
    expect(q.stand.quests[0]?.schritt).toBe(BEI_SLICK + 1);
  });

  it("erkennt Runden und Partien mit passendem Ausgang", () => {
    const stand = {
      ...START,
      runden: [runde("riverton.reiheRay", true)],
      dialogvariablen: { ausgangRivertonClubkampf: "remis" },
    };
    expect(schonEingetreten({ art: "aufgaben", runde: "riverton.reiheRay" }, stand)).toBe(true);
    expect(
      schonEingetreten(
        { art: "partie", begegnung: "riverton.clubkampf", ausgang: ["sieg", "remis"] },
        stand,
      ),
    ).toBe(true);
    expect(
      schonEingetreten(
        { art: "partie", begegnung: "riverton.clubkampf", ausgang: ["sieg"] },
        stand,
      ),
    ).toBe(false);
    expect(schonEingetreten({ art: "dialog", knoten: "riverton-pavillon.slick" }, stand)).toBe(
      false,
    );
  });
});

describe("Dialogschritt mit Variable (Nachspiel S5, 8.12.2026)", () => {
  const epilog = {
    art: "dialog",
    knoten: "maple-falls-dachboden.epilog",
    variable: "epilogGesehen",
  } as const;

  it("zählt, sobald die Variable wahr ist, sonst nicht", () => {
    expect(schonEingetreten(epilog, { ...START, dialogvariablen: { epilogGesehen: true } })).toBe(
      true,
    );
    expect(schonEingetreten(epilog, START)).toBe(false);
  });

  it("die Epilog-Quest wird nach Lilys Teil beim Betreten des Zimmers erledigt", () => {
    const stand: Abenteuerstand = {
      ...START,
      dialogvariablen: { epilogGesehen: true },
      quests: [
        {
          kennung: "capitalArena.meisterschaft",
          schritt: 0,
          erledigt: true,
          angenommen: JETZT.toISOString(),
          erledigtAm: JETZT.toISOString(),
        },
      ],
    };
    const ergebnis = werteEreignisAus(
      stand,
      QUESTS,
      { art: "ort", karte: "mapleFalls.zimmer" },
      JETZT,
    );
    expect(ergebnis.stand.quests.find((q) => q.kennung === "mapleFalls.epilog")?.erledigt).toBe(
      true,
    );
  });
});

// Post nach dem Epilog (22.12.2026): Der Knoten eines Briefs beginnt die Quest auch, wenn der Besuch schon
// war („Da warst du schon“); sie blieb dann für immer offen.
describe("Briefe nach dem Epilog, deren Besuch schon war", () => {
  const BRIEFE = [
    ["ghostTown.postPruitt", "post_brief_pruitt", "steinAuftragGesehen"],
    ["desertSprings.postRivale", "post_brief_rivale", "kisteBegonnen"],
    ["ironwood.postTeague", "post_brief_teague", "saeckeBegonnen"],
    ["mapleFalls.postHector", "post_brief_hector", "pachtBegonnen"],
    ["wegRivertonIronwood.postTamsin", "post_brief_tamsin", "bitteKlopfenBegonnen"],
    ["siliconBay.postTheo", "post_brief_theo", "kellerclubBegonnen"],
  ] as const;

  it.each(BRIEFE)("%s ist gleich erledigt, wenn der Besuch schon war", (quest, knoten, merker) => {
    const lies = (dialogvariablen: Abenteuerstand["dialogvariablen"]) =>
      werteEreignisAus(
        { ...START, dialogvariablen },
        QUESTS.map((q) => ({ ...q, voraussetzung: [] })),
        { art: "dialog", knoten: `maple-falls-wohnzimmer.${knoten}` },
        JETZT,
      ).stand.quests.find((q) => q.kennung === quest);
    expect(lies({ [merker]: true })?.erledigt).toBe(true);
    expect(lies({})?.erledigt).toBe(false);
  });

  it("ein alter Spielstand mit hängender Quest löst sich beim Betreten einer Karte", () => {
    const haengt: Abenteuerstand = {
      ...START,
      dialogvariablen: { steinAuftragGesehen: true },
      quests: [
        {
          kennung: "ghostTown.postPruitt",
          schritt: 0,
          erledigt: false,
          angenommen: JETZT.toISOString(),
          erledigtAm: null,
        },
      ],
    };
    const ort = { art: "ort", karte: "ghostTown.aussen" } as const;
    expect(werteEreignisAus(haengt, QUESTS, ort, JETZT).erledigt).toEqual(["ghostTown.postPruitt"]);
    const offen = { ...haengt, dialogvariablen: {} };
    expect(werteEreignisAus(offen, QUESTS, ort, JETZT).erledigt).toEqual([]);
  });

  it("Brief vor dem Besuch: alles wie bisher, der Besuch erledigt die Quest genau einmal", () => {
    const melde = (stand: Abenteuerstand, knoten: string) =>
      werteEreignisAus(stand, QUESTS, { art: "dialog", knoten }, JETZT);
    const nachBrief = melde(START, "maple-falls-wohnzimmer.post_brief_pruitt");
    expect(nachBrief.begonnen).toEqual(["ghostTown.postPruitt"]);
    expect(nachBrief.erledigt).toEqual([]);
    // Der Knoten setzt seinen Merker, bevor die Oberwelt ihn meldet (beiKnoten in useDialogende.ts).
    const imSaloon = { ...nachBrief.stand, dialogvariablen: { steinAuftragGesehen: true } };
    const besuch = melde(imSaloon, "ghost-town-aussen.stein_auftrag");
    expect(besuch.erledigt).toEqual(["ghostTown.postPruitt"]);
    expect(besuch.begonnen).toEqual(["ghostTown.steinName"]);
    const danach = werteEreignisAus(
      besuch.stand,
      QUESTS,
      { art: "ort", karte: "ghostTown.saloon" },
      JETZT,
    );
    expect(danach.erledigt).toEqual([]);
  });

  it("die Belohnung eines hängenden Schritts kommt genau einmal", () => {
    const wirkung = { art: "muenzen", anzahl: 5 } as const;
    const quest = QUESTS.filter((q) => q.kennung === "ghostTown.postPruitt").map((q) => ({
      ...q,
      schritte: q.schritte.map((s) => ({ ...s, wirkungen: [wirkung] })),
    })) as unknown as Questdaten[];
    const stand: Abenteuerstand = {
      ...START,
      dialogvariablen: { steinAuftragGesehen: true },
      quests: [
        {
          kennung: "ghostTown.postPruitt",
          schritt: 0,
          erledigt: false,
          angenommen: JETZT.toISOString(),
          erledigtAm: null,
        },
      ],
    };
    const ort = { art: "ort", karte: "ghostTown.aussen" } as const;
    const erst = werteEreignisAus(stand, quest, ort, JETZT);
    expect(erst.wirkungen).toEqual([wirkung]);
    expect(werteEreignisAus(erst.stand, quest, ort, JETZT).wirkungen).toEqual([]);
    const besuch = { art: "dialog", knoten: "ghost-town-aussen.stein_auftrag" } as const;
    expect(werteEreignisAus(erst.stand, quest, besuch, JETZT).wirkungen).toEqual([]);
  });
});

// Nebenquests, deren einmaliges Gespräch vor dem Beginn möglich ist (questvorbei.py, 22.12.2026).
describe("Gespräche, die schon vor dem Beginn der Quest geführt wurden", () => {
  const beginne = (
    kennung: string,
    ereignis: Parameters<typeof werteEreignisAus>[2],
    dialogvariablen: Abenteuerstand["dialogvariablen"],
  ) => {
    const auswertung = werteEreignisAus({ ...START, dialogvariablen }, QUESTS, ereignis, JETZT);
    const quest = auswertung.stand.quests.find((q) => q.kennung === kennung);
    return { quest, wirkungen: auswertung.wirkungen };
  };
  const FINCH = "wegGhostCapital.finchJagd";
  const flohmarkt = { art: "dialog", knoten: "weg-maple-cedar.flohmarkt_karte" } as const;
  const KREIDE = "capitalArena.kreidespringer";
  const kreide1 = {
    art: "ort",
    karte: "wegRivertonIronwood.bruecke",
    ausloeser: "kreide1",
  } as const;

  it("Odettes König schon erhalten: die Finch-Jagd steht beim Meisterproblem", () => {
    expect(beginne(FINCH, flohmarkt, { finchKoenigErhalten: true }).quest?.schritt).toBe(1);
    expect(beginne(FINCH, flohmarkt, {}).quest?.schritt).toBe(0);
  });

  it("Meisterproblem gelöst und besprochen: gleich erledigt, mit den 50 Münzen", () => {
    const fertig = {
      finchKoenigErhalten: true,
      ausgangWegGhostCapitalMeisterproblem: "sieg",
      finchErledigt: true,
    };
    const { quest, wirkungen } = beginne(FINCH, flohmarkt, fertig);
    expect(quest?.erledigt).toBe(true);
    expect(wirkungen).toContainEqual({ art: "muenzen", anzahl: 50 });
  });

  it("Kreidenacht schon gespielt: der Kreidespringer verlangt Mos Gespräch nicht noch einmal", () => {
    const beide = { kreide5Gefunden: true, kreidenachtErledigt: true };
    expect(beginne(KREIDE, kreide1, beide).quest?.erledigt).toBe(true);
    // Mo noch nicht gesprochen: Die Quest wartet dort, ihr Gespräch geht nicht verloren.
    const offen = beginne(KREIDE, kreide1, { kreide5Gefunden: true }).quest;
    expect([offen?.schritt, offen?.erledigt]).toEqual([1, false]);
  });
});
