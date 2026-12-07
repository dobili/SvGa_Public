/**
 * Bausteine der Hardwaremessung (docs/spiel/HARDWAREMESSUNG.md): Bremsstufe, Bildzeiten,
 * Speicher und die Ergebnisdatei je Stufe.
 *
 * Warum: Die Hardwaremessung soll zeigen, welches Gerät das Spiel flüssig trägt. Jede Messstrecke
 * (hardwarestrecken.ts) liefert dieselben Kennzahlen; hier steht, wie sie gewonnen und gesichert
 * werden. Ergebnis je Stufe: eine JSON-Datei `stufe-<N>.json` in HARDWARE_ORDNER (Vorgabe
 * buch/arbeit/hardware, nur lokal), die das Auswertungsskript (skripte/hardware-auswertung.mjs)
 * mehrerer Stufen zu einer Tabelle vereint.
 * Umgebungsvariablen: HARDWARE_STUFE (Bremsfaktor, Vorgabe 1), HARDWARE_STRECKEN (Liste, Vorgabe alle),
 * HARDWARE_FORMAT (hoch | quer), HARDWARE_DPR (Pixeldichte, sonst die des Geräts), HARDWARE_ORDNER,
 * HARDWARE_LAUF_SEKUNDEN, HARDWARE_DAUER_SEKUNDEN, HARDWARE_WECHSEL, HARDWARE_STAND (Stand aus
 * aktstand.cjs für die Strecke Gespräch).
 * Abhängigkeiten: Node, Playwright.
 */
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { CDPSession, Page } from "@playwright/test";

/** Alle Messstrecken in der Reihenfolge der Messung. */
export const ALLE_STRECKEN = [
  "leistung",
  "maple",
  "arena",
  "wechsel",
  "engine",
  "gespraech",
  "dauer",
] as const;
export type Streckenname = (typeof ALLE_STRECKEN)[number];

/** Bremsstufe dieses Laufs (Chromium: Emulation.setCPUThrottlingRate). */
export const STUFE = Number(process.env.HARDWARE_STUFE ?? "1");
/** Die gewünschten Strecken (Vorgabe: alle). */
const GEWAEHLT = (process.env.HARDWARE_STRECKEN ?? "")
  .split(",")
  .filter((s): s is Streckenname => (ALLE_STRECKEN as readonly string[]).includes(s));
export const STRECKEN: readonly Streckenname[] = GEWAEHLT.length > 0 ? GEWAEHLT : ALLE_STRECKEN;
export const QUER = process.env.HARDWARE_FORMAT === "quer";
export const DPR = process.env.HARDWARE_DPR ? Number(process.env.HARDWARE_DPR) : null;
export const ORDNER = resolve(process.env.HARDWARE_ORDNER ?? "../buch/arbeit/hardware");
export const MS_JE_S = 1000;
/** Schwellen aus HARDWAREMESSUNG.md („Was flüssig heißt“). */
export const SCHWELLEN = {
  bildMedianMs: 17,
  bildP99Ms: 33,
  wechselEmpfohlenMs: 1000,
  wechselMinimumMs: 2000,
  gespraechMs: 300,
};
/** Bildzeiten über dieser Grenze zählen als Aussetzer, nicht als Bild (Seite im Hintergrund). */
const AUSSETZER_MS = 1000;
const MB = 1024 * 1024;
const NACHKOMMA = 10;

/** Kennzahlen der Bildzeiten eines Abschnitts. */
export interface Bildzeiten {
  readonly bilder: number;
  readonly bildrate: number;
  readonly medianMs: number;
  readonly p95Ms: number;
  readonly p99Ms: number;
  readonly maxMs: number;
  readonly ueber33: number;
  readonly ueber50: number;
}

const runde = (x: number): number => Math.round(x * NACHKOMMA) / NACHKOMMA;

/** Perzentil `p` (0 bis 1) einer sortierten Liste. */
function perzentil(sortiert: readonly number[], p: number): number {
  return sortiert[Math.min(sortiert.length - 1, Math.floor(sortiert.length * p))] ?? 0;
}

