/**
 * Fassungen der Variantenengine im Speicher des Service Workers erkennen (seit 4.12.2026).
 *
 * Rolle im Gesamtbild: Reine Rechnung für sw/variantenengine.ts, ohne Workbox, damit sie ohne
 * Service Worker prüfbar ist: Welche Adressen gehören zur Engine oder zu ffish, welche gespeicherten
 * Dateien sind eine ältere Fassung derselben Datei (JS und WebAssembly tragen ihre Fassung im Namen,
 * skripte/kopiere-variantenengine.mjs; ffish den Hash von Vite).
 * Abhängigkeiten: daten/generiert/fairyfassung.ts.
 */
import { FAIRY_JS, FAIRY_WASM } from "../daten/generiert/fairyfassung";

/** Vorsilbe der Speicher dieser Datei; Fassung 1 hielt die Engine unter festem Namen. */
export const SPEICHER_VORSILBE = "engine-varianten-";
/** Name des Speichers; die Zahl steigt, wenn sich das Format der Ablage ändert. */
export const VARIANTENENGINE_SPEICHER = `${SPEICHER_VORSILBE}2`;
const ORDNER = "/engine-varianten/";

/** Die Regeln der Märchenfiguren (ffish, Name mit Hash), seit 4.12.2026 nicht mehr im Precache. */
const FFISH = "/assets/ffish-";
/** Namensstämme der Dateien mit Fassung im Namen: Gleicher Stamm und Endung heißt gleiche Datei. */
const STAEMME = [`${ORDNER}fairy-stockfish-einkernig`, FFISH] as const;
/** Die Dateien der Engine, die zur Fassung dieses Service Workers gehören. */
const AKTUELL = [`${ORDNER}${FAIRY_JS}`, `${ORDNER}${FAIRY_WASM}`] as const;

/**
 * Gehört die Adresse zur Variantenengine oder zu ffish?
 * Beispiel: /app/engine-varianten/x.wasm → ja; /app/assets/ffish-Db2b2Aks.wasm → ja.
 */
export function istVariantenengine(pfad: string): boolean {
  return pfad.includes(ORDNER) || pfad.includes(FFISH);
}

/** Stamm und Endung einer Datei mit Fassung im Namen, sonst null (etwa die Lizenztexte). */
export function sorte(pfad: string): string | null {
  const stamm = STAEMME.find((s) => pfad.includes(s));
  const endung = /\.[a-z0-9]+$/.exec(pfad)?.[0];
  return stamm && endung ? `${stamm}*${endung}` : null;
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
 * Sonderfall: ffish bleibt hier unberührt (der Service Worker kennt seinen Hash nicht).
 */
export function fremdeEnginefassungen(gespeichert: readonly string[]): string[] {
  return gespeichert.filter((a) => {
    const pfad = new URL(a).pathname;
    const vonEngine = pfad.includes(STAEMME[0]) && sorte(pfad) !== null;
    return vonEngine && !AKTUELL.some((datei) => pfad.endsWith(datei));
  });
}
