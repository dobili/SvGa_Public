/**
 * Ruhe im Hintergrund (Befund des Autors, iPhone 17 Pro, Safari, 25.12.2026: Bei gesperrtem Handy lief
 * die Musik des Spiels weiter).
 *
 * Warum: Seit dem 23.12.2026 meldet sich das Abenteuer dem iPhone als Musik („playback“), sonst
 * bleibt es mit Bluetooth-Kopfhörern stumm. Musik darf das iPhone aber auch bei gesperrtem Bildschirm
 * weiterspielen. Ein Spiel soll das nicht: Geht die Seite in den Hintergrund, hält app/ton.ts den
 * Tonerzeuger an, und hier fällt die Anmeldung als Musik so lange weg. Beim Zurückkommen gilt
 * sie wieder, bevor der Ton weiterläuft.
 * Rolle im Gesamtbild: meldet app/ton.ts Gehen und Kommen und verwaltet Tonsitzung und Mediensitzung.
 * Abhängigkeiten: keine (Browser: visibilitychange, pagehide, freeze, audioSession, mediaSession).
 */

/** Tonsitzung des Browsers (Safari ab 16.4; in den TypeScript-Typen noch nicht enthalten). */
interface Tonsitzung {
  type: "auto" | "playback";
}

/** Was beim Gehen und Kommen der Seite geschieht. */
export interface Tonruhe {
  readonly geht: () => void;
  readonly kommt: () => void;
}

/** Was das Abenteuer zuletzt wollte; im Hintergrund gilt trotzdem „auto“. */
let gewuenscht: Tonsitzung["type"] = "auto";

/** Ist die Seite nicht zu sehen (gesperrt, andere App, anderer Tab)? Ohne Browser: nein. */
export function imHintergrund(): boolean {
  return typeof document !== "undefined" && document.visibilityState === "hidden";
}

/** Meldet dem Browser die Tonsitzung; ohne Unterstützung (Chrome, Firefox) nichts. */
function meldeSitzung(art: Tonsitzung["type"]): void {
  if (typeof navigator === "undefined") return;
  const sitzung = (navigator as Navigator & { audioSession?: Tonsitzung }).audioSession;
  if (sitzung) sitzung.type = art;
}

/**
 * Meldet dem Sperrbildschirm, ob etwas spielt. Sein Abspielknopf (auch der am Kopfhörer) startet
 * nichts: Sonst liefe die Musik ohne das Spiel.
 */
function meldeMedien(zustand: MediaSessionPlaybackState): void {
  if (typeof navigator === "undefined" || !navigator.mediaSession) return;
  navigator.mediaSession.playbackState = zustand;
  navigator.mediaSession.setActionHandler?.("play", zustand === "paused" ? () => undefined : null);
}

/**
 * Meldet dem iPhone, ob hier Musik läuft wie in einer Musik-App („playback“) oder nur Beiwerk
 * („auto“).
 * Warum: Ohne Angabe gilt Web Audio in Safari als Beiwerk. Mit Bluetooth-Kopfhörern blieb das
 * Abenteuer dann ganz stumm, bis eine andere App Musik spielte (Befund des Autors, iPhone 17 Pro,
 * 23.12.2026). Als Musik hält es dafür andere Musik an und klingt auch bei „lautlos“.
 * Sonderfälle: Browser ohne Tonsitzung (Chrome, Firefox) bleiben, wie sie sind. Im Hintergrund wird
 * der Wunsch nur gemerkt und gilt mit der Rückkehr.
 */
export function setzeTonsitzung(art: Tonsitzung["type"]): void {
  gewuenscht = art;
  if (!imHintergrund()) meldeSitzung(art);
}

/**
 * Meldet an, was beim Gehen und Kommen geschieht. Gehen: gesperrt, andere App, anderer Tab
 * (visibilitychange), geschlossen oder neu geladen (pagehide), eingefroren (freeze, Chrome).
 * Beispiel: Handy sperren → `geht`; entsperren → erst die Tonsitzung zurück, dann `kommt`.
 */
export function beiTonruhe({ geht, kommt }: Tonruhe): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const gehe = () => {
    geht();
    if (gewuenscht === "auto") return;
    meldeSitzung("auto");
    meldeMedien("paused");
  };
  const komme = () => {
    if (gewuenscht !== "auto") {
      meldeSitzung(gewuenscht);
      meldeMedien("none");
    }
    kommt();
  };
  document.addEventListener?.("visibilitychange", () => (imHintergrund() ? gehe() : komme()));
  document.addEventListener?.("freeze", gehe);
  window.addEventListener?.("pagehide", gehe);
  // Aus dem Zwischenspeicher des Browsers zurück: Nicht jeder meldet dann auch visibilitychange.
  window.addEventListener?.("pageshow", (ereignis) => {
    if (ereignis.persisted && !imHintergrund()) komme();
  });
}
