/**
 * Nachgeladene Teile der App holen, mit einem zweiten Versuch (24.12.2026).
 *
 * Warum: Scheitert ein `import()` (selten bricht der Browser eine Datei ab, die der Service Worker
 * schon hat; ohne Netz fehlt sie), blieb die Fehlerseite stehen, bis man die App ganz schloss. Ein
 * zweiter Versuch hilft in Chromium sofort. Safari merkt sich den Fehlschlag einer Adresse, ohne
 * Service Worker sogar über das Neuladen hinweg (WebKit-Lauf 24.12.2026); deshalb holt
 * `frischeTeileAuf` die Dateien vorher ausdrücklich neu. Hilft auch das nicht, sagt die Fehlerseite
 * es und bietet „Neu laden“ (app/Bildschirmgrenze.tsx).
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

/** Länger wartet niemand auf das Auffrischen (ms). */
const AUFFRISCHEN_HOECHSTENS_MS = 3000;

/**
 * Holt alle vorgemerkten Dateien nachgeladener Teile am Speicher des Browsers vorbei neu, damit ein
 * gemerkter Fehlschlag verschwindet. Vite nennt sie als `<link rel="modulepreload">`; die Meldung des
 * Fehlers nennt die Datei in Safari nicht. Sonderfall: im Worker (kein `document`) nichts.
 */
export async function frischeTeileAuf(): Promise<void> {
  if (typeof document === "undefined") return;
  const verweise = document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]');
  const abrufe = [...verweise].map((v) =>
    fetch(v.href, { cache: "reload" }).then(
      (antwort) => antwort.arrayBuffer(),
      () => undefined, // Fehlt die Datei weiter, meldet das der nächste Import.
    ),
  );
  const frist = new Promise((weiter) => setTimeout(weiter, AUFFRISCHEN_HOECHSTENS_MS));
  await Promise.race([Promise.all(abrufe), frist]);
}

/** „Neu laden“ nach einem Ladefehler: erst auffrischen, dann die Seite neu laden. */
export async function ladeNeuNachLadefehler(): Promise<void> {
  await frischeTeileAuf();
  window.location.reload();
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
    await frischeTeileAuf();
    return lade();
  }
}
