/**
 * Reihenfolge der vorgefertigten Bots wie in der Gegnerwahl: erst die Spaß-Bots, dann die Stufen
 * eins bis zehn, in jeder Gruppe der schwächste Bot zuerst.
 *
 * Rolle im Gesamtbild: Aus Gegnerstufen.tsx herausgelöst (6.12.2026), damit das Sammelalbum der
 * Bots (botalbum/) dieselbe Ordnung zeigt wie die Gegnerwahl, ohne sie nachzubauen.
 * Abhängigkeiten: engine/gegner.ts, engine/botstaerke.ts, gegnerportraet.ts (Stufennummern).
 */
import { staerkeAusStufen, staerkeDesBots } from "../../../engine/botstaerke";
import { gegnerDerStufe, spassbots, type Gegner } from "../../../engine/gegner";
import type { Wertungstempo } from "../../../spiel/elomodell";
import { STUFENNUMMERN } from "./gegnerportraet";

/**
 * Die Zahl eines Bots in der Zeitklasse der gewählten Uhr (seit 0.2.129 je Zeitklasse gemessen,
 * docs/MESSUNG_ZEITKLASSEN.md); ohne Messung die Schätzung aus seinen Stufen.
 * Beispiel: Lotta in Schnellschach → ihre gemessene Zahl.
 */
export function zahlDes(g: Gegner, tempo: Wertungstempo): number {
  return staerkeDesBots(g.kennung, tempo) ?? staerkeAusStufen(g.stufenJePhase);
}

/** Schwächster Bot zuerst (Wunsch des Autors, 19.10.2026); ohne Messung zählt die Schätzung. */
export function nachStaerke(bots: readonly Gegner[], tempo: Wertungstempo): Gegner[] {
  return [...bots].sort((a, b) => zahlDes(a, tempo) - zahlDes(b, tempo));
}

/**
 * Alle vorgefertigten Bots in der Folge der Gegnerwahl: Spaß-Bots, dann Stufe 1 bis 10, je
 * Gruppe nach Stärke. Beispiel: 84 Bots, die vier Spaß-Bots vorn.
 */
export function botfolge(tempo: Wertungstempo = "rapid"): Gegner[] {
  return [
    ...nachStaerke(spassbots(), tempo),
    ...STUFENNUMMERN.flatMap((nummer) => nachStaerke(gegnerDerStufe(nummer), tempo)),
  ];
}
