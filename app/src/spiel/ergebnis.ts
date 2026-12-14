/**
 * Wann und wie eine Partie endet: Matt, Patt, 50-Züge-Regel, dreifache Wiederholung, zu wenig
 * Material, Aufgabe, Zeit.
 *
 * Rolle im Gesamtbild: Die Partie (spiel/partie.ts) prüft nach jedem Zug, ob die Partie vorbei
 * ist; die Oberfläche zeigt das Ergebnis, die PGN schreibt „1-0“, „0-1“ oder „1/2-1/2“.
 * Abhängigkeiten: chessops, spiel/zuege.ts.
 * Buchbezug: Kapitel 0, „Wie endet eine Partie?“ (Matt, Patt, Remis).
 */
import type { Color } from "chessops/types";
import { regelstellung, regelstellungFuer } from "./zuege";
import { freieRegeln, freiesEnde } from "./varianten/freieregeln";
import type { Regelschicht } from "./varianten/variante";

export type Partieende =
  | { readonly art: "matt"; readonly sieger: Color }
  | { readonly art: "aufgabe"; readonly sieger: Color }
  | { readonly art: "zeit"; readonly sieger: Color }
  | { readonly art: "patt" }
  | { readonly art: "fuenfzigZuege" }
  | { readonly art: "wiederholung" }
  | { readonly art: "material" }
  /** Zeit abgelaufen, aber der Gegner kann nicht mehr mattsetzen (Kapitel 0). */
  | { readonly art: "zeitRemis" }
  /** Remis durch Vereinbarung, nur bei eingelesenen Partien (PGN-Import). */
  | { readonly art: "vereinbart" }
  /**
   * Kurze Partieform des Abenteuers (Regelwerk R13, R13a, R13b): Nach der vereinbarten Zahl von
   * Zügen entschied die Bewertung der Stellung; `sieger` hat das Ziel erreicht oder verteidigt.
   */
  | { readonly art: "ziel"; readonly sieger: Color }
  /** Kurze Partieform: Nach den Zügen stand es so, dass keiner das Ziel erreicht hat. */
  | { readonly art: "zielRemis" }
  /**
   * Ende nach den Regeln einer Variante (spiel/varianten/): dreimal Schach, König explodiert, auf
   * dem Hügel, an der Ziellinie, alles verloren (Räuberschach). `grund` ist der Spieltext.
   */
  | {
      readonly art: "variante";
      readonly sieger: Color;
      readonly grund: string;
      /** Halbzüge einer eigenen Variantenpartie (Tandem), deren Züge nicht in `zuege` stehen. */
      readonly halbzuege?: number;
      /** Schlussstellung eigener Variantenpartien (Nebel, Ente, Tandem), die keine Züge speichern. */
      readonly schluss?: string;
    }
  /** Remis nach den Regeln einer Variante (etwa beide Könige zugleich an der Ziellinie). */
  | {
      readonly art: "varianteRemis";
      readonly grund: string;
      readonly halbzuege?: number;
      readonly schluss?: string;
    };

/** 50 Züge je Seite ohne Bauernzug und ohne Schlag = 100 Halbzüge. */
const FUENFZIG_ZUEGE_HALBZUEGE = 100;
/** Dreimal dieselbe Stellung. */
const WIEDERHOLUNGEN = 3;
/** Figuren, Zugrecht, Rochade und en passant: daran erkennt man „dieselbe Stellung“. */
const STELLUNGSFELDER = 4;

function stellungsschluessel(fen: string): string {
  return fen.split(" ").slice(0, STELLUNGSFELDER).join(" ");
}

/**
 * Prüft, ob die Partie nach dem letzten Zug zu Ende ist.
 *
 * Regel: Kapitel 0, Matt und Patt; dazu die Remisregeln (50 Züge, dreifache Wiederholung, zu
 * wenig Material). Eingaben: alle Stellungen der Partie, die letzte ist die aktuelle.
 * Ausgabe: Partieende oder null, wenn weitergespielt wird.
 * Beispiel: Stellung nach 1. f3 e5 2. g4 Dh4# → { art: „matt“, sieger: „black“ }.
 * Sonderfall: Eine unlesbare Stellung beendet nichts (null).
 */
