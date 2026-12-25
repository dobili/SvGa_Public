/**
 * Bedingungen einzelner Tourschritte (touren.ts, `nurWenn`).
 *
 * Rolle im Gesamtbild: Die erste Tour (starttouren.ts) zeigt den Hinweis zum Installieren nur,
 * wenn die App im Browser-Tab läuft; installiert wäre er überflüssig. Ohne Browser (Tests in
 * Node) gilt die Bedingung als nicht erfüllt, der Schritt fällt dann weg. Den Satz zur Leiste gibt
 * es zweimal, mit und ohne „Abenteuer“, je nachdem, ob die Leiste den Reiter zeigt (Selbstprüfung
 * N2370, 6.12.2026: Die volle Fassung nannte den Reiter nicht).
 * Abhängigkeiten: touren.ts (Typ), pwa/fassung.ts.
 */
import { mitSpiel } from "../pwa/fassung";
import type { Tourbedingung } from "./touren";

/** Ob die App als installierte App läuft (Startbildschirm), nicht im Browser-Tab. */
function installiert(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  const ios = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return ios || window.matchMedia("(display-mode: standalone)").matches;
}

/** Wie die Leiste (Leiste.tsx): Reiter „Abenteuer“ nur außerhalb der Fassung für die Leser. */
export function mitAbenteuer(): boolean {
  return !__VEROEFFENTLICHUNG__ && mitSpiel();
}

/**
 * Ob die Bedingung eines Schritts gerade gilt.
 * Beispiel: im Browser-Tab → „nichtInstalliert“ gilt; als installierte App → gilt nicht.
 * Volle Fassung (mit Spiel) → „mitAbenteuer“ gilt, „ohneAbenteuer“ nicht.
 */
export function bedingungErfuellt(bedingung: Tourbedingung): boolean {
  if (bedingung === "nichtInstalliert") return !installiert();
  if (bedingung === "mitAbenteuer") return mitAbenteuer();
  return !mitAbenteuer();
}
