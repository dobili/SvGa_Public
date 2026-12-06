/**
 * Hält das Monatsturnier stimmig (Wunsch des Autors, 6.12.2026): zählt eine abgebrochene
 * Turnierpartie als Niederlage, ehrt ein abgeschlossenes Turnier und gibt im neuen Monat das alte
 * Turnier an die Historie ab.
 *
 * Rolle im Gesamtbild: Vorbild ist useAbweichungsNachtrag.ts; App.tsx ruft den Hook in der Hülle
 * auf. Die Regel selbst ist rein (training/turnierfolge.ts, turnierAbgleich) und gibt dieselben
 * Daten zurück, wenn nichts zu tun ist; dann wird nichts geschrieben. Der Hook läuft, wenn sich
 * Turnier oder Partien ändern, und beim Start (Monatswechsel seit dem letzten Öffnen).
 * Abhängigkeiten: speicher/speicher.ts, training/turnierfolge.ts.
 */
import { useEffect } from "react";
import { aendere, useSpeicher } from "../../../speicher/speicher";
import { turnierAbgleich } from "../../../training/turnierfolge";

/**
 * Der Hook. Beispiel: Der Leser beginnt mitten in der Turnierpartie eine andere Partie → die
 * Turnierpartie steht mit 0 Punkten in der Tabelle.
 */
export function useTurnierAbgleich(): void {
  const geladen = useSpeicher((z) => z.geladen);
  const turnier = useSpeicher((z) => z.daten.turnier);
  const spiel = useSpeicher((z) => z.daten.spiel);
  useEffect(() => {
    if (!geladen || !turnier.aktuell) return;
    aendere((d) => turnierAbgleich(d, new Date())).catch((fehler: unknown) => {
      console.error("Monatsturnier nicht abgeglichen:", fehler);
    });
  }, [geladen, turnier, spiel]);
}
