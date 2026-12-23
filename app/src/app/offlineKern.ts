/**
 * Offline-Stand und Updates ohne React: Service Worker anmelden, Fortschritt abfragen, neue
 * Version melden.
 *
 * Rolle im Gesamtbild: Kern von app/offline.ts. Die statische Startseite des Buches
 * (src/startseite/) nutzt ihn ohne React, die App über den Hook useOfflineStand (Konzept 6.6,
 * „pruefeUpdate“, und 11.1 bis 11.3). Der Stand ist ein kleiner Speicher mit Abonnenten.
 * „Offline bereit“ gilt erst, wenn der Service Worker wirklich aktiviert ist, nicht schon, wenn
 * er nur installiert ist (app/workerbereit.ts, V1, Nutzungsprüfung 25.10.2026). Die App sucht
 * auch beim Zurückkehren aus dem Hintergrund nach Updates, höchstens einmal je Stunde (V3).
 * Aktiv wird ein Update erst nach Tippen auf den Hinweis. Andere offene Tabs laden danach nicht
 * ungefragt neu, sondern zeigen „Neue Version aktiv“ (Prüfbericht PWA, 4.12.2026); unsichtbare
 * Tabs laden gleich neu.
 * Abhängigkeiten: vite-plugin-pwa (registerSW), app/workerbereit.ts, app/seitenende.ts.
 */
import { registerSW } from "virtual:pwa-register";
import { beobachteSeitenende, seiteWirdVerlassen } from "./seitenende";
import {
  neuLadenNachAktivierung,
  sofortNeuLaden,
  updateFaellig,
  warteAufAktivenWorker,
} from "./workerbereit";

/** Was die Oberfläche über Offline-Nutzung und Updates weiß. */
export interface OfflineStand {
  /** false im Entwicklungsmodus oder in Browsern ohne Service Worker. */
  readonly verfuegbar: boolean;
  /** Anteil der vorab geladenen Dateien, 0 bis 100. */
  readonly prozent: number;
  readonly bereit: boolean;
  readonly updateVerfuegbar: boolean;
  /** Eine neue Version hat diesen Tab übernommen (Tippen in einem anderen Tab); neu laden. */
  readonly neuLadenNoetig: boolean;
}

/** Abstand der Abfragen, solange noch Dateien laden. */
const ABFRAGE_ABSTAND_MS = 400;
/** So lange wartet die Seite auf eine Antwort des Service Workers. */
const ANTWORT_FRIST_MS = 2000;
const VOLL = 100;

let stand: OfflineStand = {
  verfuegbar: false,
  prozent: 0,
  bereit: false,
  updateVerfuegbar: false,
  neuLadenNoetig: false,
};
const abonnenten = new Set<() => void>();
let aktualisiere: ((neuLaden?: boolean) => Promise<void>) | null = null;
let registrierung: ServiceWorkerRegistration | null = null;
/** Hat der Leser in diesem Tab auf „Jetzt aktualisieren“ getippt? Dann lädt er sofort neu. */
let selbstAktualisiert = false;
/** Zeitpunkt der letzten Suche nach einem Update (die Anmeldung sucht selbst). */
let letzteUpdateSuche = Date.now();

function setze(neu: Partial<OfflineStand>): void {
  stand = { ...stand, ...neu };
  abonnenten.forEach((abonnent) => abonnent());
}

/** Fragt den Service Worker, wie viele Dateien schon vorliegen. */
function frageStand(worker: ServiceWorker): Promise<{ gesamt: number; vorhanden: number } | null> {
  return new Promise((erfuellen) => {
    const kanal = new MessageChannel();
    const frist = setTimeout(() => erfuellen(null), ANTWORT_FRIST_MS);
    kanal.port1.onmessage = (ereignis: MessageEvent<{ gesamt: number; vorhanden: number }>) => {
      clearTimeout(frist);
      erfuellen(ereignis.data);
    };
    worker.postMessage({ type: "OFFLINE_STAND" }, [kanal.port2]);
  });
}

/** Laufendes Warten auf den aktivierten Worker; höchstens eines zugleich. */
let bereitPruefung: Promise<void> | null = null;

/**
 * Meldet „Offline bereit“, sobald ein aktivierter Service Worker die Seite bedienen kann.
 * Wird der Worker unterwegs ersetzt, darf ein späterer Aufruf erneut warten.
 */
function meldeBereitWennAktiv(): void {
  bereitPruefung ??= warteAufAktivenWorker(navigator.serviceWorker).then(
    (aktiv) => {
      if (aktiv) setze({ bereit: true, prozent: VOLL });
      else bereitPruefung = null;
    },
    (fehler: unknown) => {
      console.error("Service Worker nicht erreichbar:", fehler);
      bereitPruefung = null;
    },
  );
}

/** Fragt so lange nach dem Fortschritt, bis alle Dateien da sind und der Worker aktiv ist. */
async function verfolgeFortschritt(): Promise<void> {
  const reg = registrierung;
  const worker = reg?.installing ?? reg?.waiting ?? reg?.active;
  if (!reg || !worker || stand.bereit) {
    return;
  }
  const antwort = await frageStand(worker);
  if (antwort && antwort.gesamt > 0 && !stand.bereit) {
    const prozent = Math.floor((antwort.vorhanden / antwort.gesamt) * VOLL);
    // Höchstens 99 %, bis der Worker aktiviert ist; erst dann stimmt „Offline bereit“.
    setze({ prozent: Math.min(prozent, VOLL - 1) });
    if (antwort.vorhanden === antwort.gesamt) meldeBereitWennAktiv();
  }
  setTimeout(() => void verfolgeFortschritt(), ABFRAGE_ABSTAND_MS);
}

