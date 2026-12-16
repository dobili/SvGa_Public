/**
 * Warten auf den Fernbus (Befund 8 des Autors, 14.12.2026, Foto 04): Nach dem Ansprechen der
 * Haltestelle in Crossroads kam der Bus erst nach über 20 Sekunden (er setzte gut 100 Felder vor
 * dem Halt ein), man hielt das Spiel für hängend; abbrechen ging nicht.
 *
 * Jetzt setzt eine Story-Ankunft kurz vor dem Halt außer Sicht ein (verkehr.ts, setzeZumHalt) und
 * steht nach wenigen Sekunden; solange sie fährt, zeigt der Dialog „Abbrechen“ statt „Weiter“.
 * Aufbau: Haltestelle „fernbus“ auf crossroads.aussen (crossroads-aussen.ink, Knoten fernbus).
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";

const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 4, szene: "akt4.crossroads", liga: null, durchlauf: 1 },
  position: {
    karte: "crossroads.aussen",
    ...feldDarunter("crossroads-aussen", "fernbus"),
    richtung: "oben",
  },
  besuchteOrte: ["mapleFalls", "cedarCreek", "crossroads"],
  dialogvariablen: { ...EINLEITUNG_GESEHEN },
};
/** Höchstens so lange darf der Bus brauchen (ms): Ankunft etwa 4 s, dazu Laden der Bögen. */
const ANKUNFT_HOECHSTENS = 9_000;

/** Spricht die Haltestelle an; Ausgabe: der Dialog. */
async function sprichHaltestelleAn(seite: Page) {
  await starteMitStand(seite, STAND);
  await seite.getByTestId("abenteuer-aktion").click();
  const dialog = seite.getByTestId("abenteuer-dialog");
  await expect(dialog).toContainText("Fahrplan");
  return dialog;
}

test("Fernbus: kommt in wenigen Sekunden, beim Warten steht „Abbrechen“", async ({ page }) => {
  test.slow();
  const dialog = await sprichHaltestelleAn(page);
  const beginn = Date.now();
  await expect(dialog.getByTestId("abenteuer-dialog-abbrechen")).toBeVisible();
  await expect(dialog.getByTestId("abenteuer-dialog-abbrechen")).toBeHidden({
    timeout: ANKUNFT_HOECHSTENS,
  });
  expect(Date.now() - beginn).toBeLessThan(ANKUNFT_HOECHSTENS);
  await dialog.getByRole("button", { name: "Weiter" }).click();
  await expect(dialog.getByRole("button", { name: "Maple Falls" })).toBeVisible();
});

test("Fernbus: „Abbrechen“ beendet das Gespräch, der Held bleibt an der Haltestelle", async ({
  page,
}) => {
  test.slow();
  const dialog = await sprichHaltestelleAn(page);
  await dialog.getByTestId("abenteuer-dialog-abbrechen").click();
  await expect(dialog).toBeHidden();
  // Wieder ansprechbar: Der Dialog beginnt von vorn, der Bus kommt erneut.
  await page.getByTestId("abenteuer-aktion").click();
  await expect(page.getByTestId("abenteuer-dialog")).toContainText("Fahrplan");
});
