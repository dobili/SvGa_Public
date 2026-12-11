/**
 * Welcher Planer den Spieler-Durchlauf führt, nach den Schaltern der Umgebung:
 * DURCHLAUF_NUR_HAUPTQUEST (stur), DURCHLAUF_NUR_ORT (ortssperre.ts) und DURCHLAUF_OHNE_PFEIL
 * (ohnepfeil.ts). Ausgelagert, damit durchlauf.spec.ts unter 400 Zeilen bleibt.
 * Abhängigkeiten: planer.ts, ortssperre.ts, ohnepfeil.ts, welt.ts.
 * Beispiel: DURCHLAUF_OHNE_PFEIL=1 → Pfeillosplaner, der „verloren“ über `verloren` meldet.
 */
import { Pfeillosplaner } from "./ohnepfeil";
import { Ortsplaner } from "./ortssperre";
import { Planer } from "./planer";
import type { Spieldaten } from "./welt";

/**
 * Der Planer zu den Schaltern. Eingaben: Spieldaten, die zuletzt gelesenen Zeilen (Fenster), wohin
 * „verloren“ geht (Messung). Sonderfall: Ortssperre und ohne Pfeil zugleich → Ortssperre (sie
 * dient der Abdeckung eines Orts, nicht der Wegfindung).
 */
export function waehlePlaner(
  daten: Spieldaten,
  gelesen: () => readonly string[],
  verloren: (text: string) => void,
): Planer {
  const nurHaupt = process.env.DURCHLAUF_NUR_HAUPTQUEST === "1";
  const nurOrt = process.env.DURCHLAUF_NUR_ORT ?? "";
  if (nurOrt) return new Ortsplaner(daten, nurHaupt, nurOrt);
  if (process.env.DURCHLAUF_OHNE_PFEIL === "1") {
    const mitStand = Boolean(process.env.DURCHLAUF_STAND);
    return new Pfeillosplaner(daten, nurHaupt, gelesen, verloren, mitStand);
  }
  return new Planer(daten, nurHaupt);
}
