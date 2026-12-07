/**
 * Regeln der Kartenvorstellung (Wunsch des Autors, 7.12.2026: „Wenn man eine neue Karte bekommt,
 * sollte die einmal eingeblendet werden und es die Möglichkeit geben, dass Ambrose genauer
 * erklärt, was sie macht.“).
 *
 * Rolle im Gesamtbild: Reine Funktionen ohne Oberfläche. Karten kommen aus Dialogen (Ink
 * `gibKarte`), Läden, Quests und Funden; statt jede Quelle einzeln anzufassen, vergleicht die
 * Oberwelt (oberwelt/useKartenvorstellung.tsx) den Besitz mit `vorgestellteKarten` und zeigt jede
 * neue Sorte einmal groß, sobald die Welt frei ist.
 * Abhängigkeiten: schnittstelle/spielstand.ts.
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Der Teil des Spielstands, den die Vorstellung liest. */
export type Vorstellungsstand = Pick<Abenteuerstand, "karten" | "vorgestellteKarten">;

/**
 * Die Sorten im Besitz, die noch nicht eingeblendet wurden, in der Reihenfolge des Erhalts.
 * Beispiel: Besitz [fingerzeig, waage], vorgestellt [fingerzeig] → ["waage"].
 * Sonderfall: ältere Stände ohne `vorgestellteKarten` → [] (sie werden erst still übernommen,
 * `mitAltbestand`), damit nicht alle Karten auf einmal erscheinen.
 */
export function neueKarten(stand: Vorstellungsstand): readonly string[] {
  const vorgestellt = stand.vorgestellteKarten;
  if (!vorgestellt) return [];
  return [...stand.karten]
    .filter((k) => k.anzahl > 0 && !vorgestellt.includes(k.kennung))
    .sort((a, b) => a.erhalten.localeCompare(b.erhalten))
    .map((k) => k.kennung);
}

/**
 * Ein älterer Stand ohne Liste: Alle Karten im Besitz gelten als vorgestellt. Sonst unverändert.
 * Beispiel: { karten: [fingerzeig] } → vorgestellteKarten ["fingerzeig"].
 */
export function mitAltbestand(stand: Abenteuerstand): Abenteuerstand {
  if (stand.vorgestellteKarten) return stand;
  return { ...stand, vorgestellteKarten: stand.karten.map((k) => k.kennung) };
}

/**
 * Merkt sich, dass die Sorte eingeblendet wurde (einmal je Spielstand).
 * Beispiel: vorgestellt ["fingerzeig"], neu "waage" → ["fingerzeig", "waage"].
 */
export function mitVorgestellterKarte(stand: Abenteuerstand, kennung: string): Abenteuerstand {
  const vorgestellt = stand.vorgestellteKarten ?? [];
  if (vorgestellt.includes(kennung)) return stand;
  return { ...stand, vorgestellteKarten: [...vorgestellt, kennung] };
}
