/**
 * Tests der Kartenregel im neuen Durchlauf (regeln/kartenregel.ts, Neues Spiel+): Deckgröße je
 * Regel, Kürzen eines zu großen Decks und die Angaben für die Deckwahl; dazu der Partiestart, der
 * das Deck nach der Regel kürzt und freie Karten der Begegnung trotzdem dazulegt.
 */
import { describe, expect, it } from "vitest";
import { DECKGROESSE } from "../schnittstelle/karten";
import type { Kartenregel } from "../schnittstelle/spielstand";
import {
  DECKGROESSE_KNAPP,
  KARTENREGELN,
  clubkampfBekannt,
  deckNachKartenregel,
  deckgrenzeDes,
  deckwahlregel,
  kartenErlaubtIm,
} from "./kartenregel";

/** Ein Handlungsstand im zweiten Durchlauf mit Regel (ohne: erster Durchlauf). */
function mit(kartenregel?: Kartenregel) {
  const handlung = { akt: 1, szene: "akt1.start", liga: null, durchlauf: 2 };
  return { handlung: kartenregel ? { ...handlung, kartenregel } : handlung };
}

describe("deckgrenzeDes", () => {
  it("fünf ohne Regel, bei mitnehmen und neu sammeln; drei; null", () => {
    expect(deckgrenzeDes(mit())).toBe(DECKGROESSE);
    expect(KARTENREGELN.map((r) => deckgrenzeDes(mit(r)))).toEqual([
      DECKGROESSE,
      DECKGROESSE,
      DECKGROESSE_KNAPP,
      0,
    ]);
  });
});

describe("deckNachKartenregel und Deckwahl", () => {
  const deck = ["a", "b", "c", "d"];

  it("kürzt nur, was über der Grenze liegt", () => {
    expect(deckNachKartenregel(mit("hoechstensDrei"), deck)).toEqual(["a", "b", "c"]);
    expect(deckNachKartenregel(mit("ohneKarten"), deck)).toEqual([]);
    expect(deckNachKartenregel(mit("mitnehmen"), deck)).toBe(deck);
  });

  it("sperrt Karten nur, wo die Begegnung sie erlaubt und die Regel welche zulässt", () => {
    expect(kartenErlaubtIm(mit("ohneKarten"), true)).toBe(false);
    expect(kartenErlaubtIm(mit("hoechstensDrei"), false)).toBe(false);
    expect(deckwahlregel(mit("hoechstensDrei"), true)).toEqual({
      mitKarten: true,
      groesse: 3,
      clubkampfBekannt: true,
    });
    expect(deckwahlregel(mit(), true)).toEqual({
      mitKarten: true,
      groesse: DECKGROESSE,
      clubkampfBekannt: true,
    });
  });
});

describe("clubkampfBekannt (Prüfrunde 24.12.2026: kein Satz zu Gold vor der allerersten Partie)", () => {
  const erster = { handlung: { akt: 1, szene: "akt1.start", liga: null, durchlauf: 1 } };
  const club = (versuche: number) => ({
    ...erster,
    clubs: [{ kennung: "mapleFalls", nadel: null, aufgabenreihe: true, versuche }],
  });

  it("ist am Anfang unbekannt, auch mit bestandener Aufgabenreihe", () => {
    expect(clubkampfBekannt({ ...erster, clubs: [] })).toBe(false);
    expect(clubkampfBekannt(club(0), "clubmitglied")).toBe(false);
    expect(deckwahlregel(club(0), true, "strasse").clubkampfBekannt).toBe(false);
  });

  it("gilt vor dem ersten Clubkampf selbst, danach immer und im zweiten Durchlauf", () => {
    expect(clubkampfBekannt(club(0), "clubchef")).toBe(true);
    expect(clubkampfBekannt(club(1), "strasse")).toBe(true);
    expect(clubkampfBekannt(mit())).toBe(true);
  });
});
