/**
 * Dateien des Abenteuerpakets abrufen (app/datenfluss.ts, mit den Fehlertexten des Spiels) und
 * gescheiterte Abrufe wiederholen (Befund 23.12.2026: vorher brach der erste Fehler alles ab).
 *
 * Rolle im Gesamtbild: dateiladen.ts (eine Datei in den Cache), paketlader.ts (Grundpaket mit
 * Versuchen), nachversuch.ts (spätere Versuche im Hintergrund).
 * Abhängigkeiten: app/datenfluss.ts, schnittstelle/spielfehler.ts.
 */
import { ladeInhalt, netzAus, speicherVoll } from "../../app/datenfluss";
import { Spielfehler } from "../schnittstelle/spielfehler";

/** Pausen vor dem zweiten und dritten Versuch einer nötigen Datei. */
export const VERSUCHSPAUSEN_MS: readonly number[] = [1000, 3000];
/** Statuswerte „die Anfrage selbst ist falsch“ (etwa 404): Ein neuer Versuch ändert nichts. */
const ANFRAGEFEHLER_AB = 400;
const SERVERFEHLER_AB = 500;

/**
 * Lädt den Inhalt einer Paketdatei; Fehler als Spielfehler mit `schluessel` und Status, bei
 * Stillstand „fehler.paket.stillstand“.
 */
export function ladePaketinhalt(
  adresse: string,
  pfad: string,
  schluessel: string,
  weiter: (bytes: number) => void = () => undefined,
): ReturnType<typeof ladeInhalt> {
  return ladeInhalt(adresse, weiter, (status) =>
    status === null
      ? new Spielfehler("fehler.paket.stillstand", { pfad })
      : new Spielfehler(schluessel, { pfad, status }),
  );
}

/** Lohnt ein neuer Versuch? Nicht ohne Netz, bei vollem Speicher oder bei 404 und Ähnlichem. */
function lohnt(fehler: unknown): boolean {
  if (netzAus() || speicherVoll(fehler)) return false;
  const status = fehler instanceof Spielfehler ? Number(fehler.werte.status ?? 0) : 0;
  return !(status >= ANFRAGEFEHLER_AB && status < SERVERFEHLER_AB);
}

/**
 * Führt `aufgabe` aus und versucht es nach einem Fehler bis zu zweimal neu (nach 1 und 3 s).
 * `weiter` bekommt die Bytes; was ein gescheiterter Versuch gemeldet hatte, zieht sie wieder ab.
 */
export async function mitVersuchen(
  aufgabe: (weiter: (bytes: number) => void) => Promise<void>,
  weiter: (bytes: number) => void,
): Promise<void> {
  for (let versuch = 0; ; versuch++) {
    let gemeldet = 0;
    try {
      await aufgabe((bytes) => {
        gemeldet += bytes;
        weiter(bytes);
      });
      return;
    } catch (fehler) {
      const pause = VERSUCHSPAUSEN_MS[versuch];
      if (pause === undefined || !lohnt(fehler)) throw fehler;
      weiter(-gemeldet);
      await new Promise((fertig) => setTimeout(fertig, pause));
    }
  }
}
