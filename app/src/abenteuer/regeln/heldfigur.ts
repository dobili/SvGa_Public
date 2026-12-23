/**
 * Figur des Helden: Held oder Heldin (Wunsch des Autors, 22.11.2026: „Am Anfang optional eine
 * Heldin wählbar machen“).
 *
 * Warum nur ein Bild: Die Dialoge sind geschlechtsneutral (Stilregel 5.2, Dokument 02: Name
 * wählbar, keine Substantive mit Geschlecht für {held}; Dauertest pipeline/abenteuer/heldneutral.py).
 * Die Wahl ändert deshalb nur den Figurenbogen in der Welt. Die Heldin erstellt der Autor noch in
 * PixelLab; solange ihr Bogen im Paket fehlt, zeigt die Welt den Helden (weltdaten.ts) und die
 * Wahl einen Platzhalter (anbindung/Heldwahl.tsx).
 * Rolle im Gesamtbild: regeln/spielstand.ts liest das Feld `held.figur`; weltdaten.ts lädt den Bogen.
 * Seit 23.12.2026 zeigen auch die Szenenbilder die gewählte Figur (Zusage des Autors): Neben
 * `bilder/<name>.webp` liegen `<name>.held.webp` und `<name>.heldin.webp` (dialog/bildsprache.ts);
 * `verbindeHeldwahl` sagt dem Laden, wer gerade spielt.
 * Abhängigkeiten: schnittstelle/spielstand.ts (Typ).
 */
import type { Heldfigur } from "../schnittstelle/spielstand";

// Seit 4.12.2026 in schnittstelle/spielstand.ts, weil der Speicher sie beim Lesen braucht.
export { ERSATZFIGUR, HELDFIGUREN, heldfigurAus } from "../schnittstelle/spielstand";

/**
 * Pfad des Bogens im Paket (alter Ordner; figurbogen.ts sucht zuerst unter figuren32/).
 * Beispiel: heldbogenpfad("heldin-0") → "figuren/heldin-0.png".
 */
export function heldbogenpfad(figur: Heldfigur): string {
  return `figuren/${figur}.png`;
}

/** Name der Bildfassung je Figur: `<name>.held.webp`, `<name>.heldin.webp`. */
const FASSUNG: Readonly<Record<Heldfigur, string>> = { "held-0": "held", "heldin-0": "heldin" };

/** Eine Heldenfassung am Ende des Dateinamens, auch mit Sprache („….heldin.en.webp“). */
const HELDENFASSUNG = /\.(held|heldin)(?:\.[a-z]{2})?\.webp$/;

/** Fassungsname der Figur. Beispiel: heldfassung("heldin-0") → "heldin". */
export function heldfassung(figur: Heldfigur): string {
  return FASSUNG[figur];
}

/**
 * Ob eine Datei des Pakets für diese Figur vorab geladen wird: ihre Heldenfassung und alles, wozu es
 * keine gibt. Warum: Je Spielstand ist nur eine Fassung zu sehen; Grundbild und beide Fassungen zu
 * laden kostete dreifach. Ein Grundbild mit Fassungen trägt `ersetzt` (schnittstelle/paket.ts).
 * Beispiel: „bilder/bruecke-zeugnis.held.webp“ für „heldin-0“ → false; „bilder/busfahrt.webp“ →
 * true. Sonderfall: ohne Spielstand (null) nichts davon, die Wahl steht noch aus.
 */
export function gehoertZurFigur(
  datei: { readonly pfad: string; readonly ersetzt?: boolean },
  figur: Heldfigur | null,
): boolean {
  if (datei.ersetzt === true) return false;
  const fassung = HELDENFASSUNG.exec(datei.pfad)?.[1];
  return fassung === undefined || (figur !== null && fassung === heldfassung(figur));
}

/** Woher die Wahl kommt (modul/abenteuer.tsx verbindet den Spielstand). */
let wahlquelle: () => Heldfigur | null = () => null;

/** Verbindet die Wahl mit dem Spielstand, einmal beim Start des Bausteins (wie regeln/rivalform.ts). */
export function verbindeHeldwahl(quelle: () => Heldfigur | null): void {
  wahlquelle = quelle;
}

/** Wer gerade spielt; null ohne Spielstand. */
export function heldfigurJetzt(): Heldfigur | null {
  return wahlquelle();
}
