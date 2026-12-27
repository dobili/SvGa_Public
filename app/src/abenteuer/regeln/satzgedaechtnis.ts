/**
 * Welche Sätze hat Ambrose am Brett zuletzt gesagt (docs/spiel/29_Tischgespraech.md, Abschnitt 9)?
 * Derselbe Satz soll frühestens nach etwa zehn Partien wiederkommen.
 *
 * Rolle im Gesamtbild: reine Regeln. Der Spielstand merkt sich die Schlüssel der letzten Sätze
 * (`gezeigteSaetze`), anbindung/tischtexte.ts wählt damit, anbindung/dienste.ts schreibt.
 * Warum 30: höchstens zwei Sätze je Partie, meist einer oder keiner; das reicht für mindestens 15
 * Partien und bleibt klein.
 * Abhängigkeiten: schnittstelle/spielstand.ts (Typ).
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** So viele Sätze merkt sich der Spielstand. */
export const SAETZE_GEMERKT = 30;

/**
 * Der erste Satz der Reihe, der nicht unter den gemerkten ist; sind alle dabei, der älteste.
 * Eingaben: Schlüssel in der Reihenfolge der Partie, gemerkte Schlüssel (der jüngste zuletzt).
 * Beispiel: Reihe a, b, c, gemerkt a → b; gemerkt c, a, b → c. Sonderfall: leere Reihe → null.
 */
export function frischerSatz(reihe: readonly string[], gemerkt: readonly string[]): string | null {
  const alter = (s: string) => gemerkt.lastIndexOf(s);
  return reihe.reduce<string | null>(
    (bester, s) => (bester === null || alter(s) < alter(bester) ? s : bester),
    null,
  );
}

/** Der Stand mit diesem Satz als jüngstem; der älteste über SAETZE_GEMERKT fällt weg. */
export function mitSatz(stand: Abenteuerstand, schluessel: string): Abenteuerstand {
  const bisher = (stand.gezeigteSaetze ?? []).filter((s) => s !== schluessel);
  return { ...stand, gezeigteSaetze: [...bisher, schluessel].slice(-SAETZE_GEMERKT) };
}
