/**
 * „Was ist neu“ nach einem Update (Wunsch des Autors, 23.12.2026):
 * - Wer die App schon benutzt hat, sieht das Fenster einmal, auf welcher Hauptseite er auch beginnt
 *   (25.12.2026), nie über einem Trainer oder einer Abbildung, danach nicht mehr;
 *   ein neues Gerät sieht nichts.
 * - Unter „Über die App“ stehen die Texte zum Nachlesen.
 * - Chessfare zeigt nur den Teil zum Spiel, die Store-App zum Buch nur den Teil zur App.
 * - Lernstand, laufende Partie und Spielstand aus 0.4.8 bleiben dabei, wie sie waren: Der Stand in
 *   stand-048.json entstand in der veröffentlichten App 0.4.8 (23.12.2026), Lernstand,
 *   Fortschritt und Karten darin von Hand gefüllt;
 *   „fehlerarten: null“ fehlt, weil schon 0.4.8 es beim nächsten Speichern weglässt.
 * Automatische Tests sehen das Fenster sonst nicht; der Testschalter aus app/neuigkeiten.ts zeigt
 * den Entwurf wie eine Veröffentlichung dieser Version.
 */
import { expect, test, type Page } from "@playwright/test";
import stand048 from "./stand-048.json" with { type: "json" };
import { oeffneAussehen, oeffneEinstellungsseite, starteImBrowser } from "./hilfen";
import { oeffnePartieEinstellen, schliessePartieEinstellen } from "./spielenhilfen";
import { GRUNDSTAND, schreibeStandImBrowser } from "./abenteuer-affe";

/** Wie TESTSCHALTER_NEUIGKEITEN in app/neuigkeiten.ts (die Tests binden die App nicht ein). */
const TESTSCHALTER = "__neuigkeiten";
/** Länger als die Wartezeit des Fensters: Danach kommt nichts mehr. */
const RUHE_MS = 2500;

test.beforeEach(async ({ page }) => {
  await page.context().addInitScript((name) => Reflect.set(window, name, true), TESTSCHALTER);
});

/** Startet eine Fassung wie ein schon benutztes Gerät. */
async function starteBenutzt(seite: Page, adresse: string): Promise<void> {
  await seite.addInitScript(() => {
    window.localStorage.setItem("svga.tour.angeboten", "ja");
    window.localStorage.setItem("svga.sprachangebot", "gefragt");
    window.sessionStorage.setItem("svga.startanimation.sitzung", "ja");
  });
  await seite.goto(adresse);
}

