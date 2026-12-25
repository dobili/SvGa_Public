/**
 * Gemessene Stärke der Gegner des Abenteuers (Regelwerk R6a, Auftrag vom 25.12.2026): Wie stark
 * spielt ein Gegner wirklich, den die Leiter „300 Elo je Stufe“ (regeln/gegnerstaerke.ts) einstellt?
 *
 * Warum: Die Messung der App (engine/botstaerke.ts) zeigt, dass die Leiter oben nicht stimmt: Ein
 * Gegner mit Zielstärke 2200 spielte wie etwa 2030, mit 600 wie etwa 730. Zwischen zwei Stufen gilt
 * ein gleichmäßiger Verlauf. Gerechnet wird mit Maia, das im Abenteuer immer mitlädt
 * (anbindung/maiapflicht.ts).
 * Deshalb stellt regeln/gegnerstaerke.ts ab GEMESSEN_AB so ein, dass die gemessene Stärke stimmt
 * (leiterwert); darunter bleibt die Leiter, wie sie erprobt ist. Würde die gemessene Zahl auch dort
 * zählen, sänke die Wertung schwächerer Leser nicht mehr mit, und ein 800er gewönne auf der Straße
 * 43 statt 49 von 100 Partien (gegnerzahl.messung.ts).
 * Abhängigkeiten: engine/botstaerke.ts. Beispiel: Leiter 1500 → gemessen 1544, 2100 → 1959.
 */
import { staerkeDerStufe } from "../../engine/botstaerke";
import type { Stufennummer } from "../../engine/stufen";

const ELO_JE_STUFE = 300;
const ERSTE = 1;
const LETZTE = 10;
/** Ab dieser Zielstärke gilt die gemessene Stärke statt der Leiter (Entscheidung, 25.12.2026). */
export const GEMESSEN_AB = 1500;
/**
 * So viel schwächer als ihre reine Stufe spielen die Gegner der Geschichte: Stil, erhöhte
 * Fehlergewichte und feste Eröffnungen kosten Stärke. Gemessen am 25.12.2026 an neun Zellen zu je
 * 40 Partien (zielstaerke.messung.ts, Big Joe und Mira): im Mittel 88 unter der Zielstärke; die Bots
 * der App liegen ähnlich weit unter ihrer Stufe.
 */
export const EIGENHEITEN_KOSTEN = 90;

/** Die gemessene Stärke zu einem Wert der Leiter; unter Stufe 1 und über Stufe 10 der Randwert. */
export function gemesseneStaerke(leiter: number, maia = true): number {
  const lage = Math.min(LETZTE, Math.max(ERSTE, leiter / ELO_JE_STUFE));
  const unten = Math.min(LETZTE - 1, Math.floor(lage));
  const [a, b] = [unten, unten + 1].map((n) => staerkeDerStufe(n as Stufennummer, "rapid", maia));
  return (a ?? leiter) + (lage - unten) * ((b ?? leiter) - (a ?? leiter));
}

/**
 * Der Wert auf der Leiter, bei dem ein Gegner so stark spielt, wie seine Zielstärke sagt.
 * Gerechnet wird mit EIGENHEITEN_KOSTEN über dem Ziel, damit der Gegner sein Ziel wirklich trifft.
 * Beispiel: 2200 → gesucht 2290 → etwa 2635 (Stufe 9, etwas ungenauer); 1400 → 1400 (unter
 * GEMESSEN_AB).
 * Sonderfall: Über der gemessenen Stufe 10 läuft die Leiter weiter (genauer, bis zur Grenze in R7).
 */
export function leiterwert(zielstaerke: number): number {
  if (zielstaerke < GEMESSEN_AB) return zielstaerke;
  const gesucht = zielstaerke + EIGENHEITEN_KOSTEN;
  for (let stufe = ERSTE; stufe < LETZTE; stufe++) {
    const [unten, oben] = [stufe, stufe + 1].map((n) => gemesseneStaerke(n * ELO_JE_STUFE));
    if (unten === undefined || oben === undefined || gesucht > oben) continue;
    return (stufe + (gesucht - unten) / (oben - unten)) * ELO_JE_STUFE;
  }
  return LETZTE * ELO_JE_STUFE + gesucht - gemesseneStaerke(LETZTE * ELO_JE_STUFE);
}
