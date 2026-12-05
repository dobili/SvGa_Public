/**
 * Tests der Partien im Speicher (Format 2): ablegen, begrenzen, Auswertung schreiben, und das
 * Lesen aus Rohdaten mit beschädigten Einträgen. Dazu der Weg durch JSON wie bei der Sicherung.
 */
import { describe, expect, it } from "vitest";
import { FEHLERARTEN } from "../engine/fehlerart";
import { leserzug, neuePartie, ziehe, type Partie, type Partiezug } from "../spiel/partie";
import { leereDaten, wandleUm } from "./format";
import {
  legeAb,
  LEERER_SPIELSTAND,
  MAX_PARTIEN,
  mitLaufender,
  mitPartie,
  mitWerten,
  setzeWertungZurueck,
} from "./partien";
import { partieAus, spielstandAus } from "./partienLesen";
import { partieAusPgn } from "../spiel/pgnimport";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const JETZT = new Date("2026-10-15T10:00:00.000Z");
const MINUTE = 60_000;

function partie(id: string): Partie {
  const neu = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 2,
      uhr: { grundzeitMs: 15 * MINUTE, zuschlagMs: 10_000 },
      ruecknahmeErlaubt: true,
      abbildung: "1.26",
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 2, mittelspiel: 2, endspiel: 2 },
      gegner: "engine",
      bot: null,
      hilfen: { symbole: true, werkzeuge: true },
      gewertet: true,
    },
    id,
    JETZT.toISOString(),
  );
  if (!neu) throw new Error("nicht spielbar");
  const fehler: Partiezug = {
    san: "f6",
    von: "engine",
    quelle: "fehler",
    fehler: "ungenau",
    verlust: 0.8,
  };
  const mitZuegen = [leserzug("e4"), fehler, leserzug("Qh5+")].reduce<Partie | null>(
    (p, zug) => (p ? ziehe(p, zug) : null),
    neu,
  );
  if (!mitZuegen) throw new Error("Zug geht nicht");
  return mitZuegen;
}

function durchJson<T>(wert: T): unknown {
  return JSON.parse(JSON.stringify(wert));
}

describe("Spielstand", () => {
  it("legt beendete Partien vorne ab und gibt die laufende frei", () => {
    const p = partie("a");
    const stand = legeAb(mitLaufender(LEERER_SPIELSTAND, p), p);
    expect(stand.laufend).toBeNull();
    expect(stand.partien.map((e) => e.partie.id)).toEqual(["a"]);
    expect(legeAb(stand, partie("b")).partien.map((e) => e.partie.id)).toEqual(["b", "a"]);
  });

  it(`behält höchstens ${MAX_PARTIEN} Partien`, () => {
    let stand = LEERER_SPIELSTAND;
    for (let i = 0; i <= MAX_PARTIEN; i++) stand = legeAb(stand, partie(`p${i}`));
    expect(stand.partien).toHaveLength(MAX_PARTIEN);
    expect(stand.partien[0]?.partie.id).toBe(`p${MAX_PARTIEN}`);
  });

  it("eine beendete Partie wird nie wieder die laufende (Q12-2)", () => {
    const p = partie("a");
    const beendet = { ...p, ende: { art: "aufgabe", sieger: "black" } as const };
    const abgelegt = mitPartie(mitLaufender(LEERER_SPIELSTAND, p), beendet);
    expect(abgelegt.laufend).toBeNull();
    const danach = mitPartie(abgelegt, p);
    expect(danach).toBe(abgelegt);
    expect(danach.partien[0]?.partie.ende).not.toBeNull();
  });

  it("schreibt die Auswertung zur richtigen Partie", () => {
    const beste = ["e2e4", "g8f6", "d2d4", "e8f7"];
    const stand = mitWerten(
      legeAb(LEERER_SPIELSTAND, partie("a")),
      "a",
      [0.2, 0.3, 0.1, 1.5],
      beste,
    );
    expect(stand.partien[0]?.werte).toEqual([0.2, 0.3, 0.1, 1.5]);
    expect(stand.partien[0]?.beste).toEqual(beste);
  });
});

