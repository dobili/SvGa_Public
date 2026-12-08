/**
 * Messstrecke „Gespräch“ der Hardwaremessung: vom Antippen des Aktionsknopfs bis zum sichtbaren
 * Gesprächsfenster (Schwelle 300 ms, docs/spiel/HARDWAREMESSUNG.md, Messgröße 4), danach das ganze
 * Gespräch durchgetippt (Zeit je Zeile bis zum neuen Text, Zeit bis zum Brettbeispiel) an mehreren
 * Figuren einer Karte, ab einem simulierten Stand (aktstand.cjs, HARDWARE_STAND).
 *
 * Warum eigene Datei: Die Strecke braucht den Finger des Spieler-Durchlaufs (Gehen an Figuren,
 * Karten- und Standwissen) und bleibt so von den übrigen Strecken getrennt.
 * Umgebung: HARDWARE_STAND (Pflicht, sonst „übersprungen“), HARDWARE_KARTE (Vorgabe
 * mapleFalls.aussen), HARDWARE_FIGUREN (wie viele Figuren, Vorgabe 12; Zeitgrenze 240 s).
 * Abhängigkeiten: probe.ts (Vorbild), welt.ts, laufen.ts, eingabe.ts, lage.ts, hardwaremessung.ts.
 */
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { Eiliger } from "./eilig";
import { tippe, type Lauf } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { Messung } from "./messung";
import { schliesseDialog } from "./probe";
import { Schwaechling } from "./schwach";
import { standAus } from "./simstand";
import { kartenwissen, ladeSpieldaten } from "./welt";
import { drossele, STUFE } from "./hardwaremessung";

const STAND = process.env.HARDWARE_STAND ?? "";
const KARTE = process.env.HARDWARE_KARTE ?? "mapleFalls.aussen";
const FIGUREN = Number(process.env.HARDWARE_FIGUREN ?? "12");
/** So lange wartet die Strecke auf das Fenster nach dem Tippen (ms). */
const FENSTER_FRIST_MS = 15_000;
/** Hinweise nach dem Start (je einer pro Tipp), wie in probe.ts. */
const HINWEISE = 5;

/** Tippt Hinweise nach dem Start weg, sonst fehlt der Aktionsknopf. */
async function schliesseHinweise(seite: Page): Promise<void> {
  for (let i = 0; i < HINWEISE; i++) {
    const weiter = seite.getByRole("button", { name: "Weiter", exact: true }).first();
    await weiter.waitFor({ state: "visible", timeout: 2000 }).catch(() => undefined);
    if (!(await weiter.isVisible().catch(() => false))) return;
    await weiter.click().catch(() => undefined);
    await seite.waitForTimeout(300);
  }
}

/** Was die Seite während eines Gesprächs aufschreibt (Zeiten in ms, performance.now). */
interface Gespraechsprotokoll {
  oeffnen: number[];
  zeilen: number[];
  bretter: number[];
}

/** Hängt den Schreiber an die Seite: Fingerdruck, neuer Dialogtext, Brettbeispiel erscheint. */
function installiereSchreiber(): void {
  const w = window as unknown as { __gs: Gespraechsprotokoll };
  w.__gs = { oeffnen: [], zeilen: [], bretter: [] };
  let druck: number | null = null;
  let text: string | null = null;
  let brett = false;
  document.addEventListener("pointerdown", () => (druck = performance.now()), true);
  new MutationObserver(() => {
    const jetzt = performance.now();
    const feld = document.querySelector(".abenteuer-dialog-text");
    const neu = feld ? (feld.textContent ?? "") : null;
    if (neu !== text) {
      if (druck !== null && neu)
        (text === null ? w.__gs.oeffnen : w.__gs.zeilen).push(jetzt - druck);
      text = neu;
    }
    const da = document.querySelector("[data-testid='abenteuer-brettbeispiel']") !== null;
    if (da && !brett && druck !== null) w.__gs.bretter.push(jetzt - druck);
    brett = da;
  }).observe(document, { subtree: true, childList: true, characterData: true });
}

/** Höchstens so viele Zeilen je Gespräch (Schutz vor endlosen Schleifen). */
const ZEILEN_HOECHSTENS = 30;
/** So lange darf die ganze Strecke höchstens dauern (ms), danach zählt, was gemessen ist. */
/** So lange darf ein Griff nach einem Element dauern (ms). */
const GRIFF_MS = 3000;
const STRECKE_MS = 240_000;

