/**
 * Eine Paketdatei ungeprüft vom Server lesen (ausgelagert aus paketlader.ts, 25.12.2026, Regel 4:
 * Dateien unter 400 Zeilen): in der Entwicklung und wenn der Cache sie verloren hat.
 * Abhängigkeiten: paket/paketadresse.ts, schnittstelle/spielfehler.ts.
 */
import { Spielfehler } from "../schnittstelle/spielfehler";
import { adresse } from "./paketadresse";

/** Status für „Datei fehlt, der Server lieferte die Startseite“ (wie 404). */
const KEINE_DATEI = 404;

/** Ist die Antwort die Startseite statt der Datei (HTML für eine Datei, die kein HTML ist)? */
export function alsStartseite(pfad: string, antwort: Response): boolean {
  const art = antwort.headers.get("content-type") ?? "";
  return art.startsWith("text/html") && !/\.html?$/.test(pfad);
}

/** Holt die Datei; wirft bei falschem Status und wenn der Server statt der Datei die Startseite schickt. */
export async function holeVomServer(pfad: string): Promise<Response> {
  const antwort = await fetch(adresse(pfad));
  if (!antwort.ok) throw new Spielfehler("fehler.paket.datei", { pfad, status: antwort.status });
  // Fehlt eine Datei, liefert der Server statt 404 oft die Startseite (HTML, Status 200). Ein
  // Porträt ohne Bild zeigte dann ein kaputtes Bild (Abspann: Owen Fisk, Ivy; 20.11.2026).
  if (alsStartseite(pfad, antwort)) {
    throw new Spielfehler("fehler.paket.datei", { pfad, status: KEINE_DATEI });
  }
  return antwort;
}
