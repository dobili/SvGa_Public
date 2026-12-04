/**
 * Adresse eines Extrabilds und sein Rückfall (gezeichnete Bilder, 4.12.2026).
 *
 * Rolle im Gesamtbild: Rahmen, Hintergründe und Anstecker mit gezeichnetem Bild (WebP unter
 * public/extras/bilder/) liegen nicht im Vorab-Speicher des Service Workers. Offline vor dem
 * ersten Ansehen lädt das WebP nicht; dann tauscht `beiFehler` die Quelle einmal gegen das eigene
 * SVG (training/extratypen.ts, `rueckfall`), das immer vorab geladen ist.
 * Abhängigkeiten: training/extras.ts (Typ).
 */
import type { SyntheticEvent } from "react";
import type { Extra } from "../../../training/extras";

/** Bild eines Extras relativ zur App. Beispiel: „extras/rahmen-gold.svg“ → „/app/extras/…“. */
export function extraquelle(extra: Extra): string {
  return `${import.meta.env.BASE_URL}${extra.bild}`;
}

/**
 * Fehlerbehandlung für `<img onError>`: einmal auf das SVG wechseln, danach nichts mehr (kein
 * Kreislauf, falls auch das SVG fehlt). Ohne Rückfall: undefined, das Bild bleibt leer.
 */
export function beiFehler(
  extra: Extra,
): ((e: SyntheticEvent<HTMLImageElement>) => void) | undefined {
  const rueckfall = extra.rueckfall;
  if (!rueckfall) return undefined;
  const ziel = `${import.meta.env.BASE_URL}${rueckfall}`;
  return (e) => {
    const bild = e.currentTarget;
    if (!bild.src.endsWith(rueckfall)) bild.src = ziel;
  };
}
