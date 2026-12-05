/**
 * Buchrätsel im Spiel (Auftrag F, Freigabe des Autors 5.12.2026): Fällige Wiederholungskarten
 * des Taktiktrainers der Buch-App kommen als Rätsel auf Hectors Tischsets im Diner von Maple
 * Falls. Hier stehen die Regeln des Spiels dazu: Name und Werte der Dialogvariable und die
 * Münzen; die App-Seite (Laden, Kartenwertung) steht in anbindung/buchraetsel.ts.
 *
 * Rolle im Gesamtbild: Die Oberwelt setzt beim Ansprechen einer Figur die Variable `buchraetsel`
 * (oberwelt/useAusloeser.ts, aus Appdienste.faelligeBuchraetsel); Ink bietet die Runde nur an,
 * wenn sie über 0 liegt, und sagt bei 0 freundlich, dass gerade nichts ansteht. In Chessfare
 * allein (ohne Buch) ist sie −1: Dann erscheint das Angebot gar nicht (Bedingung des Autors).
 * Der Rückweg der Runde (regeln/rueckweg.ts) zahlt die Münzen.
 * Abhängigkeiten: keine.
 */
import type { Antwortergebnis } from "../../training/wiederholung";

/** Name der Dialogvariable mit der Zahl der fälligen Buchrätsel. */
export const BUCHRAETSEL_VARIABLE = "buchraetsel";

/**
 * Name der Dialogvariable mit der Zahl der auf Anhieb gelösten Rätsel der letzten Runde (setzt der
 * Rückweg, regeln/rueckweg.ts); der Knoten nach der Runde verzweigt danach.
 */
export const BUCHRAETSEL_GELOEST = "buchraetselGeloest";

/** Wert der Variable ohne Buch (Chessfare allein, Tests, Gesamtsimulation). */
export const KEIN_BUCH = -1;

/**
 * Münzen je richtig gelöstem Buchrätsel. Halb so viel wie eine bestandene Runde (MUENZEN in
 * regeln/muenzen.ts, 10): eine kleine Belohnung, die jedes Mal kommt, weil jede Karte erst nach
 * Tagen wieder fällig wird und sich so nicht ausnutzen lässt.
 */
export const MUENZEN_JE_BUCHRAETSEL = 5;

/**
 * Die Variable für den Dialog: Zahl der fälligen Rätsel oder KEIN_BUCH.
 * Beispiel: Dienst fehlt (Tests) → {buchraetsel: −1}; drei fällig → {buchraetsel: 3}.
 */
export function buchraetselVariablen(
  faellig: (() => number) | undefined,
): Readonly<Record<string, number>> {
  return { [BUCHRAETSEL_VARIABLE]: faellig ? faellig() : KEIN_BUCH };
}

/**
 * Münzen einer Buchrätselrunde: je richtige Antwort MUENZEN_JE_BUCHRAETSEL.
 * Warum nicht die Münzen einer bestandenen Runde: Die gibt es je Runde nur einmal; die Rätsel
 * am Tischset kommen immer wieder, mit anderen Karten.
 * Beispiel: [richtig, falsch, richtig] → 10.
 */
export function buchraetselMuenzen(ergebnisse: readonly Antwortergebnis[]): number {
  return ergebnisse.filter((e) => e === "richtig").length * MUENZEN_JE_BUCHRAETSEL;
}
