/**
 * Die Ansicht „Kapiteltest“ im Navigationsstapel (app/zusatzansichten.ts, Wert: Kapitelnummer).
 *
 * Rolle im Gesamtbild: Kapitelseite, Lernpfad und Auswertung öffnen den Test über diese Funktion;
 * eine eigene Datei ohne Abhängigkeiten, damit die Rechnung der Kapitelaufgaben den Bildschirm
 * nicht laden muss.
 * Abhängigkeiten: app/stapel.ts (Typ).
 */
import type { Ansicht } from "../../../app/stapel";

/** Kennung der Ansicht in ZUSATZANSICHTEN. */
export const ANSICHT_KAPITELTEST = "kapiteltest";

/** Die Ansicht des Tests eines Kapitels. Beispiel: 7 → { zusatz, „kapiteltest“, „7“ }. */
export function ansichtKapiteltest(kapitel: number): Ansicht {
  return { bildschirm: "zusatz", kennung: ANSICHT_KAPITELTEST, wert: String(kapitel) };
}