describe("Lesen aus Rohdaten", () => {
  it("eine Partie übersteht den Weg durch JSON unverändert", () => {
    const p = partie("a");
    expect(partieAus(durchJson(p))).toEqual(p);
  });

  it("Laufende und beendete Partie bleiben beim Einspielen erhalten", () => {
    const spiel = mitLaufender(
      mitWerten(legeAb(LEERER_SPIELSTAND, partie("a")), "a", [0, 1, 2, 3], ["a", "b", "c", ""]),
      partie("b"),
    );
    const daten = { ...leereDaten(JETZT), spiel };
    expect(wandleUm(durchJson(daten), JETZT)).toEqual({
      ok: true,
      daten,
      vonVersion: daten.schemaVersion,
    });
  });

  it("eine laufende Uhr steht nach dem Laden, mit der gespeicherten Restzeit", () => {
    const p = partie("a");
    const laufend = {
      ...p,
      uhr: { restMs: { white: 5 * MINUTE, black: 4 * MINUTE }, laeuft: "white", seitMs: 1 },
    };
    const geladen = partieAus(durchJson(laufend));
    expect(geladen?.uhr).toEqual({
      restMs: { white: 5 * MINUTE, black: 4 * MINUTE },
      laeuft: null,
      seitMs: 1,
    });
  });

  it("ein unpassender Zug kürzt die Partie vor ihm", () => {
    const roh = durchJson(partie("a")) as { zuege: { san: string }[] };
    const zweiter = roh.zuege[1];
    if (zweiter) zweiter.san = "Ke5";
    expect(partieAus(roh)?.zuege.map((z) => z.san)).toEqual(["e4"]);
  });

  it("verwirft Partien ohne spielbare Startstellung oder mit fremder Stufe", () => {
    const roh = durchJson(partie("a")) as { einstellung: Record<string, unknown> };
    expect(partieAus({ ...roh, einstellung: { ...roh.einstellung, stufe: 11 } })).toBeNull();
    expect(
      partieAus({
        ...roh,
        einstellung: { ...roh.einstellung, startFen: "8/8/8/8/8/8/8/8 w - - 0 1" },
      }),
    ).toBeNull();
  });

  it("Abstände (0.2.39) bleiben erhalten; ohne sie oder bei falscher Länge sind sie leer", () => {
    const mit = mitWerten(
      legeAb(LEERER_SPIELSTAND, partie("a")),
      "a",
      [0, 1, 2, 3],
      ["a", "b", "c", ""],
      [0.5, 0, 2, 0],
    );
    expect(spielstandAus(durchJson(mit)).partien[0]?.abstaende).toEqual([0.5, 0, 2, 0]);
    const ohne = mitWerten(
      legeAb(LEERER_SPIELSTAND, partie("a")),
      "a",
      [0, 1, 2, 3],
      ["a", "b", "c", ""],
    );
    expect(spielstandAus(durchJson(ohne)).partien[0]?.abstaende).toEqual([]);
    expect(spielstandAus(durchJson(ohne)).partien[0]?.werte).toEqual([0, 1, 2, 3]);
  });

  it("alte Auswertung: die Mattstellung ±10 wird beim Lesen zu ±100 (RV2, Befund 2)", () => {
    // Narrenmatt (Kapitel 0, Matt): bis 0.3.110 stand die Mattstellung als −10 im Speicher.
    const matt = partieAusPgn("1. f3 e5 2. g4 Qh4# 0-1", "white", "m", JETZT);
    if (!matt.ok) throw new Error("nicht eingelesen");
    const stand = mitWerten(
      legeAb(LEERER_SPIELSTAND, matt.partie),
      "m",
      [0.2, -0.5, -0.4, -10, -10],
      ["e2e4", "d2d4", "e2e4", "", ""],
    );
    expect(spielstandAus(durchJson(stand)).partien[0]?.werte).toEqual([0.2, -0.5, -0.4, -10, -100]);
  });

  it("Hauptvarianten (0.2.56) bleiben erhalten; bei falscher Länge oder Unsinn sind sie leer", () => {
    const varianten = [["e2e4", "e7e5"], ["g8f6"], ["d2d4", "d7d5", "c2c4"], []];
    const mit = mitWerten(
      legeAb(LEERER_SPIELSTAND, partie("a")),
      "a",
      [0, 1, 2, 3],
      ["a", "b", "c", ""],
      [],
      varianten,
    );
    expect(spielstandAus(durchJson(mit)).partien[0]?.varianten).toEqual(varianten);
    const kurz = mitWerten(
      legeAb(LEERER_SPIELSTAND, partie("a")),
      "a",
      [0, 1, 2, 3],
      ["a", "b", "c", ""],
      [],
      [["e2e4"]],
    );
    expect(spielstandAus(durchJson(kurz)).partien[0]?.varianten).toEqual([]);
    const roh = JSON.parse(JSON.stringify(mit)) as { partien: Record<string, unknown>[] };
    roh.partien[0] = { ...roh.partien[0], varianten: [[1], 2, 3, 4] };
    expect(spielstandAus(roh).partien[0]?.varianten).toEqual([]);
  });

  it("Werte, die nicht zur Partie passen, fallen weg", () => {
    const stand = mitWerten(legeAb(LEERER_SPIELSTAND, partie("a")), "a", [0], ["e2e4"]);
    expect(spielstandAus(durchJson(stand)).partien[0]?.werte).toEqual([]);
  });

  it("Abhakliste der Fehlerarten (0.2.60): ohne Angabe alle, sonst nur bekannte Arten", () => {
    const ohne = spielstandAus({ vorlieben: { stufe: 2 } });
    expect(ohne.vorlieben.erlaubteFehlerarten).toEqual(FEHLERARTEN);
    const mit = spielstandAus({
      vorlieben: { erlaubteFehlerarten: ["figurHaengen", "unsinn", "bauernraub"] },
    });
    expect(mit.vorlieben.erlaubteFehlerarten).toEqual(["figurHaengen", "bauernraub"]);
    const leer = spielstandAus({ vorlieben: { erlaubteFehlerarten: [] } });
    expect(leer.vorlieben.erlaubteFehlerarten).toEqual([]);
  });

  it("Blinde Flecken der eigenen Stufe (0.2.82): ohne Angabe keine, sonst nur bekannte", () => {
    expect(spielstandAus({ vorlieben: { stufe: 2 } }).vorlieben.blindeFlecken).toEqual([]);
    const mit = spielstandAus({ vorlieben: { blindeFlecken: ["rueckzug", "unsinn"] } });
    expect(mit.vorlieben.blindeFlecken).toEqual(["rueckzug"]);
  });

  it("Unsinn ergibt einen leeren Spielstand mit Standardvorlieben", () => {
    expect(spielstandAus("x")).toEqual(LEERER_SPIELSTAND);
    const stand = spielstandAus({
      laufend: 3,
      partien: [1, { partie: {} }],
      vorlieben: { stufe: 4 },
    });
    expect(stand.laufend).toBeNull();
    expect(stand.partien).toEqual([]);
    expect(stand.vorlieben.stufe).toBe(4);
    expect(stand.vorlieben.ruecknahmeErlaubt).toBe(true);
  });
});

describe("Wertung zurücksetzen (0.2.41)", () => {
  it("leert den Verlauf und macht alle Partien dauerhaft ungewertet", () => {
    const stand = {
      ...mitLaufender(legeAb(LEERER_SPIELSTAND, partie("alt")), partie("laufend")),
      wertung: [
        {
          partieId: "alt",
          zeit: "2026-10-17T08:00:00.000Z",
          gegner: 1500,
          ergebnis: 1 as const,
          wertung: 1516,
          phasen: { eroeffnung: 1500, mittelspiel: null, endspiel: null },
        },
      ],
    };
    const neu = setzeWertungZurueck(stand);
    expect(neu.wertung).toEqual([]);
    expect(neu.laufend?.einstellung.gewertet).toBe(false);
    expect(neu.partien.map((e) => e.partie.einstellung.gewertet)).toEqual([false]);
    expect(spielstandAus(durchJson(neu)).partien[0]?.partie.einstellung.gewertet).toBe(false);
  });
});
