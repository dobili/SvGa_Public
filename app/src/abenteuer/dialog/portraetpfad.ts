/**
 * Dateinamen der Porträts im Zusatzpaket (Q17-2), getrennt von der Komponente Portraet.tsx.
 * Fassungen (Atmosphäre T4): `#stimmung:<fassung>` zeigt ein eigenes Bild, wenn die Fassung in
 * FASSUNGEN steht und die Datei im Paket liegt; sonst die Grundfassung (Portraet.tsx).
 * Abhängigkeiten: keine.
 */

/**
 * Stimmungen mit eigenem Bild: `jung` (Ambroses Erinnerungen) und die Fassungen aus T4 (Bilder
 * folgen). „alt“ steht nicht dabei (Befund des Autors 25.12.2026): Das deutlich ältere Einzelbild
 * wechselte mitten im Gespräch Ambroses Alter; die Stimmung zeigt jetzt „nachdenklich“ vom Blatt.
 * Andere Stimmungen (froh, lacht, …) zeigen die Grundfassung.
 */
export const FASSUNGEN: readonly string[] = [
  "jung",
  "ertappt",
  "riss",
  "lachtOhneSpott",
  "muede",
  // Ambrose starrt gebannt auf den Bildschirm des Konzerns (Gemini-Einzelporträt, 14.11.2026).
  "gebannt",
  // Nur Ambroses Gesicht beim Blick zum Coach (anbindung/Coachblick.tsx), deutlicher als im Gespräch.
  "blickLaechelt",
  "blickBesorgt",
];

/** camelCase als kebab-case: „lachtOhneSpott“ → „lacht-ohne-spott“. */
function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (b) => `-${b.toLowerCase()}`);
}

/** Ordner der großen Porträts (64 × 64 oder 96 × 96, aus dem privaten Paket). */
const GROSS = "portraets/gross/";
/** Formate der großen Porträts, in dieser Reihenfolge gesucht. */
export const GROSSE_FORMATE: readonly string[] = ["webp", "png"];

/**
 * Die Dateien eines großen Porträts zum Pfad des Ersatzbilds, in Suchreihenfolge.
 * Beispiel: „portraets/mira-lacht-ohne-spott.svg“ → „portraets/gross/mira-lacht-ohne-spott.webp“,
 * dann „….png“.
 */
export function grossePortraets(pfad: string): string[] {
  const name = pfad.replace(/^portraets\//, "").replace(/\.svg$/, "");
  return GROSSE_FORMATE.map((format) => `${GROSS}${name}.${format}`);
}

/**
 * Dateiname des Porträts.
 * Beispiel: („coachDelgado“, null) → „portraets/coach-delgado.svg“; („mira“, „lachtOhneSpott“) →
 * „portraets/mira-lacht-ohne-spott.svg“. Sonderfall: Stimmung ohne Fassung → Grundfassung.
 */
export function portraetpfad(sprecher: string, stimmung: string | null): string {
  const fassung = stimmung && FASSUNGEN.includes(stimmung) ? `-${kebab(stimmung)}` : "";
  return `portraets/${kebab(sprecher)}${fassung}.svg`;
}

/**
 * Ersatzporträt aus der eigenen Figur (skripte/ersatzportraets.mjs, 25.11.2026), ohne Fassung.
 * Beispiel: „wanderer“ → „portraets/ersatz/wanderer.png“; „statist-07“ bleibt wie es ist.
 */
export function ersatzpfad(sprecher: string): string {
  return `portraets/ersatz/${kebab(sprecher)}.png`;
}
