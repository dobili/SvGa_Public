/**
 * Szenenbild über der Karte (Befund des Autors 29.11.2026, dialog/Szenenbild.tsx, `#szenenbild`):
 * Erzählt der Dialog eine Szene an einem anderen Ort, deckt ein Bild die ganze Welt, über mehrere
 * Zeilen, und das Dialogfenster bleibt darüber lesbar. Beispiel: die Nacht im Hotelzimmer in Silicon
 * Bay (silicon-bay-aussen.hotel_nacht), gestartet am Hotel auf der Außenkarte.
 * Geprüft: Das Bild deckt die Welt, der Text liegt darüber und ist zu tippen, das Bild bleibt über
 * „Weiter“ stehen, und nach dem Neuladen mitten im Gespräch beginnt die Szene samt Bild von vorn
 * (offenesgespraech.ts). Ohne Bild im Testpaket deckt der dunkle Grund; geprüft wird die Fläche.
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { rechteck } from "./abenteuer-quer";
import { textfehler } from "./abenteuer-textlage";

/** Das Zimmer mit Ambrose am Fenster (seit 0.3.179, `#szenenbild:hotelzimmerNachtAmbrose`). */
const NACHTBILD = "bilder/hotelzimmer-nacht-ambrose.webp";

/** Vor dem Hotel (Auslöser „hotel“ auf 50 bis 52, 31), nach der Partie gegen Dr. Lin. */
const HOTEL = {
  ...GRUNDSTAND,
  handlung: { akt: 2, szene: "akt2.start", liga: null, durchlauf: 1 },
  position: { karte: "siliconBay.aussen", x: 51, y: 32, richtung: "oben" },
  besuchteOrte: ["mapleFalls", "cedarCreek", "riverton", "ironwood", "siliconBay"],
  dialogvariablen: { ...EINLEITUNG_GESEHEN, nadelSiliconBay: 1 },
};

test("Die Nacht im Hotelzimmer deckt die Karte über mehrere Zeilen", async ({ page }) => {
  test.slow();
  await starteMitStand(page, HOTEL);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 15000 });
  const zeile = page.locator(".abenteuer-dialog-text");
  // Erst der Weg ins Bett (Bild vom Abend, seit 25.12.2026), dann die Nacht.
  await expect(zeile).toContainText("vierten Stock", { timeout: 15000 });
  await page.locator(".abenteuer-dialog-weiter").click({ timeout: 8000 });
  await expect(zeile).toContainText("Zehn nach drei", { timeout: 15000 });
  const bild = page.getByTestId("abenteuer-szenenbild");
  await expect(bild).toBeVisible();
  await expect(bild).toHaveAttribute("data-szenenbild", NACHTBILD);

  // Das Bild deckt die ganze Welt; der Text liegt darüber und nimmt den Tipp an.
  const welt = await rechteck(page, "[data-testid='abenteuer-welt']");
  const flaeche = await rechteck(page, "[data-testid='abenteuer-szenenbild']");
  expect(welt && flaeche).toBeTruthy();
  if (!welt || !flaeche) return;
  expect(flaeche.links).toBeLessThanOrEqual(welt.links + 1);
  expect(flaeche.rechts).toBeGreaterThanOrEqual(welt.rechts - 1);
  expect(flaeche.oben).toBeLessThanOrEqual(welt.oben + 1);
  expect(flaeche.unten).toBeGreaterThanOrEqual(welt.unten - 1);
  await expect(page.locator(".abenteuer-dialog")).not.toHaveAttribute("data-bildfrei", "ja");
  const oben = await page.evaluate(() => {
    const text = document.querySelector(".abenteuer-dialog-text");
    if (!text) return false;
    const r = text.getBoundingClientRect();
    const ziel = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return ziel !== null && text.contains(ziel);
  });
  expect(oben).toBe(true);

  // Über „Weiter“ bleibt das Bild stehen.
  for (const naechste of ["flackerndes Licht", "gegen sich selbst"]) {
    await page.locator(".abenteuer-dialog-weiter").click({ timeout: 8000 });
    await expect(zeile).toContainText(naechste);
    await expect(bild).toHaveAttribute("data-szenenbild", NACHTBILD);
  }

  // Neuladen mitten im Gespräch: Die Szene beginnt von vorn, mit ihrem Bild.
  await page.reload();
  await page.goto("/app/#abenteuer");
  // Erst der Weg ins Bett (Bild vom Abend, seit 25.12.2026), dann die Nacht.
  await expect(zeile).toContainText("vierten Stock", { timeout: 40000 });
  await page.locator(".abenteuer-dialog-weiter").click({ timeout: 8000 });
  await expect(zeile).toContainText("Zehn nach drei", { timeout: 40000 });
  await expect(bild).toHaveAttribute("data-szenenbild", NACHTBILD);
});

