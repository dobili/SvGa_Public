/**
 * Was der Server über das Abenteuerpaket sagt: Verzeichnis und Größe (ausgelagert aus paketlader.ts,
 * 23.12.2026, Regel 4: Dateien unter 400 Zeilen).
 *
 * Rolle im Gesamtbild: paketlader.ts vergleicht damit Versionen und lädt die Dateien.
 * Abhängigkeiten: paket/datenfluss.ts, paket/ladehilfen.ts, paket/paketadresse.ts.
 */
import {
  VERZEICHNIS_DATEI,
  type Paketverzeichnis,
  type Paketzustand,
} from "../schnittstelle/paket";
import { ladePaketinhalt } from "./datenfluss";
import { mitZeitlimit } from "./ladehilfen";
import { adresse } from "./paketadresse";

/** Das Verzeichnis vom Server (immer frisch, damit eine neue Version erkannt wird). */
export async function verzeichnisVomServer(): Promise<Paketverzeichnis> {
  const { blob } = await ladePaketinhalt(
    adresse(VERZEICHNIS_DATEI),
    VERZEICHNIS_DATEI,
    "fehler.paket.verzeichnis",
  );
  return JSON.parse(await blob.text()) as Paketverzeichnis;
}

/** So lange wartet die Startkarte höchstens auf den Server; danach gilt das vorhandene Paket. */
export const SERVER_ZEITLIMIT_MS = 3000;

/** Bytes der Dateien, die vor dem ersten Spielen laden (wie ladePaket ohne älteres Paket). */
function vorDemStart(verzeichnis: Paketverzeichnis): number {
  return verzeichnis.dateien
    .filter((d) => d.akt === undefined && !d.hintergrund && !d.spaeter)
    .reduce((summe, d) => summe + d.bytes, 0);
}

/**
 * „Fehlt“ mit der Größe des Grundpakets vom Server, damit die Startkarte sie vor dem Laden nennt
 * (Spieltest „einstieg“, 15.11.2026, R9: die 45 MB standen erst nach dem Tippen da). Ohne Netz
 * oder bei hängendem Server ohne Größe.
 */
export async function fehltMitGroesse(): Promise<Paketzustand> {
  try {
    const verzeichnis = await mitZeitlimit(verzeichnisVomServer(), SERVER_ZEITLIMIT_MS);
    return typeof verzeichnis.bytes === "number"
      ? { art: "fehlt", bytes: verzeichnis.bytes, erst: vorDemStart(verzeichnis) }
      : { art: "fehlt" };
  } catch {
    // Ohne Netz bleibt nur „fehlt“; das Laden meldet seinen Fehler dann selbst.
    return { art: "fehlt" };
  }
}
