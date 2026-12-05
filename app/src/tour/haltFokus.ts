/**
 * Tab bleibt in einem modalen Dialog (Tourkarte, Hinweis beim ersten Start, Gratulationen,
 * Auswertungsblatt).
 *
 * Rolle im Gesamtbild: Ein modaler Dialog hält den Fokus bei sich (WCAG 2.4.3); sonst landete Tab
 * hinter der Sperre bei Bedienelementen, die gerade nicht bedienbar sind. Seit der Prüfung rv2
 * (12/2026) zählen alle fokussierbaren Elemente, nicht nur Knöpfe: Vorher fiel Tab über einen Link
 * oder ein Eingabefeld am Ende der Karte aus dem Dialog heraus.
 * Abhängigkeiten: React (Typ des Tastenereignisses).
 */
import type { KeyboardEvent } from "react";

/** Elemente, die Tab erreichen kann (ohne gesperrte und ohne tabindex="-1"). */
const FOKUSSIERBAR = [
  "a[href]",
  "button:not(:disabled)",
  "input:not(:disabled):not([type=hidden])",
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  "summary",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * Erreicht Tab dieses Element? Von einer Gruppe gleichnamiger Optionsfelder nur das gewählte
 * (oder das erste, wenn keines gewählt ist), wie im Browser.
 */
function tabErreichbar(element: HTMLElement, alle: readonly HTMLElement[]): boolean {
  if (element.tabIndex < 0 || element.closest("[inert],[hidden]")) return false;
  if (!(element instanceof HTMLInputElement) || element.type !== "radio" || !element.name) {
    return true;
  }
  const gruppe = alle.filter(
    (e): e is HTMLInputElement =>
      e instanceof HTMLInputElement && e.type === "radio" && e.name === element.name,
  );
  const gewaehlt = gruppe.find((e) => e.checked);
  return gewaehlt ? gewaehlt === element : gruppe[0] === element;
}

/**
 * Die fokussierbaren Elemente eines Dialogs in Tab-Reihenfolge des Dokuments.
 * Beispiel: Maia-Hinweis → [„Maia laden“, „Weiter“].
 */
export function fokussierbareIn(behaelter: HTMLElement): HTMLElement[] {
  const alle = [...behaelter.querySelectorAll<HTMLElement>(FOKUSSIERBAR)];
  return alle.filter((e) => tabErreichbar(e, alle));
}

/**
 * Tab bleibt in der Karte: vom letzten fokussierbaren Element zum ersten und umgekehrt.
 * Eingabe: das Tastenereignis am Dialog (currentTarget ist die Karte).
 * Sonderfall: Steht der Fokus auf der Karte selbst (tabIndex -1), führt Umschalt+Tab ans Ende.
 */
export function haltFokus(ereignis: KeyboardEvent<HTMLElement>): void {
  const elemente = fokussierbareIn(ereignis.currentTarget);
  const erster = elemente[0];
  const letzter = elemente[elemente.length - 1];
  if (!erster || !letzter) {
    ereignis.preventDefault();
    return;
  }
  const aktiv = document.activeElement;
  const draussen = !(aktiv instanceof Node) || !ereignis.currentTarget.contains(aktiv);
  if (ereignis.shiftKey && (aktiv === erster || aktiv === ereignis.currentTarget || draussen)) {
    ereignis.preventDefault();
    letzter.focus();
  } else if (!ereignis.shiftKey && (aktiv === letzter || draussen)) {
    ereignis.preventDefault();
    erster.focus();
  }
}
