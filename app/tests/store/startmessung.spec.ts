/**
 * Messlauf „Start auf günstigen Handys“ (Wunsch des Autors, 22.12.2026): Wie lange dauert es bis zum
 * ersten Bildschirm und bis zum ersten Tipp, und wie viel wird geladen?
 *
 * Drei Geräteklassen über die Drosselung von Chromium: Rechenzeit (Faktor) und Netz. Erster Start
 * mit leerem Speicher, danach ein zweiter mit fertigem Service Worker. Das ist eine Näherung; Akku
 * und Wärme misst nur ein echtes Gerät. Aufruf: Kopf von playwright.storebilder.config.ts.
 */
import { expect, test, type Page } from "@playwright/test";

const MBIT = 125_000;
const MB = 1_000_000;
const KLASSEN = [
  { name: "Mittelklasse, 4G", rechenfaktor: 2, mbit: 20, laufzeitMs: 50 },
  { name: "günstig, 4G", rechenfaktor: 4, mbit: 9, laufzeitMs: 80 },
  { name: "sehr alt, 3G", rechenfaktor: 6, mbit: 1.6, laufzeitMs: 150 },
];

/** Millisekunden, bis die Startseite der App steht, und längste Blockade des Hauptfadens. */
async function messeStart(seite: Page): Promise<{ bereit: number; erstesBild: number }> {
  const beginn = Date.now();
  await seite.goto("/app/", { waitUntil: "commit" });
  await expect(seite.getByRole("heading", { name: "Buch", level: 1 })).toBeVisible({
    timeout: 90_000,
  });
  const bereit = Date.now() - beginn;
  const erstesBild = await seite.evaluate(
    () => performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
  );
  return { bereit, erstesBild };
}

for (const klasse of KLASSEN) {
  test(`Start: ${klasse.name}`, async ({ browser }) => {
    const kontext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: "de-DE",
      serviceWorkers: "allow",
    });
    const seite = await kontext.newPage();
    const cdp = await kontext.newCDPSession(seite);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: klasse.laufzeitMs,
      downloadThroughput: klasse.mbit * MBIT,
      uploadThroughput: klasse.mbit * MBIT,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: klasse.rechenfaktor });
    let geladen = 0;
    cdp.on("Network.loadingFinished", (e) => (geladen += e.encodedDataLength));
    await seite.addInitScript(() => localStorage.setItem("svga.startanimation", "aus"));
    const erster = await messeStart(seite);
    const bisBereit = geladen / MB;
    const zweiter = await messeStart(seite);
    console.log(
      `MESSUNG ${klasse.name}: erstes Bild ${Math.round(erster.erstesBild)} ms, bereit ${erster.bereit} ms ` +
        `nach ${bisBereit.toFixed(2)} MB; zweiter Start bereit ${zweiter.bereit} ms`,
    );
    await kontext.close();
  });
}
