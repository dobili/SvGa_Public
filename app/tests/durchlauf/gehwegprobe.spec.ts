/**
 * Gehwegprobe (Spieltest P7, Befund des Autors 7.12.2026): Der Held geht in einem Gespräch selbst
 * (`#gehe:held>…`); gemessen wird, ob sein Bild flackert (Richtungswechsel je Sekunde), ob er hängt
 * (Stillstand ohne Ankunft) und wie nah ihm die Begleiterin kommt. Beispiel: Cedar Creek, Abend am
 * Steg, „Hinter euch hupt der Bus“ (`#gehe:held>kettering>nebenbei`).
 * Aufruf (nach npm run build, ohne Paket genügen Platzhalter):
 *   GEHWEG_MESSUNG=1 PROBE_STAND=DATEI.json PROBE_KARTE=cedarCreek.aussen PROBE_DING=steg \
 *   PROBE_VARIABLEN='{"nadelCedarCreek":1}' PROBE_STUNDE=18 GEHWEG_ZEILE="Hinter euch hupt" \
 *   GEHWEG_ORDNER=ORDNER CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts gehwegprobe
 * Ergebnis: ORDNER/gehweg.json (Bildwechsel, Stillstand, Nähe) und Fotos (nur lokal, buch/arbeit/).
 * Abhängigkeiten: probe.ts, laufen.ts, eingabe.ts, lage.ts, welt.ts, oberwelt/gehwegmessung.ts.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { tippe } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";
import type { Spurbild } from "../../src/abenteuer/oberwelt/gehwegmessung";

const DING = process.env.PROBE_DING ?? "";
const ZEILE = process.env.GEHWEG_ZEILE ?? "";
const ORDNER = process.env.GEHWEG_ORDNER ?? "";
/** So lange (ms) wird nach der Zeile gemessen, ohne weiterzutippen. */
const MESSEN_MS = Number(process.env.GEHWEG_MS ?? "6000");
const SCHRITTE = 80;
const EINBLENDEN_MS = 600;
/** Kürzer als so viele ms zwischen zwei Bildwechseln gilt als Flackern. */
const FLACKERN_MS = 250;
/** Länger als so viele ms ohne Bewegung (vor dem Ende) gilt als Hängen. */
const STILL_MS = 400;

/** Auswertung der Spur: Bildwechsel (Richtungen), kurze Wechsel, Stillstand, Nähe zur Begleiterin. */
function werte(spur: readonly Spurbild[]) {
  const wechsel: number[] = [];
  let still = 0;
  let haenger = 0;
  let laengsterStillstand = 0;
  let naechste = Number.POSITIVE_INFINITY;
  for (let i = 1; i < spur.length; i++) {
    const [a, b] = [spur[i - 1] as Spurbild, spur[i] as Spurbild];
    // Mit Figurbogen: Richtung aus dem Namen der Laufanimation; Platzhalter: der Rahmen je Blick.
    const richtung = (s: Spurbild) => {
      const [animation = "", rahmen = ""] = s.bild.split(":");
      return animation ? (animation.split("_").at(-1) ?? animation) : rahmen;
    };
    if (richtung(a) !== richtung(b)) wechsel.push(b.t);
    const steht = a.x === b.x && a.y === b.y;
    // Ein Hänger: so lange still, und danach geht er weiter (am Ziel steht er zu Recht).
    if (!steht && still >= STILL_MS) haenger += 1;
    still = steht ? still + (b.t - a.t) : 0;
    laengsterStillstand = Math.max(laengsterStillstand, still);
    for (const g of b.gefolge) naechste = Math.min(naechste, Math.hypot(g.x - b.x, g.y - b.y));
  }
  const kurz = wechsel.filter((t, i) => i > 0 && t - (wechsel[i - 1] ?? 0) < FLACKERN_MS).length;
  const ende = spur.at(-1);
  return {
    bilder: spur.length,
    wechsel: wechsel.length,
    kurz,
    haenger,
    laengsterStillstand,
    naechste,
    ende,
  };
}

test("Gehwegprobe: Held geht im Gespräch ohne Flackern und ohne Hängen", async () => {
  test.skip(
    !STAND || !KARTE || !DING || !ZEILE,
    "nur mit PROBE_STAND, PROBE_KARTE, PROBE_DING, GEHWEG_ZEILE",
  );
  test.setTimeout(PROBE_MS);
  const { lauf, daten, ordner, browser } = await starteProbe("gehwegprobe");
  const seite = lauf.seite;
  const ziel = ORDNER || ordner;
  const wissen = kartenwissen(daten, KARTE, await liesStand(seite));
  const ding = wissen.dinge.find((d) => d.name === DING);
  expect(ding, `${DING} auf ${KARTE}`).toBeTruthy();
  const gang = await geheAn(lauf, wissen, ding?.felder ?? [], ding?.name);
  if (gang === "aktion") await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
  let ergebnis: ReturnType<typeof werte> | null = null;
  for (let i = 0; i < SCHRITTE && !ergebnis; i++) {
    await seite.waitForTimeout(EINBLENDEN_MS);
    const lage = await liesLage(seite);
    if (!lage.dialog) break;
    console.log(`  ${lage.dialog.sprecher}: ${lage.dialog.text.slice(0, 60)}`);
    if (lage.dialog.text.includes(ZEILE)) {
      await seite.evaluate(() => ((window as { __gehwegSpur?: unknown[] }).__gehwegSpur = []));
      for (let n = 0; n * 500 < MESSEN_MS; n++) {
        if (n % 2 === 0) await seite.screenshot({ path: join(ziel, `gehweg-${n / 2}.png`) });
        await seite.waitForTimeout(500);
      }
      const spur = await seite.evaluate(
        () => (window as { __gehwegSpur?: Spurbild[] }).__gehwegSpur ?? [],
      );
      writeFileSync(join(ziel, "spur.json"), JSON.stringify(spur));
      ergebnis = werte(spur.filter((s, k) => k === 0 || s !== spur[k - 1]));
      break;
    }
    const wahlen = seite.locator(".abenteuer-dialog-wahlen button");
    if ((await wahlen.count()) > 0)
      await wahlen
        .first()
        .click()
        .catch(() => undefined);
    else
      await seite
        .locator(".abenteuer-dialog-weiter")
        .click()
        .catch(() => undefined);
  }
  await browser.close();
  console.log(JSON.stringify(ergebnis));
  if (ergebnis) writeFileSync(join(ziel, "gehweg.json"), JSON.stringify(ergebnis, null, 2));
  expect(ergebnis, `Zeile „${ZEILE}“ erreicht`).not.toBeNull();
});