test("Nach einem Update einmal auf der Startseite, mit Tastatur zu schließen", async ({ page }) => {
  await starteImBrowser(page);
  const fenster = page.getByTestId("neuigkeiten-fenster");
  await expect(fenster).toBeVisible();
  await expect(fenster).toContainText("Was ist neu");
  await expect(fenster.getByRole("listitem").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(fenster).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await page.waitForTimeout(RUHE_MS);
  await expect(fenster).toHaveCount(0);
});

for (const reiter of ["Training", "Spielen", "Nachschlagen", "Profil"])
  test(`Auch wer bei „${reiter}“ weitermacht, sieht es`, async ({ page }) => {
    await starteBenutzt(page, "/app/?fassung=buch");
    await page.getByTestId("neuigkeiten-weiter").click();
    const leiste = page.locator("nav.leiste");
    await leiste.getByRole("button", { name: reiter }).click();
    await expect(leiste.locator('[aria-current="page"]')).toHaveAccessibleName(reiter);
    // Wie nach dem nächsten Update: noch nicht gesehen, die App macht auf diesem Reiter weiter.
    await page.evaluate(() => window.localStorage.removeItem("svga.neuigkeiten.gesehen"));
    await page.reload();
    await expect(page.getByTestId("neuigkeiten-fenster")).toBeVisible();
    await expect(leiste.locator('[aria-current="page"]')).toHaveAccessibleName(reiter);
    await page.getByTestId("neuigkeiten-weiter").click();
    await expect(page.getByTestId("neuigkeiten-fenster")).toHaveCount(0);
  });

for (const sprung of ["#abb-6.20", "#trainer-koordinaten"])
  test(`Nicht über ${sprung}, erst auf der Hauptseite danach`, async ({ page }) => {
    await starteBenutzt(page, `/app/?fassung=buch${sprung}`);
    const fenster = page.getByTestId("neuigkeiten-fenster");
    await expect(page.locator("nav.leiste")).toBeVisible();
    await page.waitForTimeout(RUHE_MS);
    await expect(fenster).toHaveCount(0);
    await page.locator("nav.leiste").getByRole("button", { name: "Training" }).click();
    await expect(fenster).toBeVisible();
  });

test("Nicht hinter „Partie einstellen“, sondern erst danach (N84)", async ({ page }) => {
  // Über einer Abbildung wartet das Fenster noch.
  await starteBenutzt(page, "/app/?fassung=buch#abb-6.20");
  // Schneller als das Fenster: „Spielen“ und gleich „Einstellen“.
  await page.locator("nav.leiste").getByRole("button", { name: "Spielen" }).click();
  await oeffnePartieEinstellen(page);
  const fenster = page.getByTestId("neuigkeiten-fenster");
  await page.waitForTimeout(RUHE_MS);
  await expect(fenster).toHaveCount(0);
  await schliessePartieEinstellen(page);
  await expect(fenster).toBeVisible();
});

test("Volle Fassung: Wer zuerst ins Spiel geht, liest dort beide Teile", async ({ page }) => {
  await starteImBrowser(page, { weitermachen: true });
  await expect.poll(() => page.evaluate(schreibeStandImBrowser, GRUNDSTAND)).toBe(true);
  await page.evaluate(() => window.localStorage.removeItem("svga.neuigkeiten.gesehen"));
  await page.goto("/app/#abenteuer");
  await page.reload();
  const fenster = page.getByTestId("neuigkeiten-fenster");
  await page.getByTestId("abenteuer-startbild").click();
  await expect(fenster).toBeVisible();
  await expect(fenster.locator(".neuigkeiten-teil")).toHaveCount(2);
  const letzter = fenster.getByRole("listitem").last();
  await letzter.scrollIntoViewIfNeeded();
  await expect(letzter).toBeInViewport();
  const weiter = page.getByTestId("neuigkeiten-weiter");
  await weiter.scrollIntoViewIfNeeded();
  await weiter.click();
  await expect(fenster).toHaveCount(0);
});

test("Ein neues Gerät sieht kein Fenster, auch nicht nach der Startwahl", async ({ page }) => {
  await page.goto("/app/?fassung=buch");
  await expect
    .poll(() => page.evaluate(() => window.localStorage.getItem("svga.neuigkeiten.gesehen")))
    .not.toBeNull();
  await page.evaluate(() => window.localStorage.setItem("svga.tour.angeboten", "ja"));
  await page.reload();
  await page.waitForTimeout(RUHE_MS);
  await expect(page.getByTestId("neuigkeiten-fenster")).toHaveCount(0);
});

test("Unter „Über die App“ stehen die Texte zum Nachlesen", async ({ page }) => {
  await starteBenutzt(page, "/app/?fassung=buch");
  await page.getByTestId("neuigkeiten-weiter").click();
  await oeffneEinstellungsseite(page, "Über die App");
  await page.getByTestId("neuigkeiten-knopf").click();
  const liste = page.getByTestId("neuigkeiten-liste");
  await expect(liste.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await expect(liste).not.toContainText("Abenteuer");
});

test("Chessfare zeigt vor dem Spiel nur den Teil zum Spiel", async ({ page }) => {
  await starteImBrowser(page, { weitermachen: true });
  await expect.poll(() => page.evaluate(schreibeStandImBrowser, GRUNDSTAND)).toBe(true);
  await page.goto("/app/?fassung=spiel");
  const fenster = page.getByTestId("neuigkeiten-fenster");
  const startbild = page.getByTestId("abenteuer-startbild");
  await expect(startbild).toBeVisible();
  await expect(fenster).toHaveCount(0);
  await startbild.click();
  await expect(fenster).toBeVisible();
  await expect(fenster).not.toContainText("Profil");
  await expect(page.getByTestId("neuigkeiten-weiter")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(fenster).toHaveCount(0);
  await page.reload();
  await startbild.click();
  await page.waitForTimeout(RUHE_MS);
  await expect(fenster).toHaveCount(0);
});

/** Was dem Leser gehört und kein Update verändern darf (Namen im Speicher). */
const LESERDATEN = ["lernstand", "fortschritt", "spiel", "karten", "abenteuer", "profil"];

/** Liest oder ersetzt die gespeicherten Daten der App; läuft im Browser. */
function speicherImBrowser(neu: unknown): Promise<Record<string, unknown> | null> {
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const zugriff = neu === null ? bereich.get("aktuell") : bereich.put(neu, "aktuell");
      zugriff.onerror = () => fehler(zugriff.error);
      zugriff.onsuccess = () => {
        db.close();
        fertig(neu === null ? (zugriff.result as Record<string, unknown>) : null);
      };
    };
  });
}

test("Update von 0.4.8: Text erscheint, Lern- und Spielstand bleiben unverändert", async ({
  page,
}) => {
  await starteImBrowser(page);
  await page.getByTestId("neuigkeiten-weiter").click();
  await page.evaluate(speicherImBrowser, stand048.daten);
  await page.evaluate((merker) => {
    window.localStorage.clear();
    for (const [name, wert] of Object.entries(merker)) window.localStorage.setItem(name, wert);
  }, stand048.merker);
  await page.reload();
  await expect(page.getByTestId("neuigkeiten-fenster")).toBeVisible();
  await page.getByTestId("neuigkeiten-weiter").click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Buch" })).toBeVisible();
  await page.waitForTimeout(RUHE_MS);
  await expect(page.getByTestId("neuigkeiten-fenster")).toHaveCount(0);
  // Eine neue Brettfarbe schreibt alles neu; erst danach zeigt sich, ob etwas verloren ging.
  const karte = await oeffneAussehen(page, "Brett");
  await karte.getByTestId("wahl-brett-marmor-gruen").click();
  await expect
    .poll(() => page.evaluate(speicherImBrowser, null))
    .toMatchObject({ einstellungen: { brettfarben: "marmor-gruen" } });
  const danach = await page.evaluate(speicherImBrowser, null);
  // toMatchObject: Neue, leere Felder dürfen dazukommen, vorhandene nicht fehlen oder abweichen.
  const vorher: Record<string, unknown> = stand048.daten;
  for (const name of LESERDATEN) {
    expect({ [name]: danach?.[name] }).toMatchObject({ [name]: vorher[name] });
  }
});
