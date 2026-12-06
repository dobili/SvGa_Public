/**
 * Tests des zweiten Durchlaufs (regeln/durchlauf.ts, Erweiterung L): Was beim neuen Durchlauf
 * bleibt und was neu beginnt, wann „Neues Spiel+“ möglich ist und wie geschenkte Karten im zweiten
 * Durchlauf zu Münzen werden. Dazu der Aufschlag R10 auf Partien und Aufgabenrunden und die Wahl
 * beim Start (Figur, Rivale, Kartenregel, 6.12.2026).
 */
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { postGameAufschlag } from "../oberwelt/auftraege";
import { POST_GAME_AUFSCHLAG, gerechneteStaerke } from "./gegnerstaerke";
import {
  HOECHSTER_AUFSCHLAG,
  KARTENERSATZ_MUENZEN,
  aufschlagImDurchlauf,
  durchlaufDes,
  geschenkImDurchlauf,
  geschenkeImDurchlauf,
  naechsterDurchlauf,
  neuesSpielPlusMoeglich,
  vorgabeDerWahl,
} from "./durchlauf";
import { STARTPOSITION, leererAbenteuerstand } from "./spielstand";

const BEGINN = new Date("2026-11-01T08:00:00.000Z");
const JETZT = new Date("2026-12-05T18:00:00.000Z");
const SORTEN = [
  { kennung: "fingerzeig", art: "dauerhaft" as const },
  { kennung: "zweiteChance", art: "verbrauch" as const },
];

/** Ein Stand nach dem Abspann mit Besitz, Fortschritt und Laufendem. */
function nachDemAbspann(): Abenteuerstand {
  const leer = leererAbenteuerstand(BEGINN, "Kim", 900, true, "heldin-0");
  return {
    ...leer,
    eingangswertung: 820,
    wertung: 1340,
    appWertungZuletzt: 1100,
    wertungPartien: 37,
    handlung: { akt: 5, szene: "akt4.epilog", liga: "silber", durchlauf: 1 },
    position: { karte: "mapleFalls.dachboden", x: 4, y: 5, richtung: "oben" },
    clubs: [{ kennung: "ironwood", nadel: "gold", aufgabenreihe: true, versuche: 2 }],
    quests: [{ kennung: "q", schritt: 3, erledigt: true, angenommen: "a", erledigtAm: "b" }],
    karten: [
      { kennung: "fingerzeig", anzahl: 1, erhalten: "x" },
      { kennung: "zweiteChance", anzahl: 3, erhalten: "y" },
    ],
    muenzen: 740,
    gegenstaende: ["fahrrad", "monatskarte"],
    funde: [{ kennung: "schluessel", gefunden: "z" }],
    besuchteOrte: ["mapleFalls", "riverton"],
    fragmente: { gefunden: [1, 2, 3] },
    vorratGenutzt: ["v1"],
    eintraege: [{ name: "besserWerden", geschrieben: "w" }],
    dialogvariablen: { abschiedGesehen: true, rivalin: true, schuppenOffen: true },
    spielzeitSekunden: 99_000,
    spieluhr: 12_000,
    verfolgteQuest: "q",
  };
}

describe("naechsterDurchlauf", () => {
  const alt = nachDemAbspann();
  const neu = naechsterDurchlauf(alt, JETZT);

  it("behält Name, Figur, Funde, Karten, Wertungen und Vorrat", () => {
    expect(neu.held).toEqual({ name: "Kim", figur: "heldin-0" });
    expect(neu.funde).toEqual(alt.funde);
    expect(neu.karten).toEqual(alt.karten);
    expect([neu.wertung, neu.eingangswertung, neu.appWertungZuletzt]).toEqual([1340, 820, 1100]);
    expect(neu.wertungPartien).toBe(37);
    expect(neu.vorratGenutzt).toEqual(["v1"]);
  });

  it("zählt den Durchlauf hoch und beginnt einen neuen Platz", () => {
    expect(neu.handlung).toEqual({
      akt: 1,
      szene: "akt1.start",
      liga: null,
      durchlauf: 2,
      kartenregel: "mitnehmen",
    });
    expect(neu.begonnen).toBe(JETZT.toISOString());
    expect(naechsterDurchlauf(neu, JETZT).handlung.durchlauf).toBe(3);
  });

  it("beginnt Handlung, Besitz der Geschichte und Münzen neu", () => {
    expect(neu.position).toEqual(STARTPOSITION);
    expect(neu.clubs).toEqual([]);
    expect(neu.quests).toEqual([]);
    expect(neu.muenzen).toBe(0);
    expect(neu.gegenstaende).toEqual([]);
    expect(neu.besuchteOrte).toEqual([]);
    expect(neu.fragmente.gefunden).toEqual([]);
    expect(neu.eintraege).toBeUndefined();
    expect(neu.spielzeitSekunden).toBe(0);
    expect(neu.spieluhr).toBeUndefined();
    expect(neu.verfolgteQuest).toBeUndefined();
  });

  it("nimmt von den Dialogvariablen nur Rivalin, Durchlauf und die Fundvariablen mit", () => {
    expect(neu.dialogvariablen).toEqual({
      rivalin: true,
      durchlauf: 2,
      gefundenSchluessel: true,
    });
    expect(neuesSpielPlusMoeglich(neu)).toBe(false);
  });
});