/** Am Motel in Desert Springs nach der Nadel: die Nacht am Schwimmbecken. */
const BECKEN = {
  ...GRUNDSTAND,
  handlung: { akt: 3, szene: "akt3.start", liga: null, durchlauf: 1 },
  position: { karte: "desertSprings.aussen", x: 12, y: 30, richtung: "oben" },
  besuchteOrte: ["mapleFalls", "cedarCreek", "riverton", "ironwood", "desertSprings"],
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    nadelDesertSprings: 1,
    ankunftDesertSpringsGesehen: true,
  },
};
/** Unterkante des Motivs (Kopf bis Hände der sitzenden Figur) in Anteilen der Bildhöhe, bildmotive.ts. */
const MOTIV_UNTEN = 0.96;

// Befund des Autors, 1.1.2027: Der Textkasten verdeckte die Figur am Beckenrand.
for (const sprache of ["de", "en"] as const)
  test(`Erst das Bild, dann der Text, das Motiv über dem Kasten: ${sprache}`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 390, height: 844 });
    await starteMitStand(page, BECKEN, sprache === "en" ? { sprache } : {});
    await page.getByTestId("abenteuer-aktion").click({ timeout: 15000 });
    const fenster = page.locator(".abenteuer-dialog");
    const foto = async (name: string) => {
      if (process.env.BILD_FOTOS)
        await page.screenshot({ path: `${process.env.BILD_FOTOS}/${name}_${sprache}.png` });
    };
    // Ein Tipp irgendwo zeigt den Text sofort; der Doppeltipp geht nicht gleich weiter.
    await expect(fenster).toHaveAttribute("data-bildfrei", "ja");
    await foto("frei");
    await page.getByTestId("abenteuer-bildtipp").click({ position: { x: 200, y: 300 } });
    await expect(fenster).not.toHaveAttribute("data-bildfrei", "ja");
    const satz = sprache === "en" ? "pool" : "Schwimmbeckens";
    await expect(page.locator(".abenteuer-dialog-text")).toContainText(satz);

    await page.waitForTimeout(600); // Blende und Verschiebung
    await foto("text");
    const lage = () =>
      page.evaluate((anteil) => {
        const flaeche = document.querySelector<HTMLElement>(".abenteuer-szenenbild");
        const kasten = document.querySelector(".abenteuer-dialog")?.getBoundingClientRect();
        const r = flaeche?.getBoundingClientRect();
        const hub = Number.parseFloat(flaeche?.style.getPropertyValue("--bildhub") ?? "0");
        return { motiv: (r?.top ?? 0) + (r?.height ?? 0) * anteil - hub, kasten: kasten?.top ?? 0 };
      }, MOTIV_UNTEN);
    const mitText = await lage();
    expect(mitText.motiv).toBeLessThanOrEqual(mitText.kasten);

    // Einklappen: Das ganze Feld ist fort, nur der Pfeil bleibt, immer an derselben Stelle.
    const schalter = page.getByTestId("abenteuer-bildschalter").filter({ visible: true });
    const klappe = async (format: string) => {
      const text = (await page.locator(".abenteuer-dialog-text").textContent()) ?? "";
      await schalter.click();
      await expect(fenster).toBeHidden();
      await expect(page.locator(".abenteuer-dialog-weiter")).toBeHidden();
      await expect(schalter).toHaveCount(1);
      await expect(schalter).toHaveAccessibleName(sprache === "en" ? "Show text" : "Text zeigen");
      await expect(schalter).toBeFocused();
      await page.waitForTimeout(600);
      await foto(`zu_${format}`);
      const r = await rechteck(page, ".abenteuer-bildschalter-zu");
      const schirm = page.viewportSize() ?? { width: 0, height: 0 };
      expect(r && r.rechts - r.links).toBeGreaterThanOrEqual(44);
      expect(r && r.unten - r.oben).toBeGreaterThanOrEqual(44);
      expect(schirm.height - (r?.unten ?? 0)).toBeLessThan(40);
      expect(schirm.width - (r?.rechts ?? 0)).toBeLessThan(40);
      // Auch ein Doppeltipp auf den Pfeil zeigt nur den Text und geht nicht weiter.
      await page.mouse.dblclick(((r?.links ?? 0) + (r?.rechts ?? 0)) / 2, (r?.oben ?? 0) + 22);
      await expect(fenster).toBeVisible();
      await expect(page.locator(".abenteuer-dialog-text")).toHaveText(text);
    };
    await klappe("hoch");
    // Tastatur: Danach liegt der Fokus auf „Weiter“, und die nächste Zeile zeigt ihren Text.
    await schalter.press("Enter");
    await expect(fenster).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(page.locator(".abenteuer-dialog-weiter")).toBeFocused();
    await page.waitForTimeout(400);
    await page.keyboard.press("Enter");
    await expect(page.locator(".abenteuer-dialog-text")).not.toContainText(satz);
    await expect(fenster).toBeVisible();

    // Quer steht das Bild neben dem Text: keine Verschiebung, eingeklappt ist es ganz zu sehen.
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(600);
    await foto("quer");
    await klappe("quer");
    await expect(page.getByTestId("abenteuer-szenenbild")).toHaveAttribute(
      "style",
      /bildhub: ?0px/,
    );
  });

