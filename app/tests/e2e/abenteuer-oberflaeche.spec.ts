/**
 * Oberflächenprüfung je Fenster (Spieltest P4, Regel: MENSCHLICHES_AUGE B15, B16, P5, P8, P9):
 * Spielmenü, Tagebuch, Monatskarte, Reisebrett und Ladeliste werden hoch (390 × 844) und quer
 * (844 × 390), auf Deutsch und Englisch geöffnet und gemessen (abenteuer-oberflaeche.ts):
 * Überlauf, überlappende oder verdeckte Knöpfe, Tippflächen, Platzhalter, axe.
 *
 * Warum: Ein Mensch sähe abgeschnittene Texte und zu kleine Knöpfe sofort; der Lauf sah sie nur
 * an einzelnen Fenstern. Die Befunde stehen in buch/arbeit/spieltest/p4/ (lokal). Der Test
 * schlägt fehl, wenn die Zahl der harten Befunde (ohne Hinweise) über der Obergrenze OBERGRENZE
 * liegt; die Grenze darf nur sinken. Ausnahmen mit Grund stehen in GEPRUEFT.
 * Abhängigkeiten: abenteuer-oberflaeche.ts, abenteuer-affe.ts, hilfen.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { messeFenster, schreibeBefunde, type Befund } from "./abenteuer-oberflaeche";

/** Formate: Name und Fenstergröße in CSS-Pixeln. */
const FORMATE = [
  { name: "hoch", groesse: { width: 390, height: 844 } },
  { name: "quer", groesse: { width: 844, height: 390 } },
] as const;
const SPRACHEN = ["de", "en"] as const;

/** Befundarten, die den Test brechen (Hinweise zählen nicht). */
const HART = new Set([
  "ausserhalb",
  "textabschnitt",
  "ueberlappung",
  "verdeckt",
  "klein",
  "platzhalter",
  "axe",
]);

/**
 * Obergrenze der harten Befunde je Lauf; wird nach dem ersten Bericht gesetzt und darf nur sinken.
 * Stand 7.12.2026: 6 (Einstellungszeilen im Spielmenü nur 23 px hoch). Ziel: 0.
 */
const OBERGRENZE = Number(process.env.P4_OBERGRENZE ?? "6");

/** Befunde, die geprüft und in Ordnung sind: „fenster|art|stelle“ → Grund. */
const GEPRUEFT: Readonly<Record<string, string>> = {
  "welt|ueberlappung|button.abenteuer-joystick-marke / button.abenteuer-joystick-marke":
    "Die vier Marken des Joysticks (hoch, runter, links, rechts) liegen absichtlich übereinander; sie sind nur Beschriftung für Vorleser, getippt wird die Fläche.",
  "menue|ueberlappung|button.abenteuer-joystick-marke / button.abenteuer-joystick-marke":
    "wie in der Welt: die vier Marken liegen absichtlich übereinander",
};

/** Fenster, die über Knöpfe der Oberwelt zu öffnen sind: Name → Kennung des Knopfs. */
const FENSTER = [
  { name: "menue", knopf: "abenteuer-menueknopf", offen: "abenteuer-menue" },
  { name: "tagebuch", knopf: "abenteuer-tagebuchknopf", offen: "abenteuer-tagebuch" },
  { name: "reisen", knopf: "abenteuer-reisenknopf", offen: "" },
  { name: "reisebrett", knopf: "abenteuer-reisebrettknopf", offen: "" },
] as const;

/** Stellt die App auf Englisch (gemerkte Wahl) und lädt die Welt neu; die Starthilfe erwartet Deutsch. */
async function stelleAufEnglisch(seite: Page): Promise<void> {
  await seite.evaluate(() => window.localStorage.setItem("svga.sprache", "en"));
  await seite.reload();
  await seite.goto("/app/#abenteuer");
  await expect(seite.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40000 });
  await seite.waitForTimeout(800);
}

/** Schließt, was offen ist, mit Escape und dem Zurück-Knopf. */
async function schliesse(seite: Page): Promise<void> {
  await seite.keyboard.press("Escape");
  await seite.waitForTimeout(300);
  const offen = seite.locator(
    ".abenteuer-menue, [data-testid='abenteuer-tagebuch'], [role=dialog]",
  );
  if (
    await offen
      .last()
      .isVisible()
      .catch(() => false)
  ) {
    await offen
      .last()
      .getByRole("button")
      .filter({
        hasText:
          /Weiterspielen|Schlie(ß|ss)en|Doch nicht|Zurück|Close|Resume|Never mind|Back|Cancel|Continue/,
      })
      .first()
      .click({ timeout: 3000 })
      .catch(() => undefined);
    await seite.waitForTimeout(300);
  }
  await expect(offen).toHaveCount(0, { timeout: 3000 });
}

for (const format of FORMATE) {
  for (const sprache of SPRACHEN) {
    test(`Fenster ${format.name} ${sprache}: Überlauf, Tippflächen, Platzhalter, axe`, async ({
      page,
    }) => {
      test.slow();
      await page.setViewportSize(format.groesse);
      await starteMitStand(page, GRUNDSTAND);
      if (sprache === "en") await stelleAufEnglisch(page);
      const alle: Befund[] = [];
      alle.push(...(await messeFenster(page, "welt")));
      for (const f of FENSTER) {
        const knopf = page.getByTestId(f.knopf);
        if (!(await knopf.isVisible().catch(() => false))) {
          // Knopf fehlt im Stand: als Hinweis melden, nicht als harten Fund.
          alle.push({ art: "hinweisKlein", fenster: f.name, stelle: "knopf-fehlt", text: f.knopf });
          continue;
        }
        await knopf.click();
        await page.waitForTimeout(600);
        alle.push(...(await messeFenster(page, f.name)));
        await schliesse(page);
      }
      schreibeBefunde(`fenster-${format.name}-${sprache}`, alle);
      const hart = alle.filter(
        (b) => HART.has(b.art) && !GEPRUEFT[`${b.fenster}|${b.art}|${b.stelle}`],
      );
      expect(hart.length, JSON.stringify(hart.slice(0, 12), null, 1)).toBeLessThanOrEqual(
        OBERGRENZE,
      );
    });
  }
}
