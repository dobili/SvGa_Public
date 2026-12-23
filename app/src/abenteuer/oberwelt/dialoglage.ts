/**
 * Was die Kamerafahrten vom Bildschirm wissen müssen: wo das Dialogfenster liegt und ob das Gerät
 * weniger Bewegung wünscht.
 *
 * Rolle im Gesamtbild: für useBuehne.ts (Schwenk, Begleitung) und useWeltladen.ts (Ankunft im
 * Fahrzeug, fahrzeugkamera.ts). Abhängigkeiten: DOM, schwenkschicht.ts (Typ).
 */
import type { Dialoglage } from "./schwenkschicht";

/** Bewegung reduziert (Systemeinstellung)? Dann springt die Kamera statt zu fahren. */
export function ruhig(): boolean {
  return typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/** Lage des Dialogfensters (dialog/Dialog.tsx) auf dem Bildschirm, oder null. */
export function dialoglage(): Dialoglage {
  const fenster = document.querySelector("[data-testid='abenteuer-dialog']");
  // Eine Sprechblase bei der Figur ist kein Fenster am Rand; sie verdeckt keinen Streifen.
  if (!fenster || fenster.classList.contains("abenteuer-sprechblase")) return null;
  const r = fenster.getBoundingClientRect();
  return { links: r.left, oben: r.top };
}
