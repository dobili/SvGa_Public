/**
 * Funde der Querprobe (tests/durchlauf/querprobe.spec.ts, 25.12.2026) auf einem kleinen Handy quer:
 * „Zeig es mir“ war weiß auf weiß, das Brett der Vorführung blieb klein, die Ansage beim Lebendschach
 * lag unter der Knopfreihe, und das Tagebuch öffnete eine neue Seite mitten im Text.
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";

test.use({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true });

test("Vorführung quer: „Zeig es mir“ ist lesbar, das Brett füllt die Höhe", async ({ page }) => {
  test.slow();
  await starteMitStand(page, {
    ...GRUNDSTAND,
    muenzen: 0,
    position: {
      karte: "summitCity.bergladen",
      ...feldDarunter("summit-city-bergladen", "kunde"),
      richtung: "oben",
    },
  });
  await page.getByTestId("abenteuer-aktion").click({ timeout: 30_000 });
  const zeigen = page.getByTestId("abenteuer-vorfuehrung-zeigen");
  await expect(zeigen).toBeVisible();
  const farben = await zeigen.evaluate((k) => {
    const s = getComputedStyle(k);
    return { schrift: s.color, grund: s.backgroundColor };
  });
  expect(farben.schrift).not.toBe(farben.grund);
  expect(farben.schrift).not.toBe("rgb(255, 255, 255)");
  await zeigen.click();
  const brett = page.getByTestId("abenteuer-vorfuehrung").locator(".brett");
  await expect(brett).toBeInViewport({ ratio: 1 });
  expect((await brett.boundingBox())?.height ?? 0).toBeGreaterThan(260); // vorher 229
  await expect(
    page.getByTestId("abenteuer-vorfuehrung").getByRole("button", { name: "Weiter" }),
  ).toBeInViewport({ ratio: 1 });
});

test("Lebendschach quer: Die Ansage steht neben der Knopfreihe, auch mit Rad", async ({ page }) => {
  test.slow();
  await starteMitStand(page, {
    ...GRUNDSTAND,
    muenzen: 0,
    gegenstaende: [...GRUNDSTAND.gegenstaende, "fahrrad"],
    handlung: { akt: 4, szene: "akt4.crossroads", liga: null, durchlauf: 1 },
    position: { karte: "wegCrossroadsPinewood.riesenbaeume", x: 18, y: 92, richtung: "links" },
    dialogvariablen: {
      ...EINLEITUNG_GESEHEN,
      lebendschachGesehen: true,
      lebendschachLaeuft: "lichtung",
      lebendschachHalbzug: 0,
    },
  });
  const ansage = page.getByTestId("abenteuer-lebendschach");
  await expect(ansage).toBeVisible({ timeout: 30_000 });
  // Ohne Zusatzpaket fehlt das Bild des Rads und damit sein Knopf: Dann steht ein gleich großer da.
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    if (document.querySelector(".abenteuer-radknopf")) return;
    const reisen = document.querySelector(".abenteuer-reisenknopf");
    const rad = document.createElement("button");
    rad.className = "abenteuer-tagebuchknopf abenteuer-radknopf";
    reisen?.after(rad);
  });
  await expect(page.locator(".abenteuer-radknopf")).toBeVisible();
  const links = (await ansage.boundingBox())?.x ?? 0;
  const ende = await page.evaluate(() =>
    Math.max(
      ...[...document.querySelectorAll(".abenteuer-leiste > *")].map(
        (e) => e.getBoundingClientRect().right,
      ),
    ),
  );
  expect(links).toBeGreaterThanOrEqual(ende);
  await expect(ansage).toBeInViewport({ ratio: 1 });
});

test("Tagebuch: Eine neue Seite beginnt oben, auch wenn die vorige gerollt war", async ({
  page,
}) => {
  await starteMitStand(page, { ...GRUNDSTAND, muenzen: 0 });
  await page.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 30_000 });
  await page.getByTestId("abenteuer-tagebuch-reiter-gegner").click();
  const rolle = page.locator(".abenteuer-buch-rolle");
  await rolle.evaluate((e) => e.scrollTo(0, 200));
  expect(await rolle.evaluate((e) => e.scrollTop)).toBeGreaterThan(50);
  await page.getByTestId("abenteuer-tagebuch-reiter-sammlung").click();
  await expect.poll(() => rolle.evaluate((e) => e.scrollTop)).toBe(0);
});
