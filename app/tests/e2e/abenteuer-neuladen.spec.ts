/**
 * Neuladen mitten im Gespräch (Finale, 24.12.2026): Es beginnt von vorn, nichts fehlt danach.
 * Warum: Der Merker „schon erzählt“ stand nach der ersten Zeile im Speicher, der Rest kam nie wieder:
 * Nach dem Finale fehlte die Siegerehrung, vor dem Haus die Reise ins Wohnzimmer. Der Speicher
 * bekommt den Stand deshalb erst am Ende des Gesprächs (oberwelt/kern.ts, schreibe).
 */
import { expect, test, type Page } from "@playwright/test";
import {
  EINLEITUNG_GESEHEN,
  findeAusweg,
  GRUNDSTAND,
  liesSpeicherImBrowser,
  starteMitStand,
} from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";
import { liesDaten } from "./zustand";

/** So viele Zeilen liest der Spieler, bevor die Seite neu lädt. */
const ZEILEN_VOR_DEM_NEULADEN = 3;
/** Mehr Schritte hat die Einleitung nicht. */
const SCHRITTE_HOECHSTENS = 60;

interface Stand {
  readonly dialogvariablen: Record<string, unknown>;
  readonly rueckmeldungOffen?: string | null;
  readonly gespraechVersuche?: number;
  readonly spielzeitSekunden: number;
  readonly position: { readonly karte: string };
}

const stand = async (seite: Page) => (await liesDaten(seite)).abenteuer as Stand;

/** Das Handy legt die App weg (`hidden`) oder holt sie wieder (`visible`). */
const setzeSicht = (seite: Page, sicht: "hidden" | "visible") =>
  seite.evaluate((wert) => {
    Object.defineProperty(document, "visibilityState", { value: wert, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  }, sicht);

/** Ein Schritt weiter: erste Antwort oder „Weiter“. */
async function weiter(seite: Page): Promise<void> {
  const wahl = seite.locator(".abenteuer-dialog-wahlen button").first();
  const knopf = (await wahl.isVisible()) ? wahl : seite.locator(".abenteuer-dialog-weiter");
  await knopf.click({ timeout: 5000 }).catch(() => undefined);
}

test("Einleitung: neu geladen beginnt sie von vorn und endet im Wohnzimmer", async ({ page }) => {
  await starteMitStand(page, {
    ...GRUNDSTAND,
    besuchteOrte: ["mapleFalls"],
    dialogvariablen: {},
    position: { karte: "mapleFalls.aussen", x: 6, y: 8, richtung: "oben" },
  });
  const text = page.locator(".abenteuer-dialog-text");
  await expect(text).not.toBeEmpty({ timeout: 20000 });
  const erste = (await text.textContent()) ?? "";
  let gelesen = 1;
  while (gelesen < ZEILEN_VOR_DEM_NEULADEN) {
    const vorher = (await text.textContent()) ?? "";
    await weiter(page);
    if (((await text.textContent()) ?? "") !== vorher) gelesen += 1;
  }
  // Im Speicher steht noch der Stand vor dem Gespräch, dazu, welches offen ist.
  const mittendrin = await stand(page);
  expect(mittendrin.rueckmeldungOffen).toBe("maple-falls-aussen.eingang");
  expect(mittendrin.dialogvariablen.einleitungGesehen).not.toBe(true);
  // Im Gespräch gibt es kein Spielmenü: Niemand kann von Hand einen halben Stand sichern.
  await expect(page.getByTestId("abenteuer-menueknopf")).toBeHidden();
  // Das Handy geht in den Hintergrund: Position und Spielzeit kommen dazu, sonst nichts.
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
  });
  await page.waitForTimeout(500);
  const imHintergrund = await stand(page);
  expect(imHintergrund.position).toEqual(mittendrin.position);
  expect(imHintergrund.dialogvariablen).toEqual(mittendrin.dialogvariablen);

  await page.reload();
  await expect(text).toHaveText(erste, { timeout: 40000 });
  for (let i = 0; i < SCHRITTE_HOECHSTENS; i++) {
    if ((await stand(page)).position.karte !== "mapleFalls.aussen") break;
    await weiter(page);
    await page.waitForTimeout(150);
  }
  const danach = await stand(page);
  expect(danach.position.karte).toBe("mapleFalls.wohnzimmer");
  expect(danach.dialogvariablen.einleitungGesehen).toBe(true);
});

