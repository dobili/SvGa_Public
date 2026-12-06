/**
 * Abzeichen des Monatsturniers (Wunsch des Autors, 6.12.2026) als eigene Teilliste von ABZEICHEN.
 *
 * Rolle im Gesamtbild: Wer ein Monatsturnier gegen Bots gewinnt (Platz 1 mit allen fünf eigenen
 * Partien, Turnierhistorie in training/monatsturnier.ts), bekommt das Abzeichen „Turniersieg“; es
 * schaltet den Titel „Turniersieger“ frei (training/extraliste.ts). Geteilter erster Platz zählt.
 * Abhängigkeiten: abzeichen.ts (Typ), training/monatsturnier.ts, lucide-react (Zeichen).
 */
import { Trophy } from "lucide-react";
import { TURNIERBOTS } from "../../../training/monatsturnier";
import type { Abzeichenangabe } from "./abzeichen";

/** Die Abzeichen des Monatsturniers in der Reihenfolge des Gitters. */
export const TURNIER_ABZEICHEN: readonly Abzeichenangabe[] = [
  {
    kennung: "turniersieg",
    symbol: Trophy,
    erfuellt: (g) =>
      g.daten.turnier.historie.some((e) => e.platz === 1 && e.partien >= TURNIERBOTS),
  },
];
