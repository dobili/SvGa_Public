/**
 * Oberflächentest des Reiters „Karten“ im Dashboard und des Karteneditors unter /admin/karten/
 * (Wunsch des Autors, 20.12.2026). Wie admin.spec.ts ohne Worker und Access: Playwright beantwortet
 * /api/admin/* selbst. Der Editor selbst ist nur in Bauten mit privatem Repository da
 * (skripte/baue-editor.mjs); sonst steht dort die Ersatzseite, und der zweite Test prüft nur sie.
 * Die Seite bekommt die Inhaltsregeln des Dashboards (worker/index.ts, ADMIN_CSP), damit der Editor
 * nachweislich mit ihnen läuft.
 */
import { expect, test } from "@playwright/test";
import { ADMIN_CSP } from "../../worker/index";

const EINSENDUNG = {
  id: 4,
  zeit: "2026-12-20T09:00:00Z",
  wer: "autor@example.org",
  notiz: "Tische im Diner enger",
  karten: "maple-falls-diner",
  stand: "eingearbeitet",
  bericht: "## Diner\n\n2 Tische verschoben.",
  aktualisiert: "2026-12-20T09:30:00Z",
  bilder: ["diner.png"],
};
/** Ein Pixel als PNG (Vorschaubild). */
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

test("Dashboard: Reiter Karten mit Einsendungen, Stand und Bericht", async ({ page }) => {
  await page.route("**/api/admin/uebersicht", (route) =>
    route.fulfill({
      json: {
        wer: "autor@example.org",
        neuesterBericht: null,
        laeufe: [],
        zahlen: [],
        eingerichtet: { mail: true, turnstile: true, bericht: true },
      },
    }),
  );
  await page.route("**/api/admin/meldungen**", (route) =>
    route.fulfill({ json: { meldungen: [] } }),
  );
  await page.route("**/api/admin/editor", (route) =>
    route.fulfill({ json: { einsendungen: [EINSENDUNG] } }),
  );
  let bildGeholt = false;
  await page.route("**/api/admin/editor/4/bild/diner.png", (route) => {
    bildGeholt = true;
    return route.fulfill({ body: PIXEL, contentType: "image/png" });
  });
  await page.goto("/admin/");
  await page.getByRole("button", { name: "Karten" }).click();
  await expect(page.getByRole("link", { name: "Editor öffnen" })).toHaveAttribute(
    "href",
    "/admin/karten/",
  );
  await expect(page.getByText("maple-falls-diner")).toBeVisible();
  await page.getByRole("button", { name: /Nr\. 4 vom/ }).click();
  await expect(page.getByText("2 Tische verschoben.")).toBeVisible();
  await expect(page.getByRole("img", { name: "diner.png" })).toBeVisible();
  expect(bildGeholt).toBe(true);
});

test("Karteneditor unter /admin/karten/: läuft mit den Regeln des Dashboards und schickt an den Chat", async ({
  page,
}) => {
  test.slow();
  const fehler: string[] = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") fehler.push(m.text());
  });
  await page.route("**/admin/karten/", async (route) => {
    const antwort = await route.fetch();
    await route.fulfill({
      response: antwort,
      headers: { ...antwort.headers(), "content-security-policy": ADMIN_CSP },
    });
  });
  await page.goto("/admin/karten/");
  const mitDaten = await page.locator("#anchat").count();
  if (!mitDaten) {
    await expect(
      page.getByRole("heading", { name: "Editordaten fehlen in diesem Bau" }),
    ).toBeVisible();
    return;
  }
  await expect(page.locator("#kartenliste")).toContainText("Diner", { timeout: 60000 });
  await expect(page.locator("#anchat")).toBeVisible();
  let gesendet: { notiz: string; aenderungen: { format: string } } | null = null;
  await page.route("**/api/admin/editor", async (route) => {
    gesendet = route.request().postDataJSON() as typeof gesendet;
    await route.fulfill({ json: { ok: true, id: 7 } });
  });
  // Ohne Änderung schickt der Knopf nichts.
  await page.locator("#anchat").click();
  await expect(page.locator("#status")).toContainText("Noch keine Änderungen");
  expect(gesendet).toBeNull();
  // Ein Objekt der Karte eine Kachel nach rechts, dann schicken (Notiz über die Rückfrage).
  await page.evaluate(() => {
    type Editor = {
      zustand: { auswahl: Set<string> };
      szene: () => { objekte: { _uid: string }[] };
      verschiebe: (dx: number, dy: number) => void;
    };
    const ke = (window as unknown as { KE: Editor }).KE;
    const erstes = ke.szene().objekte[0];
    if (erstes) ke.zustand.auswahl = new Set([erstes._uid]);
    ke.verschiebe(16, 0);
  });
  page.once("dialog", (d) => void d.accept("Probe aus dem Test"));
  await page.locator("#anchat").click();
  await expect(page.locator("#status")).toContainText("Einsendung 7");
  expect(gesendet).toMatchObject({
    notiz: "Probe aus dem Test",
    aenderungen: { format: "karteneditor-aenderungen" },
  });
  expect(fehler.filter((f) => /Content Security Policy|Refused/.test(f))).toEqual([]);
});
