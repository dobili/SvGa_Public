/**
 * Die eigene Spielseite Chessfare (Bau mit APP_FASSUNG=spiel, `npm run build:chessfare`, Wunsch
 * des Autors 3.12.2026, docs/spiel/CHESSFARE_WEB.md): / zeigt die Spielseite mit „Spielen“,
 * Impressum und Datenschutz, /app/ beginnt ohne Parameter gleich im Schach-Abenteuer, das Manifest
 * heißt Chessfare. Läuft nur gegen diesen Bau (CHESSFARE_BAU=1); CI baut die Buch-App, dort wird
 * die Datei übersprungen.
 * Ohne starteImBrowser (hilfen.ts): Der geht über die Startseite des Buches, die es hier nicht gibt.
 */
import { expect, test, type Page } from "@playwright/test";

test.skip(process.env.CHESSFARE_BAU !== "1", "nur gegen den Bau mit APP_FASSUNG=spiel");

const leiste = (seite: Page) => seite.getByRole("navigation", { name: "Hauptbereiche" });

test("Wurzel: Spielseite Chessfare mit Spielen, Impressum und Datenschutz", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Chessfare");
  await expect(page.getByRole("heading", { level: 1, name: "Chessfare" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Impressum" })).toHaveAttribute(
    "href",
    "/impressum/",
  );
  await expect(page.getByRole("link", { name: "Datenschutz" })).toHaveAttribute(
    "href",
    "/datenschutz/",
  );
  await expect(page.locator('a[href^="/training"], a[href^="/installieren"]')).toHaveCount(0);
  await page.getByTestId("chessfare-spielen").click();
  await expect(page).toHaveURL(/\/app\/$/);
  await expect(page.getByTestId("abenteuer")).toBeVisible();
});

for (const seite of [
  {
    pfad: "/",
    titel: [
      "Ambrose, der Geist",
      "Dein größter Rivale",
      "Karten für Notfälle",
      "Quer durchs Land",
      "Verrücktes Schach",
      "Von Club zu Club",
    ],
  },
  {
    pfad: "/en/",
    titel: [
      "Ambrose the Ghost",
      "Your Biggest Rival",
      "Cards for Emergencies",
      "Across the Country",
      "Crazy Chess",
      "From Club to Club",
    ],
  },
]) {
  test(`${seite.pfad}: sechs kurze Blöcke, nichts ragt über 360 px hinaus`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(seite.pfad);
    const bloecke = page.getByTestId("chessfare-bloecke");
    await expect(bloecke.getByRole("heading", { level: 2 })).toHaveText(seite.titel);
    await expect(page.getByText(/Heldin|heroine/)).toBeVisible();
    await bloecke.locator("section").last().scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("spielseite.png"), fullPage: true });
    const breiter = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(breiter).toBeLessThanOrEqual(0);
  });
}

test("quer am Handy: Name, Satz und Knopf stehen beim Öffnen im Bild (N108)", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("Auf deinem Dachboden")).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId("chessfare-play")).toBeInViewport({ ratio: 1 });
});

test("/app/ ohne Parameter: gleich im Abenteuer, ohne Leiste und ohne „Zurück zur App“", async ({
  page,
}) => {
  await page.goto("/app/");
  await expect(page).toHaveTitle("Chessfare");
  await expect(page.getByTestId("abenteuer")).toBeVisible();
  await expect(leiste(page)).toHaveCount(0);
  await page.getByTestId("abenteuer-startbild").click();
  await page.getByTestId("abenteuer-menueknopf").click();
  const menue = page.getByTestId("abenteuer-menue");
  await expect(menue).toBeVisible();
  await expect(menue.getByRole("button", { name: "Zurück zur App" })).toHaveCount(0);
});

test("Manifest: Chessfare mit Chessfare-Symbolen", async ({ request }) => {
  const antwort = await request.get("/manifest.webmanifest");
  const manifest = (await antwort.json()) as { name: string; icons: { src: string }[] };
  expect(manifest.name).toMatch(/^Chessfare/);
  expect(manifest.icons.every((s) => s.src.startsWith("/symbole/chessfare-"))).toBe(true);
  for (const symbol of manifest.icons) {
    expect((await request.get(symbol.src)).ok(), symbol.src).toBe(true);
  }
});

/** Wörter, die in Chessfare nicht zu sehen sein dürfen (Auftrag des Autors 14.12.2026). */
const BUCHWORT = /Buch|Kapitel|Abbildung|Abb\.|Handbuch|Schach von Grund auf|schach-von-grund-auf/;
/**
 * Begründete Ausnahmen: die Kontaktadresse (Pflichtangabe, eine andere gibt es nicht) und der
 * Lizenzeintrag der Buchinhalte (das Spiel nutzt Stellungen des Buches; Entscheidung des Autors
 * offen, Rückfrage über den Hauptchat 14.12.2026).
 */
const AUSNAHMEN = [
  /kontakt@schach-von-grund-auf\.com/,
  /^Buchinhalte/,
  /^Alle Rechte vorbehalten · Buch „Schach von Grund auf“$/,
];

/** Sichtbare Zeilen mit Buchwort, ohne die Ausnahmen. */
async function buchzeilen(seite: Page): Promise<string[]> {
  const text = await seite.evaluate(() => document.body.innerText);
  return text
    .split("\n")
    .map((z) => z.trim())
    .filter((z) => BUCHWORT.test(z) && !AUSNAHMEN.some((a) => a.test(z)));
}

/** Vom Titelbild über das Spielmenü zu „Daten und Rechtliches“. */
async function zuDatenUndRechtlichem(seite: Page): Promise<void> {
  await seite.goto("/app/");
  await seite.getByTestId("abenteuer-startbild").click();
  await seite.getByTestId("abenteuer-menueknopf").click();
  await seite.getByRole("button", { name: /Daten und Rechtliches/ }).click();
}

for (const eintrag of ["Deine Daten", "Über die App und Fehler melden", "Lizenzen"]) {
  test(`kein Buch: „${eintrag}“ in Chessfare`, async ({ page }) => {
    await zuDatenUndRechtlichem(page);
    expect(await buchzeilen(page)).toEqual([]);
    await page.getByRole("button", { name: eintrag, exact: true }).click();
    await page.waitForTimeout(800);
    expect(await buchzeilen(page)).toEqual([]);
    // In „Über die App“: das Meldeformular (ohne „Fehler im Buch“) und „App weitergeben“.
    for (const knopf of [/^Fehler melden$/, /^App weitergeben$/]) {
      const k = page.getByRole("button", { name: knopf });
      if (!(await k.first().isVisible())) continue;
      await k.first().click();
      await page.waitForTimeout(400);
      expect(await buchzeilen(page), String(knopf)).toEqual([]);
    }
  });
}

for (const seite of ["/impressum/", "/datenschutz/"]) {
  test(`kein Buch: ${seite} im Spielbau`, async ({ page }) => {
    await page.goto(seite);
    await expect(page).toHaveTitle(/– Chessfare$/);
    expect(await buchzeilen(page)).toEqual([]);
  });
}

test("kein Buch: Beschreibung im Manifest und auf /app/", async ({ page, request }) => {
  const manifest = (await (await request.get("/manifest.webmanifest")).json()) as {
    description: string;
  };
  expect(manifest.description).toBe("Chessfare, das Schach-Abenteuer");
  await page.goto("/app/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Chessfare, das Schach-Abenteuer",
  );
});
