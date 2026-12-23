/**
 * Bilder in der Sprache des Spiels und mit der gewählten Figur (Wunsch des Autors 19.12.2026, Szenenbild sammlungWanderer:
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
 * Ebenso die Figur (Zusage des Autors, 23.12.2026): Szenenbilder, auf denen das Kind zu sehen ist,
 * gibt es als `<name>.held.webp` und `<name>.heldin.webp`; sonst sähe die Heldin dort einen Jungen in
 * anderer Jacke. Trägt ein solches Bild auch Schrift, liegt es je Figur und Sprache vor
 * (`<name>.held.en.webp`; die Bildprüfung verlangt es). Geladen wird nur die passende Fassung
 * (paket/aktton.ts).
 * Abhängigkeiten: texte/texte.ts (Grundsprache), regeln/heldfigur.ts (Fassungsname).
 */
import { heldfassung } from "../regeln/heldfigur";
import type { Heldfigur } from "../schnittstelle/spielstand";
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
 * Alle Pfade, unter denen das Bild liegen kann, das genaueste zuerst: Figur und Sprache, Figur,
 * Sprache, Grundbild. Beispiel: („bilder/sammlung-wanderer.webp“, „en“, „heldin-0“) →
 * „….heldin.en.webp“, „….heldin.webp“, „….en.webp“, „….webp“. Sonderfall: ohne Spielstand (null)
 * oder mit einem Pfad ohne .webp keine Heldenfassung.
 */
export function bildfassungen(pfad: string, sprache: string, figur: Heldfigur | null): string[] {
  const eigen =
    figur !== null && pfad.endsWith(ENDUNG)
      ? `${pfad.slice(0, -ENDUNG.length)}.${heldfassung(figur)}${ENDUNG}`
      : null;
  return [eigen, pfad]
    .filter((p) => p !== null)
    .flatMap((p) => [sprachfassung(p, sprache), p])
    .filter((p) => p !== null);
}

/**
 * Adresse des Bildes für Sprache und Figur: die erste Fassung, die im Paket liegt.
 * Beispiel: englisch und im Paket liegt „sammlung-wanderer.en.webp“ → dessen Adresse; sonst die
 * von „sammlung-wanderer.webp“. Ausgabe null, wenn alle fehlen.
 */
export async function ladeFassung(
  pfad: string,
  sprache: string,
  figur: Heldfigur | null,
  laden: Bildlader,
): Promise<string | null> {
  for (const fassung of bildfassungen(pfad, sprache, figur)) {
    const adresse = await laden(fassung);
    if (adresse !== null) return adresse;
  }
  return null;
}
