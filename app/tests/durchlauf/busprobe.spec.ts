/**
 * Busprobe (Befund des Autors 22.12.2026, Foto „Ihr steigt ein“ ohne Bus): führt ein Gespräch bis zu
 * einer Fahrt und fotografiert ab BUSPROBE_AB jede halbe Sekunde, wer und was im Bild ist.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs --bis erzaehlung1858Gesehen):
 *   PROBE_STAND=DATEI.json PROBE_KARTE=cedarCreek.aussen PROBE_DING=steg BUSPROBE_ORDNER=ORDNER \
 *   BUSPROBE_AB="Hinter euch hupt" BUSPROBE_BIS="Die Witwe" [BUSPROBE_TEMPO=schnell] CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts busprobe
 * Ergebnis: ORDNER/NN.png und die Zeilen mit Zeit in der Ausgabe. Nicht in CI (Paketbilder).
 * Abhängigkeiten: probe.ts, laufen.ts, lage.ts, welt.ts, eingabe.ts.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { tippe } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";

const DING = process.env.PROBE_DING ?? "";
const ORDNER = process.env.BUSPROBE_ORDNER ?? "/tmp/busprobe";
const AB = process.env.BUSPROBE_AB ?? "";
const BIS = process.env.BUSPROBE_BIS ?? "";
/** Schnell: tippt alle 100 ms auf den Dialog, wie ein ungeduldiger Spieler. */
const SCHNELL = process.env.BUSPROBE_TEMPO === "schnell";
const SCHRITTE = 400;
const FOTOS_HOECHSTENS = 60;
const TAKT_MS = 500;
const TIPP_MS = 100;

test("Busprobe: Fotos der Fahrt im Gespräch", async () => {
  test.skip(!STAND || !KARTE || !DING || !AB, "nur mit PROBE_STAND, PROBE_KARTE, PROBE_DING");
  test.setTimeout(PROBE_MS);
  mkdirSync(ORDNER, { recursive: true });
  const { lauf, daten, browser } = await starteProbe("busprobe");
  const seite = lauf.seite;
  const wissen = kartenwissen(daten, KARTE, await liesStand(seite));
  const ding = wissen.dinge.find((d) => d.name === DING);
  expect(ding, `${DING} auf ${KARTE}`).toBeTruthy();
  const gang = await geheAn(lauf, wissen, ding?.felder ?? [], ding?.name);
  console.log(`Gang: ${gang}`);
  if (gang === "aktion") await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
  await seite.waitForTimeout(TAKT_MS * 3);
  await seite.screenshot({ path: join(ORDNER, "00-start.png") });
  let beginn = 0;
  let foto = 0;
  let letzter = "";
  for (let i = 0; i < SCHRITTE && foto < FOTOS_HOECHSTENS; i++) {
    const lage = await liesLage(seite);
    const text = lage.dialog?.text ?? "";
    if (text !== letzter) console.log(`  ${lage.bild} „${text.slice(0, 60)}“`);
    letzter = text;
    if (!beginn && text.startsWith(AB)) beginn = Date.now();
    if (beginn && BIS && text.startsWith(BIS)) break;
    if (beginn) {
      const n = String(++foto).padStart(2, "0");
      const weiter = await seite
        .locator(".abenteuer-dialog-weiter")
        .isEnabled()
        .catch(() => false);
      console.log(`${n} +${Date.now() - beginn} ms weiter=${weiter} „${text.slice(0, 40)}“`);
      await seite.screenshot({ path: join(ORDNER, `${n}.png`) });
    }
    const wahlen = seite.locator(".abenteuer-dialog-wahlen button");
    const knopf = (await wahlen.count())
      ? wahlen.first()
      : seite.locator(".abenteuer-dialog-weiter");
    await knopf.click({ timeout: SCHNELL ? TIPP_MS : TAKT_MS }).catch(() => undefined);
    await seite.waitForTimeout(beginn && !SCHNELL ? TAKT_MS : TIPP_MS);
  }
  await browser.close();
  expect(foto).toBeGreaterThan(0);
});
