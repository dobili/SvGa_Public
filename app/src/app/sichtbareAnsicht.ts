/**
 * Merkt, welche Ansicht gerade zu sehen ist, für Code außerhalb von React.
 *
 * Warum: Wird eine Ansicht abgebaut, sagt ihr React nicht, was danach kommt. Der Ton des Abenteuers
 * muss es wissen: Kommt wieder eine Ansicht des Spiels (Karte → Partie), klingt er weiter, geht es
 * in die Lern-App, blendet er sofort aus (abenteuer/ton/tonuebergabe.ts, Befund des Autors
 * 23.12.2026: nach Partie und Rätsel kam die Musik nicht gleich wieder).
 * Rolle im Gesamtbild: navigation.tsx meldet jeden Stand des Stapels.
 * Abhängigkeiten: stapel.ts (nur der Typ).
 */
import type { Ansicht } from "./stapel";

let sichtbar: Ansicht | null = null;

/** Meldet die oberste Ansicht des Stapels. Eingabe: die Ansicht. */
export function merkeSichtbareAnsicht(ansicht: Ansicht): void {
  sichtbar = ansicht;
}

/**
 * Die Kennung der sichtbaren Zusatzansicht, sonst null.
 * Beispiel: Partie des Abenteuers → „abenteuer-partie“; Buch oder „Meine Partien“ → null.
 */
export function sichtbareZusatzansicht(): string | null {
  return sichtbar?.bildschirm === "zusatz" ? sichtbar.kennung : null;
}
