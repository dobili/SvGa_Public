/**
 * Neuladeprobe des Spieler-Durchlaufs: ein Ding ansprechen, bei einer bestimmten Zeile mitten im
 * Gespräch die Seite neu laden, das Ding wieder ansprechen und bis zu einem Ziel durchtippen
 * (etwa dem Abspann). Ab einem simulierten Stand (aktstand.cjs, probe.ts).
 *
 * Warum: Die App sichert Dialogvariablen bei jedem neuen Knoten, Folgen wie Reise und Abspann aber
 * erst am Ende des Gesprächs. Ein Schalter am Anfang einer Szene sperrte nach dem Neuladen den Rest
 * (Ambroses Abschied, schwacher Spieler im Durchlauf, 19.11.2026). Die Probe zeigt im Browser,
 * dass die Szene nach dem Neuladen wieder beginnt und ihr Ziel erreicht.
 * Aufruf (nach npm run build):
 *   node pipeline/abenteuer/aktstand.cjs --bis finaleBesprochen --ziel /tmp/vorabschied.json
 *   PROBE_STAND=/tmp/vorabschied.json PROBE_KARTE=capitalArena.aussen PROBE_DING=treppe \
 *   PROBE_NEULADEN_BEI="Ich muss dir etwas sagen" PROBE_ZIEL=abenteuer-abspann CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts neuladeprobe
 * Ergebnis: Die erste Zeile nach dem Neuladen steht im Bericht; der Test scheitert, wenn das Ziel
 * nicht erscheint.
 * Abhängigkeiten: probe.ts, laufen.ts, lage.ts, welt.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { tippe, type Lauf } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";
import { kartenwissen, type Spieldaten } from "./welt";

const DING = process.env.PROBE_DING ?? "";
const NEULADEN_BEI = process.env.PROBE_NEULADEN_BEI ?? "";
const ZIEL = process.env.PROBE_ZIEL ?? "";
/** Dazu auf dieser Seite neu laden (Test-Id, etwa abenteuer-aktseite), danach schließt die Probe sie. */
const NEULADEN_AUF = process.env.PROBE_NEULADEN_AUF ?? "";
/** So lange darf es nach dem letzten Ansprechen bis zum Ziel dauern (ms). */
const ZIEL_FRIST_MS = 120_000;
/** So lange wartet die Probe nach dem Neuladen auf die Welt (ms). */
const WELT_FRIST_MS = 60_000;

/** Geht an das Ding und drückt den Aktionsknopf; wirft, wenn das nicht geht. */
async function sprichAn(lauf: Lauf, daten: Spieldaten): Promise<void> {
  const wissen = kartenwissen(daten, KARTE, await liesStand(lauf.seite));
  const ding = wissen.dinge.find((d) => d.name === DING);
  if (!ding) throw new Error(`${DING} steht nicht auf ${KARTE}`);
  const ankunft = await geheAn(lauf, wissen, ding.felder, ding.name);
  // Manche Dinge beginnen im Vorbeigehen (orte.json `vorbei`, etwa der Steg in Cedar Creek).
  if (ankunft === "fenster" && (await liesLage(lauf.seite)).dialog) return;
  expect(ankunft).toBe("aktion");
  await tippe(lauf, lauf.seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
}

/** Ein Schritt im offenen Dialog: erste Antwort oder „Weiter“. */
async function tippeWeiter(seite: Page): Promise<void> {
  const wahl = seite.locator(".abenteuer-dialog-wahlen button").first();
  const weiter = seite.locator(".abenteuer-dialog-weiter").last();
  const knopf = (await wahl.isVisible().catch(() => false)) ? wahl : weiter;
  await knopf.click({ timeout: 2000 }).catch(() => undefined);
  await seite.waitForTimeout(150);
}

/** Lädt neu und wartet auf die Welt. */
async function ladeNeu(seite: Page): Promise<void> {
  await seite.reload();
  await seite.locator(".abenteuer-welt canvas").waitFor({ timeout: WELT_FRIST_MS });
}

/** Steht die Seite NEULADEN_AUF da, neu laden, warten, bis sie wiederkommt, und sie schließen. */
async function ladeAufSeite(seite: Page): Promise<boolean> {
  if (!NEULADEN_AUF) return false;
  const fenster = seite.getByTestId(NEULADEN_AUF);
  if (!(await fenster.isVisible().catch(() => false))) return false;
  await ladeNeu(seite);
  await fenster.getByRole("button").last().click({ timeout: WELT_FRIST_MS });
  console.log(`Auf ${NEULADEN_AUF} neu geladen und geschlossen`);
  return true;
}

test("Neuladen mitten im Gespräch", async () => {
  test.skip(!STAND || !KARTE || !DING || !ZIEL, "nur mit PROBE_STAND, _KARTE, _DING, _ZIEL");
  test.setTimeout(PROBE_MS);
  const { lauf, daten, browser } = await starteProbe("neuladeprobe");
  const seite = lauf.seite;
  await sprichAn(lauf, daten);
  let geladen = false;
  let aufSeite = NEULADEN_AUF === "";
  const ende = Date.now() + ZIEL_FRIST_MS;
  while (Date.now() < ende) {
    if (
      await seite
        .getByTestId(ZIEL)
        .isVisible()
        .catch(() => false)
    )
      break;
    aufSeite = aufSeite || (await ladeAufSeite(seite));
    const lage = await liesLage(seite);
    const text = lage.dialog?.text ?? "";
    if (!geladen && NEULADEN_BEI && text.includes(NEULADEN_BEI)) {
      geladen = true;
      await ladeNeu(seite);
      await seite.waitForTimeout(3000);
      // Seit 0.4.26 öffnet sich das offene Gespräch nach dem Neuladen von selbst (offenesgespraech.ts).
      if (!(await liesLage(seite)).dialog) await sprichAn(lauf, daten);
      await seite.getByTestId("abenteuer-dialog").first().waitFor({ timeout: 5000 });
      console.log(`Nach dem Neuladen: ${(await liesLage(seite)).dialog?.text ?? ""}`);
      continue;
    }
    if (lage.dialog) await tippeWeiter(seite);
    else await seite.waitForTimeout(300);
  }
  const erreicht = await seite
    .getByTestId(ZIEL)
    .isVisible()
    .catch(() => false);
  await browser.close();
  expect(geladen, `Zeile „${NEULADEN_BEI}“ kam nicht`).toBe(true);
  expect(aufSeite, `${NEULADEN_AUF} kam nicht`).toBe(true);
  expect(erreicht, `${ZIEL} nach dem Neuladen nicht erreicht`).toBe(true);
});
