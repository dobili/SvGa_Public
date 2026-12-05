/**
 * Tests der Tagespartie (oberwelt/tagespartie.ts) und ihres Rückwegs (regeln/rueckweg.ts): Der
 * Auftrag spielt gegen den Gegner des gemerkten Tages, ganze Partie mit Karten, gedeckelte Stärke;
 * der Rückweg protokolliert den Gegner, setzt keine Nadel und gibt den Preis nur beim ersten Sieg
 * des Tages. Regel: Kapitel 12, Trainingsmethodik (regelmäßig gegen stärkere Gegner spielen).
 */
import { describe, expect, it } from "vitest";
import gegnerdatei from "../../../../inhalte/abenteuer/gegner.json";
import type { Spieldaten } from "../daten/laden";
import { standNachPartie } from "../regeln/rueckweg";
import { leererAbenteuerstand } from "../regeln/spielstand";
import {
  TAGESGEGNER,
  TAGESGEGNER_ABSTAND,
  TAGESPREIS_MUENZEN,
  TAGESVARIABLEN,
  gegnerDesTages,
} from "../regeln/tagesgegner";
import type { Partieergebnis } from "../schnittstelle/partie";
import { auftragDesTages } from "./tagespartie";
import { mitTagesbrief } from "./useTagesbrief";

const TAG = "2026-12-05";
const ABEND = new Date(2026, 11, 5, 20, 0);
const DATEN = {
  gegner: gegnerdatei.gegner,
  karten: [],
  quests: [],
  begegnungen: [],
  orte: [{ kennung: "mapleFalls", club: { chef: "mapleFalls.coachDelgado" } }],
  runden: [],
} as unknown as Spieldaten;

const STAND = {
  ...leererAbenteuerstand(new Date(2026, 10, 1), "Kim", 1000, true),
  dialogvariablen: { abschiedGesehen: true, [TAGESVARIABLEN.heute]: TAG },
};

/** Ergebnis einer Tagespartie gegen den Gegner des Tages, beendet am Abend des 5.12. */
function ergebnis(ausgang: Partieergebnis["ausgang"]): Partieergebnis {
  return {
    kennung: `tagesgegner.${gegnerDesTages(TAG)}#x1`,
    appPartieId: "p",
    ausgang,
    ende: null,
    pgn: "",
    halbzuege: 60,
    sekunden: 900,
    gespielteKarten: [],
    ruecknahmen: 0,
    momente: [],
    kipppunkt: null,
    genauigkeit: null,
    geschaetzteStaerke: null,
    beendet: ABEND.toISOString(),
  };
}

describe("auftragDesTages", () => {
  it("spielt gegen den Gegner des gemerkten Tages, ganze Partie mit Karten", () => {
    // Kurz nach Mitternacht zählt noch der Tag, an dem der Leser angenommen hat.
    const auftrag = auftragDesTages(DATEN, STAND, new Date(2026, 11, 6, 0, 2), () => 0.1);
    expect(auftrag?.begegnung).toBe(`tagesgegner.${gegnerDesTages(TAG)}`);
    expect(auftrag?.profil.kennung).toBe(gegnerDesTages(TAG));
    expect(auftrag).toMatchObject({
      farbe: "white",
      format: { art: "partie" },
      startstellung: { art: "grundstellung" },
      kartenErlaubt: true,
      zaehltFuerApp: true,
      zeitwahl: true,
    });
    expect(auftrag?.staerke.zielElo).toBeLessThanOrEqual(1000 + TAGESGEGNER_ABSTAND);
  });

  it("gibt null, wenn der Gegner in den Spieldaten fehlt", () => {
    const ohne = { ...DATEN, gegner: [] } as unknown as Spieldaten;
    expect(auftragDesTages(ohne, STAND, ABEND)).toBeNull();
  });
});

describe("Rückweg der Tagespartie", () => {
  it("protokolliert den Gegner, ohne Nadel, und gibt beim ersten Sieg den Preis", () => {
    const r = standNachPartie(STAND, ergebnis("sieg"), DATEN, () => 0.1);
    expect(r.nadel).toBeNull();
    expect(r.stand.clubs).toEqual([]);
    expect(r.stand.protokoll.at(-1)).toMatchObject({ gegner: gegnerDesTages(TAG) });
    expect(r.stand.muenzen).toBe(TAGESPREIS_MUENZEN);
    expect(r.stand.dialogvariablen).toMatchObject({
      [TAGESVARIABLEN.ausgang]: "sieg",
      [TAGESVARIABLEN.siegAm]: TAG,
    });
    const zweiter = standNachPartie(r.stand, ergebnis("sieg"), DATEN, () => 0.1);
    expect(zweiter.stand.muenzen).toBe(TAGESPREIS_MUENZEN);
  });

  it("schreibt keine Variablen einer Begegnung", () => {
    const r = standNachPartie(STAND, ergebnis("niederlage"), DATEN, () => 0.1);
    const namen = Object.keys(r.stand.dialogvariablen);
    expect(namen.filter((n) => n.startsWith("ausgang"))).toEqual([TAGESVARIABLEN.ausgang]);
    expect(r.stand.laufendePartie).toBeNull();
  });
});

describe("Brief des Tages", () => {
  const nachEpilog = {
    ...STAND,
    dialogvariablen: { ...STAND.dialogvariablen, epilogGesehen: true },
  };

  it("meldet erst nach dem Epilog, einmal je Tag, und richtet den Pfeil aus", () => {
    expect(mitTagesbrief(STAND, ABEND)).toBeNull();
    const gemeldet = mitTagesbrief(nachEpilog, ABEND);
    expect(gemeldet?.verfolgteQuest).toBe(TAGESGEGNER);
    expect(gemeldet?.dialogvariablen[TAGESVARIABLEN.gemeldet]).toBe(TAG);
    expect(gemeldet && mitTagesbrief(gemeldet, ABEND)).toBeNull();
    expect(gemeldet && mitTagesbrief(gemeldet, new Date(2026, 11, 6, 9))).not.toBeNull();
  });

  it("lässt eine verfolgte Aufgabe in Ruhe und schweigt nach dem Sieg des Tages", () => {
    const mitQuest = {
      ...nachEpilog,
      quests: [{ kennung: "q", schritt: 0, erledigt: false, angenommen: "", erledigtAm: null }],
      verfolgteQuest: "q",
    };
    expect(mitTagesbrief(mitQuest, ABEND)?.verfolgteQuest).toBe("q");
    const besiegt = {
      ...nachEpilog,
      dialogvariablen: { ...nachEpilog.dialogvariablen, [TAGESVARIABLEN.siegAm]: TAG },
    };
    expect(mitTagesbrief(besiegt, ABEND)).toBeNull();
  });
});
