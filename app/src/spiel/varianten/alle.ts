/**
 * Alle Varianten der App angemeldet (Auftrag des Hauptchats, 26.11.2026): Wer eine Variante baut,
 * trägt ihre Datei hier mit einer Zeile ein. Speicher, Partie und Spielhülle importieren diese Datei
 * und sehen so jede angemeldete Variante, egal wo sie gebaut wurde.
 * Ausnahme seit 4.12.2026: Die Sonderformen Nebel, Ente und Tandem gehören zum Schach-Abenteuer
 * (abenteuer/varianten/sonderformen.ts) und melden sich erst an, wenn sein Code geladen wird
 * (abenteuer/varianten/alle.ts, oder beim Laden des Speichers über `ladeSpielvarianten`). So liegt
 * in der Buch-Fassung kein Spielcode im Startpfad (bau/startpfad.ts). Ihre Kennungen stehen hier,
 * damit der Speicher gespeicherte Partien dieser Varianten auch vorher behält.
 * Abhängigkeiten: die Variantenmodule (jedes meldet sich beim Laden an), pwa/fassung.ts.
 */
import "./standardvarianten";
import "./maerchenfiguren";
import { ladeTeil } from "../../app/teilladen";
import { mitSpiel } from "../../pwa/fassung";
import { varianteVon } from "./variante";

export { alleVarianten, varianteVon } from "./variante";

/** Kennungen der Varianten, die das Abenteuer beim Laden anmeldet (Test in varianten.test.ts). */
export const NACHGELADENE_VARIANTEN: readonly string[] = ["nebel", "ente", "tandem"];

/**
 * Ist die Kennung eine Variante der App, angemeldet oder vom Abenteuer angekündigt?
 * Zweck: Der Speicher behält die Variante einer Partie, auch bevor das Abenteuer geladen ist.
 * Beispiel: bekannteVariante("tandem") → true schon beim Start; bekannteVariante("xyz") → false.
 */
export function bekannteVariante(kennung: string): boolean {
  return varianteVon(kennung) !== undefined || NACHGELADENE_VARIANTEN.includes(kennung);
}

/**
 * Meldet die Varianten des Abenteuers an, wenn diese Fassung das Spiel zeigt (dynamischer Import).
 *
 * Warum: Gespeicherte Partien der Sonderformen sollen beim Lesen des Speichers mit ihren Regeln
 * rechnen wie vor der Entkopplung (4.12.2026); der Speicher wartet deshalb beim Laden darauf. In
 * der Buch-Fassung gibt es kein Spiel, dort lädt nichts nach.
 * Sonderfall: Ein Ladefehler (etwa offline ohne Speicher des Bausteins, oder eine nicht lesbare
 * Fassung) wird gemeldet und hält
 * das Laden der Nutzerdaten nicht auf; die Partien rechnen dann bis zum Laden des Spiels ohne
 * Sonderregeln.
 */
export async function ladeSpielvarianten(): Promise<void> {
  try {
    if (!mitSpiel()) return;
    await ladeTeil(() => import("../../abenteuer/varianten/sonderformen"));
  } catch (fehler) {
    console.error("Varianten des Abenteuers nicht geladen:", fehler);
  }
}
