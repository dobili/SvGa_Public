/**
 * Oberflächentests für die Startseite des Buches (Entscheidung des Autors, 15.10.2026): Buch und
 * Shops unter /, Installationsteil ohne Shops unter /installieren/ (QR-Code), die installierte App
 * springt direkt nach /app/, Impressum, Datenschutz und Lizenzen sind erreichbar, und keine Seite
 * lädt etwas von fremden Adressen (Datenschutz, 19.10.2026).
 */
import { expect, test } from "@playwright/test";

test("Startseite: Buch, Shops, Installationsteil, Fußzeile; „Im Browser verwenden“ öffnet die App", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Schach von Grund auf/);
  await expect(page.getByRole("heading", { name: "Das Buch", exact: true })).toBeVisible();
  // Buchleser zuerst (26.12.2026): kurzer Block zum Buch oben, ohne Kaufknopf, und ihr Einstieg vorn.
  await expect(page.getByTestId("buchkurz").getByRole("link")).toHaveAttribute("href", "#buch");
  await expect(page.getByTestId("einstiege").getByRole("link").first()).toContainText(
    "Ich lese das Buch",
  );
  // Das Buch ist erschienen (17.11.2026): Shops als Links, ISBN für die Buchhandlung.
  await expect(page.getByRole("link", { name: "bei Thalia" })).toHaveAttribute(
    "href",
    /thalia\.de\/shop\/home\/artikeldetails\/A1082446964/,
  );
  await expect(page.getByRole("link", { name: "bei Amazon" })).toHaveAttribute(
    "href",
    /amazon\.de\/.*\/dp\/3982471583/,
  );
  await expect(page.getByTestId("shops")).toContainText("ISBN 978-3-9824715-8-7");
  await expect(page.getByTestId("installationsteil")).toContainText("Die App installieren");
  const vorschau = page.locator('meta[property="og:image"]');
  await expect(vorschau).toHaveAttribute("content", /cover-teilen\.jpg$/);
  await page.screenshot({ path: "test-results/bilder/startseite.png", fullPage: true });
  await page.getByRole("link", { name: "Im Browser verwenden" }).click();
  await expect(page).toHaveURL(/\/app\/$/);
  await expect(page.getByRole("heading", { name: "Buch" })).toBeVisible();
});

test("/installieren/ (QR-Code im Buch): nur der Installationsteil, ohne Shops", async ({
  page,
}) => {
  await page.goto("/installieren/");
  await expect(page.getByTestId("installationsteil")).toBeVisible();
  await expect(page.getByTestId("shops")).toHaveCount(0);
  await page.getByRole("link", { name: "Zum Buch" }).click();
  await expect(page.getByTestId("shops")).toBeVisible();
});

test("die installierte App startet direkt in der App, auch von / aus", async ({ page }) => {
  await page.addInitScript(() => {
    const echt = window.matchMedia.bind(window);
    window.matchMedia = (abfrage: string) =>
      abfrage === "(display-mode: standalone)"
        ? ({ ...echt(abfrage), matches: true } as MediaQueryList)
        : echt(abfrage);
  });
  await page.goto("/");
  await expect(page).toHaveURL(/\/app\/$/);
  await expect(page.getByRole("heading", { name: "Buch" })).toBeVisible();
});