/** Tippt ein offenes Gespräch bis zum Ende durch („Weiter“, sonst die letzte Antwort: meist der Abschied, keine Partie). */
async function tippeDurch(lauf: Lauf): Promise<void> {
  const seite = lauf.seite;
  for (let i = 0; i < ZEILEN_HOECHSTENS; i++) {
    const lage = await liesLage(seite);
    if (!lage.dialog) return;
    const fenster = seite.getByTestId("abenteuer-dialog").first();
    const weiter = fenster.locator(".abenteuer-dialog-weiter");
    const knopf = (await weiter.isEnabled().catch(() => false))
      ? weiter
      : fenster.locator(".abenteuer-dialog-wahlen button").last();
    if (!(await knopf.isVisible().catch(() => false))) {
      await seite.waitForTimeout(150);
      continue;
    }
    await tippe(lauf, knopf, "Dialogknopf");
    await seite.waitForTimeout(150);
  }
}

/** Die Strecke: Gespräche an mehreren Figuren, Zeiten aus dem Protokoll der Seite. */
export async function streckeGespraech(seite: Page): Promise<object> {
  if (!STAND) return { uebersprungen: "kein HARDWARE_STAND (aktstand.cjs --akt N --ziel DATEI)" };
  const ordner = mkdtempSync(join(tmpdir(), "hardware-"));
  const daten = ladeSpieldaten();
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ordner, "stand.json");
  writeFileSync(datei, JSON.stringify({ ...sim, karte: KARTE }));
  await starteMitStand(seite, standAus(daten, datei));
  await schliesseHinweise(seite);
  seite.setDefaultTimeout(GRIFF_MS);
  await seite.evaluate(installiereSchreiber);
  const cdp = await drossele(seite, STUFE);
  const lauf: Lauf = {
    seite,
    cdp,
    messung: new Messung(ordner),
    tasten: false,
    frist: Date.now() + STRECKE_MS,
    gehalten: null,
    schwach: new Schwaechling(ordner),
    eilig: new Eiliger(),
  };
  const wissen = kartenwissen(daten, KARTE, await liesStand(seite));
  const versuche: string[] = [];
  let gespraeche = 0;
  const ende = Date.now() + STRECKE_MS;
  for (const ding of wissen.dinge.filter(
    (d) => (d.figur || d.regel?.dialog) && d.regel?.art !== "uebergang",
  )) {
    if (gespraeche >= FIGUREN || Date.now() > ende) break;
    const gang = await geheAn(lauf, wissen, ding.felder, ding.name);
    versuche.push(`${ding.name}:${gang}`);
    console.log(`Gespräch ${ding.name}: ${gang}`);
    if ((await liesStand(seite)).position.karte !== KARTE) break;
    if (gang === "aktion") await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
    else if (gang !== "fenster") continue;
    // Das Fenster geht auf (von selbst oder nach dem Tippen); dann das Gespräch zu Ende tippen.
    let offen = false;
    for (const frist = Date.now() + FENSTER_FRIST_MS; !offen && Date.now() < frist;) {
      offen = (await liesLage(seite)).dialog !== null;
      if (!offen) await seite.waitForTimeout(50);
    }
    if (!offen) continue;
    gespraeche += 1;
    await tippeDurch(lauf);
    console.log(`Gespräch ${ding.name}: durchgetippt`);
    await schliesseDialog(lauf);
    console.log(`Gespräch ${ding.name}: geschlossen`);
  }
  const p = await seite.evaluate(() => (window as unknown as { __gs: Gespraechsprotokoll }).__gs);
  const sortiert = (l: number[]) => l.map(Math.round).sort((a, b) => a - b);
  const ausdruck = (l: number[]) => {
    const z = sortiert(l);
    return { zahl: z.length, median: z[Math.floor(z.length / 2)] ?? null, max: z.at(-1) ?? null };
  };
  return {
    karte: KARTE,
    gespraeche,
    oeffnenMs: ausdruck(p.oeffnen),
    zeileMs: ausdruck(p.zeilen),
    brettMs: ausdruck(p.bretter),
    versuche,
  };
}
