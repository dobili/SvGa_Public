/**
 * Rennen in geführten Wegen (Nachtrag des Haupt-Chats, 21.11.2026; oberwelt/gefuehrterweg.ts,
 * `#gehe:wer>ziel>rennt`) und Vorbeilauf (Befund des Autors, 28.11.2026; regeln/vorbeilauf.ts):
 * Tessa, die Joggerin an der Landstraße, steht nicht herum. Kommt der Held von links an ihren
 * Platz (54,13), beginnt ihr Gespräch von selbst, und sie rennt von rechts außerhalb des Bildes
 * heran (`#gehe:tessa>held>rennt`). Solange sie rennt, wartet der Dialog („Weiter“ gesperrt). Am
 * Ende läuft sie weiter zum Kartenrand (`>nebenbei`): Darauf wartet der Dialog nicht.
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Links von Tessas Platz an der Landstraße, außerhalb ihres Radius (5 Felder), Blick nach rechts. */
const STAND = {
  ...GRUNDSTAND,
  position: { karte: "wegMapleCedar.landstrasse", x: 46, y: 12, richtung: "rechts" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    hinweisTagebuch: true,
    hinweisMenue: true,
    hinweisRennen: true,
  },
};

test("Tessa läuft vorbei: rennt heran, der Dialog wartet, dann läuft sie weiter", async ({
  page,
}) => {
  await starteMitStand(page, STAND);
  const dialog = page.getByTestId("abenteuer-dialog");
  await expect(page.locator(".abenteuer-welt canvas")).toHaveCount(1, { timeout: 30000 });
  // Ruhe nach dem Kartenwechsel (regeln/ansprechen.ts): Im Eingang löst nichts aus. Eine Meldung
  // (erste Münzen) hält die Welt an: schließen.
  await page.waitForTimeout(2500);
  const meldung = page.getByTestId("abenteuer-meldung");
  if (await meldung.isVisible()) await meldung.getByRole("button").click();
  // Nach rechts gehen, bis ihr Gespräch von selbst beginnt.
  await page.keyboard.down("ArrowRight");
  await expect(dialog).toContainText("entlanggelaufen", { timeout: 15000 });
  await page.keyboard.up("ArrowRight");
  const weiter = page.locator(".abenteuer-dialog-weiter");
  // Sie rennt noch: „Weiter“ wartet, danach geht es weiter.
  await expect(weiter).toBeDisabled();
  await expect(weiter).toBeEnabled({ timeout: 10000 });
  await weiter.click();
  await expect(dialog).toContainText("Strecke", { timeout: 5000 });
  await weiter.click();
  await expect(dialog).toContainText("läuft sie weiter", { timeout: 5000 });
  // Ihr Weg zum Kartenrand läuft nebenbei: „Weiter“ ist gleich frei.
  await expect(weiter).toBeEnabled({ timeout: 1500 });
});
