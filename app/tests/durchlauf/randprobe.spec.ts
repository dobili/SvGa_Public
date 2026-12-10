/**
 * Randprobe (S5 Punkt 6, 10.12.2026, vorläufig): Held mit Begleitern läuft an den Kartenrand hinaus
 * und wieder herein; die Probe schreibt 20-mal je Sekunde mit, wo die Begleiter stehen
 * (`data-gefolge` der Leinwand), und meldet Zeitpunkte, an denen zwei auf einem Feld stehen.
 * Aufruf: PROBE_STAND=… PROBE_KARTE=ghostTown.aussen PROBE_FELD=2,21,links
 *   PROBE_VARIABLEN='{"begleiter":"juno,mama"}' RAND_RICHTUNG=links CHROMIUM_PFAD=… npx playwright
 *   test --config playwright.durchlauf.config.ts randprobe
 */
import { expect, test } from "@playwright/test";
import { halteRichtung, lasseRichtung } from "./eingabe";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";

const RICHTUNG = (process.env.RAND_RICHTUNG ?? "links") as "links" | "rechts" | "oben" | "unten";
const GEGEN = { links: "rechts", rechts: "links", oben: "unten", unten: "oben" } as const;

test("Begleiter stehen nach der Ankunft am Rand nicht auf einem Feld", async () => {
  test.skip(!STAND || !KARTE, "nur mit PROBE_STAND und PROBE_KARTE");
  test.setTimeout(PROBE_MS);
  const { lauf, browser } = await starteProbe("randprobe");
  const seite = lauf.seite;
  await seite.evaluate(() => {
    const proben: string[] = [];
    (window as unknown as { __rand: string[] }).__rand = proben;
    window.setInterval(() => {
      const c = document.querySelector("canvas");
      proben.push(
        `${c?.getAttribute("data-szene") ?? ""}|${c?.getAttribute("data-gefolge") ?? ""}`,
      );
    }, 50);
  });
  await halteRichtung(lauf, RICHTUNG);
  await seite.waitForTimeout(4000);
  await lasseRichtung(lauf);
  await seite.waitForTimeout(3000);
  await halteRichtung(lauf, GEGEN[RICHTUNG]);
  await seite.waitForTimeout(1500);
  await lasseRichtung(lauf);
  await seite.waitForTimeout(4000);
  const proben = await seite.evaluate(() => (window as unknown as { __rand: string[] }).__rand);
  const doppelt = proben.filter((p) => {
    const felder = (p.split("|")[1] ?? "").split(";").map((g) => g.split("@")[1] ?? "");
    return felder.length > 1 && new Set(felder).size < felder.length;
  });
  console.log(
    "Proben",
    proben.length,
    "doppelt",
    doppelt.length,
    [...new Set(proben)].slice(0, 60).join("\n"),
  );
  await browser.close();
  expect(doppelt).toEqual([]);
});
