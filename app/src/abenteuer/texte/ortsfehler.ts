/**
 * Der Satz, wenn ein Ort nicht laden kann: was fehlt und was hilft (N59, 25.12.2026).
 *
 * Warum: „Dorthin geht es noch nicht (riverton.aussen ist noch nicht gebaut)“ und „Failed to fetch“
 * standen da, wenn nur das Internet fehlte.
 * Rolle im Gesamtbild: oberwelt/kern.ts (Kartenwechsel), oberwelt/useWeltladen.ts und
 * oberwelt/useDialogende.ts. Abhängigkeiten: paket/ladegrund.ts, texte.ts.
 */
import { ladegrund } from "../paket/ladegrund";
import { fehlertext, tSpiel } from "./texte";

/**
 * Der Satz zum Fehler. Beispiel: TypeError „Failed to fetch“ → „Dieser Ort ist noch nicht ganz
 * geladen, und gerade fehlt das Internet. …“. Sonderfall: anderer Grund → `sonst`, ohne `sonst` die
 * bisherige Meldung mit dem technischen Fehler.
 */
export function ortsfehler(fehler: unknown, sonst?: string): string {
  const grund = ladegrund(fehler);
  if (grund !== "unbekannt") return tSpiel(`oberwelt.ort.${grund}`);
  return sonst ?? tSpiel("oberwelt.fehler", { fehler: fehlertext(fehler) });
}
