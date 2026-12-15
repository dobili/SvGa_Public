/**
 * Grabprobe (Eilbefund des Autors 15.12.2026, 0.3.220): In Ghost Town lief die Sequenz am Grab
 * (Pruitt, Geschichte, Bus, {rivale} am Zaun) endlos von vorn, weil grabGesehen nie gesetzt wurde.
 * Die Probe spricht den Stein an, tippt bis zum Ende des Gesprächs durch, schreibt jede Zeile mit
 * und prüft danach grabGesehen und ob victorBus noch ansprechbar ist. Mit PROBE_NEULADEN_BEI lädt
 * sie bei dieser Zeile neu und spricht dann victorBus an (Weg des Autors).
 * Aufruf (nach npm run build):
 *   PROBE_STAND=… PROBE_KARTE=ghostTown.aussen [PROBE_VARIABLEN='{"rivalin":true}']
 *   [PROBE_NEULADEN_BEI="steigt aus"] CHROMIUM_PFAD=… npx playwright test \
 *   --config playwright.durchlauf.config.ts grabprobe
 * Abhängigkeiten: probe.ts, laufen.ts, lage.ts, welt.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { tippe, type Lauf } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";
import { kartenwissen, type Spieldaten } from "./welt";

const NEULADEN_BEI = process.env.PROBE_NEULADEN_BEI ?? "";
const FRIST_MS = 150_000;

async function sprichAn(lauf: Lauf, daten: Spieldaten, name: string): Promise<boolean> {
  const wissen = kartenwissen(daten, KARTE, await liesStand(lauf.seite));
  const ding = wissen.dinge.find((d) => d.name === name);
  if (!ding) {
    console.log(`${name} steht nicht auf ${KARTE}`);
    return false;
  }
  if ((await geheAn(lauf, wissen, ding.felder, ding.name)) !== "aktion") return false;
  await tippe(lauf, lauf.seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
  return true;
}

async function tippeWeiter(seite: Page): Promise<void> {
  const wahl = seite.locator(".abenteuer-dialog-wahlen button").first();
  const weiter = seite.locator(".abenteuer-dialog-weiter").last();
  const knopf = (await wahl.isVisible().catch(() => false)) ? wahl : weiter;
  await knopf.click({ timeout: 2000 }).catch(() => undefined);
  await seite.waitForTimeout(150);
}

/** Tippt durch, bis 6 s lang kein Dialog offen ist; gibt die Zeilen zurück. */
async function durchtippen(seite: Page, neuladen: () => Promise<boolean>): Promise<string[]> {
  const zeilen: string[] = [];
  let ruhig = 0;
  const ende = Date.now() + FRIST_MS;
  while (Date.now() < ende && ruhig < 20) {
    const lage = await liesLage(seite);
    const text = lage.dialog?.text ?? "";
    if (text && zeilen.at(-1) !== text) zeilen.push(text);
    if (text && NEULADEN_BEI && text.includes(NEULADEN_BEI) && (await neuladen())) return zeilen;
    if (lage.dialog) {
      ruhig = 0;
      await tippeWeiter(seite);
    } else {
      ruhig++;
      await seite.waitForTimeout(300);
    }
  }
  return zeilen;
}

test("Grab in Ghost Town läuft einmal bis zum Ende", async () => {
  test.skip(!STAND || !KARTE, "nur mit PROBE_STAND und PROBE_KARTE");
  test.setTimeout(PROBE_MS);
  const { lauf, daten, browser } = await starteProbe("grabprobe");
  const seite = lauf.seite;
  expect(await sprichAn(lauf, daten, "grab")).toBe(true);
  let neu = false;
  const zeilen = await durchtippen(seite, async () => {
    if (neu) return false;
    neu = true;
    await seite.reload();
    await seite.locator(".abenteuer-welt canvas").waitFor({ timeout: 60_000 });
    await seite.waitForTimeout(1500);
    return true;
  });
  for (const z of zeilen) console.log(`ZEILE ${z}`);
  let stand = await liesStand(seite);
  console.log(
    `NACH ERSTEM LAUF grabGesehen=${String(stand.dialogvariablen.grabGesehen)} neu=${neu}`,
  );
  // Weg des Autors: die wartende Figur ansprechen.
  // Steht {rivale} am Zaun, spricht der Autor sie an; sonst (Bus abgebrochen) den Stein.
  const angesprochen =
    (await sprichAn(lauf, daten, "victorBus")) || (await sprichAn(lauf, daten, "grab"));
  console.log(`zweites Ansprechen: ${angesprochen}`);
  if (angesprochen) {
    const zweite = await durchtippen(seite, async () => false);
    for (const z of zweite) console.log(`ZWEITE ${z}`);
  }
  stand = await liesStand(seite);
  console.log(`ENDE grabGesehen=${String(stand.dialogvariablen.grabGesehen)}`);
  await browser.close();
  expect(stand.dialogvariablen.grabGesehen).toBe(true);
});
