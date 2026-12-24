/**
 * Nachgeladene Teile der App holen, mit einem zweiten Versuch (24.12.2026).
 *
 * Warum: Scheitert ein `import()` (selten bricht der Browser eine Datei ab, die der Service Worker
 * schon hat; ohne Netz fehlt sie), blieb die Fehlerseite stehen, bis man die App ganz schloss. Ein
 * zweiter Versuch hilft meist sofort. Manche Browser merken sich den Fehlschlag derselben Adresse bis
 * zum Neuladen; dann sagt die Fehlerseite das und bietet „Neu laden“ (app/Bildschirmgrenze.tsx).
 * Von selbst lädt hier nichts die Seite neu: Es könnte eine Eingabe verloren gehen.
 * Rolle im Gesamtbild: jeder dynamische Import der App läuft hier durch (nachladen.tsx, i18n,
 * Varianten …; teilladen.quelltext.test.ts wacht darüber). Abhängigkeiten: keine.
 * Beispiel: `ladeTeil(() => import("../ui/bildschirme/Druckansicht"))`.
 */

/** Pause vor dem zweiten Versuch (ms). */
export const ZWEITER_VERSUCH_MS = 400;

/** Meldungen der Browser für eine nicht geladene Datei: Chromium, Safari, Firefox, Stile von Vite. */
const LADEMELDUNG =
  /dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

/**
 * Ist das ein Ladefehler (Datei nicht angekommen) und kein Fehler im Programm?
 * Beispiel: „Failed to fetch dynamically imported module: …“ → ja; „x is undefined“ → nein.
 */
export function istLadefehler(fehler: unknown): boolean {
  return fehler instanceof Error && LADEMELDUNG.test(fehler.message);
}

/**
 * Holt einen Teil der App; bei einem Ladefehler nach kurzer Pause genau einmal erneut.
 * Eingabe: die Ladefunktion mit dem `import()`. Ausgabe: das Modul.
 * Sonderfall: Ein Fehler im Teil selbst und ein zweiter Ladefehler gehen an den Aufrufer.
 */
export async function ladeTeil<T>(lade: () => Promise<T>): Promise<T> {
  try {
    return await lade();
  } catch (fehler) {
    if (!istLadefehler(fehler)) throw fehler;
    console.warn("Teil der App nicht geladen, zweiter Versuch:", fehler);
    await new Promise((weiter) => setTimeout(weiter, ZWEITER_VERSUCH_MS));
    return lade();
  }
}
