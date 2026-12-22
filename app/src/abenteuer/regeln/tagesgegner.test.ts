/**
 * Tests zum Gegner des Tages (regeln/tagesgegner.ts, Auftrag G, 5.12.2026): Auswahl nach dem
 * Kalendertag, Stärke (Geschichte + 300, höchstens Wertung + 200), Preis nur einmal je Tag, und
 * gegen die Spieldaten: jeder Kandidat ist ein Gegner mit Figur, die nach dem Abspann noch dasteht.
 * Regel: Kapitel 12, Trainingsmethodik (regelmäßig gegen stärkere Gegner spielen).
 */
import { describe, expect, it } from "vitest";
import gegnerdatei from "../../../../inhalte/abenteuer/gegner.json";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import ortedatei from "../../../../inhalte/abenteuer/orte.json";
import tagesablaufdatei from "../../../../inhalte/abenteuer/tagesablaeufe.json";
import { leererAbenteuerstand } from "./spielstand";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { POST_GAME_AUFSCHLAG, zielElo } from "./gegnerstaerke";
import {
  TAGESDIALOG,
  TAGESGEGNER_ABSTAND,
  TAGESGEGNER_KANDIDATEN,
  TAGESPREIS_KARTEN,
  TAGESPREIS_MUENZEN,
  TAGESVARIABLEN,
  ansprechenAmTag,
  begegnungDesTages,
  gegnerDerTagespartie,
  gegnerDesTages,
  herausforderungOffen,
  oeffnetHerausforderung,
  staerkeDesTages,
  standNachTagespartie,
  tagDesGeraets,
  tagespreis,
  zielDesTages,
} from "./tagesgegner";

const NACH_DEM_ABSPANN = { abschiedGesehen: true, epilogGesehen: true };
const TAG = "2026-12-05";
const MORGEN = "2026-12-06";
const ABEND = new Date(2026, 11, 5, 21, 30);

/** Ein Stand nach dem Abspann mit Wertung 1000 (E und A). */
function stand(variablen: Abenteuerstand["dialogvariablen"] = NACH_DEM_ABSPANN): Abenteuerstand {
  const leer = leererAbenteuerstand(new Date(2026, 10, 1), "Kim", 1000, true);
  return { ...leer, dialogvariablen: variablen };
}

describe("Auswahl nach dem Kalendertag", () => {
  it("ist am selben Tag immer derselbe, an zwei Tagen hintereinander nie", () => {
    expect(gegnerDesTages(TAG)).toBe(gegnerDesTages(TAG));
    let tag = new Date(2026, 0, 1);
    for (let i = 0; i < 400; i++) {
      const morgen = new Date(tag.getFullYear(), tag.getMonth(), tag.getDate() + 1);
      expect(gegnerDesTages(tagDesGeraets(morgen))).not.toBe(gegnerDesTages(tagDesGeraets(tag)));
      tag = morgen;
    }
  });

  it("kommt in so vielen Tagen, wie es Kandidaten gibt, an jedem einmal vorbei", () => {
    const start = new Date(2026, 11, 1);
    const gesehen = new Set(
      TAGESGEGNER_KANDIDATEN.map((_, i) =>
        gegnerDesTages(tagDesGeraets(new Date(2026, 11, start.getDate() + i))),
      ),
    );
    expect(gesehen.size).toBe(TAGESGEGNER_KANDIDATEN.length);
  });

  it("nimmt den Kalendertag des Geräts (Ortszeit), auch über den Monatswechsel", () => {
    expect(tagDesGeraets(new Date(2026, 11, 5, 23, 59))).toBe(TAG);
    expect(tagDesGeraets(new Date(2026, 11, 6, 0, 1))).toBe(MORGEN);
    expect(tagDesGeraets(new Date(2027, 0, 1))).toBe("2027-01-01");
    expect(gegnerDesTages("1970-01-01")).toBe(TAGESGEGNER_KANDIDATEN[0]);
  });

  it("öffnet die Herausforderung nur nach dem Abspann, beim heutigen Gegner und bis zum Sieg", () => {
    const heute = gegnerDesTages(TAG);
    const andere = TAGESGEGNER_KANDIDATEN.find((g) => g !== heute);
    expect(oeffnetHerausforderung(heute, NACH_DEM_ABSPANN, TAG)).toBe(true);
    expect(oeffnetHerausforderung(heute, {}, TAG)).toBe(false);
    expect(oeffnetHerausforderung(andere, NACH_DEM_ABSPANN, TAG)).toBe(false);
    const besiegt = { ...NACH_DEM_ABSPANN, [TAGESVARIABLEN.siegAm]: TAG };
    expect(oeffnetHerausforderung(heute, besiegt, TAG)).toBe(false);
    expect(herausforderungOffen(besiegt, MORGEN)).toBe(true);
  });

  it("„Erst etwas anderes“: einmal der eigene Dialog, danach wieder die Herausforderung", () => {
    const heute = gegnerDesTages(TAG);
    const vertagt = { ...NACH_DEM_ABSPANN, [TAGESVARIABLEN.vertagt]: TAG };
    const einmal = ansprechenAmTag(heute, vertagt, TAG);
    expect(einmal).toEqual({ dialog: null, variablen: { [TAGESVARIABLEN.vertagt]: "" } });
    const wieder = ansprechenAmTag(heute, { ...vertagt, ...einmal.variablen }, TAG);
    expect(wieder.dialog).toBe(TAGESDIALOG);
    expect(wieder.variablen[TAGESVARIABLEN.figur]).toBe(heute.split(".")[1]);
  });
});

