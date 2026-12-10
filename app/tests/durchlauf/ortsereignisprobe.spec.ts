/**
 * Ortsereignisprobe (Befund des Autors 9.12.2026, Lockport: „Imogens Tafel lösen“ stand im
 * Tagebuch, bevor Imogen ein Wort gesagt hatte): Der Held geht an einen Auslöser mit Dialog heran,
 * ohne den Aktionsknopf zu drücken; die Quest, die dort beginnt, darf noch nicht im Tagebuch stehen.
 * Nach dem Aktionsknopf und dem Dialog muss sie da sein (regeln/ortsereignis.ts).
 *
 * Aufruf (nach npm run build):
 *   PROBE_STAND=stand.json PROBE_KARTE=lockport.aussen ORT_DING=tafelSchleuse \
 *   ORT_QUEST=lockport.tafelSchleuse CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts ortsereignisprobe
 * Abhängigkeiten: probe.ts, laufen.ts (geheAn), lage.ts (liesStand), welt.ts (kartenwissen).
 */
import { expect, test } from "@playwright/test";
import { liesStand } from "./lage";
import { geheAn } from "./laufen";
import { KARTE, PROBE_MS, schliesseDialog, STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";

/** Auslöser und Quest der Probe (Vorgabe: die Tafel an der Schleuse in Lockport). */
const DING = process.env.ORT_DING ?? "tafelSchleuse";
const QUEST = process.env.ORT_QUEST ?? "lockport.tafelSchleuse";
/** So lange steht der Held vor dem Auslöser, bevor die Probe das Tagebuch liest (ms). */
const WARTEN_MS = 1500;

test("Ortsereignisprobe: Quest am Auslöser erst nach dem Dialog", async () => {
  test.skip(!STAND || !KARTE, "nur mit PROBE_STAND und PROBE_KARTE");
  test.setTimeout(PROBE_MS);
  const { lauf, daten, browser } = await starteProbe("ortsereignisprobe");
  await lauf.seite.waitForTimeout(WARTEN_MS);
  const hatQuest = async () =>
    (await liesStand(lauf.seite)).quests.some((q) => q.kennung === QUEST);
  const vorher = await hatQuest();
  const wissen = kartenwissen(daten, KARTE, await liesStand(lauf.seite));
  const ding = wissen.dinge.find((d) => d.name === DING);
  const gang = ding ? await geheAn(lauf, wissen, ding.felder, ding.name) : "kein Ding";
  await lauf.seite.waitForTimeout(WARTEN_MS);
  const beimBeruehren = await hatQuest();
  await lauf.seite.getByTestId("abenteuer-aktion").click();
  const text = await schliesseDialog(lauf);
  const nachDialog = await hatQuest();
  console.log(JSON.stringify({ gang, vorher, beimBeruehren, nachDialog, text: text.slice(0, 80) }));
  await browser.close();
  expect({ gang, vorher, beimBeruehren, nachDialog }).toEqual({
    gang: "aktion",
    vorher: false,
    beimBeruehren: false,
    nachDialog: true,
  });
});
