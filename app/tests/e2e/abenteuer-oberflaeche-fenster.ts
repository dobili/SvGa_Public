/**
 * Fenster des Schach-Abenteuers öffnen, messen und wieder schließen (Spieltest P4,
 * Regel: MENSCHLICHES_AUGE B15, B16, P5, P9); gemeinsam für abenteuer-oberflaeche.spec.ts und
 * abenteuer-oberflaeche-geraet.spec.ts (Drehen, zwei Tabs, Firefox).
 * Abhängigkeiten: abenteuer-oberflaeche.ts.
 */
import { expect, type Page } from "@playwright/test";
import { messeFenster, type Befund } from "./abenteuer-oberflaeche";

/** Fenster, die über Knöpfe der Oberwelt zu öffnen sind: Name → Kennung des Knopfs. */
const FENSTER = [
  { name: "menue", knopf: "abenteuer-menueknopf", offen: "abenteuer-menue" },
  { name: "tagebuch", knopf: "abenteuer-tagebuchknopf", offen: "abenteuer-tagebuch" },
  { name: "reisen", knopf: "abenteuer-reisenknopf", offen: "" },
  { name: "reisebrett", knopf: "abenteuer-reisebrettknopf", offen: "" },
] as const;

/** Stellt die App auf Englisch (gemerkte Wahl) und lädt die Welt neu; die Starthilfe erwartet Deutsch. */
export async function stelleAufEnglisch(seite: Page): Promise<void> {
  await seite.evaluate(() => window.localStorage.setItem("svga.sprache", "en"));
  await seite.reload();
  await seite.goto("/app/#abenteuer");
  await expect(seite.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40000 });
  await seite.waitForTimeout(800);
}

/** Schließt, was offen ist, mit Escape und dem Zurück-Knopf. */
export async function schliesse(seite: Page): Promise<void> {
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
      // „Back to the app“ verließe das Spiel: Die übrigen Fenster blieben dann ungemessen.
      .filter({ hasNotText: /Zurück zur App|Back to the app/ })
      .filter({
        hasText:
          /Weiterspielen|Schlie(ß|ss)en|Doch nicht|Zurück|Keep playing|Close|Never mind|Back|Cancel|Continue/,
      })
      .first()
      .click({ timeout: 3000 })
      .catch(() => undefined);
    await seite.waitForTimeout(300);
  }
  await expect(offen).toHaveCount(0, { timeout: 3000 });
}

/** Öffnet nacheinander Menü, Tagebuch und die Reisefenster und misst jedes. */
export async function messeAlleFenster(page: Page): Promise<Befund[]> {
  const alle: Befund[] = [];
  alle.push(...(await messeFenster(page, "welt")));
  for (const f of FENSTER) {
    const knopf = page.getByTestId(f.knopf);
    if (!(await knopf.isVisible().catch(() => false))) {
      // Knopf fehlt im Stand: als Hinweis melden, nicht als harten Fund.
      alle.push({ art: "hinweisKlein", fenster: f.name, stelle: "knopf-fehlt", text: f.knopf });
      continue;
    }
    // Deckt etwas den Knopf (etwa der Hinweis „Neue Version verfügbar“), ist das ein Fund; danach
    // öffnet ein Skript das Fenster, damit die weiteren Fenster noch gemessen werden.
    const getippt = await knopf
      .click({ timeout: 3000 })
      .then(() => true)
      .catch(() => false);
    if (!getippt) {
      const oben = await knopf.evaluate((e) => {
        const r = e.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return el?.closest("[role=status]")?.textContent?.trim().slice(0, 60) ?? el?.tagName ?? "";
      });
      alle.push({
        art: "verdeckt",
        fenster: f.name,
        stelle: f.knopf,
        text: `nicht tippbar, darüber: ${oben}`,
      });
      await knopf.evaluate((e) => (e as HTMLElement).click());
    }
    await page.waitForTimeout(600);
    alle.push(...(await messeFenster(page, f.name)));
    await schliesse(page);
  }
  return alle;
}
