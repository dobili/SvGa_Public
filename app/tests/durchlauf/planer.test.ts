/**
 * Kreiserkennung des Planers (planer.ts, merkeDurchgang): Geht der Spieler ohne Fortschritt in
 * den Quests immer wieder durch denselben Ausgang, gilt er als gesperrt, auch wenn sich der übrige
 * Stand bei jedem Durchgang ändert (Übergangsdialoge, Zielpfeile). Warum: Der eilige Spieler
 * pendelte 162-mal zwischen Felsbogen und Desert Springs (20.11.2026).
 */
import { describe, expect, it } from "vitest";
import { leererAbenteuerstand } from "../../src/abenteuer/regeln/spielstand";
import { Planer, type Ziel } from "./planer";
import { ladeSpieldaten } from "./welt";

const AUSGANG = "wegDelacroixDesert.felsbogen.weiterDesert";

describe("Kreiserkennung des Planers", () => {
  it("sperrt einen Ausgang nach vielen Durchgängen im selben Queststand", () => {
    const planer = new Planer(ladeSpieldaten());
    const grund = leererAbenteuerstand(new Date(0), "Kim", null, false);
    for (let i = 0; i < 25; i++) {
      // Jeder Durchgang ändert eine Dialogvariable, wie ein Übergangsdialog es tut.
      const stand = { ...grund, dialogvariablen: { ...grund.dialogvariablen, durchgang: i } };
      planer.merkeDurchgang(stand, "wegDelacroixDesert.felsbogen", "weiterDesert");
    }
    const spaeter = { ...grund, dialogvariablen: { ...grund.dialogvariablen, durchgang: 99 } };
    expect(planer.gesperrteAusgaenge(spaeter).has(AUSGANG)).toBe(true);
  });

  it("sperrt nicht bei wenigen Durchgängen (Umsehen im Ort: rein und raus)", () => {
    const planer = new Planer(ladeSpieldaten());
    const grund = leererAbenteuerstand(new Date(0), "Kim", null, false);
    for (let i = 0; i < 6; i++) {
      const stand = { ...grund, dialogvariablen: { ...grund.dialogvariablen, durchgang: i } };
      planer.merkeDurchgang(stand, "wegDelacroixDesert.felsbogen", "weiterDesert");
    }
    expect(planer.gesperrteAusgaenge(grund).has(AUSGANG)).toBe(false);
  });
});

describe("Reihenfolge der Hinweise", () => {
  it("laufende Nebenquests vor dem Beginn des Epilogs (Mira wartet auf den Brief)", () => {
    const daten = ladeSpieldaten();
    const planer = new Planer(daten);
    const grund = leererAbenteuerstand(new Date(0), "Kim", null, false);
    const quest = (kennung: string, schritt: number, erledigt: boolean) => ({
      kennung,
      schritt,
      erledigt,
      angenommen: "2026-11-20T10:00:00.000Z",
      erledigtAm: erledigt ? "2026-11-20T11:00:00.000Z" : null,
    });
    const haupt = daten.quests.filter((q) => q.haupt && q.kennung !== "mapleFalls.epilog");
    const stand = {
      ...grund,
      position: { karte: "desertSprings.aussen", x: 10, y: 10, richtung: "unten" as const },
      quests: [
        ...haupt.map((q) => quest(q.kennung, 0, q.kennung !== "desertSprings.versoehnung")),
        quest("desertSprings.brief", 0, false),
      ].map((q) => (q.kennung === "desertSprings.versoehnung" ? { ...q, schritt: 4 } : q)),
    };
    const hinweise = (
      planer as unknown as { hinweise: (s: typeof stand, a: string) => { grund: string }[] }
    ).hinweise(stand, "rest");
    const gruende = hinweise.map((h) => h.grund);
    const neben = gruende.indexOf("Zielhinweis Nebenquest");
    const epilog = gruende.indexOf("Beginn von mapleFalls.epilog");
    expect(neben).toBeGreaterThanOrEqual(0);
    expect(epilog).toBeGreaterThan(neben);
  });
});

