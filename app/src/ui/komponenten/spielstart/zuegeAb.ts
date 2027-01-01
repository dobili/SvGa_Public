/**
 * Züge einer Eröffnung als Text mit Zugnummern, für Variantenbaum und Treffer des Namensfilters.
 *
 * Rolle im Gesamtbild: früher in Variantenbaum.tsx; seit dem 1.1.2027 nutzt auch Staerketreffer.tsx
 * sie. Abhängigkeiten: schach/notation.ts, i18n.
 */
import { sprache } from "../../../i18n/sprache";
import { sanInSprache } from "../../../schach/notation";

/**
 * Die Züge ab Halbzug `ab` mit Zugnummern in der Sprache der App.
 * Beispiel: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5", ab 5 → „3... Sf6 4. Sg5“.
 */
export function zuegeAb(folge: string, ab: number): string {
  return folge
    .split(" ")
    .map((san, i) => ({ san, i }))
    .slice(ab)
    .map(({ san, i }, j) => {
      const nummer = Math.floor(i / 2) + 1;
      const vorsatz = i % 2 === 0 ? `${nummer}. ` : j === 0 ? `${nummer}... ` : "";
      return `${vorsatz}${sanInSprache(san, sprache())}`;
    })
    .join(" ");
}
