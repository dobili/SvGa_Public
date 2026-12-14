/**
 * Einstellung einer Variantenpartie der App (Freigabe des Autors 14.12.2026, Teil B): Variante,
 * Stärke, Farbe und Uhr ergeben die Partieeinstellung.
 *
 * Warum vier Stärken statt der Bots: Die Bots der App (acht Stufen mit Namen und Wertung) spielen
 * nur klassisches Schach, höchstens noch Blindschach (Vorgabe des Autors). Alle anderen Varianten
 * spielen gegen einen Variantengegner auf der gemessenen Skala der Variante
 * (spiel/varianten/variantenstaerke.ts, Messläufe bis 13.12.2026); vier Stufen genügen, damit die
 * Wahl klein bleibt. Blindschach spielt gegen die Stufe der App mit derselben Wertung.
 * Variantenpartien sind nie gewertet und ohne Spielhilfen; sie zählen nirgends (spiel/appvariante.ts).
 * Abhängigkeiten: spiel/varianten/alle.ts, spiel/partie.ts (Typ), engine/stufen.ts.
 */
import type { Color } from "chessops/types";
import { STUFEN_ZAHL, type Stufennummer } from "../engine/stufen";
import type { Gegnerart, Partieeinstellung } from "./partie";
import type { Uhreinstellung } from "./uhr";
import { varianteVon } from "./varianten/alle";

/** Die Grundstellung (FEN), wenn eine Variante keine eigene Startstellung hat. */
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Elo je Stufe der App (engine/stufen.ts: Stufe n zielt auf n × 300). */
const ELO_JE_STUFE = 300;

/** Die vier Stärken des Variantengegners, leicht bis sehr stark, mit ihrer Elo. */
export const VARIANTENSTAERKEN = [
  { kennung: "leicht", elo: 600 },
  { kennung: "mittel", elo: 900 },
  { kennung: "stark", elo: 1200 },
  { kennung: "sehrStark", elo: 1600 },
] as const;
export type Variantenstaerke = (typeof VARIANTENSTAERKEN)[number]["kennung"];

/** Die Variante, die gegen die Bots der App spielt (gewöhnliche Regeln, Figuren unsichtbar). */
export const BLINDSCHACH = "blind";

/** Elo einer Stärke. Beispiel: "stark" → 1200. */
export function eloDerStaerke(staerke: Variantenstaerke): number {
  return VARIANTENSTAERKEN.find((s) => s.kennung === staerke)?.elo ?? VARIANTENSTAERKEN[0].elo;
}

/**
 * Die Stufe der App mit der nächstliegenden Wertung (für Blindschach und die Stufe, die jeder
 * Zug trägt). Beispiel: 900 → 3; 1600 → 5.
 */
export function stufeZurElo(elo: number): Stufennummer {
  const nummer = Math.round(elo / ELO_JE_STUFE);
  return Math.min(STUFEN_ZAHL, Math.max(1, nummer)) as Stufennummer;
}

/** Farbe auf der Seite „Varianten“: eine feste oder ausgelost. */
export type Farbwahl = Color | "zufall";
/** Unter diesem Zufallswert spielt der Leser Weiß. */
const HAELFTE = 0.5;

/** Die Farbe der Partie. Beispiel: "zufall" mit 0,3 → "white"; "black" → "black". */
export function farbeDerWahl(wahl: Farbwahl, zufall: () => number): Color {
  if (wahl !== "zufall") return wahl;
  return zufall() < HAELFTE ? "white" : "black";
}

/** Was der Leser auf der Seite „Varianten“ wählt. */
export interface Variantenwahl {
  readonly kennung: string;
  /** „engine“ gegen den Variantengegner, „mensch“ gegen einen zweiten Spieler am selben Gerät. */
  readonly gegner: Gegnerart;
  readonly staerke: Variantenstaerke;
  readonly farbe: Color;
  readonly uhr: Uhreinstellung | null;
}

/**
 * Die Einstellung der Partie; null, wenn die Variante nicht angemeldet ist.
 * Beispiel: Drei-Schach, „mittel“, Weiß, ohne Uhr → Grundstellung, Variante { dreischach, 900 },
 * Stufe 3, nicht gewertet. Schach960 lost die Startstellung mit `zufall` aus. Gegen einen
 * zweiten Spieler (Wunsch des Autors, 14.12.2026) zieht kein Bot: gegner „mensch“, Weiß unten,
 * die Variante ohne Elo.
 */
export function varianteneinstellung(
  wahl: Variantenwahl,
  zufall: () => number,
  name: string,
): Partieeinstellung | null {
  const v = varianteVon(wahl.kennung);
  if (!v) return null;
  const elo = eloDerStaerke(wahl.staerke);
  const stufe = stufeZurElo(elo);
  const blind = wahl.kennung === BLINDSCHACH;
  const mensch = wahl.gegner === "mensch";
  return {
    startFen: v.startstellung?.(zufall) ?? GRUNDSTELLUNG,
    eigeneFarbe: mensch ? "white" : wahl.farbe,
    stufe,
    stufenJePhase: { eroeffnung: stufe, mittelspiel: stufe, endspiel: stufe },
    uhr: wahl.uhr,
    ruecknahmeErlaubt: false,
    abbildung: null,
    gegner: wahl.gegner,
    bot: null,
    botName: name,
    eroeffnung: null,
    hilfen: { symbole: false, werkzeuge: false },
    gewertet: false,
    // Blindschach spielt gegen die Stufe der App (elo null), alle anderen auf der Variantenskala.
    variante: { kennung: wahl.kennung, elo: blind || mensch ? null : elo },
  };
}
