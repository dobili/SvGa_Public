/**
 * Das Tagebuch mit Karten und feinen Symbolen (Wunsch des Autors, 28.12.2026): Jedes Lesezeichen
 * steht ganz im Bild und zeigt sein Symbol ganz, keine Seite ragt seitlich heraus, der Questtext
 * steht vollständig da, die Hauptquest zuerst, Erklärungen erst nach dem Tipp auf ⓘ.
 * Mit TAGEBUCH_FOTOS=ORDNER entstehen Fotos.
 */
import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { TAGEBUCHSEITEN } from "../../src/abenteuer/oberwelt/tagebuchseiten";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { textfehler } from "./abenteuer-textlage";

const texte = JSON.parse(
  readFileSync(new URL("../../../inhalte/abenteuer/texte/de.json", import.meta.url), "utf-8"),
) as Record<string, string>;
const HAUPT = "mapleFalls.dasBrett";
const NEBEN = "mapleFalls.verlorenesBrett";
const quest = (kennung: string, erledigt = false) => ({
  kennung,
  schritt: 0,
  erledigt,
  angenommen: "2026-12-28T10:00:00.000Z",
  erledigtAm: erledigt ? "2026-12-28T11:00:00.000Z" : null,
});
const STAND = {
  ...GRUNDSTAND,
  clubs: ["mapleFalls", "cedarCreek"].map((kennung) => ({
    kennung,
    nadel: "silber" as const,
    aufgabenreihe: true,
    versuche: 1,
  })),
  quests: [quest(NEBEN), quest(HAUPT), quest("mapleFalls.samsDame", true)],
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
  },
};
const FORMATE = [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
] as const;
const engste = FORMATE.filter(([, h]) => h === 568 || h === 320);
/** So viele Pixel eines Symbols darf das Blatt verdecken (Rand der Zeichnung ist leer). */
const VERDECKT = 3;

/** Lesezeichen außerhalb des Fensters oder mit abgeschnittenem Symbol. */
const bandfehler = (seite: Page) =>
  seite.getByTestId("abenteuer-tagebuch").evaluate((buch, verdeckt) => {
    const blatt = buch.querySelector(".abenteuer-buch-blatt")?.getBoundingClientRect().top ?? 0;
    return [...buch.querySelectorAll("[role=tab]")].flatMap((b) => {
      const r = b.getBoundingClientRect();
      const s = b.firstElementChild?.getBoundingClientRect();
      const fehler = [];
      if (r.left < 0 || r.right > innerWidth) fehler.push("außerhalb");
      if (s && s.bottom > blatt + verdeckt && b.ariaSelected !== "true")
        fehler.push(`Symbol ${String(Math.round(s.bottom - blatt))} px verdeckt`);
      return fehler.map((f) => `${b.id}: ${f}`);
    });
  }, VERDECKT);

for (const [sprache, schrift] of [
  ["de", "100"],
  ["de", "150"],
  ["en", "150"],
] as const)
  test(`Tagebuch passt in jedes Format: ${sprache}, Schrift ${schrift} %`, async ({ page }) => {
    test.slow();
    await page.addInitScript((g) => localStorage.setItem("svga.schriftgroesse", g), schrift);
    await starteMitStand(page, STAND);
    if (sprache === "en") {
      await page.evaluate(() => localStorage.setItem("svga.sprache", "en"));
      await page.reload();
    }
    await page.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 40_000 });
    // Die große Schrift nur in den beiden engsten Formaten (Laufzeit).
    for (const [width, height] of schrift === "100" ? FORMATE : engste) {
      await page.setViewportSize({ width, height });
      for (const name of TAGEBUCHSEITEN) {
        await page.getByTestId(`abenteuer-tagebuch-reiter-${name}`).click();
        const blatt = page.getByTestId(`abenteuer-tagebuch-seite-${name}`);
        await expect(blatt).toBeVisible();
        await page.waitForTimeout(150); // das Band gleitet 0,12 s
        const wo = `${name}_${sprache}${schrift}_${String(width)}x${String(height)}`;
        if (process.env.TAGEBUCH_FOTOS)
          await page.screenshot({ path: `${process.env.TAGEBUCH_FOTOS}/${wo}.png` });
        expect(await bandfehler(page), wo).toEqual([]);
        expect(await textfehler(blatt), wo).toEqual([]);
        const rolle = page.locator(".abenteuer-buch-rolle");
        expect(await rolle.evaluate((e) => e.scrollWidth - e.clientWidth), wo).toBeLessThanOrEqual(
          0,
        );
      }
    }
    const befund = await new AxeBuilder({ page })
      .include("[data-testid=abenteuer-tagebuch]")
      .analyze();
    expect(befund.violations.map((v) => `${v.id}: ${v.nodes[0]?.html ?? ""}`)).toEqual([]);
  });

