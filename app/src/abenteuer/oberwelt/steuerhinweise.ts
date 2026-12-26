/**
 * Einmalige Hinweise zur Steuerung (Erstspieler-Durchgang, 20.11.2026): Steuerkreuz, Aktionsknopf,
 * Tagebuch mit dem Pfeil und Spielmenü bekommen je eine Zeile, wenn sie zum ersten Mal zählen.
 *
 * Warum: Im Durchgang mit den Augen eines neuen Spielers erklärte nichts die Bedienung. Wer das
 * Spiel zum ersten Mal öffnet, sieht ein Kreuz, später einen Knopf mit „Ansehen“, eine Meldung
 * „Neu im Tagebuch“ und ein ☰, ohne zu wissen, was davon was tut. Kein langes Lernkapitel: eine
 * Zeile im Moment, in dem das Ding zum ersten Mal gebraucht wird (wie erklaerungen.ts für Münzen).
 * Rolle im Gesamtbild: reine Regel für oberwelt/Steuerhinweis.tsx (zeigt die Zeile und hakt ab).
 * Ob ein Hinweis schon kam, merkt sich der Spielstand in den Dialogvariablen.
 * Abhängigkeiten: regeln/spieluhr.ts, schnittstelle/spielstand.ts.
 */
import { stundeJetzt } from "../regeln/spieluhr";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Die Hinweise, in der Reihenfolge, in der ein neuer Spieler ihnen begegnet. */
export type Steuerhinweis = "steuerkreuz" | "aktion" | "tagebuch" | "menue" | "rennen" | "warten";

/** Ab diesem Akt kommt der Hinweis zum Rennen (nach Akt 1, Wunsch des Autors, 21.11.2026). */
const RENNEN_AB_AKT = 2;
/** In diesen Stunden ruht die Geschichte (RUHE in regeln/nachtsheim.ts). */
const NACHTRUHE = { von: 23, bis: 7 } as const;

/**
 * Ist der Dachboden geschafft (erste Partie gegen Ambrose und das Gespräch danach)? Warum (erste halbe
 * Stunde, 26.12.2026): Im Wohnzimmer kamen vier Hinweise direkt hintereinander, bevor es irgendetwas
 * zu tun gab. Mama schickt den Spieler mit Worten auf den Dachboden; Pfeil und Menü braucht er erst
 * danach. Ab Akt 2 gilt er immer als geschafft (Spielstände ohne diese Variable).
 */
function dachbodenGeschafft(stand: Abenteuerstand): boolean {
  return stand.handlung.akt > 1 || stand.dialogvariablen["ersteLektionBesprochen"] === true;
}

/** Schlafen gerade die meisten? Beispiel: 23 Uhr und 3 Uhr ja, 7 Uhr und 22 Uhr nein. */
function nachtruhe(stand: Abenteuerstand): boolean {
  const stunde = stundeJetzt(stand);
  return stunde >= NACHTRUHE.von || stunde < NACHTRUHE.bis;
}

/** Dialogvariable, die einen Hinweis abhakt. Beispiel: „hinweisSteuerkreuz“. */
export function hinweisvariable(hinweis: Steuerhinweis): string {
  return `hinweis${hinweis.charAt(0).toUpperCase()}${hinweis.slice(1)}`;
}

/** Was die Oberwelt gerade zeigt, soweit es für die Hinweise zählt. */
export interface Hinweislage {
  /** Kein Fenster offen und keine Meldung: Die Welt ist frei. */
  readonly frei: boolean;
  /** In einer Erinnerung (Ambroses Zeit) fehlen Tagebuch und Leiste. */
  readonly erinnerung: boolean;
  /** Der Aktionsknopf ist gerade zu sehen. */
  readonly aktionSichtbar: boolean;
  /** Eine Außenkarte: Dort kann der Held rennen (gangart.ts). Fehlt: wie innen. */
  readonly draussen?: boolean;
  /** Im Tagebuch steht eine Aufgabe mit Pfeil (zielsuche.ts, hatPfeil). Fehlt: keine. */
  readonly pfeilImTagebuch?: boolean;
}

/** Ob der Hinweis schon kam. */
function gesehen(stand: Abenteuerstand, hinweis: Steuerhinweis): boolean {
  return stand.dialogvariablen[hinweisvariable(hinweis)] === true;
}

