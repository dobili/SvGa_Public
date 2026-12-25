/**
 * Tests für partiestart.ts: Bauernvorgabe ändert die Startstellung und zählt als gespielt, die
 * Verbrauchskarte wird abgezogen, Position und laufende Partie stehen im Stand (R24, R26); die
 * Kartenregel des Neuen Spiels+ kürzt das Deck.
 */
import { describe, expect, it } from "vitest";
import begegnungen from "../../../../inhalte/abenteuer/begegnungen.json";
import karten from "../../../../inhalte/abenteuer/karten.json";
import { GRUNDSTELLUNG } from "../anbindung/partiestart";
import { leererAbenteuerstand } from "../regeln/spielstand";
import type { Gegnerprofil } from "../schnittstelle/gegnerprofil";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partieauftrag } from "../schnittstelle/partie";
import { vorgabeMoeglich } from "../regeln/karten";
import { partiestart } from "./partiestart";

const SORTEN = karten.karten as unknown as readonly Kartensorte[];
const JETZT = new Date("2026-11-10T11:00:00Z");
const PROFIL: Gegnerprofil = {
  kennung: "mapleFalls.jo",
  name: "figur.jo.name",
  rolle: "strasse",
  portraet: "portraets/jo.webp",
  staerke: { art: "aktuell", versatz: 0 },
  gewichte: {},
  stil: "angreifer",
  eroeffnung: { art: "frei" },
  steckbrief: [],
};
const AUFTRAG: Partieauftrag = {
  kennung: "mapleFalls.jo#1",
  begegnung: "mapleFalls.jo",
  profil: PROFIL,
  zustand: { haeufigkeitsfaktor: 1, grund: null, analysiert: false, ueberheblich: 1 },
  staerke: {
    zielElo: 800,
    stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
    haeufigkeit: 1,
  },
  farbe: "black",
  format: { art: "partie" },
  startstellung: { art: "grundstellung" },
  deck: { karten: [] },
  kartenErlaubt: true,
  zaehltFuerApp: true,
  uhr: null,
};
const STAND = {
  ...leererAbenteuerstand(JETZT, "Kim", null, false),
  karten: [{ kennung: "bauernvorgabe", anzahl: 1, erhalten: JETZT.toISOString() }],
};
const POSITION = { karte: "mapleFalls.aussen", x: 3, y: 4, richtung: "unten" as const };

