/**
 * Englische Oberfläche ohne deutsche Reste (Prüfung rv2, 12/2026): Hauptbildschirme auf deutsche
 * Wörter in Texten und Namen der Bedienelemente prüfen, dazu axe in Hell und Dunkel, die
 * Werkzeugbilder auf Englisch und die Sprache der Sprachwahl (lang je Chip).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { oeffneEinstellungen, starteImBrowser } from "./hilfen";

/** Merkmale deutschen Textes; Eigennamen wie „Schach von Grund auf“ enthalten keins davon. */
const DEUTSCH =
  /[äöüÄÖÜß]|\b(und|der|die|das|nicht|mit|für|ein|eine|ist|Zug|Züge|Feld|Weiß|Schwarz|Dame|Turm|Läufer|Springer|König|Bauer|Aufgabe|Aufgaben|Buch|Kapitel|zurück|weiter|Seite|Abbildung|Abb\.|Öffnen|Schließen|Einstellungen|Partie|Stufe|Spielen|Werkzeug|Zählen)\b/;

async function aufEnglisch(seite: Page): Promise<void> {
  await starteImBrowser(seite);
  await oeffneEinstellungen(seite);
  await seite.getByRole("tab", { name: "Anzeige" }).click();
  await seite.getByRole("radio", { name: "English (preview)" }).click();
  await expect(seite.locator("html")).toHaveAttribute("lang", "en");
}

async function bereich(seite: Page, name: string): Promise<void> {
  await seite
    .getByRole("navigation", { name: "Main areas" })
    .getByRole("button", { name, exact: true })
    .click();
}

/** Texte und Namen mit deutschen Merkmalen; Stellen mit lang="de" zählen nicht. */
async function deutscheReste(seite: Page, wo: string): Promise<string[]> {
  const funde = await seite.evaluate((quelle) => {
    const muster = new RegExp(quelle);
    const ergebnis: string[] = [];
    const lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = lauf.nextNode(); n; n = lauf.nextNode()) {
      const el = n.parentElement;
      if (!el || el.closest("script,style,[lang='de']")) continue;
      const text = (n.textContent ?? "").trim();
      if (text && muster.test(text)) ergebnis.push(`Text: ${text.slice(0, 90)}`);
    }
    const namen = ["aria-label", "title", "alt", "placeholder"];
    for (const el of document.querySelectorAll("[aria-label],[title],[alt],[placeholder]")) {
      if (el.closest("[lang='de']")) continue;
      for (const a of namen) {
        const wert = el.getAttribute(a);
        if (wert && muster.test(wert)) ergebnis.push(`${a}: ${wert.slice(0, 90)}`);
      }
    }
    return ergebnis;
  }, DEUTSCH.source);
  return [...new Set(funde)].map((f) => `${wo}: ${f}`);
}

const ZIELE: readonly (readonly [string, (seite: Page) => Promise<void>])[] = [
  ["Book", (s) => bereich(s, "Book")],
  [
    "Fig. 1.26 with Counting",
    async (s) => {
      await s.getByLabel("Open figure").fill("1.26");
      await s.getByRole("button", { name: "Open", exact: true }).click();
      await expect(s.locator(".bildschirm-abbildung .brettbereich")).toBeVisible();
      await s.getByRole("button", { name: "Counting", exact: true }).first().click();
      await s.getByRole("button", { name: /^d4, Pawn/ }).click();
      await expect(s.getByTestId("werkzeugkarte")).toBeVisible();
    },
  ],
  ["Training", (s) => bereich(s, "Training")],
  ["Play", (s) => bereich(s, "Play")],
  ["Reference", (s) => bereich(s, "Reference")],
  ["Profile", (s) => bereich(s, "Profile")],
];

test("Englisch: keine deutschen Reste und keine axe-Verstöße auf den Hauptbildschirmen", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await aufEnglisch(page);
  const reste: string[] = [];
  const verstoesse: string[] = [];
  for (const [name, oeffne] of ZIELE) {
    await oeffne(page);
    reste.push(...(await deutscheReste(page, name)));
    for (const schema of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: schema });
      const ergebnis = await new AxeBuilder({ page }).analyze();
      verstoesse.push(...ergebnis.violations.map((v) => `${name}|${schema}|${v.id}`));
    }
    await page.emulateMedia({ colorScheme: "light" });
  }
  expect(reste).toEqual([]);
  expect(verstoesse).toEqual([]);
});

test("Englisch: Werkzeugbilder aus dem englischen Ordner, Sprachwahl mit lang je Sprache", async ({
  page,
}) => {
  await aufEnglisch(page);
  // Nach dem Wechsel zeichnen die Einstellungen neu und stehen wieder auf dem ersten Reiter.
  await page.getByRole("tab", { name: "Display" }).click();
  await expect(page.getByRole("radio", { name: "Deutsch" })).toHaveAttribute("lang", "de");
  await expect(page.getByRole("radio", { name: "English (preview)" })).toHaveAttribute(
    "lang",
    "en",
  );
  await bereich(page, "Reference");
  await page.getByRole("button", { name: /^The book's tools/ }).click();
  const quellen = await page
    .locator(".werkzeugeintrag img")
    .evaluateAll((bilder) => bilder.map((b) => b.getAttribute("src") ?? ""));
  expect(quellen.length).toBeGreaterThan(0);
  expect(quellen.filter((q) => !q.includes("/bilder/werkzeuge/en/"))).toEqual([]);
});

test("Reduzierte Bewegung: keine laufenden Animationen auf den Hauptbildschirmen", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await starteImBrowser(page, { startanimation: true });
  const laufend = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === "running")
        // basis.css kürzt bei „Bewegung reduzieren“ alles auf 0,01 ms; länger darf nichts laufen.
        .filter((a) => Number(a.effect?.getComputedTiming().duration ?? 0) > 1)
        .map((a) => {
          const ziel = (a.effect as KeyframeEffect | null)?.target;
          const art =
            a instanceof CSSAnimation
              ? a.animationName
              : a instanceof CSSTransition
                ? a.transitionProperty
                : "Animation";
          const klasse = ziel instanceof Element ? (ziel.getAttribute("class") ?? "") : "";
          return `${art} ${ziel instanceof Element ? ziel.tagName.toLowerCase() : "?"}.${klasse}`;
        }),
    );
  expect(await laufend(), "Start").toEqual([]);
  for (const name of ["Training", "Spielen", "Nachschlagen", "Profil"]) {
    await page
      .getByRole("navigation", { name: "Hauptbereiche" })
      .getByRole("button", { name, exact: true })
      .click();
    expect(await laufend(), name).toEqual([]);
  }
});
