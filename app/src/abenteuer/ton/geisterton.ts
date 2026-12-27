/**
 * Der leise Ton, mit dem Ambrose am Brett auftritt (Wunsch des Autors, 27.12.2026): der
 * Glockenspielton der Sternschnuppen, viel leiser als in der Welt.
 *
 * Rolle im Gesamtbild: anbindung/Sprechkopf.tsx spielt ihn, wenn Ambrose etwas sagt; nur mit
 * eingeschaltetem Ton. Fehlt der Klang im Paket, bleibt es still.
 * Abhängigkeiten: ton/tonregie.ts.
 */
import { tonregie } from "./tonregie";

const KLANG = "sternschnuppe";
/** Anteil der Lautstärke: ein Hauch neben Zugklang und Musik. */
const PEGEL = 0.3;

/** Spielt den Ton einmal, mit seinem Anschlag; mit Untertiteln steht er dort wie jeder Klang. */
export function spieleGeisterton(): void {
  tonregie.klangEinmal(KLANG, { versatz: 0, pegel: PEGEL, einblenden: 0 });
}
