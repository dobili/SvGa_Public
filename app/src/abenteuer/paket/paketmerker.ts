/**
 * Merklisten für Bilder des Pakets, die bis zur nächsten Änderung am Paket gelten.
 *
 * Warum: Nach einer Änderung (neue Version geladen, Paket gelöscht) gibt der Paketlader alle
 * Bildadressen frei (paketlader.ts, vergiss). Wer sie weiter in einer eigenen Liste hielt, zeigte
 * danach nichts mehr: Porträts fehlten im Dialog „immer wieder“ (Befund des Autors, 25.11.2026),
 * weil die App nach jeder Partie eine neue Version auf dem Server gleich nachlädt (Wunsch des
 * Autors, 19.11.2026). Bei den Fensterrahmen war es derselbe Fehler (pixelrahmen.ts, 18.11.2026).
 *
 * Rolle im Gesamtbild: Werkzeug für dialog/Portraet.tsx, dialog/Grossansicht.tsx und
 * anbindung/Spielkarte.tsx. Die Liste leert sich, bevor die Ansichten von der Änderung hören
 * (der Horcher hängt beim Laden des Moduls, also vor jeder Ansicht).
 * Abhängigkeiten: paket/paketlader.ts (beiPaketAenderung), React.
 */
import { useSyncExternalStore } from "react";
import { beiPaketAenderung } from "./paketlader";

/** Zählt die Änderungen am Paket in dieser Sitzung (Stand für usePaketstand). */
let stand = 0;
beiPaketAenderung(() => {
  stand += 1;
});

/**
 * Eine Liste, die sich bei jeder Änderung am Paket leert.
 * Beispiel: `const geladen = paketmerkliste<Promise<string | null>>();` in Grossansicht.tsx.
 */
export function paketmerkliste<T>(): Map<string, T> {
  const liste = new Map<string, T>();
  beiPaketAenderung(() => liste.clear());
  return liste;
}

/**
 * Eine Merkliste für Bilder: Jedes lädt einmal, „fehlt im Paket“ (null) bleibt gemerkt. Scheitert das
 * Laden (Netz weg), ist das Ergebnis null, aber nicht gemerkt; der nächste Aufruf versucht es neu.
 * Warum: Porträts, die erst nach dem Start laden, blieben nach einem Aussetzer bis zum Neuladen das
 * Ersatzbild (N60, 25.12.2026).
 * Beispiel: `einmal("blatt:tom", () => ladeBlatt("tom"))` ohne Netz → null, mit Netz → das Blatt.
 */
export function bildMerkliste<T>(): (
  schluessel: string,
  lade: () => Promise<T | null>,
) => Promise<T | null> {
  const liste = paketmerkliste<Promise<T | null>>();
  return (schluessel, lade) => {
    const gemerkt = liste.get(schluessel);
    if (gemerkt) return gemerkt;
    const bild: Promise<T | null> = lade().catch(() => {
      if (liste.get(schluessel) === bild) liste.delete(schluessel);
      return null;
    });
    liste.set(schluessel, bild);
    return bild;
  };
}

/**
 * Der Stand des Pakets als Zahl: Sie wächst mit jeder Änderung. In die Abhängigkeiten eines
 * Ladeeffekts gesetzt, sucht eine offene Ansicht ihr Bild nach der Änderung neu.
 */
export function usePaketstand(): number {
  return useSyncExternalStore(
    beiPaketAenderung,
    () => stand,
    () => stand,
  );
}