/**
 * Der Hinweis, der jetzt fällig ist, oder null. Nur in freier Welt; nie zwei zugleich.
 * - Steuerkreuz: sobald die Welt zum ersten Mal frei ist (nach der Einleitung im Wohnzimmer);
 * - Aktionsknopf: sobald er zum ersten Mal erscheint;
 * - Tagebuch: nach dem Dachboden (dachbodenGeschafft), sobald eine Quest im Tagebuch steht,
 *   nicht in Erinnerungen und nur, solange dort eine Aufgabe mit Pfeil steht: Zwischen zwei Quests
 *   gibt es nur „Was jetzt?“, und der Hinweis schickte den Spieler zu einem Pfeil, den es nicht gab
 *   (Durchlauf 22.12.2026, nach dem Zeitsprung in den Oktober). Er kommt dann mit der nächsten;
 * - Menü: einmal, ebenfalls erst nach dem Dachboden und nicht in Erinnerungen;
 * - Rennen: danach, ab Akt 2, beim ersten Mal draußen (gangart.ts);
 * - Warten: in der ersten Nachtruhe nach dem Beitritt zum Club. Seit dem Nachtleben (23.12.2026)
 *   sind nachts die meisten nicht anzutreffen, und nichts sagte, dass man vorspulen kann. In freier
 *   Welt geht das immer (useWarten.tsx); Erinnerungen haben kein Spielmenü. Er kommt vor Tagebuch und
 *   Menü: Bei einem Start um drei Uhr stand er sonst hinter beiden an, und wer gleich das Menü
 *   öffnete, sah ihn nicht (Verifizierer, 23.12.2026).
 * Beispiel: neuer Spielstand, Einleitung vorbei → „steuerkreuz“; danach am Karton → „aktion“.
 * Sonderfall: Ein alter Spielstand mit Quests bekommt die Hinweise der Reihe nach einmal.
 */
export function faelligerHinweis(stand: Abenteuerstand, lage: Hinweislage): Steuerhinweis | null {
  if (!lage.frei) return null;
  if (!gesehen(stand, "steuerkreuz")) return "steuerkreuz";
  if (lage.aktionSichtbar && !gesehen(stand, "aktion")) return "aktion";
  if (lage.erinnerung || stand.quests.length === 0) return null;
  const imClub = stand.dialogvariablen["clubBeigetreten"] === true;
  if (imClub && nachtruhe(stand) && !gesehen(stand, "warten")) return "warten";
  if (!dachbodenGeschafft(stand)) return null;
  if (lage.pfeilImTagebuch === true && !gesehen(stand, "tagebuch")) return "tagebuch";
  if (!gesehen(stand, "menue")) return "menue";
  const rennen = lage.draussen === true && stand.handlung.akt >= RENNEN_AB_AKT;
  if (rennen && !gesehen(stand, "rennen")) return "rennen";
  return null;
}

/**
 * So lange muss die Welt frei sein, bevor ein Hinweis kommt. Warum (erste halbe Stunde, 26.12.2026):
 * „Leg den Daumen auf den Joystick“ blitzte vor der Einleitung und vor dem Wohnzimmer kurz auf und
 * verschwand, weil gleich ein Gespräch begann.
 */
export const FREI_MS = 1000;

/**
 * So lange muss ein Hinweis gestanden haben, damit er als gelesen gilt, auch wenn ihn danach ein
 * Fenster oder ein Kartenwechsel unterbricht. Warum (S1, Durchlauf Akt 1 und 2, 11.12.2026): „Leg
 * den Daumen auf den Joystick“ kam vor dem Haus und noch einmal im Wohnzimmer, weil der Gang ins
 * Haus ihn vor dem Ende der Anzeige unterbrach. Kürzer Gezeigtes kommt weiter wieder.
 */
export const GELESEN_MS = 3000;

/** Gilt ein Hinweis, der seit `seit` stand, zum Zeitpunkt `jetzt` als gelesen (Millisekunden)? */
export function gelesen(seit: number, jetzt: number): boolean {
  return jetzt - seit >= GELESEN_MS;
}

/** Der Stand mit abgehaktem Hinweis. */
export function hakeAb(stand: Abenteuerstand, hinweis: Steuerhinweis): Abenteuerstand {
  const variablen = { ...stand.dialogvariablen, [hinweisvariable(hinweis)]: true };
  return { ...stand, dialogvariablen: variablen };
}
