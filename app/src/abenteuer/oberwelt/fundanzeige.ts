/**
 * Was ein Fund im Fund-Fenster zeigt: sein Bild oder, bei einer losen Seite mit Stellung
 * (funde.json `brett`, Paket „Buchseiten“, 19.12.2026), das kleine Brett (Fundbrett.tsx).
 *
 * Warum über die Bildangabe der Meldung: Die Meldung trägt nur einen Text und eine Bildangabe
 * (kern.ts, meldungsstau.ts, Oberwelt.tsx); eine Stellung reist als „brett:<FEN>“ mit, und die
 * Meldungsleiste zeichnet dann das Brett statt eines Bildes. So bleibt die Meldungskette unverändert.
 * Abhängigkeiten: fensterbankfunde.ts (Bildpfad), daten/laden.ts (Typ).
 */
import type { Funddaten } from "../daten/laden";
import { bildDesFundes } from "./fensterbankfunde";

/** Vorsilbe einer Stellung in der Bildangabe der Meldung. */
const BRETT = "brett:";

/**
 * Bildangabe der Fundmeldung: „brett:<FEN>“ bei einer Stellung, sonst der Bildpfad.
 * Beispiel: seite03 mit FEN → „brett:r1bqkbnr/…“; der Kompass → „bilder/fund-kompass.webp“.
 */
export function fundmeldungsbild(fund: Pick<Funddaten, "kennung" | "bild" | "brett">): string {
  return fund.brett ? `${BRETT}${fund.brett.fen}` : bildDesFundes(fund);
}

/** Die FEN aus einer Bildangabe „brett:<FEN>“, sonst null. */
export function stellungDerMeldung(bild: string | null): string | null {
  return bild?.startsWith(BRETT) ? bild.slice(BRETT.length) : null;
}
