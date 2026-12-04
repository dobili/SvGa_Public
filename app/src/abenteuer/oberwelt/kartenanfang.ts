/**
 * Rettung aus einer Klemme (Wunsch des Autors, 4.12.2026): Der Autor lief am Zaun durch die
 * Kollision und steckte danach fest. Ein Knopf im Spielmenü der Testfassung setzt den Helden an den
 * Anfang der Karte, auf der er steht, damit der Spielstand nicht verloren ist.
 *
 * Warum ein eigenes Bindeglied: Das Spielmenü (anbindung/Spielmenue.tsx) kennt die Oberwelt nicht;
 * die Oberwelt meldet hier beim Laden einer Karte, wie sie den Helden zurücksetzt (wie
 * sicherungswunsch.ts fürs Speichern).
 * Rolle im Gesamtbild: Bindeglied ohne React-Kontext; die Oberwelt meldet in useWeltladen.ts an.
 * Abhängigkeiten: begehbar.ts (Tiled-Karte).
 */
import type { Tiledkarte } from "./begehbar";

/** Name des Startpunkts einer Karte (Reisen, ankunft.ts). */
const START = "start";

let rettung: (() => void) | null = null;

/** Die Oberwelt meldet, wie sie den Helden an den Kartenanfang setzt (null beim Abbau). */
export function meldeKartenanfang(neu: (() => void) | null): void {
  rettung = neu;
}

/** Setzt den Helden an den Anfang der Karte; false, wenn keine Welt steht. */
export function zumKartenanfang(): boolean {
  if (!rettung) return false;
  rettung();
  return true;
}

/**
 * Der Auslöser, an dem der Held am Kartenanfang ankommt: der Startpunkt, sonst der erste Übergang
 * der Karte; null, wenn es beides nicht gibt.
 * Beispiel: Park von Maple Falls ohne Start, Übergänge „stadt“ und „see“ → „stadt“.
 */
export function anfangsausloeser(karte: Tiledkarte, uebergaenge: readonly string[]): string | null {
  const hatStart = karte.layers.some((e) => (e.objects ?? []).some((o) => o.name === START));
  return hatStart ? START : (uebergaenge[0] ?? null);
}