export function partieendeNach(
  stellungen: readonly string[],
  variante?: string,
): Partieende | null {
  const fen = stellungen[stellungen.length - 1];
  const frei = freieRegeln(variante);
  // Märchenpartien: Ende nach ihrer Regelschicht, sonst dieselben Remisregeln (Bericht des
  // Schach-App-Chats, 4.12.2026: vorher liefen Wiederholungen ohne Ende weiter).
  if (frei)
    return fen
      ? (freiesPartieende(frei, fen) ?? remisDurchZaehlung(stellungen, fen, halbzuegeAus(fen)))
      : null;
  const pos = fen ? regelstellungFuer(fen, variante) : null;
  if (!fen || !pos) return null;
  // Varianten mit eigenen Regeln (Drei-Schach, Atom, Hügel, Rennen, Räuber): Ihr Ende geht vor.
  if (pos.rules !== "chess" && variante) {
    const ausgang = pos.outcome();
    if (pos.isVariantEnd() || (pos.rules === "antichess" && ausgang)) {
      const grund = `variante.${variante}.ende`;
      const sieger = ausgang?.winner;
      return sieger ? { art: "variante", sieger, grund } : { art: "varianteRemis", grund };
    }
  }
  if (pos.isCheckmate()) {
    return { art: "matt", sieger: pos.turn === "white" ? "black" : "white" };
  }
  if (pos.isStalemate()) return { art: "patt" };
  if (pos.isInsufficientMaterial()) return { art: "material" };
  return remisDurchZaehlung(stellungen, fen, pos.halfmoves);
}

/**
 * Remis durch Zählen: 50 Züge ohne Bauernzug und Schlag, dreifache Wiederholung.
 * Regel: Kapitel 0, Remisregeln. Beispiel: dieselbe Stellung zum dritten Mal → „wiederholung“.
 */
function remisDurchZaehlung(
  stellungen: readonly string[],
  fen: string,
  halbzuege: number,
): Partieende | null {
  if (halbzuege >= FUENFZIG_ZUEGE_HALBZUEGE) return { art: "fuenfzigZuege" };
  const schluessel = stellungsschluessel(fen);
  const gleich = stellungen.filter((s) => stellungsschluessel(s) === schluessel).length;
  return gleich >= WIEDERHOLUNGEN ? { art: "wiederholung" } : null;
}

/** Halbzugzähler aus dem fünften Feld der FEN; fehlt er, 0. Beispiel: „… w - - 12 40“ → 12. */
function halbzuegeAus(fen: string): number {
  const HALBZUG_FELD = 4;
  const zahl = Number(fen.split(" ")[HALBZUG_FELD]);
  return Number.isFinite(zahl) ? zahl : 0;
}

/** Ende einer Partie mit Märchenfiguren (ohne chessops): wie die Regelschicht es sagt. */
function freiesPartieende(regeln: Regelschicht, fen: string): Partieende | null {
  const ende = freiesEnde(regeln, fen);
  if (!ende) return null;
  return ende.sieger
    ? { art: "variante", sieger: ende.sieger, grund: ende.grund }
    : { art: "varianteRemis", grund: ende.grund };
}

/**
 * Ende durch abgelaufene Zeit.
 *
 * Regel: Wer die Zeit überschreitet, verliert, außer der Gegner kann mit seinem Material nicht
 * mehr mattsetzen; dann ist es remis. Beispiel: Weiß überschreitet, Schwarz hat nur noch den
 * König → „zeitRemis“.
 */
export function partieendeDurchZeit(fen: string, ueberschritten: Color): Partieende {
  const gegner: Color = ueberschritten === "white" ? "black" : "white";
  const pos = regelstellung(fen);
  if (pos?.hasInsufficientMaterial(gegner)) return { art: "zeitRemis" };
  return { art: "zeit", sieger: gegner };
}

/** Ergebnis in PGN-Schreibweise. */
export function pgnErgebnis(ende: Partieende | null): "1-0" | "0-1" | "1/2-1/2" | "*" {
  if (!ende) return "*";
  if ("sieger" in ende) return ende.sieger === "white" ? "1-0" : "0-1";
  return "1/2-1/2";
}
