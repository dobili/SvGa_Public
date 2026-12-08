/**
 * Oberflächenprobe für Gespräch und Partie (Spieltest P4, Regel: MENSCHLICHES_AUGE B15, B16, P8):
 * Mit einem simulierten Stand (aktstand.cjs) geht die Probe zu Figuren einer Karte, spricht sie an
 * und misst bei jeder neuen Dialogzeile das Fenster (Überlauf, Überlappung, Tippflächen,
 * Platzhalter, axe). Bei Bots wird danach die Partie angeboten und das Brettfenster gemessen.
 *
 * Warum: Das Gespräch ist das Fenster, das ein Spieler am meisten sieht; die e2e-Messung
 * (tests/e2e/abenteuer-oberflaeche.spec.ts) kennt nur Menü, Tagebuch und Reisefenster.
 * Aufruf (nach npm run build):
 *   node pipeline/abenteuer/aktstand.cjs --akt 2 --ziel /tmp/akt2.json
 *   PROBE_STAND=/tmp/akt2.json PROBE_KARTE=mapleFalls.park PROBE_DING=kiosk,abernathy,botHenry \
 *     [PROBE_FORMAT=quer] CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts oberflaechenprobe
 * Befunde: buch/arbeit/spieltest/p4/dialog-<karte>-<format>.json (lokal); der Test scheitert über
 * OBERGRENZE_DIALOG (P4_OBERGRENZE_DIALOG), die nur sinken darf (Ziel 0).
 * Abhängigkeiten: probe.ts, laufen.ts, eingabe.ts, herausforderung.ts, e2e/abenteuer-oberflaeche.ts.
 */
import { expect, test } from "@playwright/test";
import { messeFenster, schreibeBefunde, type Befund } from "../e2e/abenteuer-oberflaeche";
import { tippe, type Lauf } from "./eingabe";
import { fordereHeraus, verlassePartie } from "./herausforderung";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { KARTE, PROBE_MS, schliesseDialog, STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";

/** Figuren, die gemessen werden (Komma-Liste). */
const DINGE = (process.env.PROBE_DING ?? "").split(",").filter(Boolean);
/** So viele Dialogzeilen je Figur werden gemessen. */
const ZEILEN_JE_FIGUR = 8;
/** So oft wird die Partie gemessen (Abstand in ms). */
const PARTIE_MESSUNGEN = 3;
const PARTIE_ABSTAND_MS = 1500;
/** Befundarten, die den Test brechen. */
const HART = [
  "ausserhalb",
  "textabschnitt",
  "ueberlappung",
  "verdeckt",
  "klein",
  "platzhalter",
  "axe",
];
/** Wie in abenteuer-oberflaeche.spec.ts: die Joystick-Marken liegen absichtlich übereinander. */
const JOYSTICKMARKEN = "button.abenteuer-joystick-marke / button.abenteuer-joystick-marke";
const OBERGRENZE_DIALOG = Number(process.env.P4_OBERGRENZE_DIALOG ?? "0");

/** Misst jede neue Dialogzeile und tippt weiter (erste Antwort, sonst „Weiter“: so kommen möglichst viele Zeilen ins Bild). */
async function messeDialog(lauf: Lauf, name: string, funde: Befund[]): Promise<number> {
  const seite = lauf.seite;
  const dialog = seite.getByTestId("abenteuer-dialog").first();
  await dialog.waitFor({ state: "visible", timeout: 3000 }).catch(() => undefined);
  let zuletzt = "";
  let gemessen = 0;
  for (let i = 0; i < ZEILEN_JE_FIGUR * 3 && funde.length < 5000; i++) {
    const lage = await liesLage(seite);
    if (!lage.dialog) return gemessen;
    if (lage.dialog.text !== zuletzt) {
      zuletzt = lage.dialog.text;
      if (gemessen >= ZEILEN_JE_FIGUR) return gemessen;
      funde.push(...(await messeFenster(seite, `dialog-${name}-${gemessen}`)));
      gemessen++;
    }
    const knopf = dialog.getByRole("button").first();
    await knopf.click({ timeout: 2000 }).catch(() => seite.mouse.click(1, 1));
    await seite.waitForTimeout(300);
  }
  return gemessen;
}

test("Gespräche und Partien messen", async () => {
  test.skip(!STAND || !KARTE || DINGE.length === 0, "nur mit PROBE_STAND, PROBE_KARTE, PROBE_DING");
  test.setTimeout(PROBE_MS);
  const { lauf, daten, browser } = await starteProbe("oberflaechenprobe");
  const seite = lauf.seite;
  const wissen = kartenwissen(daten, KARTE, await liesStand(seite));
  const funde: Befund[] = [];
  const format = process.env.PROBE_FORMAT === "quer" ? "quer" : "hoch";
  for (const name of DINGE) {
    const ding = wissen.dinge.find((d) => d.name === name);
    if (!ding) {
      funde.push({ art: "axe", fenster: name, stelle: "ding-fehlt", text: name });
      continue;
    }
    const gang = await geheAn(lauf, wissen, ding.felder, ding.name);
    if (gang !== "aktion") {
      console.log(`${name}: kein Aktionsknopf (${gang})`);
      continue;
    }
    await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
    if (!name.startsWith("bot")) {
      const n = await messeDialog(lauf, name, funde);
      console.log(`${name}: ${n} Dialogzeilen gemessen`);
      // Ein Laden (Kiosk) oder ein anderes Fenster nach dem Gespräch: messen, dann schließen.
      const laden = seite.getByTestId("abenteuer-laden");
      if (await laden.isVisible().catch(() => false)) {
        funde.push(...(await messeFenster(seite, `laden-${name}`)));
        console.log(`${name}: Laden gemessen`);
      }
      await schliesseDialog(lauf);
      continue;
    }
    const start = await fordereHeraus(lauf);
    console.log(`${name}: Herausforderung ${start}`);
    let aktuell: string = start;
    if (start === "vorwahl") {
      funde.push(...(await messeFenster(seite, `deckwahl-${name}`)));
      await seite
        .getByTestId("abenteuer-deck-los")
        .click({ timeout: 3000 })
        .catch(() => undefined);
      await seite.waitForTimeout(2000);
      aktuell = (await liesLage(seite)).bild;
      console.log(`${name}: nach der Deckwahl ${aktuell}`);
    }
    if (aktuell !== "partie") {
      await verlassePartie(lauf);
      continue;
    }
    for (let i = 0; i < PARTIE_MESSUNGEN; i++) {
      funde.push(...(await messeFenster(seite, `partie-${name}-${i}`)));
      await seite.waitForTimeout(PARTIE_ABSTAND_MS);
    }
    await verlassePartie(lauf);
  }
  schreibeBefunde(`dialog-${KARTE}-${format}`, funde);
  await browser.close();
  const hart = funde.filter((b) => HART.includes(b.art) && b.stelle !== JOYSTICKMARKEN);
  expect(hart.length, JSON.stringify(hart.slice(0, 12), null, 1)).toBeLessThanOrEqual(
    OBERGRENZE_DIALOG,
  );
});