/** Kennzahlen aus den Zeitstempeln der Bilder (requestAnimationFrame, ms). */
export function bildzeiten(zeiten: readonly number[]): Bildzeiten {
  const abstaende = zeiten
    .slice(1)
    .map((t, i) => t - (zeiten[i] ?? t))
    .filter((a) => a < AUSSETZER_MS);
  const sortiert = [...abstaende].sort((a, b) => a - b);
  const summe = abstaende.reduce((s, a) => s + a, 0);
  return {
    bilder: abstaende.length,
    bildrate: summe > 0 ? runde((abstaende.length * MS_JE_S) / summe) : 0,
    medianMs: runde(perzentil(sortiert, 0.5)),
    p95Ms: runde(perzentil(sortiert, 0.95)),
    p99Ms: runde(perzentil(sortiert, 0.99)),
    maxMs: runde(sortiert.at(-1) ?? 0),
    ueber33: abstaende.filter((a) => a > 33).length,
    ueber50: abstaende.filter((a) => a > 50).length,
  };
}

/** Speicher: JS-Heap der Seite und alle Chromium-Prozesse zusammen (Linux), in MB. */
export interface Speicherstand {
  readonly jsMb: number | null;
  readonly prozesseMb: number | null;
}

/** Der Speicher jetzt (JS-Heap nur in Chromium; Prozessspeicher über `ps`, nur Linux und macOS). */
export async function speicher(seite: Page): Promise<Speicherstand> {
  const js = await seite
    .evaluate(
      () =>
        (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory
          ?.usedJSHeapSize ?? null,
    )
    .catch(() => null);
  return { jsMb: js === null ? null : Math.round(js / MB), prozesseMb: prozessspeicherMb() };
}

/** Alle Chromium-Prozesse zusammen in MB (`ps`), `null` ohne ps (Windows). */
function prozessspeicherMb(): number | null {
  try {
    const ausgabe = execSync("ps -eo rss=,args=", { encoding: "utf8" });
    const kilobyte = ausgabe
      .split("\n")
      .filter((z) => /chrom|headless_shell/i.test(z) && !/playwright test/.test(z))
      .reduce((s, z) => s + (Number(z.trim().split(/\s+/)[0]) || 0), 0);
    return Math.round(kilobyte / 1024);
  } catch {
    return null;
  }
}

/** Bremst die CPU der Seite um den Faktor (Chromium, DevTools-Protokoll). */
export async function drossele(seite: Page, faktor: number): Promise<CDPSession> {
  const cdp = await seite.context().newCDPSession(seite);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: faktor });
  return cdp;
}

/** Die Ergebnisdatei dieser Stufe. */
export interface Ergebnisdatei {
  stufe: number;
  format: string;
  dpr: number | null;
  begonnen: string;
  strecken: Record<string, unknown>;
}

const datei = (): string =>
  join(ORDNER, `stufe-${STUFE}${QUER ? "-quer" : ""}${DPR ? `-dpr${DPR}` : ""}.json`);

/** Trägt das Ergebnis einer Strecke in die Datei der Stufe ein (sofort gesichert, Abbruch kostet nichts). */
export function sichere(strecke: string, ergebnis: unknown): void {
  mkdirSync(ORDNER, { recursive: true });
  const alt: Ergebnisdatei = existsSync(datei())
    ? (JSON.parse(readFileSync(datei(), "utf8")) as Ergebnisdatei)
    : {
        stufe: STUFE,
        format: QUER ? "quer" : "hoch",
        dpr: DPR,
        begonnen: new Date().toISOString(),
        strecken: {},
      };
  alt.strecken[strecke] = ergebnis;
  writeFileSync(datei(), `${JSON.stringify(alt, null, 2)}\n`);
  console.log(`Hardware ${strecke} (Stufe ${STUFE}): ${JSON.stringify(ergebnis)}`);
}
