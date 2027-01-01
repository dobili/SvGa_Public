/** Tests der Seite am Ende eines Akts (regeln/aktseite.ts): wann sie kommt und was sie zählt. */
import { describe, expect, it } from "vitest";
import gegner from "../../../../inhalte/abenteuer/gegner.json";
import orte from "../../../../inhalte/abenteuer/orte.json";
import quests from "../../../../inhalte/abenteuer/quests.json";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import { abenteuerstandAus } from "../../speicher/abenteuerstandLesen";
import type { Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import {
  ABSPANNSEITE,
  aktbilanz,
  fertigeAkte,
  gesamtbilanz,
  mitAltenAktseiten,
  mitGezeigterAktseite,
  offeneAktseite,
  SCHLUSSSZENEN,
} from "./aktseite";
import { AKTQUESTS } from "./rueckblick";
import { leererAbenteuerstand } from "./spielstand";

const DATEN = {
  orte: orte.orte,
  quests: quests.quests,
  gegner: gegner.gegner,
} as unknown as Spieldaten;
const TAG = (tag: number) => `2026-12-0${tag}T12:00:00.000Z`;
const quest = (kennung: string, angenommen: string, erledigtAm: string | null) => ({
  kennung,
  schritt: 1,
  erledigt: erledigtAm !== null,
  angenommen,
  erledigtAm,
});
const letzte = (akt: number) => AKTQUESTS[akt - 1]?.at(-1) ?? "";

/** Akt 1 endet am 2., Akt 2 am 4. Dezember. */
const STAND: Abenteuerstand = {
  ...leererAbenteuerstand(new Date(TAG(1)), "Kim", 600, true),
  aktseiten: [{ akt: 1, gezeigt: TAG(2) }],
  quests: [
    quest(letzte(1), TAG(1), TAG(2)),
    quest("mapleFalls.limo", TAG(1), TAG(1)),
    quest("cedarCreek.trockner", TAG(1), TAG(3)),
    quest("riverton.schuppen", TAG(3), null),
    quest(letzte(2), TAG(3), TAG(4)),
  ],
  besuchteOrte: [
    "mapleFalls",
    "wegMapleCedar",
    "kuerbishof",
    "cedarCreek",
    "wegCedarRiverton",
    "riverton",
    "erinnerungLondon",
    "ironwood",
    "steinbruch",
  ],
  clubs: ["mapleFalls", "cedarCreek", "riverton"].map((kennung) => ({
    kennung,
    nadel: "gold" as const,
    aufgabenreihe: true,
    versuche: 1,
  })),
  runden: ["mapleFalls.reiheSam", "riverton.reiheRay"].map((kennung, i) => ({
    kennung,
    bestanden: true,
    versuche: 1,
    punkte: 5 + i,
    moeglich: 8,
  })),
  funde: [
    { kennung: "a", gefunden: TAG(1) },
    { kennung: "b", gefunden: TAG(3) },
    { kennung: "c", gefunden: TAG(4) },
  ],
  spielzeitSekunden: 7200,
};
/** Derselbe Spieler, als Akt 1 gerade zu Ende war. */
const ENDE_AKT1: Abenteuerstand = {
  ...STAND,
  aktseiten: [],
  quests: [...STAND.quests.slice(0, 2), quest("cedarCreek.trockner", TAG(1), null)],
  besuchteOrte: STAND.besuchteOrte.slice(0, 4),
  clubs: STAND.clubs.slice(0, 2),
  runden: STAND.runden.slice(0, 1),
  funde: STAND.funde.slice(0, 1),
};
const werte = (stand: Abenteuerstand, akt: number) =>
  Object.fromEntries(
    aktbilanz(stand, DATEN, akt).zahlen.map((z) => [
      z.name,
      z.von === undefined ? z.wert : [z.wert, z.von],
    ]),
  );

describe("Seite am Ende eines Akts", () => {
  it("kommt je Akt genau einmal, in der Reihenfolge der Akte", () => {
    const beide = { ...STAND, aktseiten: [] };
    expect(fertigeAkte(beide, DATEN)).toEqual([1, 2]);
    expect(offeneAktseite(beide, DATEN)).toBe(1);
    const eins = mitGezeigterAktseite(beide, 1, new Date(TAG(2)));
    expect(offeneAktseite(eins, DATEN)).toBe(2);
    const zwei = mitGezeigterAktseite(eins, 2, new Date(TAG(4)));
    expect(offeneAktseite(zwei, DATEN)).toBeNull();
    expect(mitGezeigterAktseite(eins, 1, new Date(TAG(5)))).toBe(eins);
  });

  it("jede Schlussszene steht in genau einer Hauptquest ihres Akts", () => {
    for (const [i, szene] of SCHLUSSSZENEN.entries()) {
      const mit = DATEN.quests.filter((q) =>
        q.schritte.some((s) => s.wirkungen?.some((w) => w.art === "szene" && w.szene === szene)),
      );
      expect(mit.map((q) => q.kennung)).toEqual([letzte(i + 1)]);
    }
  });

  it("Akt 3 endet am Bahnhof, auch wenn die Quest bis zum Highway weiterläuft", () => {
    const versoehnung = DATEN.quests.find((q) => q.kennung === letzte(3));
    const bahnhof = (versoehnung?.schritte.length ?? 0) - 1;
    const mit = (schritt: number) => ({
      ...STAND,
      aktseiten: [1, 2].map((akt) => ({ akt, gezeigt: TAG(4) })),
      quests: [{ ...quest(letzte(3), TAG(5), null), schritt }],
    });
    expect(offeneAktseite(mit(bahnhof - 1), DATEN)).toBeNull();
    expect(offeneAktseite(mit(bahnhof), DATEN)).toBe(3);
  });

  it("zeigt älteren Ständen nichts rückwirkend, aber das nächste Aktende", () => {
    const alt: Abenteuerstand = { ...STAND };
    delete (alt as { aktseiten?: unknown }).aktseiten;
    expect(offeneAktseite(alt, DATEN)).toBeNull();
    const uebernommen = mitAltenAktseiten(alt, DATEN, new Date(TAG(5)));
    expect(uebernommen.aktseiten).toEqual([
      { akt: 1, gezeigt: TAG(2) },
      { akt: 2, gezeigt: TAG(4) },
    ]);
    const weiter = {
      ...uebernommen,
      quests: [...uebernommen.quests, quest(letzte(3), TAG(5), TAG(6))],
    };
    expect(offeneAktseite(weiter, DATEN)).toBe(3);
    expect(mitAltenAktseiten(STAND, DATEN, new Date(TAG(5)))).toBe(STAND);
  });

  it("nach Akt 4 kommt erst der Epilog, dann bleibt der Abspann offen, bis er geschlossen ist", () => {
    const abschied = {
      ...STAND,
      quests: [...STAND.quests, ...[3, 4].map((akt) => quest(letzte(akt), TAG(5), TAG(6)))],
      aktseiten: [1, 2, 3].map((akt) => ({ akt, gezeigt: TAG(5) })),
    };
    expect(offeneAktseite(abschied, DATEN)).toBeNull();
    const nachEpilog = (stand: Abenteuerstand): Abenteuerstand => ({
      ...stand,
      dialogvariablen: { ...stand.dialogvariablen, epilogGesehen: true },
    });
    const ende = nachEpilog(abschied);
    expect(offeneAktseite(ende, DATEN)).toBe(ABSPANNSEITE);
    const alles = mitGezeigterAktseite(ende, ABSPANNSEITE, new Date(TAG(6)));
    expect(offeneAktseite(alles, DATEN)).toBeNull();
    // Älterer Stand ohne Liste: vor dem Epilog kommt der Abspann nach ihm, danach gilt er als gesehen.
    const alt: Abenteuerstand = { ...abschied };
    delete (alt as { aktseiten?: unknown }).aktseiten;
    const vorEpilog = mitAltenAktseiten(alt, DATEN, new Date(TAG(7)));
    expect(offeneAktseite(vorEpilog, DATEN)).toBeNull();
    expect(offeneAktseite(nachEpilog(vorEpilog), DATEN)).toBe(ABSPANNSEITE);
    const danach = mitAltenAktseiten(nachEpilog(alt), DATEN, new Date(TAG(7)));
    expect(offeneAktseite(danach, DATEN)).toBeNull();
  });

  it("zählt für den Glückwunsch das ganze Spiel", () => {
    expect(gesamtbilanz(STAND)).toMatchObject({
      nadeln: 3,
      partien: 0,
      aufgaben: 11,
      funde: 3,
      spielzeitSekunden: 7200,
    });
  });

  it("Neues Spiel+: mitgenommene Funde zählen in Akt 1 nicht als neu", () => {
    const zweiter = { ...ENDE_AKT1, begonnen: TAG(3), funde: STAND.funde };
    expect(werte(zweiter, 1).funde).toBe(2);
    expect(werte({ ...zweiter, begonnen: TAG(5) }, 1).funde).toBeUndefined();
  });

  it("zählt Orte, Nadeln und Aufgaben nicht doppelt, wenn man vor dem Aktende weiter reiste", () => {
    // Riverton war vor dem Schlussgespräch in Cedar Creek schon besucht und gewonnen.
    const voraus = {
      ...ENDE_AKT1,
      besuchteOrte: STAND.besuchteOrte.slice(0, 6),
      clubs: STAND.clubs,
    };
    expect(werte(voraus, 1).nadeln).toBe(3);
    const nach = mitGezeigterAktseite(voraus, 1, new Date(TAG(2)));
    const akt2 = { ...STAND, aktseiten: nach.aktseiten ?? [] };
    // Die Aufgaben in Riverton löste er erst in Akt 2: Sie zählen dort.
    expect(werte(akt2, 2)).toMatchObject({ aufgaben: 6, funde: 2 });
    expect(werte(akt2, 2).nadeln).toBeUndefined();
    expect(aktbilanz(akt2, DATEN, 2).route.map((s) => s.kennung)).toEqual([
      "cedarCreek",
      "ironwood",
    ]);
  });

  it("übersteht Speichern und Laden; ein beschädigtes Feld bricht nichts", () => {
    const gelesen = (roh: unknown) => abenteuerstandAus(JSON.parse(JSON.stringify(roh)))?.aktseiten;
    expect(gelesen(STAND)).toEqual(STAND.aktseiten);
    const mitZahlen = mitGezeigterAktseite(STAND, 2, new Date(TAG(4)));
    expect(gelesen(mitZahlen)).toEqual(mitZahlen.aktseiten);
    expect(gelesen({ ...STAND, aktseiten: ["x", 2, { akt: 2, gezeigt: "g" }] })).toEqual([
      { akt: 2, gezeigt: "g" },
    ]);
    expect(gelesen({ ...STAND, aktseiten: "kaputt" })).toBeUndefined();
  });

  it("zählt nur, was in den Akt gehört, und lässt Zahlen mit 0 weg", () => {
    expect(werte(ENDE_AKT1, 1)).toEqual({
      nadeln: 2,
      aufgaben: 5,
      nebenaufgaben: [1, 2],
      funde: 1,
    });
    expect(werte(STAND, 2)).toEqual({ nadeln: 1, aufgaben: 6, nebenaufgaben: [1, 2], funde: 2 });
    const leer = { ...ENDE_AKT1, clubs: [], runden: [], funde: [] };
    expect(aktbilanz(leer, DATEN, 1).zahlen.map((z) => z.name)).toEqual(["nebenaufgaben"]);
  });

  it("zeichnet die Route vom Ziel des vorigen Akts an, Wege als Zahl, ohne Erinnerungen", () => {
    const stationen = aktbilanz(STAND, DATEN, 2).route;
    expect(stationen.map((s) => [s.kennung, s.wege])).toEqual([
      ["cedarCreek", 1],
      ["riverton", 0],
      ["ironwood", 1],
    ]);
    for (const s of stationen) expect((de as Record<string, string>)[s.name]).toBeTruthy();
  });
});
