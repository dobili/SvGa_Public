/**
 * „Erste Schritte“ auf kleinen Handys (Prüfrunde 24.12.2026, F3 und F4): In jeder Aufgabe sind alle
 * Brettreihen und nach der Lösung „Weiter“ ohne Schieben über der Leiste zu sehen; Neuladen setzt
 * die Lektion fort, auch nach ihrem Ende. Gestaltung: src/ui/stil/ersteschritte.css.
 */
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";

test.use({ locale: "de-DE" });

/** Je Lektion die Lösungen ihrer Aufgaben als angetippte Felder (Aufgaben: lektionen.ts). */
const LOESUNGEN: Readonly<Record<string, readonly string[]>> = {
  turm: ["a2 a7 a7 g7", "d4 f4 f4 f8"],
  laeufer: ["d4 g7 g7 f8", "c1 h6 f1 a6"],
  dame: ["d1 d7 d7 h3 h3 h8", "d4 f2 f2 b6 b6 f6"],
  springer: ["b1 c3 c3 d5", "d4 f5 f5 e7"],
  bauer: ["e2 e4 e4 e5", "e2 d3", "a7 a8"],
  koenig: ["d4 c5 c5 d6", "e4 d5"],
  schlagen: ["d1 a4", "f4 d6"],
  schach: ["a1 e1", "e1 d1", "d1 e2", "a4 e8"],
  matt: ["c7 g7", "d1 d8", "f2 f8"],
  rochade: ["e1 g1", "e1 c1"],
  eroeffnen: ["d2 d4", "b1 c3", "e1 g1"],
};

async function oeffneKurs(page: Page): Promise<void> {
  await starteImBrowser(page, { tourAngebot: true, weitermachen: true });
  await page.getByRole("button", { name: "Ich lerne Schach gerade erst" }).click();
}

/** Wie weit (Bildpunkte) ein Teil unter `grenze` oder über den Rand ragt; 0: ganz zu sehen. */
async function verdeckt(page: Page, teil: string, grenze: string): Promise<number> {
  return page.evaluate(
    ([auswahl, unten]) => {
      const leiste = document.querySelector(unten)?.getBoundingClientRect().top ?? 0;
      const r = document.querySelector(auswahl)?.getBoundingClientRect();
      if (!r) return -1;
      return Math.max(0, Math.round(r.bottom - leiste), Math.round(-r.top));
    },
    [teil, grenze] as const,
  );
}

for (const [breite, hoehe] of [
  [375, 667],
  [320, 568],
] as const) {
  test(`${breite} × ${hoehe}: Brett und „Weiter“ sind in jeder Aufgabe zu sehen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: breite, height: hoehe });
    await oeffneKurs(page);
    const befunde: string[] = [];
    for (const [kennung, aufgaben] of Object.entries(LOESUNGEN)) {
      await page.getByTestId(`lektion-${kennung}`).click();
      for (const [i, felder] of aufgaben.entries()) {
        const wo = `${kennung} ${i + 1}`;
        const vorher = await verdeckt(page, ".erstschritt .brett", ".erstschritt-rueckmeldung");
        if (vorher !== 0) befunde.push(`${wo}: Brett ${vorher}`);
        for (const feld of felder.split(" "))
          await page.getByRole("button", { name: new RegExp(`^${feld}\\b`) }).click();
        const weiter = page.getByRole("button", { name: "Weiter", exact: true });
        await expect(weiter).toBeVisible();
        const knopf = await verdeckt(page, ".erstschritt-rueckmeldung .knopf-haupt", "nav");
        const brett = await verdeckt(page, ".erstschritt .brett", ".erstschritt-rueckmeldung");
        if (knopf !== 0 || brett !== 0) befunde.push(`${wo} gelöst: ${knopf}, Brett ${brett}`);
        await weiter.click();
      }
      await page.getByRole("button", { name: "Lektionen", exact: true }).click();
    }
    expect(befunde).toEqual([]);
  });
}

test("Neuladen setzt die Lektion fort, auch nach ihrem Ende; Verlassen beginnt vorn", async ({
  page,
}) => {
  await oeffneKurs(page);
  await page.getByTestId("lektion-rochade").click();
  const zug = async (...felder: string[]) => {
    for (const feld of felder)
      await page.getByRole("button", { name: new RegExp(`^${feld}\\b`) }).click();
    await page.getByRole("button", { name: "Weiter", exact: true }).click();
  };
  await zug("e1", "g1");
  await page.reload();
  await expect(page.getByText("Aufgabe 2 von 2")).toBeVisible();
  await zug("e1", "c1");
  await expect(page.getByTestId("lektion-ende")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("lektion-ende")).toBeVisible();
  await page.getByRole("button", { name: "Lektionen", exact: true }).click();
  await page.getByTestId("lektion-rochade").click();
  await expect(page.getByText("Aufgabe 1 von 2")).toBeVisible();
});
