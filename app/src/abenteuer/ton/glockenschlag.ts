/**
 * Glockenschläge nach der Spieluhr: `#klang:turmuhr` (ohne Zahl) schlägt so oft, wie die Uhr zeigt.
 *
 * Warum: Spieltest Akt 1 (7.12.2026, Bündel 3). Die Turmuhr von Cedar Creek schlug mit fester Zahl
 * („Viermal“ und `#klang:turmuhr4`), auch wenn die Spieluhr 19 Uhr zeigte; die Uhr läuft frei
 * (regeln/spieluhr.ts), die Ankunft kann zu jeder Stunde kommen. Jetzt nennt der Text keine Zahl
 * mehr, und der Klang zählt die Stunde: Um 16 Uhr schlägt sie viermal, um 12 Uhr zwölfmal.
 * Einzelne Schläge: `turmuhr1`, im Abstand des Klangplans (21_Klangplan.md, 2,5 s).
 * Rolle im Gesamtbild: ton/tonregie.ts fragt hier bei jeder Dialogzeile; oberwelt/useSpieluhr.ts
 * meldet die Spielminute an (setzeSpielminutenquelle). Abhängigkeiten: regeln/spieluhr.ts.
 */
import { stundeAus, uhrNachAngabe } from "../regeln/spieluhr";

/** Kennung im Tag, die nach der Uhr schlägt. */
export const GLOCKE_NACH_UHR = "turmuhr";
/** Ein einzelner Schlag. */
export const EINZELSCHLAG = "turmuhr1";
/** Abstand zweier Schläge in Millisekunden (Klangplan: 2,5 s). */
export const SCHLAGABSTAND_MS = 2500;
const STUNDEN_JE_ZIFFERBLATT = 12;

let quelle: (() => number | null) | null = null;

/** Meldet die Spielminute der laufenden Oberwelt an (null: keine Uhr, dann schlägt sie einmal). */
export function setzeSpielminutenquelle(neu: (() => number | null) | null): void {
  quelle = neu;
}

/**
 * Wie oft die Glocke zu einer Stunde schlägt (Zifferblatt 1 bis 12).
 * Beispiel: 16 → 4, 12 → 12, 0 → 12, 7 → 7.
 */
export function schlaegeZurStunde(stunde: number): number {
  return stunde % STUNDEN_JE_ZIFFERBLATT || STUNDEN_JE_ZIFFERBLATT;
}

/**
 * Die Zahl der Schläge für eine Dialogzeile: nach der Uhr, die diese Zeile stellt (`#uhr` in
 * derselben Zeile gilt schon), sonst nach der laufenden Uhr. Ohne angemeldete Uhr: ein Schlag.
 * Beispiel: Uhr 15:40, Tags {klang: "turmuhr", uhr: "16"} → 4.
 */
export function schlaegeFuerZeile(tags: Readonly<Record<string, string>>): number {
  const minute = quelle?.() ?? null;
  if (minute === null) return 1;
  const gestellt = tags.uhr ? uhrNachAngabe(minute, tags.uhr) : null;
  return schlaegeZurStunde(stundeAus(gestellt ?? minute));
}
