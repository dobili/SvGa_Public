/**
 * Kleine Hilfen für den Offline-Kern ohne Abhängigkeit von vite-plugin-pwa, damit sie in Node
 * testbar sind: Warten auf einen wirklich aktiven Service Worker und der Takt der Update-Suche.
 *
 * Rolle im Gesamtbild: app/offlineKern.ts nutzt sie (V1 und V3, Nutzungsprüfung 25.10.2026), dazu
 * die Regel, wann ein Tab nach dem Wechsel auf eine neue Version neu lädt (Prüfbericht PWA,
 * 4.12.2026).
 * Abhängigkeiten: keine.
 */

/** Der Teil von ServiceWorkerContainer, den das Warten braucht (für Tests nachbildbar). */
export interface WorkerContainer {
  readonly ready: Promise<{ readonly active: ServiceWorker | null }>;
}

/** Zustände, in denen ein Worker nicht mehr aktiv werden kann oder es schon ist. */
const ENDZUSTAENDE: readonly ServiceWorkerState[] = ["activated", "redundant"];

/**
 * Wartet, bis ein Service Worker die Seite wirklich bedienen kann.
 *
 * Zweck: „Offline bereit“ erst melden, wenn es stimmt.
 * Warum: vite-plugin-pwa ruft onOfflineReady schon beim Zustand „installed“, also bevor der
 * Worker aktiviert ist. Schließt der Leser die App in diesem Moment, gibt es beim nächsten
 * Öffnen ohne Netz womöglich noch keinen aktiven Worker. `navigator.serviceWorker.ready` liefert
 * die Registrierung, sobald ein Worker aktiv wird („activating“); erst „activated“ heißt fertig.
 * Eingabe: der Container (im Browser navigator.serviceWorker).
 * Ausgabe: true, sobald der aktive Worker „activated“ ist; false, wenn er unterwegs „redundant“
 * wird (dann übernimmt meist ein neuerer Worker, und die Fortschrittsabfrage fragt weiter).
 * Beispiel: erster Besuch, Dateien geladen, Worker „activating“ → erfüllt kurz darauf mit true.
 * Sonderfälle: Ein schon aktivierter Worker (jeder spätere Start) → sofort true.
 */
export async function warteAufAktivenWorker(container: WorkerContainer): Promise<boolean> {
  const { active: worker } = await container.ready;
  if (!worker) return false;
  if (ENDZUSTAENDE.includes(worker.state)) return worker.state === "activated";
  return new Promise<boolean>((erfuellen) => {
    const beiWechsel = () => {
      if (!ENDZUSTAENDE.includes(worker.state)) return;
      worker.removeEventListener("statechange", beiWechsel);
      erfuellen(worker.state === "activated");
    };
    worker.addEventListener("statechange", beiWechsel);
  });
}

/** Höchstens so oft sucht die App beim Zurückkehren nach einem Update: einmal je Stunde. */
export const UPDATE_ABSTAND_MS = 60 * 60 * 1000;

/**
 * Ob beim Zurückkehren in die App wieder nach einem Update gesucht werden soll.
 *
 * Zweck und Warum (V3): Eine installierte App bleibt auf dem Handy oft tagelang im Hintergrund
 * geöffnet. Ohne eigene Suche fände sie Updates erst nach einem echten Neustart. Häufiger als
 * einmal je Stunde zu suchen, kostet Daten ohne Nutzen.
 * Eingaben: Zeitpunkt der letzten Suche und jetzt (Millisekunden), Abstand.
 * Ausgabe: true, wenn seit der letzten Suche mindestens der Abstand vergangen ist.
 * Beispiel: letzte Suche 9:00, jetzt 9:40 → false; jetzt 10:05 → true.
 * Sonderfall: Eine Uhr, die zurückgestellt wurde (jetzt vor der letzten Suche), zählt als fällig,
 * damit die Suche nicht tagelang ausbleibt.
 */
export function updateFaellig(
  letzteSuche: number,
  jetzt: number,
  abstand: number = UPDATE_ABSTAND_MS,
): boolean {
  return jetzt < letzteSuche || jetzt - letzteSuche >= abstand;
}

/**
 * Soll dieser Tab sofort neu laden, nachdem eine neue Version die Seite übernommen hat?
 *
 * Zweck und Warum (Prüfbericht PWA, 4.12.2026): Tippt der Leser in einem Tab auf „Jetzt
 * aktualisieren“, übernimmt die neue Version alle offenen Tabs. vite-plugin-pwa lud bisher jeden
 * davon sofort neu, auch einen anderen Tab mitten in einer Partie. Jetzt lädt nur der Tab sofort,
 * in dem getippt wurde, oder ein Tab, den gerade niemand sieht; die übrigen zeigen einen Hinweis.
 * Eingaben: ob in diesem Tab getippt wurde, Sichtbarkeit der Seite.
 * Ausgabe: true für sofortiges Neuladen, false für den Hinweis.
 * Beispiel: Partie im zweiten Tab, sichtbar → false (Hinweis „Neue Version aktiv“).
 */
export function sofortNeuLaden(
  selbstAktualisiert: boolean,
  sichtbarkeit: DocumentVisibilityState,
): boolean {
  return selbstAktualisiert || sichtbarkeit === "hidden";
}

/**
 * Lädt nach dem Tippen auf „Jetzt aktualisieren“ selbst neu, wenn die Seite noch von keinem
 * Service Worker gesteuert wird (allererster Besuch): Dann kommt das Ereignis „controlling“ nie,
 * und vite-plugin-pwa lüde nicht neu; der Hinweis bliebe stehen (Selbstprüfung N2971, 6.12.2026).
 * Eingaben: gesteuert (navigator.serviceWorker.controller vorhanden), der wartende Worker der
 * Registrierung, die Funktion zum Neuladen. Ausgabe: true, wenn auf die Aktivierung gewartet wird.
 * Beispiel: erster Besuch, wartender Worker → bei „activated“ neu laden; gesteuert → nichts tun.
 */
export function neuLadenNachAktivierung(
  gesteuert: boolean,
  wartend: ServiceWorker | null,
  neuLaden: () => void,
): boolean {
  if (gesteuert || !wartend) return false;
  const beiWechsel = () => {
    if (wartend.state !== "activated") return;
    wartend.removeEventListener("statechange", beiWechsel);
    neuLaden();
  };
  wartend.addEventListener("statechange", beiWechsel);
  return true;
}
