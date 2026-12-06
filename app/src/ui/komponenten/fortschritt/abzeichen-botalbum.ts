/**
 * Abzeichen des Sammelalbums der Bots (Wunsch des Autors, 6.12.2026) als eigene Teilliste von
 * ABZEICHEN: 10, 25 und 50 besiegte Bots und das volle Album (alle vorgefertigten Bots).
 *
 * Rolle im Gesamtbild: Meilensteine auf dem Weg durch das Album (ui/komponenten/botalbum/).
 * Gezählt wird wie dort: ein Bot, sobald er in irgendeiner Zeitklasse gewertet besiegt ist
 * (speicher/besiegt.ts). Die Orden der Bündel (botorden.ts) zählen je Stufe; diese Abzeichen
 * zählen quer über alle Stufen, damit auch Wege ohne volles Bündel belohnt werden.
 * Abhängigkeiten: abzeichen.ts (Typ), botalbum.ts, engine/gegner.ts, lucide-react (Zeichen).
 */
import { Bot, Crown, GalleryVerticalEnd, type LucideIcon } from "lucide-react";
import { GEGNER } from "../../../engine/gegner";
import { besiegteAnzahl } from "../botalbum/botalbum";
import type { Abzeichenangabe, Abzeichengrundlage } from "./abzeichen";
import { zielanteil } from "./abzeichenanteil";

/** Die Stufen des Albums; das letzte ist das volle Album (heute 84 Bots). */
export const BOTALBUM_ABZEICHEN_ZAHLEN = {
  zehn: 10,
  fuenfundzwanzig: 25,
  fuenfzig: 50,
  alle: GEGNER.length,
} as const;

/** Besiegte vorgefertigte Bots des Lesers. */
function besiegte(g: Abzeichengrundlage): number {
  return besiegteAnzahl(g.daten.spiel.besiegt);
}

/** Ein Abzeichen „ziel Bots besiegt“. Beispiel: stufe("botalbum10", Bot, 10). */
function stufe(kennung: string, symbol: LucideIcon, ziel: number): Abzeichenangabe {
  return {
    kennung,
    symbol,
    erfuellt: (g) => besiegte(g) >= ziel,
    fortschritt: (g) => zielanteil(besiegte(g), ziel),
  };
}

/** Die Abzeichen des Albums in der Reihenfolge des Gitters. */
export const BOTALBUM_ABZEICHEN: readonly Abzeichenangabe[] = [
  stufe("botalbum10", Bot, BOTALBUM_ABZEICHEN_ZAHLEN.zehn),
  stufe("botalbum25", Bot, BOTALBUM_ABZEICHEN_ZAHLEN.fuenfundzwanzig),
  stufe("botalbum50", GalleryVerticalEnd, BOTALBUM_ABZEICHEN_ZAHLEN.fuenfzig),
  stufe("botalbumVoll", Crown, BOTALBUM_ABZEICHEN_ZAHLEN.alle),
];
