/**
 * „Akt N geschafft“ (oberwelt/Aktseite.tsx): erscheint nach dem Aktende, passt auf kleine Handys hoch
 * und quer, auch mit Schrift 150 %, übersteht Neuladen und kommt nach „Weiter“ nicht wieder. Nach dem
 * Epilog kommen Glückwunsch und Abspann, auch wenn dort neu geladen wurde; schnelles Tippen schließt nichts.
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
  wertung: 780,
  wertungPartien: 4,
  revanchen: [
    ["cedarCreek.dex", 640, 600, "08"],
    ["riverton.ray", 700, 660, "10"],
    ["cedarCreek.dex", 760, 720, "11"],
  ].map(([gegner, staerke, held, tag]) => ({
    gegner,
    ausgang: "sieg",
    beendet: `2026-11-${tag}T06:00:00.000Z`,
    staerkevergleich: { gegner: staerke, held },
  })),
};

const FOTOS = process.env.AKTSEITE_FOTOS;
/** Länger als die Sperre des Knopfs (useKurzsperre.ts). */
const STILLSTAND_MS = 900;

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
      ratio: 0.99, // WebKit rundet: 0,9994 bei ganz sichtbarer Zeile
      timeout: 20_000,
    });
    await expect(seite).toContainText("Nebenaufgaben1 von 1");
    await expect(seite).toContainText("8 Std. 20 Min.");
    // Seit Akt 1 (660) auf 780, zuletzt gegen Dex mit 760.
    await expect(page.getByTestId("abenteuer-aktseite-staerke")).toContainText("780 (+120)");
    await expect(seite).toContainText("Du spielst jetzt etwa so stark wie Dex.");
    await expect(seite.getByRole("listitem")).toHaveText([
      "Cedar Creek",
      "Riverton",
      "Lockport",
      "Ironwood",
    ]);
    // Quer steht die Reise neben den Zahlen, nicht darunter.
    if (breite === 844) {
      const zahlen = await seite.locator("dl").boundingBox();
      const reise = await seite.getByRole("heading", { name: "Deine Reise" }).boundingBox();
      expect(reise?.x ?? 0).toBeGreaterThan((zahlen?.x ?? 0) + (zahlen?.width ?? 0));
    }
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

const ZEIT4 = "2026-11-20T06:00:00.000Z";
/** Das Finale und der Epilog sind vorbei, die Seiten von Akt 1 bis 3 waren da. */
const FINALE = {
  ...STAND,
  aktseiten: [1, 2, 3].map((akt) => ({ akt, gezeigt: ZEIT4 })),
  dialogvariablen: {
    ...GRUNDSTAND.dialogvariablen,
    abschiedGesehen: true,
    epilogGesehen: true,
    postGesehen: true,
  },
  quests: [
    ...STAND.quests,
    quest("desertSprings.versoehnung", ZEIT4),
    quest("capitalArena.meisterschaft", ZEIT4),
  ],
};

test("Glückwunsch und Abspann überstehen ein Neuladen und kommen danach nicht wieder", async ({
  page,
}) => {
  await starteMitStand(page, FINALE);
  const abspann = page.getByTestId("abenteuer-abspann");
  await expect(abspann).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("abenteuer-aktseite")).toHaveCount(0);
  const geschafft = page.getByTestId("abenteuer-geschafft");
  await expect(geschafft).toContainText("Geschafft!");
  await expect(geschafft).toContainText("Herzlichen Glückwunsch");
  await expect(geschafft).toContainText("Clubnadeln");
  if (FOTOS) await page.screenshot({ path: `${FOTOS}/geschafft.png` });
  await page.reload();
  await expect(abspann).toBeVisible({ timeout: 30_000 });
  await abspann.getByRole("button", { name: "Zurück in die Welt" }).click();
  await expect(abspann).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".abenteuer-steuerkreuz")).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expect(abspann).toHaveCount(0);
});

