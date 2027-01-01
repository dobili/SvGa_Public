/**
 * Umzug einer Person auf derselben Karte (Befund des Autors, 1.1.2027, Capital Arena): {rivale} spielt an
 * einem Turniertisch, steht danach beim Vater am Fanshop und sitzt zum Finale auf der Bühne. Dafür hat eine
 * Person mehrere Einträge in orte.json (victorTisch, victorFanshop, victor), jeder mit seiner Bedingung.
 *
 * Warum: Nach einem Gespräch oder einer Partie ging der alte Eintrag zur Tür hinaus und der neue kam zur Tür
 * herein (regeln/auftritt.ts), als wären es zwei Leute. Jetzt geht die Person von ihrem letzten Platz zum
 * neuen. Dieselbe Person heißt: gleicher Name und gleiches Bild (Turnierspieler teilen nur den Namen).
 * Rolle im Gesamtbild: reine Regel für oberwelt/weltdaten.ts; auftrittsschicht.ts führt den Weg.
 * Abhängigkeiten: regeln/auftritt.ts (Typen).
 */
import type { Auftrittsfeld, Aufstellung } from "./auftritt";

/** Ein Figureneintrag aus orte.json, soweit diese Regel ihn liest. */
interface Personenangabe {
  readonly kennung: string;
  readonly name: string;
  readonly sprite?: string;
}

const kurz = (kennung: string) => kennung.slice(kennung.indexOf(".") + 1);

/**
 * Wer zieht um? Ausgabe: neuer Eintrag → Feld, auf dem die Person zuletzt stand, und die alten Einträge.
 * Eingaben: Aufstellung beim letzten Abbau, die Gehenden (gehendeFiguren), die Figuren des Orts und ob ein
 * Eintrag jetzt auf der Karte steht.
 * Beispiel: victorTisch geht, victorFanshop steht jetzt da → { victorFanshop: Feld des Tischs }.
 * Sonderfall: Stand der neue Eintrag schon vorher da, ist es kein Umzug.
 */
export function umzuege(
  vorher: Aufstellung | null,
  gehend: readonly string[],
  figuren: readonly Personenangabe[],
  steht: (name: string) => boolean,
): { readonly start: Readonly<Record<string, Auftrittsfeld>>; readonly alte: readonly string[] } {
  const start: Record<string, Auftrittsfeld> = {};
  const alte: string[] = [];
  for (const name of gehend) {
    const feld = vorher?.figuren.get(name);
    const alt = figuren.find((f) => kurz(f.kennung) === name);
    const neu = figuren.find(
      (f) =>
        alt !== undefined &&
        f !== alt &&
        f.name === alt.name &&
        f.sprite === alt.sprite &&
        !vorher?.figuren.has(kurz(f.kennung)) &&
        steht(kurz(f.kennung)),
    );
    if (!feld || !neu) continue;
    start[kurz(neu.kennung)] = feld;
    alte.push(name);
  }
  return { start, alte };
}
