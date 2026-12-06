/**
 * Revanche aus der Gegnergalerie (Wunsch des Autors, 6.12.2026): eine freie Partie gegen einen
 * Gegner, den der Held schon getroffen und gegen den er gespielt hat, mit derselben Stärke und
 * denselben Eigenheiten (Gegnerprofil: Stil, Eröffnungen, Fehlergewichte, Phasen), aber ohne
 * Folgen für die Geschichte.
 *
 * Was „ohne Folgen“ heißt (Entscheidung, Widerspruch genügt):
 * - keine Münzen: Die Revanche liegt jederzeit einen Fingertipp entfernt im Tagebuch; mit Münzen
 *   ließe sich die Wirtschaft (docs/spiel/11, Abschnitt 12) bequem aushebeln. Der Lohn ist die
 *   Bilanz in der Galerie und mancher Erfolg.
 * - keine Nadel, keine Dialogvariablen, keine Quest, kein Eintrag im Protokoll (das lesen Münzen
 *   für erste Siege, Überheblichkeit R9, Sammlung, Rückblick und Turnierheft); die Partie steht in
 *   `revanchen` des Spielstands.
 * - die Abenteuerwertung A bleibt, wie sie ist: Sie bestimmt die Stärke der Gegner der Geschichte.
 * - keine Karten: Verbrauchskarten wären ohne Lohn weg, und die Bilanz soll reines Schach zeigen.
 * Die Partie selbst zählt für die App wie jede ganze Partie aus der Grundstellung (Partienliste,
 * „Meine Partien“ zum Nachspielen).
 *
 * Rolle im Gesamtbild: reine Regeln für oberwelt/revanchestart.ts (Auftrag), regeln/rueckweg.ts
 * (Rückweg) und regeln/gegnergalerie.ts (wer eine Revanche anbietet).
 * Abhängigkeiten: schnittstelle/ (Typen).
 */
import type { Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand, Revanche } from "../schnittstelle/spielstand";

/** Erster Teil der Kennung einer Revanche: „revanche.<Gegnerprofil>“. */
export const REVANCHE = "revanche";

/**
 * Gegner ohne Revanche, mit Grund. Ihre Partien zählen trotzdem in der Bilanz.
 */
export const OHNE_REVANCHE: Readonly<Record<string, string>> = {
  "mapleFalls.ambrose":
    "Gegen Ambrose gibt es die Übungspartie mit dem Reisebrett; nach seinem Abschied ist er fort, eine Partie gegen ihn widerspräche der Geschichte.",
  "desertSprings.hale1858":
    "J. Hale von 1858 gibt es nur in Ambroses Erinnerung; der Held spielt dort als Ambrose.",
};

/** Begegnung einer Revanche. Beispiel: „ironwood.bigJoe“ → „revanche.ironwood.bigJoe“. */
export function begegnungDerRevanche(gegner: string): string {
  return `${REVANCHE}.${gegner}`;
}

/** Der Gegner einer Revanche aus ihrer Begegnung, sonst null. Beispiel: „revanche.x.y“ → „x.y“. */
export function gegnerDerRevanche(begegnung: string): string | null {
  const vorsilbe = `${REVANCHE}.`;
  return begegnung.startsWith(vorsilbe) ? begegnung.slice(vorsilbe.length) : null;
}

/**
 * Der Stand nach einer Revanche: Partie und Wertung der laufenden Partie gelöscht, die Revanche
 * mit Ausgang und Stärkevergleich (aus der laufenden Wertung) in `revanchen`; sonst nichts.
 * Beispiel: Sieg gegen Big Joe → revanchen [{ gegner „ironwood.bigJoe“, ausgang „sieg“ }], Münzen
 * und A unverändert.
 */
export function standNachRevanche(
  stand: Abenteuerstand,
  ergebnis: Partieergebnis,
  gegner: string,
): Abenteuerstand {
  const laufend = stand.laufendeWertung;
  const revanche: Revanche = {
    gegner,
    ausgang: ergebnis.ausgang,
    beendet: ergebnis.beendet,
    ...(laufend ? { staerkevergleich: { gegner: laufend.zielElo, held: stand.wertung } } : {}),
  };
  return {
    ...stand,
    laufendePartie: null,
    laufendeWertung: null,
    partiekarten: null,
    nachErgebnis: null,
    revanchen: [...(stand.revanchen ?? []), revanche],
  };
}
