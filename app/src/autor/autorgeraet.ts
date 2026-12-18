/**
 * Merker „Gerät des Autors“: gesetzt, sobald auf diesem Gerät die Aufgabenseite geöffnet wurde.
 *
 * Warum (Entscheidung F2 des Hauptchats, 20.11.2026, docs/spiel/auftraege/vor_main_checkliste.md):
 * Bis 1.0 baut main die Fassung des Autors mit Aufgabenseite. Kommt das Schach-Abenteuer dorthin,
 * sähe jeder unter /app/#abenteuer die Testleiste („Gewinnen“, „Bestehen“ …). Die Aufgabenseite
 * öffnet nur, wer drei Sekunden auf „Profil“ drückt oder #aufgaben kennt, also praktisch nur der
 * Autor. Ab dann zeigt dieses Gerät die Testhilfen, auf main wie auf beta; Leser sehen sie nie.
 * Seit 18.12.2026 (Befund B1 des Autors) reicht das nicht mehr: Die Testknöpfe sind auch auf
 * seinem Gerät aus, bis er sie auf der Aufgabenseite (Karte „Chessfare“) mit dem Schalter
 * „Testknöpfe im Spiel“ einschaltet (testknoepfeGewuenscht).
 * Rolle im Gesamtbild: Bequemlichkeit im Gerätespeicher (app/merker.ts), keine Nutzerdaten; „Alle
 * Daten löschen“ entfernt ihn mit. Abhängigkeiten: app/merker.ts.
 */
import { liesMerker, schreibeMerker } from "../app/merker";

/** Name des Merkers (im Gerätespeicher als „svga.autorgeraet“). */
export const MERKER_AUTORGERAET = "autorgeraet";
const GESETZT = "ja";

/** Merkt sich, dass dieses Gerät dem Autor gehört (beim Öffnen der Aufgabenseite). */
export function merkeAutorgeraet(): void {
  if (liesMerker(MERKER_AUTORGERAET) !== GESETZT) schreibeMerker(MERKER_AUTORGERAET, GESETZT);
}

/**
 * Wurde auf diesem Gerät die Aufgabenseite schon einmal geöffnet?
 * Sonderfall: Ein gesperrter Gerätespeicher (privates Fenster) ergibt nein.
 */
export function istAutorgeraet(): boolean {
  return liesMerker(MERKER_AUTORGERAET) === GESETZT;
}

/** Name des Schalters „Testknöpfe im Spiel“ (im Gerätespeicher als „svga.testknoepfe“). */
export const MERKER_TESTKNOEPFE = "testknoepfe";
const EIN = "an";
const AUS = "aus";

/**
 * Hat der Autor die Testknöpfe im Spiel eingeschaltet (Schalter auf der Aufgabenseite)?
 * Warum aus als Vorgabe (Befund B1, 18.12.2026): Beim Spieltest sollen die Knöpfe nicht stören
 * und nicht aus Versehen eine Partie beenden. Sonderfall: gesperrter Gerätespeicher ergibt aus.
 */
export function testknoepfeGewuenscht(): boolean {
  return liesMerker(MERKER_TESTKNOEPFE) === EIN;
}

/** Schaltet die Testknöpfe im Spiel ein oder aus (gilt nur auf diesem Gerät). */
export function setzeTestknoepfe(an: boolean): void {
  schreibeMerker(MERKER_TESTKNOEPFE, an ? EIN : AUS);
}