describe("partiestart", () => {
  it("Bauernvorgabe: Startstellung ohne Bauern f2 des Gegners, Karte verbraucht und gespielt", () => {
    const r = partiestart(STAND, AUFTRAG, ["bauernvorgabe"], [], SORTEN, POSITION);
    expect(r.auftrag.startstellung).toEqual({
      art: "fen",
      fen: GRUNDSTELLUNG.replace("PPPPPPPP", "PPPPP1PP"),
    });
    expect(r.auftrag.deck).toEqual({ karten: ["bauernvorgabe"] });
    expect(r.stand.karten).toEqual([]);
    expect(r.stand.partiekarten?.gespielt).toEqual([
      { kennung: "bauernvorgabe", stufe: "stark", halbzug: 0 },
    ]);
    expect(r.stand.partiekarten?.deck).toEqual([]);
    expect(r.stand.laufendePartie).toBe("mapleFalls.jo#1");
    expect(r.stand.position).toEqual(POSITION);
  });

  it("Vorgabe im Stellungsduell: Die Stellung bleibt, die Karte bleibt im Besitz", () => {
    // Abb. 1.21 bei Jo im Skatepark; bis zum 25.12.2026 stand stattdessen die Grundstellung da.
    const fen = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
    const duell: Partieauftrag = {
      ...AUFTRAG,
      format: { art: "stellungsduell", zuege: 10, mindestvorteil: 1 },
      startstellung: { art: "fen", fen },
    };
    const r = partiestart(STAND, duell, ["bauernvorgabe"], [], SORTEN, POSITION);
    expect(r.auftrag.startstellung).toEqual({ art: "fen", fen });
    expect(r.auftrag.deck).toEqual({ karten: [] });
    expect(r.stand.karten).toEqual(STAND.karten);
    expect(r.stand.partiekarten?.gespielt).toEqual([]);
    expect(r.stand.partiekarten?.deck).toEqual([]);
  });

  it("alle Begegnungen: keine Vorgabe ersetzt eine fremde Startstellung (R24)", () => {
    const vorgaben = SORTEN.filter((s) => s.wirkung.art === "vorgabe").map((s) => s.kennung);
    expect(vorgaben.length).toBeGreaterThan(1);
    const besitz = vorgaben.map((kennung) => ({ kennung, anzahl: 1, erhalten: "" }));
    let gesperrt = 0;
    for (const b of begegnungen.begegnungen) {
      const teil = { format: b.format, startstellung: b.startstellung };
      const auftrag = { ...AUFTRAG, ...teil } as unknown as Partieauftrag;
      const grund = b.startstellung.art === "grundstellung" && b.format.art === "partie";
      expect(vorgabeMoeglich(auftrag), b.kennung).toBe(grund);
      for (const v of vorgaben) {
        const r = partiestart({ ...STAND, karten: besitz }, auftrag, [v], [], SORTEN, POSITION);
        const gespielt = r.stand.partiekarten?.gespielt.length;
        expect(gespielt, `${b.kennung} ${v}`).toBe(grund ? 1 : 0);
        if (!grund) expect(r.auftrag.startstellung, b.kennung).toEqual(b.startstellung);
      }
      if (!grund && b.kartenErlaubt) gesperrt += 1;
    }
    // Die Fälle der Kartenprobe: Abbildung, Vorrat, Eröffnung (dazu eine Partie aus einer FEN).
    expect(gesperrt).toBeGreaterThanOrEqual(20);
  });

  it("ohne Deck bleibt alles wie in der Begegnung", () => {
    const r = partiestart(STAND, AUFTRAG, [], [], SORTEN, POSITION);
    expect(r.auftrag.startstellung).toEqual({ art: "grundstellung" });
    expect(r.stand.karten).toEqual(STAND.karten);
    expect(r.stand.partiekarten?.gespielt).toEqual([]);
  });

  it("Neues Spiel+ ohne Karten: Deck leer, freie Karten der Begegnung bleiben", () => {
    const ohne = {
      ...STAND,
      handlung: { ...STAND.handlung, durchlauf: 2, kartenregel: "ohneKarten" as const },
    };
    const frei = { ...AUFTRAG, freieKarten: ["mentorzug"] };
    const r = partiestart(ohne, frei, ["fingerzeig"], [], SORTEN, POSITION);
    expect(r.auftrag.deck).toEqual({ karten: [] });
    expect(r.stand.partiekarten?.deck).toEqual(["mentorzug"]);
  });

  it("Bot der App ohne Karte vorher: zählt in der Zeitklasse der Uhr auch für die App (A2)", () => {
    const tom: Partieauftrag = {
      ...AUFTRAG,
      kennung: "herausforderer.tom#1",
      begegnung: "herausforderer.tom",
      profil: { ...PROFIL, kennung: "herausforderer.tom", staerke: { art: "bot", bot: "tom" } },
      uhr: { sekunden: 600, zuschlag: 0 },
    };
    const r = partiestart(STAND, tom, [], [], SORTEN, POSITION);
    expect(r.stand.laufendeWertung?.appKlasse).toBe("rapid");
    expect(r.auftrag.appWertung).toBe(true);
    // Mit Bauernvorgabe nicht, Story-Gegner nie.
    const vorgabe = partiestart(STAND, tom, ["bauernvorgabe"], [], SORTEN, POSITION);
    expect(vorgabe.stand.laufendeWertung?.appKlasse).toBeUndefined();
    expect(vorgabe.auftrag.appWertung).toBeUndefined();
    expect(
      partiestart(STAND, AUFTRAG, [], [], SORTEN, POSITION).auftrag.appWertung,
    ).toBeUndefined();
  });
});
