/**
 * Das vollständig geladene Paket auf dem Gerät finden (ausgelagert aus paketlader.ts, 25.12.2026,
 * Regel 4: Dateien unter 400 Zeilen). Abhängigkeiten: paketadresse.ts, schnittstelle/paket.ts.
 */
import {
  ALTES_VERZEICHNIS,
  VERZEICHNIS_DATEI,
  type Paketverzeichnis,
} from "../schnittstelle/paket";
import { adresse, CACHE_PRAEFIX, mitCache } from "./paketadresse";

export type Paketdatei = Paketverzeichnis["dateien"][number];

/** Ein vollständig geladenes Paket: Cache-Name, Verzeichnis und seine Dateien je Pfad. */
export interface GeladenesPaket {
  readonly name: string;
  readonly verzeichnis: Paketverzeichnis;
  readonly pfade: ReadonlySet<string>;
  readonly dateien: ReadonlyMap<string, Paketdatei>;
}

/** Der Cache mit einem Verzeichnis darin; null, wenn keiner vollständig geladen ist. */
export async function sucheGeladenesPaket(): Promise<GeladenesPaket | null> {
  if (!mitCache()) return null;
  for (const name of await caches.keys()) {
    if (!name.startsWith(CACHE_PRAEFIX)) continue;
    const speicher = await caches.open(name);
    // Pakete bis 0.4.26 tragen den alten Namen (schnittstelle/paket.ts).
    const antwort =
      (await speicher.match(adresse(VERZEICHNIS_DATEI))) ??
      (await speicher.match(adresse(ALTES_VERZEICHNIS)));
    if (!antwort) continue;
    const verzeichnis = (await antwort.json()) as Paketverzeichnis;
    const dateien = new Map(verzeichnis.dateien.map((d) => [d.pfad, d] as const));
    return { name, verzeichnis, pfade: new Set(dateien.keys()), dateien };
  }
  return null;
}

/**
 * Der Cache eines geladenen Pakets; null, wenn ihn inzwischen eine neue Version ersetzt hat.
 * Warum: `caches.open` legt einen gelöschten Cache leer wieder an. Lief beim Wechsel noch ein Abruf für
 * das alte Paket, blieb davon ein Rest auf dem Gerät liegen, bis zur übernächsten Version.
 */
export async function cacheVon(paket: Pick<GeladenesPaket, "name">): Promise<Cache | null> {
  return (await caches.keys()).includes(paket.name) ? caches.open(paket.name) : null;
}
