/**
 * Oberflächentest: Das Netz bricht mitten im Laden von Maia ab (Idee des Spiel-Chats, 4.12.2026:
 * Offline-Fälle durchspielen). Erwartet: eine Fehlermeldung mit dem nächsten Schritt; ein
 * erneutes „Maia laden“ holt nur die fehlenden Teile (schon geladene bleiben im Speicher,
 * app/maiapaket.ts) und macht das Paket fertig. Nur Chromium, wie tests/e2e/maia.spec.ts (96 MB).
 */
import { expect, test } from "@playwright/test";
import { oeffneEinstellungsseite, starteImBrowser } from "./hilfen";

const LADEZEIT = 180_000;
/** Dieser Teil bricht beim ersten Versuch ab (zweites Netz, mittlerer Teil). */
const ABBRUCH = "maia2-rapid-fp16.onnx.teil1";
/** Dieser Teil ist vor dem Abbruch fertig und darf danach nicht noch einmal kommen. */
const FRUEHER_TEIL = "maia2-blitz-fp16.onnx.teil0";

test("Netz bricht beim Laden von Maia ab: Meldung, dann holt „Maia laden“ nur den Rest", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Laden nur in Chromium (96 MB)");
  test.setTimeout(2 * LADEZEIT);
  const abrufe = new Map<string, number>();
  page.on("request", (anfrage) => {
    const datei = anfrage.url().split("/").pop() ?? "";
    abrufe.set(datei, (abrufe.get(datei) ?? 0) + 1);
  });
  let abgebrochen = false;
  await page.route(`**/maia/${ABBRUCH}`, async (weg) => {
    if (abgebrochen) return weg.continue();
    abgebrochen = true;
    return weg.abort("connectionreset");
  });

  await starteImBrowser(page);
  await oeffneEinstellungsseite(page, "Bots und Wertung");
  const wahl = page.getByTestId("maia-wahl");
  const laden = wahl.getByRole("button", { name: /^Maia laden \(etwa 96 MB\)$/ });
  await laden.click();
  await expect(wahl.getByRole("alert")).toContainText("was schon da ist, bleibt erhalten", {
    timeout: LADEZEIT,
  });
  expect(abgebrochen).toBe(true);
  expect(abrufe.get(FRUEHER_TEIL)).toBe(1);

  await laden.click();
  const schalter = wahl.getByRole("radio", { name: "an" });
  await expect(schalter).toBeVisible({ timeout: LADEZEIT });
  await expect(wahl.getByRole("alert")).toHaveCount(0);
  // Wiederaufnahme: der frühe Teil kam nur einmal, der abgebrochene zweimal.
  expect(abrufe.get(FRUEHER_TEIL)).toBe(1);
  expect(abrufe.get(ABBRUCH)).toBe(2);
});
