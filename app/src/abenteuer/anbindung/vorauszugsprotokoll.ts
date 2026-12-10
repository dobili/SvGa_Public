/**
 * Welche Züge des Helden in dieser Sitzung Vorauszüge waren (für das Tischereignis „premove“).
 *
 * Rolle im Gesamtbild: anbindung/useVorauszug.ts merkt sich den Halbzug, wenn es einen
 * Vorauszug spielt; anbindung/Tischgespraech.tsx fragt beim Planen der Zeilen nach. Nur im
 * Speicher der Sitzung, wie das Tischgespräch selbst (es bespricht nur, was in dieser Sitzung
 * geschieht); die Partie im Speicher bleibt unverändert.
 * Abhängigkeiten: keine.
 */

const gespielt = new Set<string>();

/** Merkt, dass der Halbzug `halbzug` (1-basiert) der Partie ein Vorauszug ist. */
export function merkeVorauszug(partieId: string, halbzug: number): void {
  gespielt.add(`${partieId}:${halbzug}`);
}

/** War der Halbzug `halbzug` (1-basiert) der Partie ein Vorauszug? */
export function warVorauszug(partieId: string, halbzug: number): boolean {
  return gespielt.has(`${partieId}:${halbzug}`);
}