describe("Stärke des Gegners des Tages", () => {
  const wertung = { aktuell: 1000, eingang: 1000 };

  it("legt 300 auf die Stärke der Geschichte, aber höchstens Wertung + 200", () => {
    // Skater Jo spielt in der Geschichte A − 100: 900 + 300 = 1200 = Deckel.
    expect(zielDesTages({ staerke: { art: "aktuell", versatz: -100 } }, wertung)).toBe(1200);
    // Rosa (A − 50): 950 + 300 = 1250 → gedeckelt.
    expect(zielDesTages({ staerke: { art: "aktuell", versatz: -50 } }, wertung)).toBe(1200);
    // Ein schwacher Gegner (A − 400) bleibt unter dem Deckel: 600 + 300.
    expect(zielDesTages({ staerke: { art: "aktuell", versatz: -400 } }, wertung)).toBe(900);
  });

  it("deckelt auch Clubchefs, die in der Geschichte weit über dem Leser spielen", () => {
    const ward = { staerke: { art: "eingang", versatz: 640 } } as const;
    expect(zielElo(ward.staerke, wertung) + POST_GAME_AUFSCHLAG).toBeGreaterThan(1200);
    expect(zielDesTages(ward, wertung)).toBe(1000 + TAGESGEGNER_ABSTAND);
    const staerke = staerkeDesTages(ward, wertung);
    expect(staerke.zielElo).toBe(1200);
    expect(staerke.stufenJePhase.mittelspiel).toBe(4);
  });

  it("rechnet ohne Wertung mit der Annahme für Einsteiger", () => {
    const ohne = { aktuell: null, eingang: null };
    expect(zielDesTages({ staerke: { art: "aktuell", versatz: 0 } }, ohne)).toBe(600 + 200);
  });
});

