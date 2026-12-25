/**
 * „Akt N geschafft“ (oberwelt/Aktseite.tsx): erscheint nach dem Aktende, passt auf kleine Handys hoch
 * und quer, auch mit Schrift 150 %, übersteht Neuladen und kommt nach „Weiter“ nicht wieder.
 */
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const quest = (kennung: string, erledigtAm: string) => ({
  kennung,
  schritt: 9,
  erledigt: true,
  angenommen: "2026-11-08T06:00:00.000Z",
  erledigtAm,
});

/** Akt 1 und 2 sind abgeschlossen; die Seite von Akt 1 war schon da. */
const STAND = {
  ...GRUNDSTAND,
  muenzen: 0, // sonst steht erst „Deine ersten Münzen!“ da
  spielzeitSekunden: 30_000,
  aktseiten: [{ akt: 1, gezeigt: "2026-11-09T07:00:00.000Z" }],
  vorgestellteKarten: [],
  besuchteOrte: [
    "mapleFalls",
    "wegMapleCedar",
    "cedarCreek",
    "wegCedarRiverton",
    "riverton",
    "wegRivertonIronwood",
    "lockport",
    "ironwood",
    "steinbruch",
  ],
  quests: [
    quest("cedarCreek.clubkampf", "2026-11-09T06:00:00.000Z"),
    quest("ironwood.clubkampf", "2026-11-12T06:00:00.000Z"),
    quest("cedarCreek.trockner", "2026-11-10T06:00:00.000Z"),
  ],
  clubs: ["riverton", "ironwood"].map((kennung) => ({
    kennung,
    nadel: "gold",
    aufgabenreihe: true,
    versuche: 1,
  })),
  runden: [{ kennung: "riverton.reiheRay", bestanden: true, versuche: 1, punkte: 6, moeglich: 8 }],
  funde: [{ kennung: "muenzeRiverton", gefunden: "2026-11-11T06:00:00.000Z" }],
};

const FOTOS = process.env.AKTSEITE_FOTOS;

/** Ragt etwas aus der Seite, oder ist eine Zeile breiter als ihr Kasten? */
function ragtHinaus(page: Page): Promise<string[]> {
  return page.getByTestId("abenteuer-aktseite").evaluate((seite) => {
    const rahmen = seite.getBoundingClientRect();
    return [...seite.querySelectorAll("h2, h3, dt, dd, li, button")]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.left < rahmen.left || r.right > rahmen.right + 0.5 || e.scrollWidth > e.clientWidth + 1
        );
      })
      .map((e) => e.textContent);
  });
}

for (const [breite, hoehe, schrift] of [
  [390, 844, 100],
  [320, 568, 100],
  [320, 568, 150],
  [568, 320, 150],
  [844, 390, 100],
] as const)
  test(`Aktseite bei ${breite} × ${hoehe}, Schrift ${schrift} %`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: hoehe });
    await page.addInitScript(
      (wert) => window.localStorage.setItem("svga.schriftgroesse", wert),
      String(schrift),
    );
    await starteMitStand(page, STAND);
    const seite = page.getByTestId("abenteuer-aktseite");
    await expect(seite.getByRole("heading", { name: "Akt 2 geschafft" })).toBeInViewport({
      ratio: 1,
      timeout: 20_000,
    });
    await expect(seite).toContainText("Nebenaufgaben1 von 1");
    await expect(seite).toContainText("8 Std. 20 Min.");
    await expect(seite.getByRole("listitem")).toHaveText([
      "Cedar Creek",
      "Riverton",
      "Lockport",
      "Ironwood",
    ]);
    if (FOTOS) await page.screenshot({ path: `${FOTOS}/aktseite-${breite}-${schrift}.png` });
    expect(await ragtHinaus(page)).toEqual([]);
    await expect(seite.getByRole("button", { name: "Weiter" })).toBeInViewport({ ratio: 1 });
    // Die letzte Stadt ist durch Rollen ganz zu sehen.
    await seite.getByRole("listitem").last().scrollIntoViewIfNeeded();
    await expect(seite.getByRole("listitem").last()).toBeInViewport({ ratio: 0.9 });
  });

test("Aktseite übersteht Neuladen und kommt nach „Weiter“ nicht wieder", async ({ page }) => {
  await starteMitStand(page, STAND);
  const seite = page.getByTestId("abenteuer-aktseite");
  await expect(seite).toBeVisible({ timeout: 20_000 });
  await page.reload();
  await expect(seite).toBeVisible({ timeout: 30_000 });
  await seite.getByRole("button", { name: "Weiter" }).click();
  await expect(seite).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".abenteuer-steuerkreuz")).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500); // länger als die Ruhe vor der Seite (useSchlussseiten.tsx)
  await expect(seite).toHaveCount(0);
});

test("Ein älterer Stand ohne „aktseiten“ zeigt keine Seite rückwirkend", async ({ page }) => {
  const alt = { ...STAND, aktseiten: undefined };
  await starteMitStand(page, alt);
  await expect(page.locator(".abenteuer-steuerkreuz")).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expect(page.getByTestId("abenteuer-aktseite")).toHaveCount(0);
});