test("Impressum, Datenschutz und Lizenzen aus der Fußzeile", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Impressum" }).click();
  await expect(page.getByRole("heading", { name: "Impressum" })).toBeVisible();
  await page.getByRole("link", { name: "Datenschutz" }).click();
  await expect(page.getByRole("heading", { name: "Datenschutz" })).toBeVisible();
  await page.getByRole("link", { name: "Zur Startseite" }).click();
  await page.getByRole("link", { name: "Lizenzen" }).click();
  await expect(page.getByRole("heading", { name: "Lizenzen", level: 1 })).toBeVisible();
  await expect(page.getByText("GNU GPL 3.0 oder neuer").first()).toBeVisible();
  // Seit 0.2.113: Quellcode als Link, Lizenztexte der npm-Pakete aus dem Build (MIT, ISC).
  await expect(page.getByRole("link", { name: /github\.com\/dobili\/SvGa_Public/ })).toBeVisible();
  await expect(page.locator('a[href="/lizenzen/bausteine.txt"]').first()).toBeVisible();
  const antwort = await page.request.get("/lizenzen/bausteine.txt");
  expect(antwort.ok()).toBe(true);
  const text = await antwort.text();
  for (const paket of ["chessops", "react", "lucide-react", "idb", "@badrap/result"])
    expect(text).toContain(`## ${paket} - `);
  // Seit der Lizenzprüfung vom 1.11.2026: die in onnxruntime-web gebündelten Bibliotheken und
  // der Hilfscode der Bauwerkzeuge mit eigenen Lizenztexten, beide auf der Seite verlinkt.
  for (const datei of ["onnxruntime-bausteine.txt", "mit-bauwerkzeuge.txt", "cc-by-sa-4.0.txt"]) {
    await expect(page.locator(`a[href="/lizenzen/${datei}"]`)).toBeVisible();
    expect((await page.request.get(`/lizenzen/${datei}`)).ok(), datei).toBe(true);
  }
});

// Die Datenschutzerklärung sagt: keine Inhalte anderer Anbieter, nichts wird mitgeladen
// (Ergänzung vom 19.10.2026). Der Test hält das fest: Keine Seite lädt etwas von einer fremden
// Adresse. (Was Cloudflare auf der Live-Seite selbst einfügt, etwa Web Analytics, sieht er
// nicht; das wurde am 19.10.2026 im Dashboard abgeschaltet.)
test("Startseite, App und Rechtsseiten laden nichts von fremden Adressen", async ({ page }) => {
  const fremde: string[] = [];
  page.on("request", (anfrage) => {
    const adresse = new URL(anfrage.url());
    if (adresse.protocol.startsWith("http") && adresse.hostname !== "localhost")
      fremde.push(anfrage.url());
  });
  for (const pfad of [
    "/",
    "/installieren/",
    "/impressum/",
    "/datenschutz/",
    "/training/",
    "/app/",
  ]) {
    await page.goto(pfad, { waitUntil: "networkidle" });
  }
  expect(fremde).toEqual([]);
});

/** Das Skript der Startseite (startseite.ts im Build). */
const STARTSEITENSKRIPT = /\/assets\/startseite-[\w-]+\.js$/;

// V5 (Nutzungsprüfung 25.10.2026): Der Installationsteil steht schon vor startseite.ts so, wie er
// bleibt. Ohne das Skript (hier blockiert) ist die passende Anleitung sichtbar und der Platz des
// Fortschritts frei (unsichtbar); mit Skript erscheint der Fortschritt, ohne etwas zu verschieben.
test("/installieren/ springt nicht: Anleitung und Platz für den Fortschritt vor dem Skript", async ({
  page,
}) => {
  await page.route(STARTSEITENSKRIPT, (weg) => weg.abort());
  await page.goto("/installieren/");
  const knopf = page.getByRole("link", { name: "Im Browser verwenden" });
  // Je Gerät eine Anleitung: Knopf auf Android, Schritte über „Teilen“ auf dem iPhone (WebKit).
  await expect(page.locator("[data-anleitung].sichtbar")).toHaveCount(1);
  await expect(page.locator("[data-anleitung].sichtbar")).toBeVisible();
  await expect(page.getByRole("progressbar")).toBeHidden();
  // Schriften abwarten: Ihr Wechsel verschiebt die Seite auch (dagegen helfen die Preloads, V5).
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const ohneSkript = await knopf.boundingBox();
  await page.unroute(STARTSEITENSKRIPT);
  await page.goto("/installieren/");
  await expect(page.getByRole("progressbar")).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect((await knopf.boundingBox())?.y).toBe(ohneSkript?.y);
});
