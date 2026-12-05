/**
 * Tests der Übung „Stellung merken“ (Blindschach) an den Abbildungen des Buches: Fragenbau,
 * richtige Antworten, Stufen und die Figurenliste für Bildschirmleser.
 */
import { attacks } from "chessops/attacks";
import { parseSquare } from "chessops/util";
import { describe, expect, it } from "vitest";
import { figurenbuchstaben } from "../i18n/sprache";
import { ladeKapitel, stellungVon } from "../schach/buchabbildungen.testhilfe";
import { stellungAusFen } from "../schach/stellung";
import { buchstellungenAus } from "./buchstellungen";
import {
  figurenliste,
  figurkuerzel,
  FRAGEN_JE_STELLUNG,
  merkfragen,
  merkrunde,
  merksekunden,
  merkstufe,
  pruefeMerkantwort,
  type Merkfrage,
} from "./blindstellung";
import { festerZufall } from "./zufall";

const KAPITELZAHL = 13;
const stellungen = buchstellungenAus(Array.from({ length: KAPITELZAHL }, (_, i) => ladeKapitel(i)));
const RUNDE = 5;

function brettVon(fen: string) {
  const gelesen = stellungAusFen(fen);
  if (!gelesen.ok) throw new Error(gelesen.fehler);
  return gelesen.wert.brett;
}

/** Rechnet die Antwort einer Frage unabhängig vom Fragenbau nach. */
function nachgerechnet(fen: string, frage: Merkfrage): string {
  const brett = brettVon(fen);
  const feld = (name: string) => parseSquare(name) ?? -1;
  switch (frage.art) {
    case "figurAuf": {
      const figur = brett.get(feld(frage.feld));
      return figur ? figurkuerzel(figur) : "leer";
    }
    case "wo":
      return [...brett.occupied]
        .map((f) => ({ f, figur: brett.get(f) }))
        .filter(({ figur }) => figur && figurkuerzel(figur) === frage.figur)
        .map(({ f }) => ["a", "b", "c", "d", "e", "f", "g", "h"][f % 8] + String(Math.floor(f / 8) + 1))
        .join(",");
    case "angriff": {
      const figur = brett.get(feld(frage.von));
      if (!figur) return "?";
      return attacks(figur, feld(frage.von), brett.occupied).has(feld(frage.nach)) ? "ja" : "nein";
    }
    case "bauern":
      return String(brett.pawn.intersect(brett[frage.farbe === "w" ? "white" : "black"]).size());
  }
}

describe("Stellung merken", () => {
  it("Stufen nach Steinen und Merkzeit mit Grenzen", () => {
    expect(merkstufe(5)).toBe("leicht");
    expect(merkstufe(12)).toBe("mittel");
    expect(merkstufe(32)).toBe("schwer");
    expect(merksekunden(1)).toBe(6);
    expect(merksekunden(3)).toBe(7);
    expect(merksekunden(32)).toBe(30);
  });

  it("jede Frage an allen Buchstellungen hat die richtige Antwort unter ihren Optionen", () => {
    const zufall = festerZufall(7);
    let gezaehlt = 0;
    for (const buch of stellungen) {
      for (const frage of merkfragen(buch.stellung.brett, zufall)) {
        expect(frage.optionen).toContain(frage.antwort);
        expect(new Set(frage.optionen).size).toBe(frage.optionen.length);
        expect(nachgerechnet(buch.stellung.fen, frage)).toBe(frage.antwort);
        gezaehlt++;
      }
    }
    expect(gezaehlt).toBeGreaterThan(stellungen.length * 2);
  });

  it("eine Runde je Stufe: drei Fragen verschiedener Art, Stufe passt", () => {
    for (const stufe of ["leicht", "mittel", "schwer"] as const) {
      const runde = merkrunde(stellungen, RUNDE, festerZufall(11), stufe);
      expect(runde).toHaveLength(RUNDE);
      for (const aufgabe of runde) {
        expect(aufgabe.stufe).toBe(stufe);
        expect(aufgabe.fragen).toHaveLength(FRAGEN_JE_STELLUNG);
        expect(new Set(aufgabe.fragen.map((f) => f.art)).size).toBe(FRAGEN_JE_STELLUNG);
      }
    }
  });

  it("Angriffsfragen kennen ja und nein (verstellter Weg)", () => {
    const zufall = festerZufall(5);
    const antworten = new Set(
      stellungen
        .flatMap((b) => merkfragen(b.stellung.brett, zufall))
        .filter((f) => f.art === "angriff")
        .map((f) => f.antwort),
    );
    expect(antworten).toEqual(new Set(["ja", "nein"]));
  });

  it("prüft die Antwort", () => {
    const frage: Merkfrage = { art: "bauern", farbe: "w", optionen: ["2", "3"], antwort: "3" };
    expect(pruefeMerkantwort(frage, "3")).toBe(true);
    expect(pruefeMerkantwort(frage, "2")).toBe(false);
  });

  it("Figurenliste in der Notation der Sprache (Grundreihenmatt)", () => {
    const brett = brettVon("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1");
    expect(figurenliste(brett, figurenbuchstaben("de")).w).toEqual(["Kg1", "Td1", "f2", "g2", "h2"]);
    expect(figurenliste(brett, figurenbuchstaben("en")).w).toEqual(["Kg1", "Rd1", "f2", "g2", "h2"]);
    expect(figurenliste(brett, figurenbuchstaben("de")).b).toEqual(["Kg8", "f7", "g7", "h7"]);
  });

  it("Abb. 1.26 liefert drei Fragen", () => {
    expect(merkfragen(stellungVon("1.26").brett, festerZufall(3))).toHaveLength(FRAGEN_JE_STELLUNG);
  });
});
