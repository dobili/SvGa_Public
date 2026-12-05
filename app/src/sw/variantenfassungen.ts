/**
 * Fassungen der Variantenengine im Speicher des Service Workers erkennen (seit 4.12.2026).
 *
 * Rolle im Gesamtbild: Reine Rechnung für sw/variantenengine.ts, ohne Workbox, damit sie ohne
 * Service Worker prüfbar ist: Welche Adressen gehören zur Engine, welche gespeicherten Dateien sind
 * eine ältere Fassung derselben Datei (JS und WebAssembly tragen ihre Fassung im Namen,
 * skripte/kopiere-variantenengine.mjs), welche Dateien der aktuellen Fassung fehlen noch.
 * ffish gehört seit dem Prüfbericht PWA (4.12.2026) zum Paket des Abenteuers (sw/dateiliste.ts);
 * hier bleibt nur das Erkennen alter ffish-Einträge im Speicher der Engine, um sie wegzuräumen.
 * Abhängigkeiten: daten/generiert/fairyfassung.ts.
 */
import { FAIRY_JS, FAIRY_WASM } from "../daten/generiert/fairyfassung";

/** Vorsilbe der Speicher dieser Datei; Fassung 1 hielt die Engine unter festem Namen. */
export const SPEICHER_VORSILBE = "engine-varianten-";
/** Name des Speichers; die Zahl steigt, wenn sich das Format der Ablage ändert. */
export const VARIANTENENGINE_SPEICHER = `${SPEICHER_VORSILBE}2`;
const ORDNER = "/engine-varianten/";

/** ffish lag bis 4.12.2026 im Speicher der Engine (Namen „assets/ffish-<hash>“). */
const FFISH = "/assets/ffish-";
/** Namensstamm der Engine-Dateien mit Fassung im Namen: Gleicher Stamm und Endung heißt gleiche Datei. */
const STAMM = `${ORDNER}fairy-stockfish-einkernig`;
/** Die Dateien der Engine, die zur Fassung dieses Service Workers gehören (Pfade). */
export const AKTUELLE_ENGINEDATEIEN = [`${ORDNER}${FAIRY_JS}`, `${ORDNER}${FAIRY_WASM}`] as const;

/**
 * Gehört die Adresse zur Variantenengine?
 * Beispiel: /app/engine-varianten/x.wasm → ja; /app/assets/ffish-code-Db2b.js → nein (Paket
 * des Abenteuers, sw/sprachpakete.ts).
 */
export function istVariantenengine(pfad: string): boolean {
  return pfad.includes(ORDNER);
}

/** Stamm und Endung einer Engine-Datei mit Fassung im Namen, sonst null (etwa die Lizenztexte). */
export function sorte(pfad: string): string | null {
  const endung = /\.[a-z0-9]+$/.exec(pfad)?.[0];
  return pfad.includes(STAMM) && endung ? `${STAMM}*${endung}` : null;
}

/**
 * Die gespeicherten Adressen, die eine andere Fassung derselben Datei sind.
 *
 * Eingaben: alle gespeicherten Adressen, die neu abgelegte Adresse.
 * Ausgabe: die zu löschenden Adressen (gleicher Stamm, gleiche Endung, anderer Name).
 * Beispiel: neu …/fairy-stockfish-einkernig-cfce1b013361.wasm → weg mit
 * …/fairy-stockfish-einkernig.wasm und …/fairy-stockfish-einkernig-0123456789ab.wasm, die .js bleibt.
 * Sonderfall: Dateien ohne Fassung im Namen (Lizenztexte) haben keine älteren Fassungen.
 */
export function aeltereFassungen(gespeichert: readonly string[], neu: string): string[] {
  const neueSorte = sorte(new URL(neu).pathname);
  if (neueSorte === null) return [];
  return gespeichert.filter((a) => a !== neu && sorte(new URL(a).pathname) === neueSorte);
}

/**
 * Die gespeicherten Adressen der Engine, die nicht zur Fassung dieses Service Workers gehören.
 * Beispiel: Speicher mit …-0123456789ab.js und …-<FAIRY_FASSUNG>.js → nur die erste.
 */
export function fremdeEnginefassungen(gespeichert: readonly string[]): string[] {
  return gespeichert.filter((a) => {
    const pfad = new URL(a).pathname;
    return sorte(pfad) !== null && !AKTUELLE_ENGINEDATEIEN.some((datei) => pfad.endsWith(datei));
  });
}

/**
 * Hat das Gerät die Engine schon einmal geladen (irgendeine Fassung im Speicher)?
 *
 * Warum: Nach einem Update lädt der neue Service Worker die neue Fassung nur nach, wenn die alte da
 * war (Prüfbericht PWA, 4.12.2026); wer das Abenteuer nie geladen hat, bekommt keine 1 MB geschenkt.
 * Beispiel: [„…/fairy-stockfish-einkernig-0123456789ab.js“] → true; nur Lizenztexte → false.
 */
export function engineInGebrauch(gespeichert: readonly string[]): boolean {
  return gespeichert.some((a) => sorte(new URL(a).pathname) !== null);
}

/**
 * Die Pfade der aktuellen Engine-Fassung, die im Speicher noch fehlen.
 * Beispiel: nur die JS-Datei der aktuellen Fassung gespeichert → [Pfad der WebAssembly].
 */
export function fehlendeEnginedateien(gespeichert: readonly string[]): string[] {
  const pfade = gespeichert.map((a) => new URL(a).pathname);
  return AKTUELLE_ENGINEDATEIEN.filter((datei) => !pfade.some((p) => p.endsWith(datei)));
}

/**
 * Einträge von ffish aus der Zeit, als es im Speicher der Engine lag (bis 4.12.2026). Sie passen
 * zu keiner neuen Fassung mehr und werden beim Aktivieren gelöscht.
 * Beispiel: „…/assets/ffish-D953IwtZ.js“ → dabei; „…/engine-varianten/…“ → nicht.
 */
export function alteFfishEintraege(gespeichert: readonly string[]): string[] {
  return gespeichert.filter((a) => new URL(a).pathname.includes(FFISH));
}
