/**
 * Messstrecke „Gespräch“ der Hardwaremessung: vom Antippen des Aktionsknopfs bis zum sichtbaren
 * Gesprächsfenster (Schwelle 300 ms, docs/spiel/HARDWAREMESSUNG.md, Messgröße 4), an mehreren
 * Figuren einer Karte, ab einem simulierten Stand (aktstand.cjs, HARDWARE_STAND).
 *
 * Warum eigene Datei: Die Strecke braucht den Finger des Spieler-Durchlaufs (Gehen an Figuren,
 * Karten- und Standwissen) und bleibt so von den übrigen Strecken getrennt.
 * Umgebung: HARDWARE_STAND (Pflicht, sonst „übersprungen“), HARDWARE_KARTE (Vorgabe
 * capitalArena.aussen), HARDWARE_FIGUREN (wie viele Figuren, Vorgabe 4).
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
const KARTE = process.env.HARDWARE_KARTE ?? "capitalArena.aussen";
const FIGUREN = Number(process.env.HARDWARE_FIGUREN ?? "4");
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

/** Die Strecke: Zeit vom Antippen des Aktionsknopfs bis zum Gesprächsfenster, je Figur. */
export async function streckeGespraech(seite: Page): Promise<object> {
  if (!STAND) return { uebersprungen: "kein HARDWARE_STAND (aktstand.cjs --akt N --ziel DATEI)" };
  const ordner = mkdtempSync(join(tmpdir(), "hardware-"));
  const daten = ladeSpieldaten();
  const sim = JSON.parse(readFileSync(STAND, "utf8")) as Record<string, unknown>;
  const datei = join(ordner, "stand.json");
  writeFileSync(datei, JSON.stringify({ ...sim, karte: KARTE }));
  await starteMitStand(seite, standAus(daten, datei));
  await schliesseHinweise(seite);
  const cdp = await drossele(seite, STUFE);
  const lauf: Lauf = {
    seite,
    cdp,
    messung: new Messung(ordner),
    tasten: false,
    frist: Date.now() + 10 * 60_000,
    gehalten: null,
    schwach: new Schwaechling(ordner),
    eilig: new Eiliger(),
  };
  const wissen = kartenwissen(daten, KARTE, await liesStand(seite));
  const versuche: string[] = [];
  const zeiten: { figur: string; ms: number }[] = [];
  for (const ding of wissen.dinge.filter(
    (d) => (d.figur || d.regel?.dialog) && d.regel?.art !== "uebergang",
  )) {
    if (zeiten.length >= FIGUREN) break;
    const gang = await geheAn(lauf, wissen, ding.felder);
    versuche.push(`${ding.name}:${gang}`);
    if ((await liesStand(seite)).position.karte !== KARTE) break;
    if (gang === "fenster") {
      // Das Fenster ging schon beim Ankommen auf (Hauptfigur spricht von selbst an): nur schließen.
      versuche.push(`${ding.name}:vonSelbst`);
      await schliesseDialog(lauf);
      continue;
    }
    if (gang !== "aktion") continue;
    // Die Zeit misst die Seite selbst: vom Fingerdruck bis das Fenster im Dokument steht.
    await seite.evaluate(() => {
      const w = window as unknown as { __gd: { t0: number | null; t1: number | null } };
      w.__gd = { t0: null, t1: null };
      document.addEventListener("pointerdown", () => (w.__gd.t0 ??= performance.now()), {
        capture: true,
        once: true,
      });
      new MutationObserver((_, beobachter) => {
        if (w.__gd.t0 !== null && document.querySelector("[data-testid='abenteuer-dialog']")) {
          w.__gd.t1 = performance.now();
          beobachter.disconnect();
        }
      }).observe(document, { subtree: true, childList: true, attributes: true });
    });
    const start = Date.now();
    await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
    const sichtbar = await seite
      .waitForFunction(
        () => (window as unknown as { __gd: { t1: number | null } }).__gd.t1 !== null,
        null,
        { timeout: FENSTER_FRIST_MS },
      )
      .then(
        () => true,
        () => false,
      );
    const innen = await seite.evaluate(() => {
      const g = (window as unknown as { __gd: { t0: number | null; t1: number | null } }).__gd;
      return g.t0 !== null && g.t1 !== null ? Math.round(g.t1 - g.t0) : null;
    });
    if (!sichtbar) {
      versuche.push(`${ding.name}:keinFenster`);
      await seite.screenshot({ path: join(ordner, `${ding.name}.png`) });
      versuche.push(ordner);
      continue;
    }
    zeiten.push({ figur: ding.name, ms: innen ?? Date.now() - start });
    await schliesseDialog(lauf);
    if ((await liesLage(seite)).bild !== "welt") break;
  }
  const sortiert = zeiten.map((z) => z.ms).sort((a, b) => a - b);
  return {
    karte: KARTE,
    figuren: zeiten.length,
    oeffnenMsMedian: sortiert[Math.floor(sortiert.length / 2)] ?? null,
    oeffnenMsMax: sortiert.at(-1) ?? null,
    einzeln: zeiten,
    versuche,
  };
}