test("Beginnt das Gespräch quer, bleibt das Bild stehen; hochkant wandert es nicht zurück", async ({
  page,
}) => {
  // N169 und N170 (Prüfung V2, 1.1.2027).
  test.slow();
  await page.setViewportSize({ width: 844, height: 390 });
  await starteMitStand(page, BECKEN);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 15000 });
  const fenster = page.locator(".abenteuer-dialog");
  await expect(fenster).not.toHaveAttribute("data-bildfrei", "ja", { timeout: 15000 });
  const hub = () =>
    page
      .getByTestId("abenteuer-szenenbild")
      .evaluate((e) => Number.parseFloat((e as HTMLElement).style.getPropertyValue("--bildhub")));
  await page.waitForTimeout(600);
  expect(await hub()).toBe(0);

  await page.setViewportSize({ width: 375, height: 667 });
  await expect.poll(hub).toBeGreaterThan(50);
  /** Höhe unter der Oberkante des Kastens: So weit darf das Bild hochrücken, ohne dass eine Lücke bleibt. */
  const platz = async () => 667 - ((await rechteck(page, ".abenteuer-dialog"))?.oben ?? 0);
  let vorher = await hub();
  for (let i = 0; i < 4; i += 1) {
    await page.locator(".abenteuer-dialog-weiter").click({ timeout: 8000 });
    await page.waitForTimeout(400);
    const jetzt = await hub();
    expect(jetzt).toBeGreaterThanOrEqual(Math.min(vorher, Math.floor(await platz()) - 1));
    expect(jetzt).toBeLessThanOrEqual((await platz()) + 1);
    vorher = jetzt;
    if (process.env.BILD_FOTOS)
      await page.screenshot({ path: `${process.env.BILD_FOTOS}/zeile${String(i)}.png` });
  }
});

test("Große Schrift bei 320 px: Im ganzen Gespräch bricht kein Wort, nichts ist abgeschnitten", async ({
  page,
}) => {
  // N171 und N172 (Prüfung V2, 1.1.2027): Antworten, „Weiter“ neben „Anhalten“, „nur du hörst ihn“.
  test.slow();
  await page.addInitScript(() => localStorage.setItem("svga.schriftgroesse", "150"));
  await page.setViewportSize({ width: 320, height: 568 });
  await starteMitStand(page, BECKEN);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 15000 });
  const fenster = page.locator(".abenteuer-dialog");
  const knoepfe = fenster.locator(".abenteuer-dialog-weiter, .abenteuer-dialog-wahlen button");
  let gefluestert = false;
  for (let i = 0; i < 30 && !gefluestert; i += 1) {
    await expect(knoepfe.first()).toBeEnabled({ timeout: 15000 });
    await page.waitForTimeout(400);
    // N177: Der Fokus liegt auf „Weiter“ oder der ersten Antwort, nie auf „Überspringen“.
    await expect(knoepfe.first()).toBeFocused();
    gefluestert = await page.getByTestId("abenteuer-fluestern").isVisible();
    // Während des Überspringens steht dort das kürzere „Anhalten“, daneben bleibt mehr Platz.
    for (const wort of ["Überspringen", "Anhalten"]) {
      await fenster.evaluate((f, w) => {
        const sprung = f.querySelector(".abenteuer-dialog-ueberspringen");
        if (sprung) sprung.textContent = w;
      }, wort);
      expect(await textfehler(fenster), `Zeile ${String(i)}, ${wort}`).toEqual([]);
    }
    if (process.env.BILD_FOTOS && gefluestert)
      await page.screenshot({ path: `${process.env.BILD_FOTOS}/fluestern150.png` });
    await knoepfe.first().click({ timeout: 8000 });
  }
  expect(gefluestert).toBe(true);
});