describe("Sturer Spieler (DURCHLAUF_NUR_HAUPTQUEST)", () => {
  it("geht nach Akt 3 gleich zum Beginn der nächsten Hauptquest statt sich umzusehen", () => {
    // Ab Akt 4 sah sich der Lauf erst in Desert Springs und Port Delacroix um und folgte
    // Nebenquests; der sture Spieler soll zum Diner (summitCity.endspiel, 1.12.2026).
    const daten = ladeSpieldaten();
    const grund = leererAbenteuerstand(new Date(0), "Kim", null, false);
    const quest = (kennung: string, erledigt: boolean) => ({
      kennung,
      schritt: 0,
      erledigt,
      angenommen: "2026-11-20T10:00:00.000Z",
      erledigtAm: erledigt ? "2026-11-20T11:00:00.000Z" : null,
    });
    const namen = daten.quests.filter((q) => q.haupt).map((q) => q.kennung);
    const bisher = namen.slice(0, namen.indexOf("desertSprings.versoehnung") + 1);
    const stand = {
      ...grund,
      position: { karte: "desertSprings.antiquariat", x: 5, y: 5, richtung: "unten" as const },
      besuchteOrte: ["mapleFalls", "cedarCreek", "riverton", "ironwood", "siliconBay"].concat([
        "portDelacroix",
        "desertSprings",
      ]),
      quests: [...bisher.map((k) => quest(k, true)), quest("siliconBay.fehlendeSeite", false)],
    };
    const stur = new Planer(daten, true).naechstes(stand);
    const sonst = new Planer(daten).naechstes(stand);
    expect(stur?.grund).toBe("Beginn von summitCity.endspiel");
    expect(sonst?.grund).not.toBe("Beginn von summitCity.endspiel");
    // Mit dem Hinweis „Was jetzt?“ im Tagebuch folgt auch der gewöhnliche Spieler dem Pfeil zum
    // Diner, über den Highway statt mit dem Zug zurück (Akt-4-Lauf, 10.12.2026).
    const mitHinweis = {
      ...stand,
      dialogvariablen: Object.fromEntries(
        ["ersterAbendGesehen", "ersteNachtGesehen", "junoGetroffen", "clubBeigetreten"].map((v) => [
          v,
          true,
        ]),
      ),
    };
    const gefolgt = new Planer(daten).naechstes(mitHinweis);
    expect(gefolgt?.grund).toBe("Was jetzt?");
    expect(gefolgt?.karte).toBe("wegDesertSummit.diner");
  });
});

describe("Pendeln zwischen Nebenquests (Theo und Wärterhaus, 11.12.2026)", () => {
  it("ein im eigenen Ort erschöpftes Ziel gilt auch unterwegs als erschöpft", () => {
    const planer = new Planer(ladeSpieldaten());
    const grund = leererAbenteuerstand(new Date(0), "Kim", null, false);
    const auf = (karte: string) => ({
      ...grund,
      position: { karte, x: 10, y: 10, richtung: "unten" as const },
      quests: [
        {
          kennung: "siliconBay.kellerclub",
          schritt: 0,
          erledigt: false,
          angenommen: "2026-12-11T08:00:00.000Z",
          erledigtAm: null,
        },
      ],
    });
    const innen = planer as unknown as {
      hinweise: (s: unknown, a: string) => Ziel[];
      frei: (k: string, h: number) => boolean;
    };
    const theo = (karte: string) =>
      innen.hinweise(auf(karte), "rest").find((z) => z.name === "theoKeller") as Ziel;
    // Fünf vergebliche Versuche in Silicon Bay (Theo nachts fort).
    for (let i = 0; i < 5; i++) planer.merke(theo("siliconBay.aussen"));
    const unterwegs = theo("wegIronwoodSilicon.glasbruecke");
    expect(innen.frei(unterwegs.schluessel, 5)).toBe(true);
    expect(innen.frei(unterwegs.heim ?? "", 5)).toBe(false);
  });
});
