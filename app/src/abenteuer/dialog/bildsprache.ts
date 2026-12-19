/**
 * Bilder in der Sprache des Spiels (Wunsch des Autors 19.12.2026, Szenenbild sammlungWanderer:
 * deutsch das Cover „Schach von Grund auf“, englisch „Chess from the Ground Up“).
 *
 * Warum: Manche Bilder tragen Schrift (Buchcover, Schilder, Zeitungen). Eine zweite Kennung je
 * Sprache hätte jede Ink-Datei doppelt gebraucht; stattdessen sucht die App neben
 * `bilder/<name>.webp` zuerst `bilder/<name>.<sprache>.webp`. Fehlt die Sprachfassung, gilt das
 * Grundbild, so dass jedes Bild ohne Schrift in allen Sprachen weiter nur einmal im Paket liegt.
 * Für die Grundsprache (Deutsch) gibt es keine Sprachfassung: Das Grundbild ist deutsch.
 * Gilt für `#bild` und `#szenenbild` (dialog/usePaketbild.ts). Der Paketbau nimmt jedes WebP im
 * Ordner bilder/ mit (skripte/baue-abenteuerpaket.mjs), also auch `<name>.en.webp`; die
 * Bildprüfung (pipeline/abenteuer/bildpruefung.py) zählt sie zum Grundbild.
 * Abhängigkeiten: texte/texte.ts (Grundsprache).
 */
import { GRUNDSPRACHE } from "../texte/texte";

/** Endung der Bilder im Paket (wie dialog/grossbild.ts). */
const ENDUNG = ".webp";

/**
 * Pfad der Sprachfassung eines Bildes, oder null in der Grundsprache.
 * Beispiel: („bilder/sammlung-wanderer.webp“, „en“) → „bilder/sammlung-wanderer.en.webp“;
 * („…“, „de“) → null. Sonderfall: Pfad ohne .webp → null (kein Bild der Großansicht).
 */
export function sprachfassung(pfad: string, sprache: string): string | null {
  if (sprache === GRUNDSPRACHE || !pfad.endsWith(ENDUNG)) return null;
  return `${pfad.slice(0, -ENDUNG.length)}.${sprache}${ENDUNG}`;
}

/** Lädt eine Datei des Pakets als Adresse, null, wenn sie fehlt (paket/paketlader.ts). */
export type Bildlader = (pfad: string) => Promise<string | null>;

/**
 * Adresse des Bildes in der Sprache: erst die Sprachfassung, fehlt sie, das Grundbild.
 * Beispiel: englisch und im Paket liegt „sammlung-wanderer.en.webp“ → dessen Adresse; sonst die
 * von „sammlung-wanderer.webp“. Ausgabe null, wenn beide fehlen.
 */
export async function ladeInSprache(
  pfad: string,
  sprache: string,
  laden: Bildlader,
): Promise<string | null> {
  const eigen = sprachfassung(pfad, sprache);
  const adresse = eigen === null ? null : await laden(eigen);
  return adresse ?? laden(pfad);
}
