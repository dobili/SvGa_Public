/**
 * Kein Browser-Zoom im Vollbild (Wunsch des Autors, 19.12.2026: Im Schach-Abenteuer zoomte der
 * Browser beim schnellen Doppeltippen in die Seite).
 *
 * Rolle im Gesamtbild: App.tsx ruft den Haken mit „Vollbild“ auf; Vollbild sind das Abenteuer und
 * seine Partien (useVollbild). Solange es gilt, sperrt er die Zoomwege des Browsers an drei
 * Stellen, weil jeder Browser einen anderen beachtet:
 * - Viewport mit „maximum-scale=1, user-scalable=no“ (Chrome und Firefox auf Android),
 * - „touch-action: manipulation“ am Wurzelelement, auch für Fenster außerhalb der Ansicht
 *   (Doppeltipp-Zoom in Safari und Chrome; Rollen bleibt möglich),
 * - Abbrechen der Gesten-Ereignisse von Safari (Zwei-Finger-Zoom auf iPhone und iPad, das den
 *   Viewport seit iOS 10 nicht mehr beachtet).
 * Danach stellt er alles wieder her, damit Buch-App und Webseiten zoombar bleiben (Barrierefreiheit).
 * Eigene Zwei-Finger-Gesten der App (Variantenkarte) laufen über Zeigerereignisse und bleiben.
 * Abhängigkeiten: React.
 */
import { useEffect } from "react";

/** Zusatz zum Viewport, der das Vergrößern abschaltet. */
const OHNE_ZOOM = "maximum-scale=1, user-scalable=no";

/** Gesten-Ereignisse von Safari (WebKit), die das Zoomen mit zwei Fingern tragen. */
const SAFARI_GESTEN = ["gesturestart", "gesturechange"] as const;

function verhindere(ereignis: Event): void {
  ereignis.preventDefault();
}

/** Was die Sperre vom Dokument braucht (im Test nachgebaut). */
export type Zoomdokument = Pick<
  Document,
  "querySelector" | "documentElement" | "addEventListener" | "removeEventListener"
>;

/**
 * Sperrt die Zoomwege im Dokument und gibt zurück, wie man sie wieder freigibt.
 * Eingabe: das Dokument. Ausgabe: Freigabe (stellt Viewport, touch-action, Ereignisse zurück).
 */
export function sperreZoom(dokument: Zoomdokument): () => void {
  const viewport = dokument.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  const vorher = viewport?.content ?? null;
  if (viewport && vorher !== null) viewport.content = `${vorher}, ${OHNE_ZOOM}`;
  const wurzel = dokument.documentElement;
  const beruehrungVorher = wurzel.style.touchAction;
  wurzel.style.touchAction = "manipulation";
  for (const art of SAFARI_GESTEN) dokument.addEventListener(art, verhindere, { passive: false });
  return () => {
    if (viewport && vorher !== null) viewport.content = vorher;
    wurzel.style.touchAction = beruehrungVorher;
    for (const art of SAFARI_GESTEN) dokument.removeEventListener(art, verhindere);
  };
}

/**
 * Sperrt den Browser-Zoom, solange `aktiv` gilt.
 * Eingabe: aktiv (etwa „Vollbild“). Ausgabe: keine; Wirkung über sperreZoom.
 * Beispiel: Abenteuer öffnen → Doppeltipp auf „Weiter“ vergrößert nicht mehr; zurück in die
 * Buch-App → Zoom wieder frei.
 * Sonderfall: Fehlt der Viewport-Eintrag, bleiben die übrigen Sperren.
 */
export function useOhneBrowserzoom(aktiv: boolean): void {
  useEffect(() => {
    if (!aktiv) return undefined;
    return sperreZoom(document);
  }, [aktiv]);
}
