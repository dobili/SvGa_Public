/**
 * Fehlende Dateien des Abenteuerpakets später noch einmal laden, ohne dass jemand neu lädt.
 *
 * Warum (Befund 23.12.2026): Scheiterte beim Nachladen im Hintergrund ein Szenenbild, kam der Rest
 * erst nach dem Neuladen der Seite oder im nächsten Akt. Jetzt folgen Versuche nach 30 s, 2 min
 * und dann alle 5 min, und gleich, sobald das Netz wieder da ist; bei ausgeschaltetem Netz keiner.
 * Rolle im Gesamtbild: aktton.ts startet die Folge, wenn das Nachladen „unvollständig“ endet.
 * Abhängigkeiten: app/datenfluss.ts (netzAus).
 */
import { netzAus } from "../../app/datenfluss";

/** Wartezeiten bis zum nächsten Versuch; die letzte gilt für alle weiteren. */
export const WARTEZEITEN_MS: readonly number[] = [30_000, 120_000, 300_000];

/** Wartet `ms`, bei ausgeschaltetem Netz bis zum Ereignis „online“; dieses beendet jede Pause. */
function warte(ms: number, ende: AbortSignal): Promise<void> {
  return new Promise((fertig) => {
    const schluss = () => {
      clearTimeout(uhr);
      window.removeEventListener("online", schluss);
      ende.removeEventListener("abort", schluss);
      fertig();
    };
    // Ohne Netz läuft nur „online“ weiter; das Gerät braucht dafür keine Uhr.
    const uhr = setTimeout(() => {
      if (!netzAus()) schluss();
    }, ms);
    window.addEventListener("online", schluss);
    ende.addEventListener("abort", schluss);
  });
}

/**
 * Wiederholt `versuch`, bis er true meldet (fertig oder zwecklos) oder `ende` abbricht.
 * Beispiel: ein Bild fehlt → Versuche nach 30 s, 2 min, 5 min, 5 min …; Bild da → Schluss.
 */
export async function versucheSpaeter(
  versuch: () => Promise<boolean>,
  ende: AbortSignal,
): Promise<void> {
  for (let i = 0; !ende.aborted; i++) {
    await warte(WARTEZEITEN_MS[Math.min(i, WARTEZEITEN_MS.length - 1)] ?? 0, ende);
    if (ende.aborted || (await versuch())) return;
  }
}