/**
 * Sucht nach einem Update, wenn die App wieder sichtbar wird und die letzte Suche mindestens
 * eine Stunde her ist (V3). Ein gefundenes Update meldet onNeedRefresh wie beim Start; aktiv
 * wird es erst nach Tippen auf den Hinweis (Konzept 11.3), nie durch automatisches Neuladen.
 * Sonderfall: Ohne Netz scheitert die Suche; das steht nur im Protokoll, die nächste Rückkehr
 * nach einer Stunde versucht es wieder.
 */
function beiSichtbarkeit(): void {
  // Wartet der Tab auf das Neuladen, geht das unbemerkt, sobald niemand hinsieht.
  if (stand.neuLadenNoetig && document.visibilityState === "hidden") {
    window.location.reload();
    return;
  }
  const jetzt = Date.now();
  if (document.visibilityState !== "visible" || !registrierung) return;
  if (!updateFaellig(letzteUpdateSuche, jetzt)) return;
  letzteUpdateSuche = jetzt;
  registrierung.update().catch((fehler: unknown) => {
    console.warn("Suche nach einem Update fehlgeschlagen:", fehler);
  });
}

/**
 * Eine neue Version hat die Seite übernommen. Statt wie vite-plugin-pwa sofort neu zu laden, nur
 * im Tab, in dem getippt wurde, oder unsichtbar; sonst der Hinweis (workerbereit.ts,
 * sofortNeuLaden).
 */
function beiNeuerVersionAktiv(): void {
  if (sofortNeuLaden(selbstAktualisiert, document.visibilityState)) {
    window.location.reload();
    return;
  }
  setze({ neuLadenNoetig: true, updateVerfuegbar: false });
}

/**
 * Beim allerersten Besuch übernimmt der Service Worker die Seite, sobald er bereit ist (sw.ts,
 * clients.claim, 23.12.2026). Erst ein weiterer Wechsel ist eine neue Version. vite-plugin-pwa
 * meldet ihn hier nicht, weil die Seite ohne Service Worker begann; deshalb diese eigene Wache.
 */
function beobachteErstbesuch(): void {
  if (navigator.serviceWorker.controller !== null) return;
  let uebernommen = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (uebernommen) beiNeuerVersionAktiv();
    uebernommen = true;
  });
}

/**
 * Meldet den Service Worker an. Einmal beim Start der App aufrufen.
 *
 * Warum: Erst damit lädt das Gerät alle Dateien für die Offline-Nutzung und erfährt von neuen
 * Versionen. Im Entwicklungsmodus gibt es keinen Service Worker; dann bleibt „verfuegbar“ false.
 */
export function starteOffline(): void {
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) {
    return;
  }
  setze({ verfuegbar: true });
  beobachteSeitenende();
  beobachteErstbesuch();
  aktualisiere = registerSW({
    immediate: true,
    onNeedRefresh: () => setze({ updateVerfuegbar: true }),
    onNeedReload: beiNeuerVersionAktiv,
    // Kommt schon bei „installed“; bereit erst mit aktiviertem Worker (V1).
    onOfflineReady: meldeBereitWennAktiv,
    onRegisteredSW: (_adresse, reg) => {
      registrierung = reg ?? null;
      letzteUpdateSuche = Date.now();
      document.addEventListener("visibilitychange", beiSichtbarkeit);
      void verfolgeFortschritt();
    },
    onRegisterError: (fehler: unknown) => {
      // Neuladen während der Anmeldung bricht das Laden von workbox-window ab („Failed to fetch
      // dynamically imported module“, Fehlertest „Zwei Tabs“, 18.11.2026): kein echter Fehler.
      if (seiteWirdVerlassen()) return;
      console.error("Service Worker konnte nicht angemeldet werden:", fehler);
      setze({ verfuegbar: false });
    },
  });
}

/**
 * Aktiviert die neue Version und lädt die App neu (nur nach Tippen, Konzept 11.3). Beim
 * allerersten Besuch (Seite noch ungesteuert) lädt sie selbst neu, sobald die neue Fassung aktiv
 * ist (N2971).
 */
export async function aktualisiereJetzt(): Promise<void> {
  if (aktualisiere) {
    selbstAktualisiert = true;
    neuLadenNachAktivierung(
      navigator.serviceWorker.controller !== null,
      registrierung?.waiting ?? null,
      () => window.location.reload(),
    );
    await aktualisiere(true);
  }
}

/**
 * Sucht sofort nach einer neuen Version (Knopf in den Einstellungen).
 * Ausgabe: true, wenn eine neue Version gefunden wurde und nun bereitsteht.
 */
export async function sucheUpdate(): Promise<boolean> {
  if (!registrierung) {
    return false;
  }
  letzteUpdateSuche = Date.now();
  await registrierung.update();
  return registrierung.waiting !== null || registrierung.installing !== null;
}

/** Lädt die Seite neu (Knopf im Hinweis „Neue Version aktiv“). */
export function ladeNeu(): void {
  window.location.reload();
}

/** Der aktuelle Stand (für die Startseite und den Hook der App). */
export function offlineStand(): OfflineStand {
  return stand;
}

/** Meldet jede Änderung des Stands; gibt eine Funktion zum Abmelden zurück. */
export function abonniereOffline(abonnent: () => void): () => void {
  abonnenten.add(abonnent);
  return () => abonnenten.delete(abonnent);
}