for (const [breite, hoehe, schrift] of [
  [844, 390, 100],
  [844, 390, 150],
  [568, 320, 100],
  [568, 320, 150],
] as const)
  test(`„Geschafft!“ quer ${breite} × ${hoehe}, Schrift ${schrift} %: ganz im Bild`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: breite, height: hoehe });
    await page.addInitScript(
      (wert) => window.localStorage.setItem("svga.schriftgroesse", wert),
      String(schrift),
    );
    await starteMitStand(page, FINALE);
    const titel = page.getByTestId("abenteuer-geschafft").getByRole("heading");
    await expect(titel).toBeInViewport({ ratio: 1, timeout: 20_000 });
    // Nicht abgeschnitten: Der Text ist nicht breiter als sein Kasten.
    expect(await titel.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
    if (FOTOS) await page.screenshot({ path: `${FOTOS}/geschafft-${breite}-${schrift}.png` });
  });

test("Zwischen Abschied und Epilog kommt noch kein Abspann", async ({ page }) => {
  const dialogvariablen = { ...FINALE.dialogvariablen, epilogGesehen: false };
  await starteMitStand(page, { ...FINALE, dialogvariablen });
  await expect(page.locator(".abenteuer-steuerkreuz")).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expect(page.getByTestId("abenteuer-abspann")).toHaveCount(0);
  await expect(page.getByTestId("abenteuer-aktseite")).toHaveCount(0);
});

test("Schnelles Tippen überspringt weder Seite noch Abspann", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await starteMitStand(page, FINALE);
  const seite = page.getByTestId("abenteuer-abspann");
  const weiter = seite.getByRole("button", { name: "Zurück in die Welt" });
  await expect(weiter).toBeVisible({ timeout: 20_000 });
  const kasten = await weiter.boundingBox();
  if (!kasten) throw new Error("„Weiter“ hat keinen Kasten");
  // Wer im Gespräch durchtippt, tippt schon, bevor die Seite kommt.
  await page.reload();
  const tippe = () => page.mouse.click(kasten.x + kasten.width / 2, kasten.y + kasten.height / 2);
  while ((await seite.count()) === 0) {
    await tippe();
    await page.waitForTimeout(100);
  }
  // Länger als die Pause, die der Knopf ohne Tippen braucht (useKurzsperre.ts).
  for (let i = 0; i < 15; i += 1) {
    await tippe();
    await page.waitForTimeout(100);
  }
  // Steht das Gerät kurz still, kommt ein Tipp aus dieser Zeit erst danach an: Auch er schließt nichts.
  // 40 ms nach dem Stillstand, weil Chromium Tipps sonst vor der abgelaufenen Uhr nachholt.
  for (let i = 0; i < 3; i += 1) {
    await page.evaluate((ms) => {
      const ende = performance.now() + ms;
      while (performance.now() < ende);
    }, STILLSTAND_MS);
    await page.waitForTimeout(40);
    await tippe();
  }
  await expect(seite).toBeVisible();
  await expect(weiter).toBeEnabled();
  await weiter.click();
  await expect(seite).toHaveCount(0);
});

// Drei Partien stehen im Verlauf. Zählt eine vierte ohne gespeicherte Stärke, ist der Anfang unbekannt,
// und nur die heutige Zahl steht da (Fund N67, 25.12.2026).
for (const [wertungPartien, text] of [
  [3, "Angefangen habe ich mit 600, jetzt sind es 780."],
  [2, "Nach 3 gewerteten Partien steht hier"],
  [4, "780 (Schätzung)"],
] as const)
  test(`Tagebuch: Spielstärke nach ${wertungPartien} gezählten Partien`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await starteMitStand(page, { ...STAND, aktseiten: undefined, wertungPartien });
    await page.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 30_000 });
    await page.getByTestId("abenteuer-tagebuch-reiter-clubs").click();
    const karte = page.getByTestId("abenteuer-staerke");
    await expect(karte).toContainText(text);
    if (wertungPartien !== 3) await expect(karte).not.toContainText("Angefangen habe ich");
    await expect(karte.locator("svg")).toHaveCount(wertungPartien > 2 ? 1 : 0);
    if (FOTOS) await page.screenshot({ path: `${FOTOS}/staerke-${wertungPartien}.png` });
  });