test("Einleitung: im Gespräch weggelegt und weitergespielt, die Spielzeit bleibt", async ({
  page,
}) => {
  await starteMitStand(page, {
    ...GRUNDSTAND,
    besuchteOrte: ["mapleFalls"],
    dialogvariablen: {},
    position: { karte: "mapleFalls.aussen", x: 6, y: 8, richtung: "oben" },
  });
  await expect(page.locator(".abenteuer-dialog-text")).not.toBeEmpty({ timeout: 20000 });
  await page.waitForTimeout(3000);
  await setzeSicht(page, "hidden");
  await expect.poll(async () => (await stand(page)).spielzeitSekunden).toBeGreaterThan(1);
  const gezaehlt = (await stand(page)).spielzeitSekunden;
  await setzeSicht(page, "visible");
  for (let i = 0; i < SCHRITTE_HOECHSTENS; i++) {
    if ((await stand(page)).position.karte !== "mapleFalls.aussen") break;
    await weiter(page);
    await page.waitForTimeout(150);
  }
  const danach = await stand(page);
  expect(danach.position.karte).toBe("mapleFalls.wohnzimmer");
  expect(danach.spielzeitSekunden).toBeGreaterThanOrEqual(gezaehlt);
});

test("Ein gemerktes Gespräch, das es nicht gibt, hält beim Laden niemanden auf", async ({
  page,
}) => {
  await starteMitStand(page, {
    ...GRUNDSTAND,
    rueckmeldungOffen: "maple-falls-park.gibt_es_nicht",
  });
  await expect.poll(async () => (await stand(page)).rueckmeldungOffen ?? null).toBeNull();
  await expect(page.getByTestId("abenteuer-dialog")).toHaveCount(0);
  await expect(page.getByTestId("abenteuer-joystick").first()).toBeVisible();
});

test("Partie aus einem Gespräch: Das Ergebnis bleibt, die Rückmeldung beginnt nach dem Neuladen von vorn", async ({
  page,
}) => {
  test.slow();
  await starteMitStand(page, {
    ...GRUNDSTAND,
    position: {
      karte: "mapleFalls.park",
      ...feldDarunter("maple-falls-park", "skaterJo"),
      richtung: "oben",
    },
    dialogvariablen: { ...EINLEITUNG_GESEHEN, joGetroffen: true },
  });
  await page.getByTestId("abenteuer-aktion").click();
  const los = page.getByTestId("abenteuer-deck-los");
  await expect(page.getByTestId("abenteuer-dialog")).toBeVisible({ timeout: 15000 });
  for (let i = 0; i < SCHRITTE_HOECHSTENS && !(await los.isVisible()); i++) await weiter(page);
  await los.click();
  await page.getByTestId("abenteuer-partie-aufgeben").click({ timeout: 30000 });
  await page.getByRole("button", { name: "Ja, aufgeben" }).click();
  await page.getByTestId("partie-zurueck-zur-stadt").click();
  const ergebnis = page.getByTestId("abenteuer-ergebnis");
  await ergebnis.getByRole("button", { name: "Weiter", exact: true }).click({ timeout: 30000 });

  // Mitten in Jos Reaktion neu laden: Die Niederlage steht fest, das Gespräch noch nicht.
  const text = page.locator(".abenteuer-dialog-text");
  await expect(text).toContainText("Limo", { timeout: 15000 });
  const erste = (await text.textContent()) ?? "";
  await weiter(page);
  const mittendrin = await stand(page);
  expect(mittendrin.dialogvariablen.ausgangMapleFallsSkaterJo).toBe("niederlage");
  expect(mittendrin.dialogvariablen.limoGefragt).not.toBe(true);
  // Noch hat niemand neu geladen: kein Versuch gezählt.
  expect(mittendrin.gespraechVersuche ?? 0).toBe(0);
  await page.reload();
  await expect(text).toHaveText(erste, { timeout: 40000 });
  await findeAusweg(page);
  const danach = await stand(page);
  expect(danach.dialogvariablen).toMatchObject({
    ausgangMapleFallsSkaterJo: "niederlage",
    limoGefragt: true,
  });
  expect(danach.rueckmeldungOffen ?? null).toBeNull();
  // Genau eine Partie, zu Ende gespielt.
  const { partien } = await page.evaluate(liesSpeicherImBrowser);
  expect(partien.filter((p) => p.kennung !== null)).toHaveLength(1);
  expect(partien.filter((p) => p.kennung !== null && !p.ende)).toEqual([]);
});