test("Aufgaben: Hauptquest zuerst, Text vollständig, Erledigtes und ⓘ klappen auf", async ({
  page,
}) => {
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 40_000 });
  const blatt = page.getByTestId("abenteuer-tagebuch-seite-aufgaben");
  const karten = blatt.locator(".abenteuer-aufgabe");
  await expect(karten.first()).toHaveAttribute("data-ziel", "ja");
  for (const text of [texte["quest.dasBrett.schritt1"], texte["quest.verlorenesBrett.schritt1"]]) {
    await expect(blatt.getByText(text ?? "fehlt", { exact: true })).toBeVisible();
  }
  const fertig = blatt.getByTestId("abenteuer-buch-erledigt");
  await expect(fertig.locator("li")).toBeHidden();
  await fertig.locator("summary").click();
  await expect(fertig.locator("li")).toBeVisible();

  await page.getByTestId("abenteuer-tagebuch-reiter-karten").click();
  const muenzen = page.getByText(texte["tagebuch.muenzenErklaerung"] ?? "", { exact: true });
  await expect(muenzen).toBeHidden();
  await page.getByRole("button", { name: "Erklärung: Meine Hilfskarten" }).click();
  await expect(muenzen).toBeVisible();
});

test("Reisen: Ziele als Kacheln mit Symbol, Erklärung nach dem Tipp auf ⓘ", async ({ page }) => {
  await starteMitStand(page, {
    ...STAND,
    gegenstaende: [...GRUNDSTAND.gegenstaende, "monatskarte"],
    besuchteOrte: ["mapleFalls", "cedarCreek", "riverton", "ironwood"],
    position: { karte: "mapleFalls.aussen", x: 20, y: 20, richtung: "unten" },
  });
  await page.getByTestId("abenteuer-reisenknopf").click({ timeout: 40_000 });
  const fenster = page.getByTestId("abenteuer-reisen");
  await expect(fenster.locator(".abenteuer-kachel")).toHaveCount(3);
  // Jede Stadt mit ihrem eigenen Zeichen (Rückmeldung des Autors, 28.12.2026).
  const zeichen = await fenster
    .locator(".abenteuer-kachel .spielsymbol")
    .evaluateAll((s) => s.map((e) => e.getAttribute("data-symbol")));
  expect(zeichen).toEqual(["cedarCreek", "riverton", "ironwood"]);
  const satz = fenster.getByText(texte["reisen.hinweis"] ?? "", { exact: true });
  await expect(satz).toBeHidden();
  if (process.env.TAGEBUCH_FOTOS)
    await page.screenshot({ path: `${process.env.TAGEBUCH_FOTOS}/reisen.png` });
  for (const [width, height] of FORMATE) {
    await page.setViewportSize({ width, height });
    for (const groesse of ["100%", "150%"]) {
      await page.evaluate((g) => (document.documentElement.style.fontSize = g), groesse);
      await page.waitForTimeout(200);
      const wo = `reisen_${groesse}_${String(width)}x${String(height)}`;
      if (process.env.TAGEBUCH_FOTOS)
        await page.screenshot({ path: `${process.env.TAGEBUCH_FOTOS}/${wo}.png` });
      expect(await textfehler(fenster), wo).toEqual([]);
    }
  }
  await fenster.getByRole("button", { name: /^Erklärung/ }).click();
  await expect(satz).toBeVisible();
  await page.goBack();
  await expect(fenster).toHaveCount(0);
});
