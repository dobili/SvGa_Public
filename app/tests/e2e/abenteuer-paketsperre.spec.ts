/**
 * Dateien des Spielpakets kommen nicht an (Befund 23.12.2026): Fehlt eine nötige, bietet die
 * Startkarte „Erneut versuchen“ und lädt damit fertig; fehlt ein entbehrliches Bild, ist das
 * Spiel bereit, und das Bild kommt von selbst nach. Der Service Worker ist aus, damit die Sperre
 * jeden Abruf trifft. Scheitert eine neue Fassung, geht es mit der vorhandenen weiter.
 */
import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { starteImBrowser } from "./hilfen";
import { ohneMaiaImHintergrund, PAKET_FRIST_MS, startbildWeg } from "./abenteuer-paket";

test.use({ serviceWorkers: "block" });

interface Verzeichnis {
  readonly dateien: readonly { readonly pfad: string; readonly gruppe: string }[];
}

/**
 * Öffnet die Startkarte, sperrt ein Bild des Pakets und tippt auf Laden; Ausgabe: gibt es frei.
 * Mit `entbehrlich` steht das Bild im Verzeichnis als Hintergrunddatei wie ein Szenenbild: Der Bau
 * ohne gekaufte Bilder (CI) hat selbst weder Szenenbilder noch Geräusche.
 */
async function sperreBild(seite: Page, entbehrlich: boolean): Promise<() => void> {
  test.info().setTimeout(test.info().timeout + PAKET_FRIST_MS);
  await starteImBrowser(seite);
  const antwort = await seite.request.get("/abenteuer/paket.json");
  const verzeichnis = (await antwort.json()) as Verzeichnis;
  const datei = verzeichnis.dateien.find((d) => d.gruppe === "grafik");
  expect(datei, "kein Bild im Paket").toBeDefined();
  if (entbehrlich) {
    const dateien = verzeichnis.dateien.map((d) => (d === datei ? { ...d, hintergrund: true } : d));
    await seite.route("**/abenteuer/paket.json", (weg) =>
      weg.fulfill({ json: { ...verzeichnis, dateien } }),
    );
  }
  let gesperrt = true;
  await seite.route(`**/abenteuer/${datei?.pfad ?? ""}`, (weg) =>
    gesperrt ? weg.abort("connectionfailed") : weg.continue(),
  );
  await seite.goto("/app/#abenteuer");
  await ohneMaiaImHintergrund(seite, { mitHauptmenue: true });
  const laden = seite.getByTestId("abenteuer-laden");
  await startbildWeg(seite, laden);
  await laden.click();
  return () => {
    gesperrt = false;
  };
}

test("Nötige Datei fehlt: Meldung und „Erneut versuchen“, danach „Spielen“", async ({ page }) => {
  const gibFrei = await sperreBild(page, false);
  const laden = page.getByTestId("abenteuer-laden");
  await expect(laden).toHaveText("Erneut versuchen", { timeout: PAKET_FRIST_MS });
  await expect(laden).toBeEnabled();
  await expect(page.locator(".fehlertext")).toContainText("konnte nicht geladen werden");
  gibFrei();
  await laden.click();
  await expect(page.getByTestId("abenteuer-spielen")).toBeVisible({ timeout: PAKET_FRIST_MS });
});

test("Entbehrliches Bild fehlt: Das Spiel ist bereit, das Fehlende kommt von selbst nach", async ({
  page,
}) => {
  const gibFrei = await sperreBild(page, true);
  await expect(page.getByTestId("abenteuer-spielen")).toBeVisible({ timeout: PAKET_FRIST_MS });
  const stand = () => page.evaluate(() => document.documentElement.dataset.abenteuerTon ?? "");
  await expect.poll(stand, { timeout: PAKET_FRIST_MS }).toBe("unvollstaendig");
  gibFrei();
  // Das Netz ist „wieder da“: Der nächste Versuch wartet dann keine 30 s.
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect.poll(stand, { timeout: PAKET_FRIST_MS }).toBe("vollstaendig");
});

test("Neue Fassung lädt nicht: mit der vorhandenen weiterspielen, später lädt die neue", async ({
  page,
}) => {
  await starteMitStand(page, GRUNDSTAND);
  const antwort = await page.request.get("/abenteuer/paket.json");
  const verzeichnis = (await antwort.json()) as Verzeichnis;
  // Die neue Fassung hat eine Datei mehr; sie kommt zuerst nicht an.
  const inhalt = "neu";
  const sha256 = createHash("sha256").update(inhalt).digest("hex");
  const neu = { pfad: "texte/probe.txt", bytes: 3, sha256, gruppe: "texte", staffel: 1 };
  const dateien = [...verzeichnis.dateien, neu];
  await page.route("**/abenteuer/paket.json", (weg) =>
    weg.fulfill({ json: { ...verzeichnis, version: "neue-fassung", dateien } }),
  );
  let gesperrt = true;
  await page.route("**/abenteuer/texte/probe.txt", (weg) =>
    gesperrt ? weg.abort("connectionfailed") : weg.fulfill({ body: inhalt }),
  );
  const fassungen = () =>
    page.evaluate(async () => (await caches.keys()).filter((n) => n.startsWith("abenteuer-")));
  const welt = page.locator(".abenteuer-welt canvas");

  await page.reload();
  await expect(page.getByTestId("abenteuer-laden")).toHaveText("Erneut versuchen", {
    timeout: PAKET_FRIST_MS,
  });
  await page.getByTestId("abenteuer-bisherige").click();
  await expect(welt).toBeVisible({ timeout: 40_000 });

  gesperrt = false;
  await page.reload();
  await expect(welt).toBeVisible({ timeout: PAKET_FRIST_MS });
  expect(await fassungen()).toEqual(["abenteuer-neue-fassung"]);
});