describe("Preis nur einmal je Tag", () => {
  it("gibt beim ersten Sieg Münzen oder eine Karte und merkt den Tag", () => {
    const mitMuenzen = standNachTagespartie(stand(), "sieg", ABEND, 0.1);
    expect(mitMuenzen.muenzen).toBe(TAGESPREIS_MUENZEN);
    expect(mitMuenzen.dialogvariablen).toMatchObject({
      [TAGESVARIABLEN.siegAm]: TAG,
      [TAGESVARIABLEN.ausgang]: "sieg",
      [TAGESVARIABLEN.muenzen]: TAGESPREIS_MUENZEN,
      [TAGESVARIABLEN.karte]: "",
    });
    const mitKarte = standNachTagespartie(stand(), "sieg", ABEND, 0.5);
    expect(mitKarte.muenzen).toBe(0);
    expect(mitKarte.karten).toEqual([
      { kennung: TAGESPREIS_KARTEN[0], anzahl: 1, erhalten: ABEND.toISOString() },
    ]);
    expect(mitKarte.dialogvariablen[TAGESVARIABLEN.karte]).toBe(TAGESPREIS_KARTEN[0]);
  });

  it("gibt beim zweiten Sieg am selben Tag nichts, am nächsten Tag wieder", () => {
    const erster = standNachTagespartie(stand(), "sieg", ABEND, 0.1);
    const zweiter = standNachTagespartie(erster, "sieg", ABEND, 0.1);
    expect(zweiter.muenzen).toBe(TAGESPREIS_MUENZEN);
    expect(zweiter.dialogvariablen[TAGESVARIABLEN.muenzen]).toBe(0);
    const morgen = standNachTagespartie(erster, "sieg", new Date(2026, 11, 6, 9), 0.1);
    expect(morgen.muenzen).toBe(2 * TAGESPREIS_MUENZEN);
    expect(morgen.dialogvariablen[TAGESVARIABLEN.siegAm]).toBe(MORGEN);
  });

  it("gibt bei Remis und Niederlage keinen Preis und lässt den Tag offen", () => {
    for (const ausgang of ["remis", "niederlage", "abgebrochen"]) {
      const danach = standNachTagespartie(stand(), ausgang, ABEND, 0.1);
      expect(danach.muenzen).toBe(0);
      expect(danach.dialogvariablen[TAGESVARIABLEN.ausgang]).toBe(ausgang);
      expect(herausforderungOffen(danach.dialogvariablen, TAG)).toBe(true);
    }
  });

  it("wählt jede Preiskarte, und jede ist eine Verbrauchskarte aus karten.json", () => {
    const karten = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const preis = tagespreis(i / 100);
      if (preis.art === "karte") karten.add(preis.karte);
    }
    expect([...karten].sort()).toEqual([...TAGESPREIS_KARTEN].sort());
    for (const kennung of TAGESPREIS_KARTEN) {
      expect(kartendatei.karten.find((k) => k.kennung === kennung)?.art).toBe("verbrauch");
    }
  });
});

describe("Kandidaten gegen die Spieldaten", () => {
  const figuren = ortedatei.orte.flatMap((o) => o.figuren) as readonly {
    readonly kennung: string;
    readonly gegner?: string;
    readonly wenn?: string;
  }[];
  const ablaeufe = tagesablaufdatei.figuren as Record<string, { readonly ort?: string }>;
  /**
   * Bedingungen, die nach dem Abspann sicher gelten: Die Versöhnung kommt vor Akt 4, und das Ende von
   * Akt 1 bleibt wahr (Coach Delgado fehlt zu Hause nur, während das Team in Cedar Creek spielt).
   */
  const GILT_NACH_DEM_ABSPANN = new Set([
    "versoehnungGesehen",
    "nicht nachtImLesesaal oder nadelCedarCreek > 0 oder endeAkt1Gesehen",
  ]);

  it.each(TAGESGEGNER_KANDIDATEN)("%s steht nach dem Abspann noch in seinem Ort", (gegner) => {
    expect(gegnerdatei.gegner.some((g) => g.kennung === gegner)).toBe(true);
    const figur = figuren.find((f) => f.kennung === gegner);
    expect(figur?.gegner).toBe(gegner);
    const wenn = figur?.wenn;
    if (wenn) expect(GILT_NACH_DEM_ABSPANN.has(wenn)).toBe(true);
    const [ort, name] = gegner.split(".");
    expect(ablaeufe[name ?? ""]?.ort).toBe(ort);
  });

  it("die Kennung der Tagespartie trägt den Gegner hin und zurück", () => {
    const begegnung = begegnungDesTages("mapleFalls.coachDelgado");
    expect(gegnerDerTagespartie(begegnung)).toBe("mapleFalls.coachDelgado");
    expect(gegnerDerTagespartie("mapleFalls.clubkampf")).toBeNull();
  });
});
