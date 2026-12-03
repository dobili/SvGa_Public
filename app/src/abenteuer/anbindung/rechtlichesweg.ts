/**
 * Wann es „Daten und Rechtliches“ gibt und ob das Fenster nach dem Rückweg wieder offen steht
 * (DatenUndRechtliches.tsx, 3.12.2026).
 *
 * Rolle im Gesamtbild: Das Fenster öffnet Bildschirme der Buch-App über der Abenteuer-Ansicht; die
 * beginnt beim Rückweg neu. Damit der Spieler wieder im Fenster landet, merkt sich diese Datei den
 * Weg für die Dauer der Seite (wie das Startbild, AbenteuerAnsicht.tsx).
 * Abhängigkeiten: pwa/fassung.ts.
 */
import { fassung, nurSpiel, type Fassung } from "../../pwa/fassung";

/** Soll das Fenster beim nächsten Öffnen der Abenteuer-Ansicht gleich offen sein? */
let offenBeiRueckkehr = false;

/** Zeigt diese Fassung den Eintrag „Daten und Rechtliches“? Nur im Spiel allein. */
export function mitRechtlichem(f: Fassung = fassung()): boolean {
  return nurSpiel(f);
}

/** Merkt vor dem Weg in einen Bildschirm der Buch-App, dass das Fenster danach offen steht. */
export function merkeRechtlichesFuerRueckkehr(): void {
  offenBeiRueckkehr = true;
}

/**
 * Liest und löscht die Merkung (einmal je Rückweg).
 * Beispiel: „Deine Daten“ geöffnet, Zurück → die Abenteuer-Ansicht zeigt das Fenster wieder.
 */
export function rechtlichesBeiRueckkehr(): boolean {
  const offen = offenBeiRueckkehr;
  offenBeiRueckkehr = false;
  return offen;
}
