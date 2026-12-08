/**
 * Auftrittsprobe (Befunde des Autors, 28.11.2026, auf dem Handy gespielt): zwei Fälle, gespielt mit
 * dem Finger wie im Durchlauf, ab einem simulierten Stand (aktstand.cjs, simstand.ts).
 *
 * 1. „Juno doppelt“ (PROBE_DING=junoLandstrasse, PROBE_KARTE=mapleFalls.park): Juno wartet am
 *    Ortsschild. Nach dem Gespräch (`begleiter = "juno"`) ging sie zum Ausgang und stand zugleich
 *    als Begleiterin hinter dem Helden. Die Probe spricht sie an, tippt das Gespräch durch und sieht
 *    20-mal je Sekunde nach: Nie darf die Begleiterin (`data-gefolge`) neben der Juno am Platz
 *    (`data-figuren-sichtbar`) stehen, und am Ende geht Juno mit.
 * 2. „Tessa läuft vorbei“ (PROBE_DING=tessa, PROBE_KARTE=wegMapleCedar.landstrasse): Tessa steht
 *    nicht herum. Die Probe geht auf PROBE_ZIEL (Vorgabe 50,14) zu; unterwegs ist Tessa nicht zu
 *    sehen, dann beginnt ihr Gespräch von selbst, und sie ist im Bild.
 * Aufruf (nach npm run build), Stand: node pipeline/abenteuer/aktstand.cjs --bis aufbruchGesehen:
 *   PROBE_STAND=/tmp/aufbruch.json PROBE_KARTE=mapleFalls.park PROBE_DING=junoLandstrasse \
 *   PROBE_VARIABLEN='{"begleiter":""}' CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts auftrittsprobe
 * Abhängigkeiten: probe.ts, welt.ts, laufen.ts, eingabe.ts.
 */
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { tippe } from "./eingabe";
import { geheAn, geheZu } from "./laufen";
import { KARTE, PROBE_MS, schliesseDialog, STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";
import { liesStand } from "./lage";

const DING = process.env.PROBE_DING ?? "";
/** So lange sieht die Probe nach dem Gespräch noch nach (ms): Juno ginge in der Zeit hinaus. */
const NACHLAUF_MS = 4000;
/** Abstand der Proben (ms). */
const TAKT_MS = 50;

interface Probe {
  readonly gefolge: string;
  readonly sichtbar: string;
}

/** Beginnt, Begleiter und sichtbare Figuren der Leinwand mitzuschreiben (window.__auftritte). */
async function schreibeMit(seite: Page): Promise<void> {
  await seite.evaluate((takt) => {
    const proben: { gefolge: string; sichtbar: string }[] = [];
    (window as unknown as { __auftritte: typeof proben }).__auftritte = proben;
    window.setInterval(() => {
      const leinwand = document.querySelector("canvas");
      proben.push({
        gefolge: leinwand?.getAttribute("data-gefolge") ?? "",
        sichtbar: leinwand?.getAttribute("data-figuren-sichtbar") ?? "",
      });
    }, takt);
  }, TAKT_MS);
}

async function proben(seite: Page): Promise<Probe[]> {
  return seite.evaluate(() => (window as unknown as { __auftritte: Probe[] }).__auftritte);
}

test("Juno geht mit, ohne doppelt zu sein", async () => {
  test.skip(!STAND || !KARTE || DING !== "junoLandstrasse", "nur mit PROBE_DING=junoLandstrasse");
  test.setTimeout(PROBE_MS);
  const { lauf, daten, browser } = await starteProbe("auftrittsprobe-juno");
  const wissen = kartenwissen(daten, KARTE, await liesStand(lauf.seite));
  const juno = wissen.dinge.find((d) => d.name === DING);
  expect(juno, "Juno steht am Ortsschild").toBeDefined();
  await schreibeMit(lauf.seite);
  expect(await geheAn(lauf, wissen, juno?.felder ?? [], juno?.name)).toBe("aktion");
  await tippe(lauf, lauf.seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
  console.log(await schliesseDialog(lauf));
  await lauf.seite.waitForTimeout(NACHLAUF_MS);
  const alle = await proben(lauf.seite);
  const doppelt = alle.filter(
    (p) => p.gefolge.includes("juno@") && p.sichtbar.split(",").includes(DING),
  );
  console.log(
    `${alle.length} Proben, doppelt: ${doppelt.length}, zuletzt ${JSON.stringify(alle.at(-1))}`,
  );
  await browser.close();
  expect(doppelt).toEqual([]);
  expect(alle.at(-1)?.gefolge ?? "").toContain("juno@");
});

test("Tessa läuft vorbei, statt herumzustehen", async () => {
  test.skip(!STAND || !KARTE || DING !== "tessa", "nur mit PROBE_DING=tessa");
  test.setTimeout(PROBE_MS);
  const { lauf, daten, browser } = await starteProbe("auftrittsprobe-tessa");
  const wissen = kartenwissen(daten, KARTE, await liesStand(lauf.seite));
  // Solange ein Steuerhinweis steht, spricht niemand an (Oberwelt.tsx, ungestoert): abwarten.
  await lauf.seite
    .getByTestId("abenteuer-steuerhinweis")
    .waitFor({ state: "hidden", timeout: 30_000 });
  await schreibeMit(lauf.seite);
  const [x, y] = (process.env.PROBE_ZIEL ?? "50,14").split(",").map(Number);
  const gang = await geheZu(lauf, wissen, [{ x: x ?? 0, y: y ?? 0 }]);
  // Das Gespräch beginnt im nächsten Takt (useAnsprechen.ts, 200 ms), auch auf dem letzten Feld.
  const dialog = lauf.seite.getByTestId("abenteuer-dialog");
  const offen = await dialog
    .waitFor({ timeout: NACHLAUF_MS })
    .then(() => true)
    .catch(() => false);
  const vorher = await proben(lauf.seite);
  await lauf.seite.waitForTimeout(NACHLAUF_MS);
  const nachher = (await proben(lauf.seite)).slice(vorher.length);
  console.log(`Gang: ${gang}; ${await schliesseDialog(lauf)}`);
  await browser.close();
  // Unterwegs (bis zum Gespräch) nie zu sehen, danach im Bild.
  expect(["da", "fenster"]).toContain(gang);
  expect(offen, "Tessas Gespräch beginnt von selbst").toBe(true);
  // Bis zum Öffnen des Gesprächs war sie nie im Bild (die letzte Probe kann schon ihr Laufen zeigen).
  expect(vorher.slice(0, -2).filter((p) => p.sichtbar.split(",").includes(DING))).toEqual([]);
  expect(nachher.some((p) => p.sichtbar.split(",").includes(DING))).toBe(true);
});