describe("neuesSpielPlusMoeglich und durchlaufDes", () => {
  it("erst nach dem Abschied", () => {
    expect(neuesSpielPlusMoeglich(nachDemAbspann())).toBe(true);
    expect(neuesSpielPlusMoeglich(leererAbenteuerstand(BEGINN, "Kim", null, false))).toBe(false);
    expect(neuesSpielPlusMoeglich(null)).toBe(false);
  });

  it("liest ältere oder kaputte Zahlen als ersten Durchlauf", () => {
    const stand = nachDemAbspann();
    expect(durchlaufDes(stand)).toBe(1);
    expect(durchlaufDes({ handlung: { ...stand.handlung, durchlauf: 0 } })).toBe(1);
    expect(durchlaufDes({ handlung: { ...stand.handlung, durchlauf: Number.NaN } })).toBe(1);
  });
});

describe("geschenkImDurchlauf", () => {
  const erster = nachDemAbspann();
  const zweiter = naechsterDurchlauf(erster, JETZT);
  const fingerzeig = { art: "karte" as const, karte: "fingerzeig" };

  it("ersetzt eine dauerhafte Karte im Besitz im zweiten Durchlauf durch Münzen", () => {
    expect(geschenkImDurchlauf(zweiter, fingerzeig, SORTEN)).toEqual({
      art: "muenzen",
      anzahl: KARTENERSATZ_MUENZEN,
    });
  });

  it("lässt den ersten Durchlauf, Verbrauchskarten und neue Karten unverändert", () => {
    expect(geschenkImDurchlauf(erster, fingerzeig, SORTEN)).toBe(fingerzeig);
    const chance = { art: "karte" as const, karte: "zweiteChance" };
    expect(geschenkImDurchlauf(zweiter, chance, SORTEN)).toBe(chance);
    const ohne = { ...zweiter, karten: [] };
    expect(geschenkImDurchlauf(ohne, fingerzeig, SORTEN)).toBe(fingerzeig);
    const muenzen = { art: "muenzen" as const, anzahl: 5 };
    expect(geschenkeImDurchlauf(zweiter, [muenzen], SORTEN)).toEqual([muenzen]);
  });
});

describe("Aufschlag R10", () => {
  it("gilt ab dem zweiten Durchlauf", () => {
    const erster = nachDemAbspann();
    expect(postGameAufschlag(erster)).toBe(0);
    expect(postGameAufschlag(naechsterDurchlauf(erster, JETZT))).toBe(POST_GAME_AUFSCHLAG);
  });

  it("steigt je Durchlauf um eine Stufe, höchstens um zwei", () => {
    const mit = (durchlauf: number) => ({ handlung: { ...nachDemAbspann().handlung, durchlauf } });
    expect([1, 2, 3, 4].map((d) => aufschlagImDurchlauf(mit(d)))).toEqual([
      0,
      POST_GAME_AUFSCHLAG,
      HOECHSTER_AUFSCHLAG,
      HOECHSTER_AUFSCHLAG,
    ]);
    expect(HOECHSTER_AUFSCHLAG).toBe(2 * POST_GAME_AUFSCHLAG);
  });

  it("macht einen Clubchef im zweiten Durchlauf eine Stufe stärker", () => {
    const profil = { staerke: { art: "eingang" as const, versatz: 220 } };
    const zustand = { haeufigkeitsfaktor: 1, ueberheblich: 1 };
    const wertung = { aktuell: 800, eingang: 800 };
    const erster = gerechneteStaerke(profil, zustand, wertung, 0);
    const zweiter = gerechneteStaerke(profil, zustand, wertung, POST_GAME_AUFSCHLAG);
    expect(zweiter.zielElo - erster.zielElo).toBe(POST_GAME_AUFSCHLAG);
    expect(zweiter.stufenJePhase.mittelspiel - erster.stufenJePhase.mittelspiel).toBe(1);
  });
});

describe("Wahl beim Neuen Spiel+", () => {
  const alt = nachDemAbspann();

  it("übernimmt ohne Wahl Figur, Rivalin und alle Karten", () => {
    expect(vorgabeDerWahl(alt)).toEqual({
      figur: "heldin-0",
      rivalin: true,
      kartenregel: "mitnehmen",
    });
    expect(naechsterDurchlauf(alt, JETZT).handlung.kartenregel).toBe("mitnehmen");
  });

  it("setzt Figur, Rivale und Kartenregel nach der Wahl", () => {
    const wahl = { figur: "held-0" as const, rivalin: false, kartenregel: "ohneKarten" as const };
    const neu = naechsterDurchlauf(alt, JETZT, wahl);
    expect(neu.held).toEqual({ name: "Kim", figur: "held-0" });
    expect(neu.dialogvariablen.rivalin).toBe(false);
    expect(neu.handlung.kartenregel).toBe("ohneKarten");
    expect(neu.karten).toEqual(alt.karten);
  });

  it("leert bei „neu sammeln“ den Kartenbesitz, Funde bleiben", () => {
    const neu = naechsterDurchlauf(alt, JETZT, {
      ...vorgabeDerWahl(alt),
      kartenregel: "neuSammeln",
    });
    expect(neu.karten).toEqual([]);
    expect(neu.funde).toEqual(alt.funde);
    expect(neu.muenzen).toBe(0);
  });
});
